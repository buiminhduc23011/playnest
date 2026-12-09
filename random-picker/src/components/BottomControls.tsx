import {
  AlertCircle,
  Dices,
  Flame,
  Hand,
  Info,
  Sparkles,
} from 'lucide-react'
import { CARD_COUNT_OPTIONS, SUSPENSE_MODE_OPTIONS } from '../constants'
import type { DrawPhase, StageNotice, SuspenseMode } from '../types'

interface BottomControlsProps {
  cardCount: number
  onCardCountChange: (count: number) => void
  suspenseMode: SuspenseMode
  onSuspenseModeChange: (mode: SuspenseMode) => void
  excludePicked: boolean
  onExcludePickedChange: (checked: boolean) => void
  phase: DrawPhase
  isLocked: boolean
  canSpin: boolean
  unflippedManualCount: number
  notice: StageNotice | null
  onSpin: () => void
  onFlipNextManual: () => void
}

function ToggleSwitch({
  checked,
  disabled,
  onChange,
}: {
  checked: boolean
  disabled: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label="Loại tên đã chọn"
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
        checked ? 'bg-blue-600' : 'bg-slate-300'
      }`}
    >
      <span
        className={`absolute left-1 top-1 h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  )
}

const noticeStyles: Record<StageNotice['tone'], string> = {
  info: 'border-blue-200 bg-blue-50/90 text-blue-800',
  warning: 'border-amber-200 bg-amber-50/95 text-amber-900',
  muted: 'border-slate-200 bg-slate-100 text-slate-600',
}

export function BottomControls({
  cardCount,
  onCardCountChange,
  suspenseMode,
  onSuspenseModeChange,
  excludePicked,
  onExcludePickedChange,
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

  const activeModeMeta = SUSPENSE_MODE_OPTIONS.find(
    (item) => item.value === suspenseMode,
  )

  const renderCtaContent = () => {
    if (phase === 'shuffling') {
      return (
        <>
          <Dices className="h-5 w-5 animate-spin" strokeWidth={2.2} />
          Đang xáo trộn danh sách...
        </>
      )
    }

    if (phase === 'locking') {
      return (
        <>
          <Flame className="h-5 w-5 animate-pulse text-amber-300" strokeWidth={2.2} />
          Đã khóa mục tiêu!
        </>
      )
    }

    if (phase === 'revealing') {
      return (
        <>
          <Sparkles className="h-5 w-5 animate-spin text-amber-300" strokeWidth={2.2} />
          Đang lật mở kịch tính...
        </>
      )
    }

    if (isManualWaiting) {
      return (
        <>
          <Hand className="h-5 w-5 animate-bounce text-amber-300" strokeWidth={2.2} />
          Mở thẻ tiếp theo (còn {unflippedManualCount} thẻ)
        </>
      )
    }

    return (
      <>
        <Dices className="h-5 w-5" strokeWidth={2.2} />
        {suspenseMode === 'manual'
          ? `Xáo & chia ${cardCount} thẻ bí ẩn`
          : `Quay & lật ${cardCount} thẻ`}
      </>
    )
  }

  return (
    <section className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/90 bg-white/95 shadow-[0_-14px_35px_-24px_rgba(15,23,42,0.45)] backdrop-blur-md sm:static sm:mx-auto sm:mb-5 sm:w-full sm:max-w-4xl sm:rounded-3xl sm:border sm:px-2 sm:shadow-xl">
      <div className="mx-auto w-full px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2.5 sm:px-4 sm:py-4">
        {/* Hàng cấu hình nhanh: Số thẻ | Độ hồi hộp | Loại tên đã chọn */}
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-12 md:items-end md:gap-4">
          {/* 1. Chọn số thẻ (1..5) dạng pill bấm 1 chạm */}
          <div className="flex items-center justify-between gap-2 md:col-span-4 md:block">
            <span className="text-xs font-bold text-slate-600 sm:mb-1.5 sm:block">
              Số thẻ lật
            </span>
            <div
              role="group"
              aria-label="Chọn số thẻ lật"
              className="grid flex-1 max-w-[230px] grid-cols-5 gap-1 rounded-xl bg-slate-100 p-1 ring-1 ring-slate-200/80 md:max-w-none"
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
                    className={`h-8 rounded-lg text-xs font-extrabold transition sm:h-9 sm:text-sm ${
                      active
                        ? 'bg-white text-blue-700 shadow-xs ring-1 ring-blue-200'
                        : 'text-slate-600 hover:text-slate-900'
                    } disabled:cursor-not-allowed disabled:opacity-45`}
                  >
                    {count}
                  </button>
                )
              })}
            </div>
          </div>

          {/* 2. Chọn chế độ hồi hộp */}
          <div className="md:col-span-5">
            <div className="mb-1 flex items-center justify-between gap-2 sm:mb-1.5">
              <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-600">
                <Flame className="h-3.5 w-3.5 text-amber-500" />
                Chế độ hồi hộp
              </span>
              <span className="truncate text-[11px] font-medium text-slate-400">
                {activeModeMeta?.description}
              </span>
            </div>
            <div
              role="group"
              aria-label="Chọn chế độ hồi hộp"
              className="grid grid-cols-4 gap-1 rounded-xl bg-slate-100 p-1 ring-1 ring-slate-200/80"
            >
              {SUSPENSE_MODE_OPTIONS.map((mode) => {
                const active = suspenseMode === mode.value
                return (
                  <button
                    key={mode.value}
                    type="button"
                    disabled={controlsDisabled}
                    onClick={() => onSuspenseModeChange(mode.value)}
                    aria-pressed={active}
                    title={mode.description}
                    className={`h-8 rounded-lg px-1.5 text-[11px] font-extrabold transition sm:h-9 sm:text-xs ${
                      active
                        ? 'bg-slate-900 text-amber-300 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    } disabled:cursor-not-allowed disabled:opacity-45`}
                  >
                    {mode.shortLabel}
                  </button>
                )
              })}
            </div>
          </div>

          {/* 3. Loại tên đã chọn */}
          <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-1.5 ring-1 ring-slate-200/70 md:col-span-3 md:h-[44px] md:bg-transparent md:px-1 md:py-0 md:ring-0">
            <span className="text-xs font-bold text-slate-600">
              Loại đã chọn
            </span>
            <ToggleSwitch
              checked={excludePicked}
              disabled={controlsDisabled}
              onChange={onExcludePickedChange}
            />
          </div>
        </div>

        {notice ? (
          <div
            className={`mt-2.5 flex items-start gap-2 rounded-xl border px-3 py-2 text-xs font-semibold sm:mt-3 sm:text-sm ${noticeStyles[notice.tone]}`}
            role="status"
          >
            <NoticeIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{notice.message}</span>
          </div>
        ) : null}

        <button
          type="button"
          onClick={isManualWaiting ? onFlipNextManual : onSpin}
          disabled={isManualWaiting ? isLocked : !canSpin || isLocked}
          className={`mt-2.5 inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-xl px-5 text-sm font-black tracking-wide text-white transition active:scale-[0.995] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:bg-none disabled:text-slate-500 disabled:shadow-none sm:mt-3.5 sm:h-14 sm:rounded-2xl sm:text-base ${
            isManualWaiting
              ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 shadow-[0_12px_28px_-10px_rgba(245,158,11,0.85)] hover:brightness-105'
              : 'cta-spin-btn shadow-[0_14px_28px_-12px_rgba(37,99,235,0.85)] hover:brightness-105'
          }`}
        >
          {renderCtaContent()}
        </button>
      </div>
    </section>
  )
}
