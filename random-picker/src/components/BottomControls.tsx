import { AlertCircle, ChevronDown, Dices, Info } from 'lucide-react'
import { CARD_COUNT_OPTIONS } from '../constants'
import type { StageNotice } from '../types'

interface BottomControlsProps {
  cardCount: number
  onCardCountChange: (count: number) => void
  excludePicked: boolean
  onExcludePickedChange: (checked: boolean) => void
  isSpinning: boolean
  canSpin: boolean
  notice: StageNotice | null
  onSpin: () => void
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
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50 sm:h-7 sm:w-12 ${
        checked ? 'bg-blue-600' : 'bg-zinc-300'
      }`}
    >
      <span
        className={`absolute left-1 top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform sm:h-5 sm:w-5 ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  )
}

const noticeStyles: Record<StageNotice['tone'], string> = {
  info: 'border-blue-200 bg-blue-50 text-blue-800',
  warning: 'border-amber-200 bg-amber-50 text-amber-900',
  muted: 'border-zinc-200 bg-zinc-100 text-slate-600',
}

export function BottomControls({
  cardCount,
  onCardCountChange,
  excludePicked,
  onExcludePickedChange,
  isSpinning,
  canSpin,
  notice,
  onSpin,
}: BottomControlsProps) {
  const NoticeIcon = notice?.tone === 'warning' ? AlertCircle : Info

  return (
    <section className="fixed inset-x-0 bottom-0 z-30 border-t border-zinc-200 bg-white/95 shadow-[0_-14px_35px_-26px_rgba(15,23,42,0.55)] backdrop-blur sm:static sm:shadow-none">
      <div className="mx-auto w-full max-w-6xl px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:px-6 sm:py-5">
        <div className="grid grid-cols-2 items-end gap-3 md:gap-8">
          <div>
            <label
              htmlFor="card-count"
              className="mb-1.5 block text-xs font-semibold text-slate-600 sm:mb-2 sm:text-sm"
            >
              Số thẻ lật
            </label>
            <div className="relative">
              <select
                id="card-count"
                value={cardCount}
                onChange={(event) => onCardCountChange(Number(event.target.value))}
                disabled={isSpinning}
                className="h-11 w-full cursor-pointer appearance-none rounded-lg border border-zinc-300 bg-white px-3 pr-9 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-zinc-400 focus:border-blue-500 disabled:cursor-not-allowed disabled:bg-zinc-100 disabled:text-slate-400 sm:h-12 sm:rounded-xl sm:px-4 sm:pr-11 sm:text-base"
              >
                {CARD_COUNT_OPTIONS.map((count) => (
                  <option key={count} value={count}>
                    {count} thẻ
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 sm:right-4 sm:h-5 sm:w-5" />
            </div>
          </div>

          <div className="flex h-11 items-center justify-between gap-2 sm:h-12 sm:gap-4 md:justify-end">
            <span className="text-[11px] font-semibold leading-tight text-slate-600 sm:text-base">
              Loại tên đã chọn
            </span>
            <ToggleSwitch
              checked={excludePicked}
              disabled={isSpinning}
              onChange={onExcludePickedChange}
            />
          </div>
        </div>

        {notice ? (
          <div
            className={`mt-3 flex items-start gap-2 rounded-lg border px-3 py-2 text-xs font-medium sm:mt-4 sm:gap-2.5 sm:rounded-xl sm:px-3.5 sm:py-2.5 sm:text-sm ${noticeStyles[notice.tone]}`}
            role="status"
          >
            <NoticeIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
            <span>{notice.message}</span>
          </div>
        ) : null}

        <button
          type="button"
          onClick={onSpin}
          disabled={!canSpin || isSpinning}
          className="mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-bold text-white shadow-[0_12px_24px_-14px_rgba(37,99,235,0.9)] transition hover:bg-blue-700 active:scale-[0.995] disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:text-zinc-500 disabled:shadow-none sm:mt-4 sm:h-14 sm:gap-2.5 sm:rounded-xl sm:px-6 sm:text-base"
        >
          <Dices
            className={`h-4 w-4 sm:h-5 sm:w-5 ${isSpinning ? 'animate-spin' : ''}`}
            strokeWidth={2.2}
          />
          {isSpinning ? 'Đang lật thẻ...' : `Quay và lật ${cardCount} thẻ`}
        </button>
      </div>
    </section>
  )
}
