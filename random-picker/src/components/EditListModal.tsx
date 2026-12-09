import {
  AlertTriangle,
  BookmarkPlus,
  CheckCircle2,
  ChevronDown,
  Eraser,
  Filter,
  Info,
  Save,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import type { DragEvent } from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { SAMPLE_NAMES } from '../constants'
import type { Preset } from '../types'
import {
  countDuplicateNames,
  dedupeNames,
  namesToText,
  parseNames,
} from '../utils/parser'

interface EditListModalProps {
  open: boolean
  initialNames: string[]
  presets: Preset[]
  onClose: () => void
  onSave: (names: string[], resetAfterSave: boolean) => void
  onSavePreset: (name: string, names: string[]) => string
  onDeletePreset: (id: string) => void
}

interface ModalStatus {
  tone: 'success' | 'error'
  text: string
}

const quickActionClass =
  'inline-flex items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-blue-300 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40'

export function EditListModal({
  open,
  initialNames,
  presets,
  onClose,
  onSave,
  onSavePreset,
  onDeletePreset,
}: EditListModalProps) {
  const [rawText, setRawText] = useState('')
  const [selectedPresetId, setSelectedPresetId] = useState('')
  const [resetAfterSave, setResetAfterSave] = useState(false)
  const [newPresetOpen, setNewPresetOpen] = useState(false)
  const [newPresetName, setNewPresetName] = useState('')
  const [presetError, setPresetError] = useState('')
  const [dragActive, setDragActive] = useState(false)
  const [status, setStatus] = useState<ModalStatus | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const parsedNames = useMemo(() => parseNames(rawText), [rawText])
  const duplicateCount = useMemo(
    () => countDuplicateNames(parsedNames),
    [parsedNames],
  )
  const selectedPreset = presets.find(
    (preset) => preset.id === selectedPresetId,
  )

  useEffect(() => {
    if (!open) return

    setRawText(namesToText(initialNames))
    setSelectedPresetId('')
    setResetAfterSave(false)
    setNewPresetOpen(false)
    setNewPresetName('')
    setPresetError('')
    setDragActive(false)
    setStatus(null)
  }, [open, initialNames])

  useEffect(() => {
    if (!open) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  if (!open) return null

  const importFile = (file: File) => {
    if (!/\.(txt|csv)$/i.test(file.name)) {
      setStatus({
        tone: 'error',
        text: 'Chỉ hỗ trợ file .txt hoặc .csv.',
      })
      return
    }

    const reader = new FileReader()

    reader.onload = () => {
      const content =
        typeof reader.result === 'string'
          ? reader.result.replace(/^\uFEFF/, '').trim()
          : ''

      if (content.length === 0) {
        setStatus({ tone: 'error', text: 'File không có nội dung.' })
        return
      }

      setRawText((current) =>
        current.trim().length > 0
          ? `${current.trimEnd()}\n${content}`
          : content,
      )
      setStatus({ tone: 'success', text: `Đã nạp ${file.name}.` })
    }

    reader.onerror = () => {
      setStatus({ tone: 'error', text: 'Không đọc được file. Vui lòng thử lại.' })
    }

    reader.readAsText(file, 'utf-8')
  }

  const handleDedupe = () => {
    const beforeCount = parsedNames.length
    const unique = dedupeNames(parsedNames)
    setRawText(namesToText(unique))
    setStatus({
      tone: 'success',
      text: `Đã lọc ${beforeCount - unique.length} tên trùng.`,
    })
  }

  const handleSelectPreset = (id: string) => {
    setSelectedPresetId(id)
    setNewPresetOpen(false)
    setPresetError('')

    if (!id) return

    const preset = presets.find((item) => item.id === id)
    if (!preset) return

    setRawText(namesToText(preset.names))
    setStatus({ tone: 'success', text: `Đã nạp bộ "${preset.name}".` })
  }

  const handleCreatePreset = () => {
    const name = newPresetName.trim()
    if (name.length === 0) {
      setPresetError('Nhập tên cho bộ danh sách.')
      return
    }

    if (parsedNames.length === 0) {
      setPresetError('Danh sách đang trống, chưa thể lưu bộ.')
      return
    }

    const duplicated = presets.some(
      (preset) =>
        preset.name.toLocaleLowerCase('vi-VN') ===
        name.toLocaleLowerCase('vi-VN'),
    )
    if (duplicated) {
      setPresetError('Tên bộ này đã tồn tại.')
      return
    }

    const id = onSavePreset(name, parsedNames)
    setSelectedPresetId(id)
    setNewPresetOpen(false)
    setNewPresetName('')
    setPresetError('')
    setStatus({ tone: 'success', text: `Đã lưu bộ "${name}".` })
  }

  const handleDeletePreset = () => {
    if (!selectedPreset) return

    const confirmed = window.confirm(
      `Xóa bộ "${selectedPreset.name}"? Thao tác này không ảnh hưởng danh sách đang dùng.`,
    )
    if (!confirmed) return

    onDeletePreset(selectedPreset.id)
    setSelectedPresetId('')
    setStatus({ tone: 'success', text: 'Đã xóa bộ danh sách.' })
  }

  const handleDrop = (event: DragEvent<HTMLTextAreaElement>) => {
    event.preventDefault()
    setDragActive(false)
    const file = event.dataTransfer.files?.[0]
    if (file) importFile(file)
  }

  return (
    <div
      className="animate-overlay-in fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 backdrop-blur-sm sm:items-center sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-list-title"
        className="animate-modal-in flex max-h-[94dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-zinc-200 px-5 py-4 sm:px-6">
          <div>
            <h2 id="edit-list-title" className="text-lg font-bold text-slate-900">
              Sửa danh sách
            </h2>
            <p className="mt-0.5 text-sm font-medium text-slate-500">
              Mỗi dòng một tên. Hỗ trợ dán từ Excel, Google Sheets hoặc Zalo.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-zinc-100 hover:text-slate-700"
            aria-label="Đóng"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="thin-scrollbar flex-1 overflow-y-auto px-5 py-4 sm:px-6">
          <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative min-w-0 flex-1">
                <select
                  value={selectedPresetId}
                  onChange={(event) => handleSelectPreset(event.target.value)}
                  className="h-10 w-full cursor-pointer appearance-none rounded-lg border border-zinc-300 bg-white px-3 pr-9 text-sm font-semibold text-slate-700 shadow-sm"
                  aria-label="Chọn bộ danh sách đã lưu"
                >
                  <option value="">Chọn bộ danh sách đã lưu...</option>
                  {presets.map((preset) => (
                    <option key={preset.id} value={preset.id}>
                      {preset.name} ({preset.names.length})
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setNewPresetOpen((current) => !current)
                    setPresetError('')
                    setNewPresetName('')
                  }}
                  disabled={parsedNames.length === 0}
                  className={quickActionClass}
                  title="Lưu danh sách hiện tại thành bộ mới"
                >
                  <BookmarkPlus className="h-4 w-4" />
                  Lưu thành bộ mới
                </button>
                <button
                  type="button"
                  onClick={handleDeletePreset}
                  disabled={!selectedPreset}
                  className={quickActionClass}
                  title="Xóa bộ danh sách đang chọn"
                >
                  <Trash2 className="h-4 w-4" />
                  Xóa bộ
                </button>
              </div>
            </div>

            {newPresetOpen ? (
              <div className="mt-3 flex items-center gap-2">
                <input
                  value={newPresetName}
                  onChange={(event) => {
                    setNewPresetName(event.target.value)
                    setPresetError('')
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault()
                      handleCreatePreset()
                    }
                  }}
                  autoFocus
                  placeholder="Tên bộ danh sách mới"
                  className="h-10 min-w-0 flex-1 rounded-lg border border-zinc-300 bg-white px-3 text-sm font-medium text-slate-800 shadow-sm placeholder:text-slate-400"
                />
                <button
                  type="button"
                  onClick={handleCreatePreset}
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  <Save className="h-4 w-4" />
                  Lưu
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNewPresetOpen(false)
                    setPresetError('')
                  }}
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white hover:text-slate-700"
                  aria-label="Hủy lưu bộ"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : null}

            {presetError ? (
              <p className="mt-2 text-sm font-semibold text-red-600">
                {presetError}
              </p>
            ) : null}
          </div>

          <div className="relative mt-4">
            <textarea
              value={rawText}
              onChange={(event) => {
                setRawText(event.target.value)
                setStatus(null)
              }}
              onDragEnter={(event) => {
                event.preventDefault()
                setDragActive(true)
              }}
              onDragOver={(event) => {
                event.preventDefault()
                setDragActive(true)
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              spellCheck={false}
              placeholder={'Nguyễn Văn A\nTrần Thị B\nLê Văn C'}
              className={`thin-scrollbar min-h-[220px] w-full resize-y rounded-xl border-2 bg-white p-4 text-base leading-7 text-slate-800 shadow-inner outline-none transition placeholder:text-slate-300 ${
                dragActive
                  ? 'border-blue-500 bg-blue-50/40'
                  : 'border-zinc-200 focus:border-blue-500'
              }`}
              aria-label="Danh sách tên, mỗi dòng một tên"
            />

            {dragActive ? (
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center rounded-xl bg-blue-50/85 text-blue-700">
                <Upload className="h-7 w-7" />
                <p className="mt-2 text-sm font-bold">Thả file .txt / .csv vào đây</p>
              </div>
            ) : null}
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-sm">
            <p className="font-semibold text-slate-600">
              Tổng:{' '}
              <span className="text-base font-extrabold text-blue-700">
                {parsedNames.length} tên
              </span>
            </p>

            {duplicateCount > 0 ? (
              <p className="inline-flex items-center gap-1.5 font-semibold text-amber-700">
                <AlertTriangle className="h-4 w-4" />
                Phát hiện {duplicateCount} tên trùng
              </p>
            ) : (
              <p className="inline-flex items-center gap-1.5 font-medium text-slate-400">
                <CheckCircle2 className="h-4 w-4" />
                Không phát hiện tên trùng
              </p>
            )}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
            <button
              type="button"
              onClick={handleDedupe}
              disabled={duplicateCount === 0}
              className={`${quickActionClass} w-full`}
            >
              <Filter className="h-4 w-4" />
              Lọc tên trùng
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`${quickActionClass} w-full`}
            >
              <Upload className="h-4 w-4" />
              Nhập file (.txt / .csv)
            </button>
            <button
              type="button"
              onClick={() => {
                setRawText('')
                setStatus(null)
              }}
              className={`${quickActionClass} w-full`}
            >
              <Eraser className="h-4 w-4" />
              Xóa trắng
            </button>
            <button
              type="button"
              onClick={() => {
                setRawText(namesToText(SAMPLE_NAMES))
                setStatus({
                  tone: 'success',
                  text: 'Đã nạp danh sách mẫu 50 tên tiếng Việt.',
                })
              }}
              className={`${quickActionClass} w-full`}
            >
              <Sparkles className="h-4 w-4" />
              Nạp danh sách mẫu
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.csv,text/plain,text/csv"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0]
                if (file) importFile(file)
                event.target.value = ''
              }}
            />
          </div>

          <p className="mt-3 flex items-start gap-1.5 text-xs font-medium leading-5 text-slate-400">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Tên được tách tự động theo xuống dòng, dấu phẩy, chấm phẩy hoặc tab.
            Kéo thả file .txt / .csv trực tiếp vào khung nhập.
          </p>

          {status ? (
            <div
              role="status"
              className={`mt-3 flex items-start gap-2 rounded-lg border px-3 py-2 text-sm font-semibold ${
                status.tone === 'success'
                  ? 'border-green-200 bg-green-50 text-green-800'
                  : 'border-red-200 bg-red-50 text-red-700'
              }`}
            >
              {status.tone === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              {status.text}
            </div>
          ) : null}
        </div>

        <div className="border-t border-zinc-200 bg-zinc-50 px-5 py-3.5 sm:px-6">
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <label className="flex cursor-pointer select-none items-center gap-2.5 text-sm font-medium text-slate-600">
              <input
                type="checkbox"
                checked={resetAfterSave}
                onChange={(event) => setResetAfterSave(event.target.checked)}
                className="h-4 w-4 accent-blue-600"
              />
              Đặt lại lượt sau khi lưu
            </label>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-500 transition hover:bg-white hover:text-slate-800"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={() => {
                  onSave(parsedNames, resetAfterSave)
                  onClose()
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700"
              >
                <Save className="h-4 w-4" />
                Lưu danh sách
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
