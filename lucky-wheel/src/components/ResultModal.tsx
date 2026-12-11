import { useEffect } from 'react'
import { RotateCw, Sparkles, X } from 'lucide-react'
import type { WheelSegment } from '../types'

interface ResultModalProps {
  winner: WheelSegment | null
  onClose: () => void
  onSpinAgain: () => void
}

export function ResultModal({
  winner,
  onClose,
  onSpinAgain,
}: ResultModalProps) {
  useEffect(() => {
    if (!winner) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose, winner])

  if (!winner) return null

  return (
    <div
      className="animate-overlay-in fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="wheel-result-title"
        className="animate-modal-in relative w-full max-w-md overflow-hidden rounded-3xl border-4 border-pink-200 bg-white p-6 text-center shadow-2xl sm:p-8"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          aria-label="Đóng kết quả"
        >
          <X className="h-5 w-5" />
        </button>

        <div
          className="pointer-events-none absolute -left-12 -top-14 h-40 w-40 rounded-full bg-pink-200/45 blur-2xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-16 -right-12 h-44 w-44 rounded-full bg-amber-200/45 blur-2xl"
          aria-hidden="true"
        />

        <div className="relative">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-pink-100 px-3 py-1 text-[11px] font-black uppercase tracking-[0.14em] text-pink-600">
            <Sparkles className="h-3.5 w-3.5" />
            Kết quả vòng quay
          </span>

          <div
            className="result-emoji mt-5 text-7xl leading-none drop-shadow-sm sm:text-8xl"
            aria-hidden="true"
          >
            {winner.emoji}
          </div>

          <p className="mt-4 text-sm font-extrabold text-slate-400">
            Chúc mừng! Ô may mắn là
          </p>
          <h2
            id="wheel-result-title"
            className="mt-1 text-2xl font-black leading-tight text-slate-800 sm:text-3xl"
          >
            {winner.label}
          </h2>

          <div className="mt-7 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={onSpinAgain}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border-b-4 border-pink-700 bg-pink-500 px-5 py-3 text-base font-black text-white transition hover:bg-pink-600 active:translate-y-0.5 active:border-b-2"
            >
              <RotateCw className="h-5 w-5" />
              Quay tiếp
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-2xl border-2 border-slate-200 bg-white px-5 py-3 text-base font-extrabold text-slate-600 transition hover:bg-slate-50"
            >
              Đóng
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
