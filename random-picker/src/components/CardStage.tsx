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
      <div className="mx-auto flex w-full max-w-xl flex-col items-center rounded-3xl border-2 border-dashed border-slate-300 bg-white/85 px-6 py-14 text-center shadow-sm backdrop-blur-xs">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 ring-1 ring-blue-100">
          <UserPlus className="h-7 w-7" />
        </span>
        <h2 className="mt-4 text-xl font-extrabold text-slate-900">
          Danh sách đang trống
        </h2>
        <p className="mt-1.5 max-w-sm text-sm font-medium text-slate-500">
          Thêm tên người tham gia hoặc nạp danh sách mẫu để bắt đầu màn lật thẻ kịch tính.
        </p>
        <button
          type="button"
          onClick={onOpenEdit}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700"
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
      ? 'max-w-md'
      : cards.length === 2
        ? 'max-w-3xl'
        : 'max-w-6xl'

  const itemWidth =
    cards.length === 1
      ? 'w-full'
      : cards.length === 2
        ? 'w-full sm:w-[calc(50%-0.75rem)]'
        : 'w-full sm:w-[calc(50%-0.75rem)] md:w-[calc(33.333%-0.95rem)]'

  return (
    <section
      aria-label="Khu vực thẻ lật"
      aria-live="polite"
      className="relative"
    >
      {isDramaticActive ? <div className="stage-aura" aria-hidden="true" /> : null}

      {/* Thanh trạng thái diễn biến trực tiếp phía trên sân khấu */}
      <div className="relative mb-4 flex min-h-10 flex-wrap items-center justify-center gap-2 sm:mb-6">
        {phase === 'shuffling' ? (
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/40 bg-slate-900/90 px-4 py-1.5 text-xs font-bold text-blue-200 shadow-lg backdrop-blur-md sm:text-sm">
            <Shuffle className="h-4 w-4 animate-spin text-amber-300" />
            Đang xáo trộn ngẫu nhiên danh sách...
          </div>
        ) : phase === 'locking' ? (
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/50 bg-slate-900/95 px-4 py-1.5 text-xs font-extrabold text-amber-200 shadow-lg backdrop-blur-md sm:text-sm">
            <Lock className="h-4 w-4 animate-bounce text-amber-300" />
            Đã khóa mục tiêu! Chuẩn bị lật mở...
          </div>
        ) : phase === 'revealing' ? (
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/60 bg-slate-900/95 px-4 py-1.5 text-xs font-extrabold text-white shadow-lg backdrop-blur-md sm:text-sm">
            <Flame className="h-4 w-4 animate-pulse text-amber-400" />
            Đang mở Thẻ #{Math.min(cards.length, activeRevealIndex + 1)} / {cards.length}...
          </div>
        ) : phase === 'awaiting-manual' ? (
          <div className="flex flex-wrap items-center justify-center gap-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/50 bg-slate-900/90 px-4 py-1.5 text-xs font-bold text-amber-200 shadow-lg backdrop-blur-md sm:text-sm">
              <Hand className="h-4 w-4 text-amber-300" />
              Chạm vào từng thẻ để mở ({cards.length - unflippedCount}/{cards.length} đã mở)
            </div>
            {unflippedCount > 0 ? (
              <button
                type="button"
                disabled={anyCharging}
                onClick={onRevealAllManual}
                className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3.5 py-1.5 text-xs font-black text-slate-950 shadow-md transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
              >
                <Eye className="h-3.5 w-3.5" />
                Lật hết ({unflippedCount})
              </button>
            ) : null}
          </div>
        ) : phase === 'revealed' ? (
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/95 px-4 py-1.5 text-xs font-extrabold text-emerald-800 shadow-xs sm:text-sm">
            <PartyPopper className="h-4 w-4 text-emerald-600" />
            Hoàn tất lượt bốc thăm!
          </div>
        ) : (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/80 px-3.5 py-1 text-xs font-semibold text-slate-500 shadow-2xs backdrop-blur-xs">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            Sẵn sàng bốc thăm công bằng · Nhấn <kbd className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-bold text-slate-700 ring-1 ring-slate-200">Space</kbd> để quay nhanh
          </div>
        )}
      </div>

      <div
        className={`relative mx-auto flex w-full flex-wrap justify-center gap-3.5 sm:gap-5 ${containerWidth}`}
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
