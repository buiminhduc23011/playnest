import {
  Eye,
  Flame,
  Hand,
  Lock,
  PartyPopper,
  Shuffle,
  Sparkles,
  UserPlus,
} from 'lucide-react'
import type { DrawPhase, StageCard } from '../types'
import { FlipCard } from './FlipCard'

interface CardStageProps {
  cards: StageCard[]
  excludePicked: boolean
  phase: DrawPhase
  teaserNames: string[]
  activeRevealIndex: number
  isEmptyList: boolean
  onOpenEdit: () => void
  onManualFlipCard: (cardId: string) => void
  onRevealAllManual: () => void
}

export function CardStage({
  cards,
  excludePicked,
  phase,
  teaserNames,
  activeRevealIndex,
  isEmptyList,
  onOpenEdit,
  onManualFlipCard,
  onRevealAllManual,
}: CardStageProps) {
  if (isEmptyList) {
    return (
      <div className="mx-auto flex w-full max-w-lg flex-col items-center rounded-3xl border-2 border-dashed border-slate-300 bg-white/85 px-6 py-10 text-center shadow-sm backdrop-blur-xs">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 ring-1 ring-blue-100">
          <UserPlus className="h-6 w-6" />
        </span>
        <h2 className="mt-3 text-lg font-extrabold text-slate-900 sm:text-xl">
          Danh sách đang trống
        </h2>
        <p className="mt-1 max-w-sm text-xs font-medium text-slate-500 sm:text-sm">
          Thêm tên người tham gia hoặc nạp danh sách mẫu để bắt đầu màn lật thẻ kịch tính.
        </p>
        <button
          type="button"
          onClick={onOpenEdit}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700"
        >
          <UserPlus className="h-4 w-4" />
          Thêm danh sách ngay
        </button>
      </div>
    )
  }

  const isDramaticActive =
    phase === 'shuffling' ||
    phase === 'locking' ||
    phase === 'revealing' ||
    phase === 'awaiting-manual'

  const unflippedCount = cards.filter((card) => !card.flipped).length
  const anyCharging = cards.some((card) => card.charging)

  const containerWidth =
    cards.length === 1
      ? 'max-w-sm sm:max-w-md'
      : cards.length === 2
        ? 'max-w-md sm:max-w-3xl'
        : cards.length === 4
          ? 'max-w-lg sm:max-w-3xl xl:max-w-4xl'
          : 'max-w-lg sm:max-w-5xl'

  const itemWidth =
    cards.length === 1
      ? 'w-full'
      : cards.length === 2
        ? 'w-full sm:w-[calc(50%-0.5rem)]'
        : cards.length === 4
          ? 'w-[calc(50%-0.375rem)] sm:w-[calc(50%-0.5rem)]'
          : 'w-[calc(50%-0.375rem)] sm:w-[calc(33.333%-0.67rem)]'

  return (
    <section
      aria-label="Khu vực thẻ lật"
      aria-live="polite"
      className="relative flex w-full flex-col items-center justify-center"
    >
      {isDramaticActive ? <div className="stage-aura" aria-hidden="true" /> : null}

      {/* Thanh trạng thái diễn biến trực tiếp phía trên sân khấu */}
      <div className="relative mb-2 flex min-h-7 shrink-0 flex-wrap items-center justify-center gap-1.5 sm:mb-3 sm:min-h-8">
        {phase === 'shuffling' ? (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/40 bg-slate-900/90 px-3.5 py-1 text-xs font-bold text-blue-200 shadow-md backdrop-blur-md">
            <Shuffle className="h-3.5 w-3.5 animate-spin text-amber-300" />
            Đang xáo trộn ngẫu nhiên danh sách...
          </div>
        ) : phase === 'locking' ? (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/50 bg-slate-900/95 px-3.5 py-1 text-xs font-extrabold text-amber-200 shadow-md backdrop-blur-md">
            <Lock className="h-3.5 w-3.5 animate-bounce text-amber-300" />
            Đã khóa mục tiêu! Chuẩn bị lật mở...
          </div>
        ) : phase === 'revealing' ? (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/60 bg-slate-900/95 px-3.5 py-1 text-xs font-extrabold text-white shadow-md backdrop-blur-md">
            <Flame className="h-3.5 w-3.5 animate-pulse text-amber-400" />
            Đang mở Thẻ #{Math.min(cards.length, activeRevealIndex + 1)} / {cards.length}...
          </div>
        ) : phase === 'awaiting-manual' ? (
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/50 bg-slate-900/90 px-3 py-1 text-xs font-bold text-amber-200 shadow-md backdrop-blur-md">
              <Hand className="h-3.5 w-3.5 text-amber-300" />
              Chạm từng thẻ để mở ({cards.length - unflippedCount}/{cards.length})
            </div>
            {unflippedCount > 0 ? (
              <button
                type="button"
                disabled={anyCharging}
                onClick={onRevealAllManual}
                className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1 text-xs font-black text-slate-950 shadow-sm transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Eye className="h-3.5 w-3.5" />
                Lật hết ({unflippedCount})
              </button>
            ) : null}
          </div>
        ) : phase === 'revealed' ? (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/95 px-3.5 py-1 text-xs font-extrabold text-emerald-800 shadow-2xs">
            <PartyPopper className="h-3.5 w-3.5 text-emerald-600" />
            Hoàn tất lượt bốc thăm!
          </div>
        ) : (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/80 px-3 py-1 text-[11px] font-semibold text-slate-500 shadow-2xs backdrop-blur-xs sm:text-xs">
            <Sparkles className="h-3 w-3 text-amber-500 sm:h-3.5 sm:w-3.5" />
            <span>Sẵn sàng bốc thăm công bằng</span>
            <span className="hidden sm:inline">
              · Nhấn{' '}
              <kbd className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-700 ring-1 ring-slate-200">
                Space
              </kbd>{' '}
              để quay nhanh
            </span>
          </div>
        )}
      </div>

      <div
        className={`relative mx-auto flex w-full flex-wrap justify-center gap-2 sm:gap-3.5 ${containerWidth}`}
      >
        {cards.map((card, index) => (
          <div key={card.id} className={itemWidth}>
            <FlipCard
              card={card}
              index={index}
              cardCount={cards.length}
              excludePicked={excludePicked}
              phase={phase}
              teaserName={teaserNames[index]}
              canManualFlip={
                phase === 'awaiting-manual' && !card.flipped && !anyCharging
              }
              onManualFlip={onManualFlipCard}
            />
          </div>
        ))}
      </div>
    </section>
  )
}
