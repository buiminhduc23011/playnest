import {
  AlertCircle,
  Dices,
  Flame,
  Hand,
  Info,
  Sparkles,
} from 'lucide-react'
import { CARD_COUNT_OPTIONS } from '../constants'
import type { DrawPhase, StageNotice, SuspenseMode } from '../types'

interface BottomControlsProps {
  cardCount: number
  onCardCountChange: (count: number) => void
  suspenseMode: SuspenseMode
  phase: DrawPhase
  isLocked: boolean
  canSpin: boolean
  unflippedManualCount: number
  notice: StageNotice | null
  onSpin: () => void
  onFlipNextManual: () => void
}

const noticeStyles: Record<StageNotice['tone'], string> = {
  info: 'border-blue-200 bg-blue-50/95 text-blue-800',
  warning: 'border-amber-200 bg-amber-50/95 text-amber-900',
  muted: 'border-slate-200 bg-slate-100 text-slate-600',
}

export function BottomControls({
  cardCount,
  onCardCountChange,
  suspenseMode,
  phase,
  isLocked,
  canSpin,
  unflippedManualCount,
  notice,
  onSpin,
  onFlipNextManual,
}: BottomControlsProps) {
  const NoticeIcon = notice?.tone === 'warning' ? AlertCircle : Info
  const isManualWaiting = phase === 'awaiting-manual' && unflippedManualCount > 0
  const controlsDisabled = isLocked || isManualWaiting

  const renderCtaContent = () => {
    if (phase === 'shuffling') {
      return (
        <>
          <Dices className="h-5 w-5 animate-spin sm:h-6 sm:w-6" strokeWidth={2.2} />
          Đang xáo trộn...
        </>
      )
    }

    if (phase === 'locking') {
      return (
        <>
          <Flame
            className="h-5 w-5 animate-pulse text-amber-300 sm:h-6 sm:w-6"
            strokeWidth={2.2}
          />
          Đã khóa mục tiêu!
        </>
      )
    }

    if (phase === 'revealing') {
      return (
        <>
          <Sparkles
            className="h-5 w-5 animate-spin text-amber-300 sm:h-6 sm:w-6"
            strokeWidth={2.2}
          />
          Đang lật mở kịch tính...
        </>
      )
    }

    if (isManualWaiting) {
      return (
        <>
          <Hand
            className="h-5 w-5 animate-bounce text-amber-300 sm:h-6 sm:w-6"
            strokeWidth={2.2}
          />
          Mở thẻ tiếp theo (còn {unflippedManualCount})
        </>
      )
    }

    return (
      <>
        <Dices className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2.2} />
        {suspenseMode === 'manual'
          ? `Xáo & chia ${cardCount} thẻ bí ẩn`
          : `Quay & lật ${cardCount} thẻ`}
      </>
    )
  }

  return (
    <section className="relative z-30 mx-auto w-full max-w-4xl shrink-0 px-2.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1 sm:px-5 sm:pb-3.5">
      {notice ? (
        <div
          className={`mb-1.5 flex items-center justify-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold shadow-2xs ${noticeStyles[notice.tone]}`}
          role="status"
        >
          <NoticeIcon className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{notice.message}</span>
        </div>
      ) : null}

      <div className="rounded-2xl border border-slate-200/90 bg-white/92 p-2 shadow-lg backdrop-blur-md sm:rounded-3xl sm:p-2.5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
          {/* Chọn nhanh số thẻ 1..5 */}
          <div className="flex items-center justify-between gap-2.5 sm:shrink-0 sm:pl-1.5">
            <span className="whitespace-nowrap text-xs font-bold text-slate-600 sm:text-sm">
              Số thẻ
            </span>
            <div
              role="group"
              aria-label="Chọn số thẻ lật"
              className="grid flex-1 max-w-[240px] grid-cols-5 gap-1 rounded-xl bg-slate-100 p-1 ring-1 ring-slate-200/80 sm:w-[205px] sm:flex-none"
            >
              {CARD_COUNT_OPTIONS.map((count) => {
                const active = cardCount === count
                return (
                  <button
                    key={count}
                    type="button"
                    disabled={controlsDisabled}
                    onClick={() => onCardCountChange(count)}
                    aria-pressed={active}
                    className={`h-8 rounded-lg text-xs font-extrabold transition sm:h-10 sm:text-sm ${
                      active
                        ? 'bg-white text-blue-700 shadow-2xs ring-1 ring-blue-200'
                        : 'text-slate-600 hover:text-slate-900'
                    } disabled:cursor-not-allowed disabled:opacity-45`}
                  >
                    {count}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Nút Quay & Lật bự, nổi bật, chiếm trọn không gian chính */}
          <button
            type="button"
            onClick={isManualWaiting ? onFlipNextManual : onSpin}
            disabled={isManualWaiting ? isLocked : !canSpin || isLocked}
            className={`inline-flex h-12 w-full items-center justify-center gap-2.5 whitespace-nowrap rounded-xl px-6 text-base font-black tracking-wide text-white transition active:scale-[0.995] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:bg-none disabled:text-slate-500 disabled:shadow-none sm:h-14 sm:flex-1 sm:rounded-2xl sm:text-lg ${
              isManualWaiting
                ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 shadow-[0_12px_26px_-10px_rgba(245,158,11,0.85)] hover:brightness-105'
                : 'cta-spin-btn shadow-[0_14px_28px_-10px_rgba(37,99,235,0.88)] hover:brightness-105'
            }`}
          >
            {renderCtaContent()}
          </button>
        </div>
      </div>
    </section>
  )
}
