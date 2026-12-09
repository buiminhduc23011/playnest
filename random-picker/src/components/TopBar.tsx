import {
  ChevronRight,
  History,
  RotateCcw,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react'

interface TopBarProps {
  remaining: number
  total: number
  pickedCount: number
  isSpinning: boolean
  soundEnabled: boolean
  onReset: () => void
  onOpenHistory: () => void
  onOpenEdit: () => void
  onToggleSound: () => void
}

export function TopBar({
  remaining,
  total,
  pickedCount,
  isSpinning,
  soundEnabled,
  onReset,
  onOpenHistory,
  onOpenEdit,
  onToggleSound,
}: TopBarProps) {
  return (
    <header className="mx-auto w-full max-w-6xl px-3 pt-3 sm:px-6 sm:pt-6">
      <h1 className="sr-only">Bốc thăm may mắn</h1>

      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between md:gap-3">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <span className="inline-flex items-center rounded-full bg-zinc-200/80 px-3 py-1.5 text-xs font-semibold text-slate-600 sm:px-4 sm:py-2 sm:text-sm">
            Còn lại:{' '}
            <span className="ml-1.5 text-slate-900">
              {remaining} / {total}
            </span>
          </span>

          <button
            type="button"
            onClick={onOpenHistory}
            className="group inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-blue-300 hover:text-blue-700 sm:gap-1.5 sm:px-4 sm:py-2 sm:text-sm"
            aria-label="Mở lịch sử các lượt đã quay"
          >
            <History className="h-3.5 w-3.5 text-slate-400 transition group-hover:text-blue-600 sm:h-4 sm:w-4" />
            Đã chọn: {pickedCount}
            <ChevronRight className="h-3.5 w-3.5 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-blue-500 sm:h-4 sm:w-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
            title={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
            className={`flex h-9 w-9 items-center justify-center rounded-lg border shadow-sm transition sm:h-10 sm:w-10 ${
              soundEnabled
                ? 'border-blue-200 bg-blue-50 text-blue-600 hover:bg-blue-100'
                : 'border-zinc-200 bg-white text-slate-400 hover:text-slate-700'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={onReset}
            disabled={isSpinning}
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold text-slate-600 transition hover:bg-white hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40 sm:gap-2 sm:rounded-xl sm:px-3.5 sm:py-2.5 sm:text-sm"
            title={isSpinning ? 'Đang lật thẻ, vui lòng chờ' : 'Đặt lại toàn bộ lượt'}
          >
            <RotateCcw className="h-4 w-4" />
            Đặt lại lượt
          </button>

          <button
            type="button"
            onClick={onOpenEdit}
            disabled={isSpinning}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-blue-400 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40 sm:gap-2 sm:rounded-xl sm:px-4 sm:py-2.5 sm:text-sm"
            title={isSpinning ? 'Đang lật thẻ, vui lòng chờ' : 'Sửa danh sách'}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Sửa danh sách
          </button>
        </div>
      </div>
    </header>
  )
}
