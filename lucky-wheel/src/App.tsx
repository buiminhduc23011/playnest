import { useCallback, useEffect, useRef, useState } from 'react'
import { Settings, Sparkles, Volume2, VolumeX } from 'lucide-react'
import { ResultModal } from './components/ResultModal'
import { SettingsModal } from './components/SettingsModal'
import {
  WheelCanvas,
  type WheelCanvasHandle,
} from './components/WheelCanvas'
import { createDefaultWheels } from './constants'
import type { PersistedWheelState, WheelSegment } from './types'
import { wheelAudio } from './utils/audio'
import { celebrateWin } from './utils/celebrate'
import { secureRandomInt } from './utils/random'
import { loadState, saveState } from './utils/storage'

const TWO_PI = Math.PI * 2
const POINTER_ANGLE = -Math.PI / 2

function getSegmentIndexAtTop(angleRad: number, count: number): number {
  const sliceAngle = TWO_PI / count
  const normalized =
    ((POINTER_ANGLE / sliceAngle - angleRad / sliceAngle) % count + count) % count
  return Math.floor(normalized) % count
}

export default function App() {
  const [initialState] = useState<PersistedWheelState>(() =>
    loadState(createDefaultWheels()),
  )
  const [wheels, setWheels] = useState(initialState.wheels)
  const [selectedWheelId, setSelectedWheelId] = useState(
    initialState.selectedWheelId,
  )
  const [soundEnabled, setSoundEnabled] = useState(initialState.soundEnabled)

  const [isSpinning, setIsSpinning] = useState(false)
  const [winner, setWinner] = useState<WheelSegment | null>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [pointerKick, setPointerKick] = useState(false)

  const wheelRef = useRef<WheelCanvasHandle>(null)
  const rotationRef = useRef(0)
  const spinFrameRef = useRef<number | null>(null)
  const kickTimerRef = useRef<number | null>(null)

  const currentWheel = wheels.find((wheel) => wheel.id === selectedWheelId) ??
    wheels[0]
  const segments = currentWheel?.segments ?? []

  useEffect(() => {
    saveState({
      version: 1,
      wheels,
      selectedWheelId: currentWheel?.id ?? '',
      soundEnabled,
    })
  }, [currentWheel?.id, soundEnabled, wheels])

  useEffect(() => {
    wheelAudio.setEnabled(soundEnabled)
  }, [soundEnabled])

  useEffect(() => {
    const unlock = () => wheelAudio.unlock()
    window.addEventListener('pointerdown', unlock, { passive: true })
    window.addEventListener('keydown', unlock)
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [])

  useEffect(() => {
    rotationRef.current = 0
    setWinner(null)
  }, [selectedWheelId])

  useEffect(() => {
    return () => {
      if (spinFrameRef.current !== null) {
        window.cancelAnimationFrame(spinFrameRef.current)
      }
      if (kickTimerRef.current !== null) {
        window.clearTimeout(kickTimerRef.current)
      }
    }
  }, [])

  const handleSpin = useCallback(() => {
    if (isSpinning || segments.length < 2) return

    wheelAudio.unlock()
    wheelAudio.playClick()
    wheelAudio.playSpinStart()

    setWinner(null)
    setIsSpinning(true)

    const count = segments.length
    const winnerIndex = secureRandomInt(count)
    const sliceAngle = TWO_PI / count
    const jitter =
      (secureRandomInt(1_000) / 1_000 - 0.5) * sliceAngle * 0.56
    const desiredAngle =
      POINTER_ANGLE - (winnerIndex + 0.5) * sliceAngle + jitter
    const currentAngle = rotationRef.current

    const currentNormalized =
      ((currentAngle % TWO_PI) + TWO_PI) % TWO_PI
    const desiredNormalized =
      ((desiredAngle % TWO_PI) + TWO_PI) % TWO_PI
    let delta = desiredNormalized - currentNormalized
    if (delta <= 0) delta += TWO_PI

    const turns = 4 + secureRandomInt(2)
    const totalDelta = delta + turns * TWO_PI
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    const duration = reduceMotion ? 550 : 4_500 + secureRandomInt(1_000)
    const startTime = performance.now()

    let lastIndex = getSegmentIndexAtTop(currentAngle, count)

    const animate = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration)
      const eased = 1 - Math.pow(1 - t, 4)
      const angle = currentAngle + totalDelta * eased

      rotationRef.current = angle
      wheelRef.current?.draw(angle)

      const index = getSegmentIndexAtTop(angle, count)
      if (index !== lastIndex) {
        lastIndex = index
        wheelAudio.playTick(t)
        setPointerKick(true)
        if (kickTimerRef.current !== null) {
          window.clearTimeout(kickTimerRef.current)
        }
        kickTimerRef.current = window.setTimeout(() => {
          setPointerKick(false)
        }, 70)
      }

      if (t < 1) {
        spinFrameRef.current = window.requestAnimationFrame(animate)
        return
      }

      spinFrameRef.current = null
      setPointerKick(false)
      setIsSpinning(false)
      setWinner(segments[winnerIndex])
      wheelAudio.playWin()
      celebrateWin()
    }

    spinFrameRef.current = window.requestAnimationFrame(animate)
  }, [isSpinning, segments])

  const handleSpinAgain = useCallback(() => {
    setWinner(null)
    window.setTimeout(() => handleSpin(), 120)
  }, [handleSpin])

  const handleSelectWheel = (wheelId: string) => {
    if (isSpinning || wheelId === selectedWheelId) return
    wheelAudio.playClick()
    setSelectedWheelId(wheelId)
  }

  const handleToggleSound = () => {
    const next = !soundEnabled
    setSoundEnabled(next)
    wheelAudio.setEnabled(next)
    if (next) {
      wheelAudio.unlock()
      wheelAudio.playClick()
    }
  }

  const handleSaveSettings = (
    nextWheels: typeof wheels,
    nextActiveId: string,
    nextSoundEnabled: boolean,
  ) => {
    rotationRef.current = 0
    setWheels(nextWheels)
    setSelectedWheelId(nextActiveId)
    setSoundEnabled(nextSoundEnabled)
    setSettingsOpen(false)
  }

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.code !== 'Space' && event.key !== ' ') || event.repeat) return
      if (settingsOpen || winner) return

      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.tagName === 'BUTTON' ||
          target.isContentEditable)
      ) {
        return
      }

      event.preventDefault()
      handleSpin()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleSpin, settingsOpen, winner])

  return (
    <div className="wheel-page min-h-dvh px-3 py-5 sm:px-5 sm:py-8">
      <main className="mx-auto w-full max-w-5xl">
        <header className="flex flex-wrap items-start justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3">
            <span
              className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-2xl border-2 border-white bg-gradient-to-br from-pink-100 to-amber-100 text-3xl shadow-[0_6px_16px_rgba(190,24,93,0.14)] sm:h-16 sm:w-16 sm:text-4xl"
              aria-hidden="true"
            >
              🎡
            </span>
            <div>
              <h1 className="text-[1.7rem] font-black leading-tight tracking-tight text-slate-800 sm:text-4xl md:text-[2.6rem]">
                Vòng Quay May Mắn
              </h1>
              <p className="mt-0.5 text-sm font-bold text-slate-400 sm:text-base">
                Chạm nút quay để mở một bất ngờ!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleSound}
              className="flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-white bg-white/90 text-slate-500 shadow-[0_4px_0_rgba(148,163,184,0.22)] transition hover:text-violet-600 active:translate-y-0.5 active:shadow-none"
              aria-label={
                soundEnabled ? 'Tắt hiệu ứng âm thanh' : 'Bật hiệu ứng âm thanh'
              }
              title={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
            >
              {soundEnabled ? (
                <Volume2 className="h-5 w-5" />
              ) : (
                <VolumeX className="h-5 w-5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              disabled={isSpinning}
              className="inline-flex h-11 items-center gap-2 rounded-2xl border-b-4 border-violet-800 bg-violet-600 px-3.5 text-xs font-black text-white shadow-[0_4px_14px_rgba(109,40,217,0.22)] transition hover:bg-violet-700 active:translate-y-0.5 active:border-b-2 disabled:cursor-not-allowed disabled:opacity-60 sm:px-4 sm:text-sm"
            >
              <Settings className="h-[18px] w-[18px]" />
              Cài đặt vòng quay
            </button>
          </div>
        </header>

        <nav
          className="mt-5 flex gap-2 overflow-x-auto pb-2 sm:mt-6 sm:justify-center"
          aria-label="Chọn vòng quay"
        >
          {wheels.map((wheel) => {
            const active = wheel.id === currentWheel?.id
            return (
              <button
                key={wheel.id}
                type="button"
                disabled={isSpinning}
                aria-pressed={active}
                onClick={() => handleSelectWheel(wheel.id)}
                className={`max-w-[72vw] shrink-0 truncate rounded-2xl border-2 px-4 py-2.5 text-sm font-extrabold transition sm:max-w-none sm:px-5 sm:py-3 sm:text-base ${
                  active
                    ? 'border-pink-700 bg-pink-500 text-white shadow-[0_4px_0_#be185d]'
                    : 'border-white bg-white/95 text-slate-700 shadow-[0_3px_0_rgba(148,163,184,0.26)] hover:border-pink-200 hover:text-pink-600'
                } disabled:cursor-not-allowed disabled:opacity-70`}
              >
                {wheel.title}
              </button>
            )
          })}
        </nav>

        <section className="relative mt-3 overflow-hidden rounded-[2rem] border-4 border-pink-200 bg-white/92 px-3 py-5 shadow-[0_24px_60px_rgba(190,24,93,0.10)] sm:mt-4 sm:px-8 sm:py-8">
          <div className="wheel-dots pointer-events-none absolute inset-0" aria-hidden="true" />
          <div
            className={`wheel-aura pointer-events-none absolute inset-0 m-auto h-[72%] w-[72%] rounded-full ${
              isSpinning ? 'is-active' : ''
            }`}
            aria-hidden="true"
          />

          <div className="relative mx-auto flex w-full max-w-[430px] flex-col items-center">
            <div className="relative w-[min(78vw,430px)] pt-5">
              <div
                className="pointer-events-none absolute left-1/2 top-0 z-20 -translate-x-1/2"
                aria-hidden="true"
              >
                <div
                  className="origin-top transition-transform duration-75"
                  style={{ transform: `rotate(${pointerKick ? -24 : 0}deg)` }}
                >
                  <svg
                    className="h-11 w-10 drop-shadow-md sm:h-12 sm:w-11"
                    viewBox="0 0 44 50"
                    fill="none"
                  >
                    <path
                      d="M22 48L4 12C2 7 5.5 2 11 2H33C38.5 2 42 7 40 12L22 48Z"
                      fill="#EC4899"
                      stroke="#FFFFFF"
                      strokeWidth="4"
                    />
                    <circle cx="22" cy="14" r="5" fill="#FEF08A" />
                  </svg>
                </div>
              </div>

              <WheelCanvas ref={wheelRef} segments={segments} />
            </div>

            <button
              type="button"
              onClick={handleSpin}
              disabled={isSpinning || segments.length < 2}
              className="mt-6 inline-flex w-full max-w-[280px] items-center justify-center gap-2 rounded-[1.4rem] border-b-[6px] border-pink-700 bg-gradient-to-b from-pink-500 to-pink-600 px-7 py-4 text-xl font-black text-white shadow-[0_12px_26px_rgba(236,72,153,0.30)] transition hover:brightness-105 active:translate-y-0.5 active:border-b-2 disabled:cursor-not-allowed disabled:opacity-75 sm:min-w-[260px]"
            >
              <Sparkles
                className={`h-5 w-5 ${isSpinning ? 'animate-spin' : ''}`}
              />
              {isSpinning ? 'Đang quay…' : 'Quay ngay'}
            </button>

            <p className="mt-3 text-center text-[11px] font-bold text-slate-400 sm:text-xs">
              {segments.length} ô · Cài đặt lưu ngay trên máy này
            </p>
          </div>
        </section>

        <p className="mt-4 text-center text-xs font-semibold text-slate-400">
          Cài đặt vòng quay được lưu riêng trên trình duyệt này.
        </p>
      </main>

      <ResultModal
        winner={winner}
        onClose={() => setWinner(null)}
        onSpinAgain={handleSpinAgain}
      />

      <SettingsModal
        open={settingsOpen}
        wheels={wheels}
        activeWheelId={currentWheel?.id ?? ''}
        soundEnabled={soundEnabled}
        onClose={() => setSettingsOpen(false)}
        onSave={handleSaveSettings}
      />
    </div>
  )
}
