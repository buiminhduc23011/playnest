import { UserPlus } from 'lucide-react'
import type { StageCard } from '../types'
import { FlipCard } from './FlipCard'

interface CardStageProps {
  cards: StageCard[]
  excludePicked: boolean
  isSpinning: boolean
  isEmptyList: boolean
  onOpenEdit: () => void
}

export function CardStage({
  cards,
  excludePicked,
  isSpinning,
  isEmptyList,
  onOpenEdit,
}: CardStageProps) {
  if (isEmptyList) {
    return (
      <div className="mx-auto flex w-full max-w-xl flex-col items-center rounded-3xl border-2 border-dashed border-zinc-300 bg-white/70 px-6 py-14 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <UserPlus className="h-7 w-7" />
        </span>
        <h2 className="mt-4 text-xl font-bold text-slate-900">
          Danh sách đang trống
        </h2>
        <p className="mt-1.5 max-w-sm text-sm font-medium text-slate-500">
          Thêm tên người tham gia để bắt đầu bốc thăm.
        </p>
        <button
          type="button"
          onClick={onOpenEdit}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          <UserPlus className="h-4 w-4" />
          Thêm danh sách
        </button>
      </div>
    )
  }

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
        ? 'w-full sm:w-[calc(50%-0.625rem)]'
        : 'w-full sm:w-[calc(50%-0.625rem)] md:w-[calc(33.333%-0.834rem)]'

  return (
    <section
      aria-label="Khu vực thẻ lật"
      aria-live="polite"
      className={`relative ${isSpinning ? 'stage-spinning' : ''}`}
    >
      {isSpinning ? <div className="stage-aura" aria-hidden="true" /> : null}
      <div
        className={`relative mx-auto flex w-full flex-wrap justify-center gap-3 sm:gap-5 ${containerWidth}`}
      >
        {cards.map((card, index) => (
          <div key={card.id} className={itemWidth}>
            <FlipCard
              card={card}
              index={index}
              cardCount={cards.length}
              excludePicked={excludePicked}
            />
          </div>
        ))}
      </div>
    </section>
  )
}
