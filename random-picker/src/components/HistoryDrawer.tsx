import {
  Clock,
  Copy,
  Download,
  History,
  ListChecks,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { DrawRound } from '../types'
import {
  copyText,
  downloadCsv,
  formatDateTime,
  roundsToText,
} from '../utils/export'

interface HistoryDrawerProps {
  open: boolean
  rounds: DrawRound[]
  onClose: () => void
}

type CopyState = 'idle' | 'copied' | 'error'

export function HistoryDrawer({ open, rounds, onClose }: HistoryDrawerProps) {
  const [copyState, setCopyState] = useState<CopyState>('idle')
  const resetTimerRef = useRef<number | null>(null)

  const totalPicks = rounds.reduce((total, round) => total + round.names.length, 0)
  const visualRounds = rounds
    .map((round, index) => ({ round, roundNumber: index + 1 }))
    .reverse()

  useEffect(() => {
    if (open) setCopyState('idle')
  }, [open])

  useEffect(() => {
    if (!open) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current)
      }
    }
  }, [])

  if (!open) return null

  const handleCopy = async () => {
    if (rounds.length === 0) return

    const copied = await copyText(roundsToText(rounds))
    setCopyState(copied ? 'copied' : 'error')

    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current)
    }
    resetTimerRef.current = window.setTimeout(() => {
      setCopyState('idle')
    }, 2200)
  }

  return (
    <div
      className="animate-overlay-in fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="history-title"
        className="animate-drawer-in flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-zinc-200 px-5 py-4">
          <div>
            <h2 id="history-title" className="text-lg font-bold text-slate-900">
              Lịch sử lượt quay
            </h2>
            <p className="mt-0.5 text-sm font-medium text-slate-500">
              {rounds.length} lượt · {totalPicks} lượt chọn
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-zinc-100 hover:text-slate-700"
            aria-label="Đóng lịch sử"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-zinc-100 px-5 py-3">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleCopy}
              disabled={rounds.length === 0}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-blue-300 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Copy className="h-4 w-4" />
              {copyState === 'copied'
                ? 'Đã copy!'
                : copyState === 'error'
                  ? 'Copy lỗi'
                  : 'Copy toàn bộ'}
            </button>
            <button
              type="button"
              onClick={() => downloadCsv(rounds)}
              disabled={rounds.length === 0}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-blue-300 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Download className="h-4 w-4" />
              Xuất CSV
            </button>
          </div>
        </div>

        <div className="thin-scrollbar flex-1 overflow-y-auto bg-zinc-50/60 px-4 py-4">
          {visualRounds.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-400">
                <History className="h-7 w-7" />
              </span>
              <h3 className="mt-4 text-base font-bold text-slate-700">
                Chưa có lượt quay nào
              </h3>
              <p className="mt-1.5 max-w-xs text-sm font-medium text-slate-400">
                Kết quả các lượt bốc thăm sẽ được lưu và nhóm theo từng lượt tại
                đây.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {visualRounds.map(({ round, roundNumber }) => (
                <section
                  key={round.id}
                  className="rounded-xl border border-zinc-200 bg-white p-3.5 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-extrabold text-blue-700">
                      Lượt {roundNumber}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400">
                      <Clock className="h-3.5 w-3.5" />
                      {formatDateTime(round.drawnAt)}
                    </span>
                  </div>

                  <ol className="mt-3 space-y-1.5">
                    {round.names.map((name, index) => (
                      <li
                        key={`${round.id}-${index}-${name}`}
                        className="flex items-center gap-2.5 rounded-lg bg-zinc-50 px-3 py-2"
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-white text-[11px] font-bold text-slate-400 ring-1 ring-zinc-200">
                          {index + 1}
                        </span>
                        <span className="text-sm font-semibold text-slate-800">
                          {name}
                        </span>
                      </li>
                    ))}
                  </ol>
                </section>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 border-t border-zinc-200 px-5 py-3 text-xs font-medium text-slate-400">
          <ListChecks className="h-4 w-4 shrink-0" />
          Dữ liệu được lưu tự động trên trình duyệt này.
        </div>
      </aside>
    </div>
  )
}
