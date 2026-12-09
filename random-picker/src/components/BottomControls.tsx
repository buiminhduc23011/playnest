import {
  AlertCircle,
  Dices,
  Flame,
  Hand,
  Info,
  Sparkles,
  Zap,
} from 'lucide-react'
import { CARD_COUNT_OPTIONS, SUSPENSE_MODE_OPTIONS } from '../constants'
import type { DrawPhase, StageNotice, SuspenseMode } from '../types'
import { ToggleSwitch } from './ToggleSwitch'

interface BottomControlsProps {
  cardCount: number
  onCardCountChange: (count: number) => void
  suspenseMode: SuspenseMode
  excludePicked: boolean
  onExcludePickedChange: (checked: boolean) => void
  phase: DrawPhase
  isLocked: boolean
  canSpin: boolean
  unflippedManualCount: number
  notice: StageNotice | null
  onSpin: () => void
  onFlipNextManual: () => void
  onOpenSettings: () => void
}

const noticeStyles: Record<StageNotice['tone'], string> = {
  info: 'border-blue-200 bg-blue-50/95 text-blue-800',
  warning: 'border-amber-200 bg-amber-50/95 text-amber-900',
  muted: 'border-slate-200 bg-slate-100 text-slate-600',
}

const MODE_ICON = {
  fast: Zap,
  suspense: Flame,
  dramatic: Sparkles,
  manual: Hand,
}

export function BottomControls({
  cardCount,
  onCardCountChange,
  suspenseMode,
  excludePicked,
  onExcludePickedChange,
  phase,
  isLocked,
  canSpin,
  unflippedManualCount,
  notice,
  onSpin,
  onFlipNextManual,
  onOpenSettings,
}: BottomControlsProps) {
  const NoticeIcon = notice?.tone === 'warning' ? AlertCircle : Info
  const isManualWaiting = phase === 'awaiting-manual' && unflippedManualCount > 0
  const controlsDisabled = isLocked || isManualWaiting

  const currentMode = SUSPENSE_MODE_OPTIONS.find((m) => m.value === suspenseMode)
  const ModeIcon = MODE_ICON[suspenseMode]

  const renderCtaContent = () => {
    if (phase === 'shuffling') {
      return (
        <>
          <Dices className="h-4.5 w-4.5 animate-spin" strokeWidth={2.2} />
          Đang xáo trộn...
        </>
      )
    }

    if (phase === 'locking') {
      return (
        <>
          <Flame className="h-4.5 w-4.5 animate-pulse text-amber-300" strokeWidth={2.2} />
          Đã khóa mục tiêu!
        </>
      )
    }

    if (phase === 'revealing') {
      return (
        <>
          <Sparkles className="h-4.5 w-4.5 animate-spin text-amber-300" strokeWidth={2.2} />
          Đang lật mở kịch tính...
        </>
      )
    }

    if (isManualWaiting) {
      return (
        <>
          <Hand className="h-4.5 w-4.5 animate-bounce text-amber-300" strokeWidth={2.2} />
          Mở thẻ tiếp theo (còn {unflippedManualCount})
        </>
      )
    }

    return (
      <>
        <Dices className="h-4.5 w-4.5" strokeWidth={2.2} />
        {suspenseMode === 'manual'
          ? `Xáo & chia ${cardCount} thẻ bí ẩn`
          : `Quay & lật ${cardCount} thẻ`}
      </>
    )
  }

  return (
    <section className="relative z-30 mx-auto w-full max-w-5xl shrink-0 px-2.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1 sm:px-5 sm:pb-3">
      {notice ? (
        <div
          className={`mb-1.5 flex items-center justify-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold shadow-2xs ${noticeStyles[notice.tone]}`}
          role="status"
        >
          <NoticeIcon className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{notice.message}</span>
        </div>
      ) : null}

      {/* Dock điều khiển: 1 hàng ngang duy nhất trên màn >= md, 2 hàng siêu gọn trên mobile */}
      <div className="rounded-2xl border border-slate-200/90 bg-white/92 p-2 shadow-lg backdrop-blur-md sm:px-3.5 sm:py-2.5">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-3.5">
          {/* Nhóm tùy chọn nhanh */}
          <div className="flex items-center justify-between gap-2 md:shrink-0 md:gap-3.5">
            {/* 1. Chọn số thẻ 1..5 */}
            <div className="flex items-center gap-2">
              <span className="whitespace-nowrap text-xs font-bold text-slate-600">
                Số thẻ
              </span>
              <div
                role="group"
                aria-label="Chọn số thẻ lật"
                className="grid w-[168px] grid-cols-5 gap-1 rounded-xl bg-slate-100 p-1 ring-1 ring-slate-200/80 sm:w-[195px]"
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
                      className={`h-7 rounded-lg text-xs font-extrabold transition sm:h-8 ${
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

            <div className="hidden h-6 w-px bg-slate-200 md:block" aria-hidden="true" />

            {/* 2. Chế độ hồi hộp hiện tại (bấm mở nhanh Cài đặt) - hiển thị từ sm trở lên */}
            <button
              type="button"
              disabled={controlsDisabled}
              onClick={onOpenSettings}
              title={`Chế độ: ${currentMode?.label} — Bấm để đổi`}
              className="hidden h-9 items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs font-bold text-slate-700 transition hover:border-blue-300 hover:bg-white hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-45 sm:inline-flex"
            >
              <ModeIcon className="h-3.5 w-3.5 text-amber-500" />
              <span>{currentMode?.shortLabel}</span>
            </button>

            <div className="hidden h-6 w-px bg-slate-200 md:block" aria-hidden="true" />

            {/* 3. Loại tên đã chọn */}
            <div className="flex items-center gap-2">
              <span className="whitespace-nowrap text-xs font-bold text-slate-600">
                Loại trùng
              </span>
              <ToggleSwitch
                checked={excludePicked}
                disabled={controlsDisabled}
                label="Loại tên đã chọn"
                onChange={onExcludePickedChange}
              />
            </div>
          </div>

          {/* 4. Nút Quay & Lật chính (nằm ngay bên phải trên cùng 1 hàng ở màn >= md) */}
          <button
            type="button"
            onClick={isManualWaiting ? onFlipNextManual : onSpin}
            disabled={isManualWaiting ? isLocked : !canSpin || isLocked}
            className={`inline-flex h-10.5 w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 text-sm font-black tracking-wide text-white transition active:scale-[0.995] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:bg-none disabled:text-slate-500 disabled:shadow-none md:h-11 md:flex-1 md:text-base ${
              isManualWaiting
                ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 shadow-[0_10px_22px_-8px_rgba(245,158,11,0.85)] hover:brightness-105'
                : 'cta-spin-btn shadow-[0_12px_24px_-10px_rgba(37,99,235,0.85)] hover:brightness-105'
            }`}
          >
            {renderCtaContent()}
          </button>
        </div>
      </div>
    </section>
  )
}
