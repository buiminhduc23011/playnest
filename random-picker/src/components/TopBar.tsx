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
    <header className="relative z-20 mx-auto w-full max-w-7xl shrink-0 px-2.5 pt-2 sm:px-5 sm:pt-3">
      <div className="rounded-2xl border border-slate-200/85 bg-white/90 px-3 py-2 shadow-xs backdrop-blur-md sm:px-4">
        {/* Desktop & Tablet (>= md): Tất cả nằm gọn trên 1 hàng duy nhất */}
        <div className="flex items-center justify-between gap-2">
          {/* Trái: Thương hiệu + Thống kê (ẩn thống kê trên mobile nhỏ để chuyển xuống dòng phụ gọn) */}
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-2xs">
                <Dices className="h-4.5 w-4.5" strokeWidth={2.1} />
              </span>
              <h1 className="truncate text-sm font-black tracking-tight text-slate-900 sm:text-base">
                Bốc thăm may mắn
              </h1>
            </div>

            <div
              className="hidden h-5 w-px shrink-0 bg-slate-200 md:block"
              aria-hidden="true"
            />

            {/* Thống kê hiển thị thẳng trên cùng 1 hàng ở màn >= md */}
            <div className="hidden items-center gap-2 md:flex">
              <div className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 ring-1 ring-slate-200/70">
                <span>
                  Còn lại:{' '}
                  <strong className="font-extrabold text-slate-900">
                    {remaining}/{total}
                  </strong>
                </span>
                <span
                  className="hidden h-1.5 w-10 overflow-hidden rounded-full bg-slate-200 lg:inline-block"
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
                className="group inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-slate-700 shadow-2xs transition hover:border-blue-300 hover:text-blue-700"
                aria-label="Mở lịch sử các lượt đã quay"
              >
                <History className="h-3.5 w-3.5 text-slate-400 transition group-hover:text-blue-600" />
                Đã chọn: {pickedCount}
                <ChevronRight className="h-3.5 w-3.5 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-blue-500" />
              </button>
            </div>
          </div>

          {/* Phải: Cụm nút thao tác gọn gàng, không bao giờ rớt dòng trên laptop/desktop */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={onToggleBgm}
              aria-pressed={bgmEnabled}
              aria-label={bgmEnabled ? 'Tắt nhạc nền hồi hộp' : 'Bật nhạc nền hồi hộp'}
              title={bgmEnabled ? 'Tắt nhạc nền hồi hộp' : 'Bật nhạc nền hồi hộp'}
              className={`inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-xl border px-2 text-xs font-bold shadow-2xs transition sm:h-8.5 sm:px-2.5 ${
                bgmEnabled
                  ? 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
                  : 'border-slate-200 bg-white text-slate-400 hover:text-slate-700'
              }`}
            >
              <Music className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden xl:inline">Nhạc nền</span>
              {bgmEnabled ? (
                <span
                  className="inline-flex h-3 items-end gap-0.5 text-amber-600"
                  aria-hidden="true"
                >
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
              className={`inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-xl border px-2 text-xs font-bold shadow-2xs transition sm:h-8.5 sm:px-2.5 ${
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
              <span className="hidden xl:inline">Hiệu ứng</span>
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              disabled={isLocked}
              aria-label="Cài đặt"
              title={isLocked ? 'Đang lật thẻ, vui lòng chờ' : 'Cài đặt nhịp độ và âm thanh'}
              className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-2 text-xs font-bold text-slate-600 shadow-2xs transition hover:border-blue-300 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40 sm:h-8.5 sm:px-2.5"
            >
              <Settings2 className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden lg:inline">Cài đặt</span>
            </button>

            <button
              type="button"
              onClick={onReset}
              disabled={isLocked}
              className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-xl px-2 text-xs font-bold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40 sm:h-8.5 sm:px-2.5"
              title={isLocked ? 'Đang lật thẻ, vui lòng chờ' : 'Đặt lại toàn bộ lượt'}
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden lg:inline">Đặt lại</span>
            </button>

            <button
              type="button"
              onClick={onOpenEdit}
              disabled={isLocked}
              className="hidden h-8.5 items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold text-slate-800 shadow-2xs transition hover:border-blue-400 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40 md:inline-flex"
              title={isLocked ? 'Đang lật thẻ, vui lòng chờ' : 'Sửa danh sách'}
            >
              <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" />
              Sửa danh sách
            </button>
          </div>
        </div>

        {/* Hàng phụ siêu gọn chỉ dành cho Mobile/Tablet nhỏ (< md) */}
        <div className="mt-1.5 flex items-center justify-between gap-1.5 border-t border-slate-100 pt-1.5 md:hidden">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="inline-flex items-center whitespace-nowrap rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
              Còn:{' '}
              <strong className="ml-1 font-extrabold text-slate-900">
                {remaining}/{total}
              </strong>
            </span>

            <button
              type="button"
              onClick={onOpenHistory}
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700"
              aria-label="Mở lịch sử các lượt đã quay"
            >
              <History className="h-3 w-3 text-slate-400" />
              Đã chọn: {pickedCount}
              <ChevronRight className="h-3 w-3 text-slate-300" />
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenEdit}
            disabled={isLocked}
            className="inline-flex h-7 items-center gap-1 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-2.5 text-[11px] font-bold text-slate-800 shadow-2xs disabled:opacity-40"
          >
            <SlidersHorizontal className="h-3 w-3 shrink-0" />
            Danh sách
          </button>
        </div>
      </div>
    </header>
  )
}
