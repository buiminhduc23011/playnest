import {
  CheckCircle2,
  Flame,
  Hand,
  Music,
  Settings2,
  Sparkles,
  UserCheck,
  Volume2,
  X,
  Zap,
} from 'lucide-react'
import { useEffect } from 'react'
import { SUSPENSE_MODE_OPTIONS } from '../constants'
import type { SuspenseMode } from '../types'
import { ToggleSwitch } from './ToggleSwitch'

interface SettingsModalProps {
  open: boolean
  suspenseMode: SuspenseMode
  excludePicked: boolean
  soundEnabled: boolean
  bgmEnabled: boolean
  isLocked: boolean
  onClose: () => void
  onSuspenseModeChange: (mode: SuspenseMode) => void
  onExcludePickedChange: (checked: boolean) => void
  onToggleSound: () => void
  onToggleBgm: () => void
}

const MODE_ICONS = {
  fast: Zap,
  suspense: Flame,
  dramatic: Sparkles,
  manual: Hand,
}

export function SettingsModal({
  open,
  suspenseMode,
  excludePicked,
  soundEnabled,
  bgmEnabled,
  isLocked,
  onClose,
  onSuspenseModeChange,
  onExcludePickedChange,
  onToggleSound,
  onToggleBgm,
}: SettingsModalProps) {
  useEffect(() => {
    if (!open) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="animate-overlay-in fixed inset-0 z-50 flex items-end justify-center bg-slate-900/45 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        className="animate-modal-in flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-100">
              <Settings2 className="h-5 w-5" />
            </span>
            <div>
              <h2 id="settings-title" className="text-lg font-black text-slate-900">
                Cài đặt
              </h2>
              <p className="mt-0.5 text-sm font-medium text-slate-500">
                Tùy chỉnh nhịp độ và âm thanh khi bốc thăm.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Đóng cài đặt"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="thin-scrollbar flex-1 overflow-y-auto px-5 py-4 sm:px-6">
          <section>
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-amber-500" />
              <h3 className="text-sm font-extrabold text-slate-800">
                Chế độ hồi hộp
              </h3>
            </div>
            <p className="mt-1 text-xs font-medium leading-5 text-slate-400">
              Điều chỉnh tốc độ xáo tên, khóa mục tiêu và lật thẻ.
            </p>

            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {SUSPENSE_MODE_OPTIONS.map((mode) => {
                const active = suspenseMode === mode.value
                const Icon = MODE_ICONS[mode.value]

                return (
                  <button
                    key={mode.value}
                    type="button"
                    disabled={isLocked}
                    onClick={() => onSuspenseModeChange(mode.value)}
                    aria-pressed={active}
                    className={`relative flex items-start gap-3 rounded-2xl border p-3.5 text-left transition ${
                      active
                        ? 'border-blue-500 bg-blue-50/60 ring-1 ring-blue-500/20'
                        : 'border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50'
                    } disabled:cursor-not-allowed disabled:opacity-45`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        active
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      <Icon className="h-4.5 w-4.5" />
                    </span>

                    <span className="min-w-0 pr-5">
                      <span className="block text-sm font-extrabold text-slate-900">
                        {mode.label}
                      </span>
                      <span className="mt-0.5 block text-xs font-medium leading-5 text-slate-500">
                        {mode.description}
                      </span>
                    </span>

                    {active ? (
                      <CheckCircle2 className="absolute right-3 top-3 h-4 w-4 text-blue-600" />
                    ) : null}
                  </button>
                )
              })}
            </div>

            {isLocked ? (
              <p className="mt-2 text-xs font-semibold text-amber-700">
                Không thể đổi chế độ trong lúc đang quay.
              </p>
            ) : null}
          </section>

          <section className="mt-5 border-t border-slate-200 pt-4">
            <div className="flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-emerald-600" />
              <h3 className="text-sm font-extrabold text-slate-800">
                Quy tắc bốc thăm
              </h3>
            </div>

            <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200">
              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                    <UserCheck className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-slate-800">
                      Loại tên đã chọn
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-slate-400">
                      Tự động loại người đã trúng khỏi các lượt quay tiếp theo.
                    </p>
                  </div>
                </div>
                <ToggleSwitch
                  checked={excludePicked}
                  disabled={isLocked}
                  label="Loại tên đã chọn"
                  onChange={onExcludePickedChange}
                />
              </div>
            </div>
          </section>

          <section className="mt-5 border-t border-slate-200 pt-4">
            <div className="flex items-center gap-2">
              <Volume2 className="h-4 w-4 text-blue-600" />
              <h3 className="text-sm font-extrabold text-slate-800">Âm thanh</h3>
            </div>

            <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200">
              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                    <Music className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-slate-800">Nhạc nền</p>
                    <p className="mt-0.5 text-xs font-medium text-slate-400">
                      Nhạc hồi hộp khi xáo và lật thẻ.
                    </p>
                  </div>
                </div>
                <ToggleSwitch
                  checked={bgmEnabled}
                  label="Bật nhạc nền"
                  onChange={onToggleBgm}
                />
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-slate-100 px-4 py-3">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <Volume2 className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-slate-800">Hiệu ứng</p>
                    <p className="mt-0.5 text-xs font-medium text-slate-400">
                      Tiếng xáo, khóa mục tiêu và fanfare.
                    </p>
                  </div>
                </div>
                <ToggleSwitch
                  checked={soundEnabled}
                  label="Bật hiệu ứng âm thanh"
                  onChange={onToggleSound}
                />
              </div>
            </div>
          </section>

          <p className="mt-4 text-center text-xs font-medium text-slate-400">
            Cài đặt được lưu tự động trên trình duyệt này.
          </p>
        </div>

        <div className="border-t border-slate-200 bg-slate-50 px-5 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="ml-auto flex h-10 items-center justify-center rounded-xl bg-slate-900 px-5 text-sm font-bold text-white transition hover:bg-slate-800"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  )
}
