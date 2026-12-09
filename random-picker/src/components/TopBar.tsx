import {
  ChevronRight,
  Dices,
  History,
  Music,
  RotateCcw,
  Settings2,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react'

interface TopBarProps {
  remaining: number
  total: number
  pickedCount: number
  isLocked: boolean
  soundEnabled: boolean
  bgmEnabled: boolean
  onReset: () => void
  onOpenHistory: () => void
  onOpenEdit: () => void
  onOpenSettings: () => void
  onToggleSound: () => void
  onToggleBgm: () => void
}

export function TopBar({
  remaining,
  total,
  pickedCount,
  isLocked,
  soundEnabled,
  bgmEnabled,
  onReset,
  onOpenHistory,
  onOpenEdit,
  onOpenSettings,
  onToggleSound,
  onToggleBgm,
}: TopBarProps) {
  const ratio = total > 0 ? Math.round((remaining / total) * 100) : 0

  return (
    <header className="relative z-20 mx-auto w-full max-w-6xl px-3 pt-3 sm:px-6 sm:pt-5">
      <div className="flex flex-col gap-2.5 rounded-2xl border border-slate-200/80 bg-white/85 px-3.5 py-2.5 shadow-xs backdrop-blur-md sm:px-4 sm:py-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Cột trái: Thương hiệu + Thống kê danh sách */}
        <div className="flex flex-wrap items-center justify-between gap-2 lg:justify-start">
          <div className="flex items-center gap-2.5 pr-1">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-xs">
              <Dices className="h-5 w-5" strokeWidth={2.1} />
            </span>
            <div>
              <h1 className="text-sm font-black leading-tight tracking-tight text-slate-900 sm:text-base">
                Bốc thăm may mắn
              </h1>
              <p className="hidden text-[11px] font-medium text-slate-400 sm:block">
                Lật thẻ ngẫu nhiên kịch tính
              </p>
            </div>
          </div>

          <div className="hidden h-6 w-px bg-slate-200 sm:block" aria-hidden="true" />

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {/* Pill còn lại kèm thanh tiến độ nhỏ */}
            <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-200/70 sm:px-3.5">
              <span>
                Còn lại:{' '}
                <strong className="font-extrabold text-slate-900">
                  {remaining}/{total}
                </strong>
              </span>
              <span
                className="hidden h-1.5 w-10 overflow-hidden rounded-full bg-slate-200 sm:inline-block"
                aria-hidden="true"
              >
                <span
                  className="block h-full rounded-full bg-blue-600 transition-all duration-300"
                  style={{ width: `${ratio}%` }}
                />
              </span>
            </div>

            <button
              type="button"
              onClick={onOpenHistory}
              className="group inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-2xs transition hover:border-blue-300 hover:text-blue-700 sm:gap-1.5 sm:px-3.5"
              aria-label="Mở lịch sử các lượt đã quay"
            >
              <History className="h-3.5 w-3.5 text-slate-400 transition group-hover:text-blue-600" />
              Đã chọn: {pickedCount}
              <ChevronRight className="h-3.5 w-3.5 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-blue-500" />
            </button>
          </div>
        </div>

        {/* Cột phải: Nhạc nền, Âm thanh, Đặt lại, Sửa danh sách */}
        <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onToggleBgm}
            aria-pressed={bgmEnabled}
            aria-label={bgmEnabled ? 'Tắt nhạc nền hồi hộp' : 'Bật nhạc nền hồi hộp'}
            title={bgmEnabled ? 'Tắt nhạc nền hồi hộp' : 'Bật nhạc nền hồi hộp'}
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-bold shadow-2xs transition sm:px-3 ${
              bgmEnabled
                ? 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
                : 'border-slate-200 bg-white text-slate-400 hover:text-slate-700'
            }`}
          >
            <Music className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden min-[480px]:inline">Nhạc nền</span>
            {bgmEnabled ? (
              <span className="ml-0.5 inline-flex h-3 items-end gap-0.5 text-amber-600" aria-hidden="true">
                <span className="eq-bar" style={{ animationDelay: '0ms' }} />
                <span className="eq-bar" style={{ animationDelay: '180ms' }} />
                <span className="eq-bar" style={{ animationDelay: '340ms' }} />
              </span>
            ) : null}
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Tắt hiệu ứng âm thanh' : 'Bật hiệu ứng âm thanh'}
            title={soundEnabled ? 'Tắt hiệu ứng âm thanh' : 'Bật hiệu ứng âm thanh'}
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-bold shadow-2xs transition sm:px-3 ${
              soundEnabled
                ? 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'
                : 'border-slate-200 bg-white text-slate-400 hover:text-slate-700'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 shrink-0" />
            )}
            <span className="hidden min-[400px]:inline">Hiệu ứng</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            disabled={isLocked}
            aria-label="Cài đặt"
            title={isLocked ? 'Đang lật thẻ, vui lòng chờ' : 'Cài đặt nhịp độ và âm thanh'}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-bold text-slate-600 shadow-2xs transition hover:border-blue-300 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40 sm:px-3"
          >
            <Settings2 className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden sm:inline">Cài đặt</span>
          </button>

          <button
            type="button"
            onClick={onReset}
            disabled={isLocked}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40 sm:px-3"
            title={isLocked ? 'Đang lật thẻ, vui lòng chờ' : 'Đặt lại toàn bộ lượt'}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Đặt lại</span>
          </button>

          <button
            type="button"
            onClick={onOpenEdit}
            disabled={isLocked}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold text-slate-800 shadow-2xs transition hover:border-blue-400 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40 sm:px-3.5"
            title={isLocked ? 'Đang lật thẻ, vui lòng chờ' : 'Sửa danh sách'}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Sửa danh sách
          </button>
        </div>
      </div>
    </header>
  )
}
