import {
  CheckCheck,
  Crown,
  Dices,
  Hand,
  Lock,
  Sparkles,
} from 'lucide-react'
import type { KeyboardEvent } from 'react'
import type { DrawPhase, StageCard } from '../types'

interface FlipCardProps {
  card: StageCard
  index: number
  cardCount: number
  excludePicked: boolean
  phase: DrawPhase
  teaserName?: string
  canManualFlip: boolean
  onManualFlip: (cardId: string) => void
}

export function FlipCard({
  card,
  index,
  cardCount,
  excludePicked,
  phase,
  teaserName,
  canManualFlip,
  onManualFlip,
}: FlipCardProps) {
  const cardLabel = `Thẻ #${index + 1}`
  const isShuffling = phase === 'shuffling' && !card.flipped
  const isMultiRow = cardCount >= 4
  const isDenseMobile = cardCount >= 3

  // Chiều cao co giãn theo dvh để 1–5 thẻ luôn vừa khít trong 1 màn hình duy nhất
  const heightClass =
    cardCount === 1
      ? 'h-[clamp(165px,35dvh,270px)]'
      : cardCount === 2
        ? 'h-[clamp(122px,21.5dvh,172px)] sm:h-[clamp(155px,32dvh,248px)]'
        : cardCount === 3
          ? 'h-[clamp(112px,19.5dvh,158px)] sm:h-[clamp(148px,30dvh,238px)]'
          : cardCount === 4
            ? 'h-[clamp(108px,19dvh,154px)] sm:h-[clamp(122px,22.2dvh,194px)]'
            : 'h-[clamp(90px,13.8dvh,126px)] sm:h-[clamp(122px,22.2dvh,194px)]'

  const nameLength = card.name.length
  const nameSizeClass =
    cardCount === 1
      ? nameLength > 22
        ? 'text-xl sm:text-3xl xl:text-4xl'
        : 'text-2xl sm:text-4xl xl:text-[2.5rem]'
      : isMultiRow
        ? nameLength > 20
          ? 'text-xs min-[390px]:text-sm sm:text-base lg:text-xl'
          : 'text-sm sm:text-lg lg:text-2xl'
        : nameLength > 20
          ? 'text-sm sm:text-lg lg:text-xl'
          : 'text-base sm:text-xl lg:text-2xl'

  const padClass = isMultiRow
    ? 'p-2 sm:p-3.5 lg:p-4'
    : isDenseMobile
      ? 'p-2.5 sm:p-4 lg:p-5'
      : 'p-3.5 sm:p-5'

  const handleActivate = () => {
    if (canManualFlip) {
      onManualFlip(card.id)
    }
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!canManualFlip) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onManualFlip(card.id)
    }
  }

  const sceneMotionClass = card.charging
    ? 'card-charging z-20'
    : isShuffling
      ? 'card-shuffling'
      : canManualFlip
        ? 'cursor-pointer transition-transform duration-200 hover:-translate-y-1 active:scale-[0.99]'
        : ''

  return (
    <div
      role={canManualFlip ? 'button' : undefined}
      tabIndex={canManualFlip ? 0 : undefined}
      onClick={handleActivate}
      onKeyDown={handleKeyDown}
      className={`flip-scene relative w-full select-none ${heightClass} ${sceneMotionClass}`}
      style={{ animationDelay: isShuffling ? `${index * 110}ms` : undefined }}
      aria-label={
        card.flipped
          ? `${cardLabel}: ${card.name}`
          : canManualFlip
            ? `${cardLabel}: Chạm để lật mở`
            : `${cardLabel}: chưa lật`
      }
    >
      {card.charging ? <div className="card-charge-ring" aria-hidden="true" /> : null}
      {card.justRevealed ? <div className="card-shockwave" aria-hidden="true" /> : null}

      <div
        className={`flip-inner ${card.flipped ? 'is-flipped' : ''}`}
        style={{ transitionDelay: `${card.delay}ms` }}
      >
        {/* ==================== MẶT ÚP (BÍ ẨN) ==================== */}
        <div
          className={`flip-face card-vault-surface rounded-2xl border shadow-lg transition-colors sm:rounded-3xl ${
            card.charging
              ? 'border-amber-300'
              : canManualFlip
                ? 'border-amber-400/70 shadow-[0_14px_30px_-16px_rgba(245,158,11,0.55)] hover:border-amber-300'
                : card.locked
                  ? 'border-blue-400/50'
                  : 'border-slate-700/80'
          }`}
          aria-hidden={card.flipped}
        >
          <div
            className="card-vault-grid pointer-events-none absolute inset-0"
            aria-hidden="true"
          />

          <div
            className="pointer-events-none absolute inset-2 hidden rounded-2xl border border-white/10 sm:inset-2.5 sm:block"
            aria-hidden="true"
          />

          {isShuffling || card.charging ? (
            <div className="card-shimmer-beam" aria-hidden="true" />
          ) : null}

          <div className={`relative flex h-full flex-col justify-between ${padClass}`}>
            {/* Header mặt úp */}
            <div className="flex items-center justify-between gap-1.5">
              <span className="inline-flex items-center rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold tracking-wide text-slate-200 ring-1 ring-white/15 backdrop-blur-xs sm:px-2.5 sm:py-1 sm:text-xs">
                {cardLabel}
              </span>

              {card.charging ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-amber-300 ring-1 ring-amber-300/40 sm:text-[11px]">
                  <Sparkles className="h-2.5 w-2.5 animate-spin sm:h-3 sm:w-3" />
                  Sắp mở
                </span>
              ) : card.locked ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/20 px-2 py-0.5 text-[9px] font-bold text-blue-200 ring-1 ring-blue-400/30 sm:text-[11px]">
                  <Lock className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                  <span className="hidden min-[380px]:inline">Đã khóa</span>
                </span>
              ) : (
                <span
                  className="h-2 w-2 rounded-full bg-slate-500/70 ring-2 ring-white/5 sm:h-2.5 sm:w-2.5"
                  aria-hidden="true"
                />
              )}
            </div>

            {/* Trung tâm mặt úp theo từng giai đoạn */}
            <div className="my-auto flex flex-col items-center justify-center px-1 text-center">
              {isShuffling ? (
                <div className="w-full max-w-[230px]">
                  <p className="hidden text-[10px] font-bold uppercase tracking-[0.18em] text-blue-300/90 sm:block">
                    Đang xáo trộn...
                  </p>
                  <div className="overflow-hidden rounded-lg border border-blue-400/30 bg-slate-950/65 px-2.5 py-1 shadow-inner sm:mt-1.5 sm:rounded-xl sm:px-3 sm:py-1.5">
                    <p className="truncate text-xs font-extrabold tracking-tight text-amber-200/95 blur-[0.35px] sm:text-sm">
                      {teaserName || '...'}
                    </p>
                  </div>
                </div>
              ) : card.charging ? (
                <>
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 to-amber-500 text-slate-950 shadow-[0_0_20px_rgba(251,191,36,0.75)] sm:h-11 sm:w-11 sm:rounded-2xl">
                    <Sparkles className="h-4 w-4 animate-pulse sm:h-6 sm:w-6" />
                  </span>
                  <p className="mt-1 text-[11px] font-extrabold uppercase tracking-wider text-amber-200 sm:mt-2 sm:text-sm">
                    Ai sẽ xuất hiện?
                  </p>
                </>
              ) : canManualFlip ? (
                <>
                  <span
                    className={`${cardCount === 5 ? 'hidden sm:flex' : 'flex'} h-8 w-8 items-center justify-center rounded-xl bg-amber-400/20 text-amber-300 ring-1 ring-amber-300/50 sm:h-11 sm:w-11 sm:rounded-2xl`}
                  >
                    <Hand className="h-4 w-4 animate-bounce sm:h-5 sm:w-5" />
                  </span>
                  <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-slate-950 shadow-sm sm:mt-2 sm:px-3.5 sm:py-1 sm:text-xs">
                    Chạm để mở
                  </span>
                </>
              ) : card.locked ? (
                <>
                  <span
                    className={`${cardCount === 5 ? 'hidden sm:flex' : 'flex'} h-8 w-8 items-center justify-center rounded-xl bg-blue-500/20 text-blue-300 ring-1 ring-blue-400/40 sm:h-11 sm:w-11 sm:rounded-2xl`}
                  >
                    <Lock className="h-4 w-4 sm:h-5 sm:w-5" />
                  </span>
                  <p className="mt-1 text-xs font-bold text-blue-100 sm:mt-2 sm:text-sm">
                    Chờ đến lượt...
                  </p>
                </>
              ) : (
                <>
                  <span
                    className={`${cardCount === 5 ? 'hidden sm:flex' : 'flex'} h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-blue-300 ring-1 ring-white/15 sm:h-11 sm:w-11 sm:rounded-2xl`}
                  >
                    <Dices className="h-4 w-4 sm:h-6 sm:w-6" strokeWidth={1.8} />
                  </span>
                  <p className="mt-1 text-xs font-bold text-white/90 sm:mt-2 sm:text-sm">
                    Thẻ bí ẩn
                  </p>
                </>
              )}
            </div>

            {/* Footer trang trí nhỏ - ẩn trên mobile khi nhiều thẻ để tiết kiệm chiều cao */}
            <div
              className={`${isDenseMobile ? 'hidden sm:flex' : 'flex'} items-center justify-center gap-1.5 opacity-55`}
            >
              <span className="h-1 w-1 rounded-full bg-amber-300" />
              <span className="h-1 w-5 rounded-full bg-white/30" />
              <span className="h-1 w-1 rounded-full bg-blue-300" />
            </div>
          </div>
        </div>

        {/* ==================== MẶT NGỬA (KẾT QUẢ) ==================== */}
        <div
          className="flip-face flip-face-back card-winner-surface rounded-2xl border-2 border-blue-600 shadow-[0_14px_32px_-14px_rgba(37,99,235,0.42)] sm:rounded-3xl"
          aria-hidden={!card.flipped}
        >
          <div
            className="h-1 w-full bg-gradient-to-r from-blue-600 via-amber-400 to-indigo-600 sm:h-1.5"
            aria-hidden="true"
          />

          {card.justRevealed ? (
            <div className="card-reveal-gloss" aria-hidden="true" />
          ) : null}

          <div
            className={`flex h-[calc(100%-4px)] flex-col justify-between sm:h-[calc(100%-6px)] ${padClass}`}
          >
            <div className="flex items-center justify-between gap-1.5">
              <span className="inline-flex items-center rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-extrabold text-white shadow-2xs sm:px-2.5 sm:py-1 sm:text-xs">
                {cardLabel}
              </span>
              <span
                className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[9px] font-extrabold text-amber-700 ring-1 ring-amber-200 sm:px-2.5 sm:text-[11px]"
                title="Người may mắn"
              >
                <Crown className="h-2.5 w-2.5 text-amber-500 sm:h-3 sm:w-3" />
                <span className="hidden min-[370px]:inline">May mắn</span>
              </span>
            </div>

            <div className="my-auto flex flex-col items-center justify-center px-1 text-center">
              <p
                className={`${cardCount === 5 ? 'hidden sm:block' : 'block'} text-[9px] font-bold uppercase tracking-[0.16em] text-blue-600/80 sm:text-[11px]`}
              >
                Xin chúc mừng
              </p>
              <p
                className={`mt-0.5 line-clamp-2 text-balance break-words font-black leading-snug tracking-tight text-slate-900 sm:mt-1 ${nameSizeClass}`}
              >
                {card.name}
              </p>
            </div>

            <div
              className={`${isDenseMobile ? 'hidden sm:flex' : 'flex'} items-center justify-center gap-1 text-center text-[10px] font-semibold sm:text-[11px]`}
            >
              {excludePicked ? (
                <span className="inline-flex items-center gap-1 text-emerald-700/85">
                  <CheckCheck className="h-3 w-3 text-emerald-600 sm:h-3.5 sm:w-3.5" />
                  Đã lưu & loại khỏi lượt sau
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-slate-400">
                  <Sparkles className="h-3 w-3 text-amber-500" />
                  Ngẫu nhiên công bằng
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
