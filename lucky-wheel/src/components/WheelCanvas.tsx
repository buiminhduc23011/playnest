import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react'
import type { WheelSegment } from '../types'

export interface WheelCanvasHandle {
  draw: (rotationRad: number) => void
}

interface WheelCanvasProps {
  segments: WheelSegment[]
  centerEmoji?: string
}

const FONT_STACK =
  '"Be Vietnam Pro", "Segoe UI", Roboto, Helvetica, Arial, sans-serif'
const EMOJI_STACK =
  '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif'

function ellipsize(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string {
  if (ctx.measureText(text).width <= maxWidth) return text

  let result = text
  while (result.length > 1 && ctx.measureText(`${result}…`).width > maxWidth) {
    result = result.slice(0, -1)
  }
  return `${result.trimEnd()}…`
}

function wrapLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(/\s+/).filter(Boolean)
  if (words.length === 0) return []

  const lines: string[] = []
  let current = ''

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word
    if (!current || ctx.measureText(candidate).width <= maxWidth) {
      current = candidate
    } else {
      lines.push(current)
      current = word
    }
  }
  if (current) lines.push(current)

  if (lines.length <= maxLines) return lines

  const kept = lines.slice(0, maxLines)
  kept[maxLines - 1] = ellipsize(
    ctx,
    `${kept[maxLines - 1]} ${lines[maxLines]}`,
    maxWidth,
  )
  return kept
}

export const WheelCanvas = forwardRef<WheelCanvasHandle, WheelCanvasProps>(
  function WheelCanvas({ segments, centerEmoji = '🥭' }, ref) {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const rotationRef = useRef(0)

    const draw = useCallback(
      (rotationRad: number) => {
        rotationRef.current = rotationRad

        const canvas = canvasRef.current
        if (!canvas) return

        const rect = canvas.getBoundingClientRect()
        const size = Math.max(1, Math.round(Math.min(rect.width, rect.height)))
        const dpr = Math.min(window.devicePixelRatio || 1, 3)
        const pixelSize = Math.round(size * dpr)

        if (canvas.width !== pixelSize || canvas.height !== pixelSize) {
          canvas.width = pixelSize
          canvas.height = pixelSize
        }

        const ctx = canvas.getContext('2d')
        if (!ctx) return

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        ctx.clearRect(0, 0, size, size)

        const cx = size / 2
        const cy = size / 2
        const rim = Math.max(10, size * 0.034)
        const radius = size / 2 - rim
        const count = segments.length

        if (count === 0) return

        const sliceAngle = (2 * Math.PI) / count

        // Vành ngoài màu trắng viền hồng
        ctx.beginPath()
        ctx.arc(cx, cy, radius + rim * 0.62, 0, 2 * Math.PI)
        ctx.fillStyle = '#ffffff'
        ctx.fill()
        ctx.lineWidth = Math.max(5, rim * 0.56)
        ctx.strokeStyle = '#EC4899'
        ctx.stroke()

        ctx.beginPath()
        ctx.arc(cx, cy, radius + rim * 0.98, 0, 2 * Math.PI)
        ctx.lineWidth = Math.max(1, size * 0.004)
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)'
        ctx.stroke()

        // Các ô của vòng quay
        segments.forEach((segment, index) => {
          const start = rotationRad + index * sliceAngle
          const end = start + sliceAngle

          ctx.beginPath()
          ctx.moveTo(cx, cy)
          ctx.arc(cx, cy, radius, start, end)
          ctx.closePath()
          ctx.fillStyle = segment.color
          ctx.fill()
          ctx.lineWidth = Math.max(2, size * 0.005)
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)'
          ctx.stroke()

          const mid = start + sliceAngle / 2
          ctx.save()
          ctx.translate(cx, cy)
          ctx.rotate(mid)

          const emojiSize = Math.max(18, size * 0.055)
          const emojiX = radius - size * 0.075
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.font = `${emojiSize}px ${EMOJI_STACK}`
          ctx.fillText(segment.emoji, emojiX, 0)

          const fontSize = Math.max(11, size * 0.036)
          const textRightX = radius - size * 0.135
          const maxTextWidth = Math.max(44, radius * 0.46)
          const lines = wrapLabel(ctx, segment.label, maxTextWidth, 3)

          ctx.font = `800 ${fontSize}px ${FONT_STACK}`
          ctx.textAlign = 'right'
          ctx.textBaseline = 'middle'
          ctx.lineJoin = 'round'
          ctx.lineWidth = Math.max(2, size * 0.006)
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.58)'
          ctx.fillStyle = 'rgba(28, 37, 52, 0.92)'

          const lineHeight = fontSize * 1.16
          lines.forEach((line, lineIndex) => {
            const y = (lineIndex - (lines.length - 1) / 2) * lineHeight
            ctx.strokeText(line, textRightX, y, maxTextWidth)
            ctx.fillText(line, textRightX, y, maxTextWidth)
          })

          ctx.restore()
        })

        // Đèn trang trí trên vành
        const lightRadius = Math.max(2.6, size * 0.009)
        for (let index = 0; index < count * 2; index += 1) {
          const angle = rotationRad + (index * Math.PI) / count
          const lx = cx + (radius + rim * 0.62) * Math.cos(angle)
          const ly = cy + (radius + rim * 0.62) * Math.sin(angle)

          ctx.beginPath()
          ctx.arc(lx, ly, lightRadius, 0, 2 * Math.PI)
          ctx.fillStyle = index % 2 === 0 ? '#FBBF24' : '#FBCFE8'
          ctx.fill()
        }

        // Nắp giữa
        const capRadius = Math.max(24, size * 0.095)
        ctx.beginPath()
        ctx.arc(cx, cy, capRadius, 0, 2 * Math.PI)
        ctx.fillStyle = '#ffffff'
        ctx.fill()
        ctx.lineWidth = Math.max(4, size * 0.012)
        ctx.strokeStyle = '#EC4899'
        ctx.stroke()

        ctx.beginPath()
        ctx.arc(cx, cy, capRadius * 0.8, 0, 2 * Math.PI)
        ctx.lineWidth = Math.max(1, size * 0.003)
        ctx.strokeStyle = 'rgba(236, 72, 153, 0.18)'
        ctx.stroke()

        ctx.font = `${Math.max(22, size * 0.082)}px ${EMOJI_STACK}`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(centerEmoji, cx, cy + size * 0.004)
      },
      [centerEmoji, segments],
    )

    useImperativeHandle(ref, () => ({ draw }), [draw])

    useEffect(() => {
      const canvas = canvasRef.current
      if (!canvas) return

      draw(rotationRef.current)

      const observer = new ResizeObserver(() => {
        draw(rotationRef.current)
      })
      observer.observe(canvas)

      return () => observer.disconnect()
    }, [draw])

    return (
      <canvas
        ref={canvasRef}
        width={720}
        height={720}
        className="block aspect-square h-auto w-full select-none drop-shadow-[0_18px_30px_rgba(190,24,93,0.16)]"
        aria-label="Vòng quay may mắn"
        role="img"
      />
    )
  },
)
