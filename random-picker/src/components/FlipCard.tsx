import { CheckCheck, Dices } from 'lucide-react'
import type { StageCard } from '../types'

interface FlipCardProps {
  card: StageCard
  index: number
  cardCount: number
  excludePicked: boolean
}

export function FlipCard({
  card,
  index,
  cardCount,
  excludePicked,
}: FlipCardProps) {
  const cardLabel = `Thẻ ${index + 1}`

  const heightClass =
    cardCount === 1
      ? 'h-[190px] sm:h-[235px] xl:h-[265px]'
      : cardCount === 2
        ? 'h-[168px] sm:h-[225px] xl:h-[245px]'
        : cardCount === 3
          ? 'h-[154px] sm:h-[210px] xl:h-[245px]'
          : 'h-[142px] sm:h-[200px] xl:h-[235px]'

  return (
    <div
      className={`flip-scene w-full ${heightClass}`}
      style={{ animationDelay: `${index * 90}ms` }}
      aria-label={card.flipped ? `${cardLabel}: ${card.name}` : `${cardLabel}: chưa lật`}
    >
      <div
        className={`flip-inner ${card.flipped ? 'is-flipped' : ''}`}
        style={{ transitionDelay: `${card.delay}ms` }}
      >
        {/* Mặt úp */}
        <div
          className="flip-face card-front-pattern border border-zinc-200 shadow-sm"
          aria-hidden={card.flipped}
        >
          <div className="flex h-full flex-col p-3.5 sm:p-5">
            <div className="flex items-start justify-between gap-2 sm:gap-3">
              <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-[11px] font-bold text-slate-500 ring-1 ring-zinc-200/70 sm:px-3 sm:py-1.5 sm:text-sm">
                {cardLabel}
              </span>
              <span
                className="mt-1 h-2.5 w-2.5 rounded-full bg-zinc-300 sm:h-3 sm:w-3"
                aria-hidden="true"
              />
            </div>

            <div className="flex flex-1 flex-col items-center justify-center gap-1.5 text-center sm:gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-100 sm:h-16 sm:w-16 sm:rounded-2xl">
                <Dices className="h-5 w-5 sm:h-8 sm:w-8" strokeWidth={1.8} />
              </span>
              <div>
                <p className="text-base font-bold text-slate-700 sm:text-lg">
                  Sẵn sàng
                </p>
                <p className="mt-0.5 hidden text-sm font-medium text-slate-400 sm:mt-1 sm:block">
                  Bấm quay để lật thẻ
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Mặt ngửa */}
        <div
          className="flip-face flip-face-back border-2 border-blue-600 bg-white shadow-[0_12px_30px_-18px_rgba(37,99,235,0.45)]"
          aria-hidden={!card.flipped}
        >
          <div className="flex h-full flex-col p-3.5 sm:p-6">
            <div className="flex items-start justify-between gap-2 sm:gap-3">
              <span className="rounded-full bg-blue-600 px-2.5 py-1 text-[11px] font-bold text-white sm:px-3 sm:py-1.5 sm:text-sm">
                {cardLabel}
              </span>
              <span
                className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-green-600 shadow-[0_0_0_4px_rgba(22,163,74,0.14)] sm:h-3 sm:w-3"
                title="Đã lật xong"
                aria-label="Đã lật xong"
              />
            </div>

            <div className="flex flex-1 flex-col items-center justify-center px-1 text-center">
              <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-400 sm:text-xs">
                Người được chọn
              </p>
              <p className="mt-1 text-balance break-words text-xl font-extrabold leading-tight text-slate-900 sm:mt-2.5 sm:text-2xl xl:text-[1.75rem]">
                {card.name}
              </p>
            </div>

            {excludePicked ? (
              <p className="flex items-center justify-center gap-1 pt-1.5 text-center text-[10px] font-medium text-slate-400 sm:gap-1.5 sm:pt-3 sm:text-xs">
                <CheckCheck className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                Đã loại khỏi lượt sau
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}
