import confetti from 'canvas-confetti'

const COLORS = ['#3B82F6', '#F59E0B', '#10B981', '#EC4899', '#8B5CF6', '#FDE047']

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

/** Pháo giấy nhỏ bắn ra ngay khi từng thẻ vừa mở */
export function celebrateCardReveal(index: number, total: number): void {
  if (prefersReducedMotion()) return

  const spreadRatio = total <= 1 ? 0.5 : 0.24 + (index / (total - 1)) * 0.52

  confetti({
    particleCount: total === 1 ? 45 : 26,
    spread: 52,
    startVelocity: 24,
    scalar: 0.85,
    ticks: 130,
    origin: { x: spreadRatio, y: 0.54 },
    colors: COLORS,
    zIndex: 40,
  })
}

/** Pháo hoa tổng kết hoành tráng khi mở xong toàn bộ lượt */
export function celebrateGrandFinale(): void {
  if (prefersReducedMotion()) return

  confetti({
    particleCount: 110,
    spread: 85,
    startVelocity: 38,
    scalar: 1,
    ticks: 210,
    origin: { x: 0.5, y: 0.58 },
    colors: COLORS,
    zIndex: 40,
  })

  window.setTimeout(() => {
    confetti({
      particleCount: 55,
      angle: 62,
      spread: 58,
      startVelocity: 34,
      origin: { x: 0.04, y: 0.72 },
      colors: COLORS,
      zIndex: 40,
    })
  }, 150)

  window.setTimeout(() => {
    confetti({
      particleCount: 55,
      angle: 118,
      spread: 58,
      startVelocity: 34,
      origin: { x: 0.96, y: 0.72 },
      colors: COLORS,
      zIndex: 40,
    })
  }, 280)
}
