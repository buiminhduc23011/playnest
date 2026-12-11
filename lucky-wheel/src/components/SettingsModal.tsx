import { useEffect, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  Plus,
  RotateCcw,
  Save,
  Settings,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import {
  MAX_SEGMENTS,
  MIN_SEGMENTS,
  SEGMENT_COLORS,
  createDefaultWheels,
  createEmptyWheel,
} from '../constants'
import type { WheelPreset, WheelSegment } from '../types'
import { createId } from '../utils/id'
import { cloneWheels } from '../utils/storage'

interface SettingsModalProps {
  open: boolean
  wheels: WheelPreset[]
  activeWheelId: string
  soundEnabled: boolean
  onClose: () => void
  onSave: (
    wheels: WheelPreset[],
    activeWheelId: string,
    soundEnabled: boolean,
  ) => void
}

function normalizeWheel(wheel: WheelPreset, index: number): WheelPreset {
  const segments = wheel.segments.map((segment) => ({
    ...segment,
    label: segment.label.trim() || 'Phần thưởng',
    emoji: segment.emoji.trim() || '🎁',
    color: /^#[0-9a-fA-F]{6}$/.test(segment.color)
      ? segment.color
      : SEGMENT_COLORS[0],
  }))

  while (segments.length < MIN_SEGMENTS) {
    segments.push({
      id: createId('seg'),
      label: `Phần thưởng ${segments.length + 1}`,
      emoji: '🎁',
      color: SEGMENT_COLORS[segments.length % SEGMENT_COLORS.length],
    })
  }

  return {
    ...wheel,
    title: wheel.title.trim() || `Vòng quay ${index + 1}`,
    segments: segments.slice(0, MAX_SEGMENTS),
  }
}

export function SettingsModal({
  open,
  wheels,
  activeWheelId,
  soundEnabled,
  onClose,
  onSave,
}: SettingsModalProps) {
  const [draft, setDraft] = useState<WheelPreset[]>([])
  const [activeId, setActiveId] = useState(activeWheelId)
  const [sound, setSound] = useState(soundEnabled)

  useEffect(() => {
    if (!open) return
    setDraft(cloneWheels(wheels))
    setActiveId(activeWheelId)
    setSound(soundEnabled)
  }, [activeWheelId, open, soundEnabled, wheels])

  useEffect(() => {
    if (!open) return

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
  }, [onClose, open])

  if (!open) return null

  const activeWheel = draft.find((wheel) => wheel.id === activeId) ?? draft[0]

  const updateActiveWheel = (updater: (wheel: WheelPreset) => WheelPreset) => {
    if (!activeWheel) return
    setDraft((current) =>
      current.map((wheel) =>
        wheel.id === activeWheel.id ? updater(wheel) : wheel,
      ),
    )
  }

  const handleSegmentChange = (
    segmentId: string,
    patch: Partial<WheelSegment>,
  ) => {
    updateActiveWheel((wheel) => ({
      ...wheel,
      segments: wheel.segments.map((segment) =>
        segment.id === segmentId ? { ...segment, ...patch } : segment,
      ),
    }))
  }

  const handleAddSegment = () => {
    if (!activeWheel || activeWheel.segments.length >= MAX_SEGMENTS) return
    const index = activeWheel.segments.length
    updateActiveWheel((wheel) => ({
      ...wheel,
      segments: [
        ...wheel.segments,
        {
          id: createId('seg'),
          label: 'Phần thưởng mới',
          emoji: '🎁',
          color: SEGMENT_COLORS[index % SEGMENT_COLORS.length],
        },
      ],
    }))
  }

  const handleRemoveSegment = (segmentId: string) => {
    if (!activeWheel || activeWheel.segments.length <= MIN_SEGMENTS) return
    updateActiveWheel((wheel) => ({
      ...wheel,
      segments: wheel.segments.filter((segment) => segment.id !== segmentId),
    }))
  }

  const handleMoveSegment = (index: number, direction: -1 | 1) => {
    const target = index + direction
    if (!activeWheel || target < 0 || target >= activeWheel.segments.length) {
      return
    }

    updateActiveWheel((wheel) => {
      const segments = [...wheel.segments]
      ;[segments[index], segments[target]] = [segments[target], segments[index]]
      return { ...wheel, segments }
    })
  }

  const handleAddWheel = () => {
    const wheel = createEmptyWheel()
    wheel.id = createId('wheel')
    wheel.segments = wheel.segments.map((segment) => ({
      ...segment,
      id: createId('seg'),
    }))
    setDraft((current) => [...current, wheel])
    setActiveId(wheel.id)
  }

  const handleDeleteWheel = () => {
    if (!activeWheel || draft.length <= 1) return

    const confirmed = window.confirm(
      `Xóa "${activeWheel.title}"? Các ô trong vòng quay này cũng sẽ bị xóa.`,
    )
    if (!confirmed) return

    const index = draft.findIndex((wheel) => wheel.id === activeWheel.id)
    const remaining = draft.filter((wheel) => wheel.id !== activeWheel.id)
    const nextWheel = remaining[Math.min(index, remaining.length - 1)]
    setDraft(remaining)
    setActiveId(nextWheel.id)
  }

  const handleResetDefaults = () => {
    const confirmed = window.confirm(
      'Khôi phục 3 vòng quay mặc định? Các thay đổi đã lưu trên trình duyệt này sẽ bị thay thế sau khi bấm Lưu.',
    )
    if (!confirmed) return

    const defaults = createDefaultWheels()
    setDraft(defaults)
    setActiveId(defaults[2]?.id ?? defaults[0].id)
    setSound(true)
  }

  const handleSubmit = () => {
    const cleaned = draft.map((wheel, index) => normalizeWheel(wheel, index))
    if (cleaned.length === 0) return

    const nextActiveId = cleaned.some((wheel) => wheel.id === activeId)
      ? activeId
      : cleaned[0].id
    onSave(cleaned, nextActiveId, sound)
  }

  return (
    <div
      className="animate-overlay-in fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-sm sm:items-center sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="wheel-settings-title"
        className="animate-modal-in flex max-h-[94dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-slate-200 px-4 py-4 sm:px-6">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-violet-600 ring-1 ring-violet-200">
              <Settings className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="wheel-settings-title"
                className="text-lg font-black text-slate-900 sm:text-xl"
              >
                Cài đặt vòng quay
              </h2>
              <p className="mt-0.5 text-xs font-semibold text-slate-500 sm:text-sm">
                Tự do thêm, sửa, xóa các ô. Mọi thay đổi được lưu trên trình
                duyệt này.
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
        </header>

        <div className="thin-scrollbar flex-1 space-y-5 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
          <button
            type="button"
            role="switch"
            aria-checked={sound}
            onClick={() => setSound((current) => !current)}
            className="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-left transition hover:border-violet-200 hover:bg-violet-50/50"
          >
            <span className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-violet-600 shadow-sm ring-1 ring-slate-200">
                {sound ? (
                  <Volume2 className="h-[18px] w-[18px]" />
                ) : (
                  <VolumeX className="h-[18px] w-[18px]" />
                )}
              </span>
              <span>
                <span className="block text-sm font-extrabold text-slate-800">
                  Hiệu ứng âm thanh
                </span>
                <span className="block text-xs font-semibold text-slate-500">
                  Tiếng tích tắc khi quay và nhạc thắng.
                </span>
              </span>
            </span>
            <span
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
                sound ? 'bg-violet-500' : 'bg-slate-300'
              }`}
              aria-hidden="true"
            >
              <span
                className={`inline-block h-[18px] w-[18px] rounded-full bg-white shadow transition ${
                  sound ? 'translate-x-[22px]' : 'translate-x-[3px]'
                }`}
              />
            </span>
          </button>

          <section>
            <div className="mb-2 flex items-center justify-between gap-3">
              <h3 className="text-sm font-black text-slate-800">
                Các vòng quay của bạn
              </h3>
              <button
                type="button"
                onClick={handleAddWheel}
                className="inline-flex items-center gap-1 rounded-xl border-2 border-dashed border-violet-300 px-3 py-1.5 text-xs font-extrabold text-violet-600 transition hover:bg-violet-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Thêm vòng
              </button>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1">
              {draft.map((wheel) => (
                <button
                  key={wheel.id}
                  type="button"
                  onClick={() => setActiveId(wheel.id)}
                  className={`shrink-0 rounded-xl border-2 px-3.5 py-2 text-xs font-extrabold transition sm:text-sm ${
                    wheel.id === activeWheel?.id
                      ? 'border-violet-600 bg-violet-500 text-white shadow-[0_3px_0_#5b21b6]'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-violet-200 hover:bg-violet-50'
                  }`}
                >
                  {wheel.title || 'Vòng quay mới'}
                </button>
              ))}
            </div>
          </section>

          {activeWheel && (
            <section className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <label className="block flex-1">
                  <span className="mb-1 block text-xs font-extrabold uppercase tracking-wide text-slate-500">
                    Tên vòng quay
                  </span>
                  <input
                    type="text"
                    value={activeWheel.title}
                    maxLength={50}
                    onChange={(event) =>
                      updateActiveWheel((wheel) => ({
                        ...wheel,
                        title: event.target.value,
                      }))
                    }
                    className="w-full rounded-xl border-2 border-slate-200 px-3 py-2 text-sm font-bold text-slate-800 outline-none transition focus:border-violet-400"
                    placeholder="VD: Vòng Quay Việc Nhà Vui"
                  />
                </label>
                <button
                  type="button"
                  onClick={handleDeleteWheel}
                  disabled={draft.length <= 1}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-rose-100 bg-rose-50 px-3 py-2 text-xs font-extrabold text-rose-600 transition hover:border-rose-200 hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Xóa vòng này
                </button>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-black text-slate-800">
                    Các ô trên vòng quay
                  </h4>
                  <p className="text-xs font-semibold text-slate-400">
                    {activeWheel.segments.length} ô · tối thiểu {MIN_SEGMENTS}, tối
                    đa {MAX_SEGMENTS}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddSegment}
                  disabled={activeWheel.segments.length >= MAX_SEGMENTS}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border-2 border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-extrabold text-emerald-700 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Thêm ô
                </button>
              </div>

              <div className="mt-3 space-y-2">
                {activeWheel.segments.map((segment, index) => (
                  <div
                    key={segment.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50 p-2.5"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={segment.emoji}
                        maxLength={8}
                        onChange={(event) =>
                          handleSegmentChange(segment.id, {
                            emoji: event.target.value,
                          })
                        }
                        className="h-10 w-11 shrink-0 rounded-xl border border-slate-200 bg-white text-center text-xl outline-none focus:border-violet-400"
                        aria-label={`Biểu tượng ô ${index + 1}`}
                      />
                      <input
                        type="text"
                        value={segment.label}
                        maxLength={60}
                        onChange={(event) =>
                          handleSegmentChange(segment.id, {
                            label: event.target.value,
                          })
                        }
                        className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-slate-800 outline-none focus:border-violet-400"
                        aria-label={`Nội dung ô ${index + 1}`}
                      />
                      <input
                        type="color"
                        value={segment.color}
                        onChange={(event) =>
                          handleSegmentChange(segment.id, {
                            color: event.target.value,
                          })
                        }
                        className="h-10 w-10 shrink-0 cursor-pointer rounded-xl border border-slate-200 bg-white p-1"
                        aria-label={`Màu ô ${index + 1}`}
                      />
                    </div>

                    <div className="mt-1.5 flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-400">
                        Ô {index + 1}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleMoveSegment(index, -1)}
                          disabled={index === 0}
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white hover:text-slate-700 disabled:opacity-30"
                          aria-label={`Di chuyển ô ${index + 1} lên`}
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveSegment(index, 1)}
                          disabled={index === activeWheel.segments.length - 1}
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white hover:text-slate-700 disabled:opacity-30"
                          aria-label={`Di chuyển ô ${index + 1} xuống`}
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveSegment(segment.id)}
                          disabled={
                            activeWheel.segments.length <= MIN_SEGMENTS
                          }
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-500 disabled:opacity-30"
                          aria-label={`Xóa ô ${index + 1}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <button
            type="button"
            onClick={handleResetDefaults}
            className="inline-flex items-center gap-1.5 rounded-xl px-2 py-1 text-xs font-extrabold text-slate-400 transition hover:text-rose-500"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Khôi phục vòng quay mặc định
          </button>
        </div>

        <footer className="flex items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-4 py-3 sm:px-6">
          <p className="hidden text-xs font-semibold text-slate-400 sm:block">
            Lưu riêng trên trình duyệt này, không gửi lên máy chủ.
          </p>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border-2 border-slate-200 bg-white px-4 py-2 text-sm font-extrabold text-slate-600 transition hover:bg-slate-100"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              className="inline-flex items-center gap-1.5 rounded-xl border-b-4 border-pink-700 bg-pink-500 px-4 py-2 text-sm font-black text-white transition hover:bg-pink-600 active:translate-y-0.5 active:border-b-2"
            >
              <Save className="h-4 w-4" />
              Lưu thay đổi
            </button>
          </div>
        </footer>
      </div>
    </div>
  )
}
