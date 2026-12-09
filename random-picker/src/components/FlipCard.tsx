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

  const heightClass =
    cardCount === 1
      ? 'h-[220px] sm:h-[275px] xl:h-[310px]'
      : cardCount === 2
        ? 'h-[188px] sm:h-[250px] xl:h-[280px]'
        : cardCount === 3
          ? 'h-[172px] sm:h-[232px] xl:h-[265px]'
          : 'h-[158px] sm:h-[215px] xl:h-[248px]'

  const nameLength = card.name.length
  const nameSizeClass =
    cardCount === 1
      ? nameLength > 22
        ? 'text-2xl sm:text-3xl xl:text-4xl'
        : 'text-2xl sm:text-4xl xl:text-[2.65rem]'
      : nameLength > 20
        ? 'text-lg sm:text-xl xl:text-2xl'
        : 'text-xl sm:text-2xl xl:text-[1.8rem]'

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
        ? 'cursor-pointer transition-transform duration-200 hover:-translate-y-1.5 active:scale-[0.99]'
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
          className={`flip-face card-vault-surface border shadow-xl transition-colors ${
            card.charging
              ? 'border-amber-300'
              : canManualFlip
                ? 'border-amber-400/70 shadow-[0_18px_38px_-18px_rgba(245,158,11,0.55)] hover:border-amber-300'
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

          {/* Khung viền trang trí bên trong lá bài */}
          <div
            className="pointer-events-none absolute inset-2.5 rounded-2xl border border-white/10 sm:inset-3"
            aria-hidden="true"
          />

          {isShuffling || card.charging ? (
            <div className="card-shimmer-beam" aria-hidden="true" />
          ) : null}

          <div className="relative flex h-full flex-col justify-between p-3.5 sm:p-5">
            {/* Header mặt úp */}
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold tracking-wide text-slate-200 ring-1 ring-white/15 backdrop-blur-xs sm:px-3 sm:py-1 sm:text-xs">
                {cardLabel}
              </span>

              {card.charging ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-300 ring-1 ring-amber-300/40 sm:text-xs">
                  <Sparkles className="h-3 w-3 animate-spin" />
                  Sắp mở!
                </span>
              ) : card.locked ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/20 px-2.5 py-0.5 text-[10px] font-bold text-blue-200 ring-1 ring-blue-400/30 sm:text-xs">
                  <Lock className="h-3 w-3" />
                  Đã khóa
                </span>
              ) : (
                <span
                  className="h-2.5 w-2.5 rounded-full bg-slate-500/70 ring-4 ring-white/5"
                  aria-hidden="true"
                />
              )}
            </div>

            {/* Trung tâm mặt úp theo từng giai đoạn */}
            <div className="my-auto flex flex-col items-center justify-center px-2 text-center">
              {isShuffling ? (
                <div className="w-full max-w-[250px]">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-300/90 sm:text-xs">
                    Đang xáo trộn...
                  </p>
                  <div className="mt-2 overflow-hidden rounded-xl border border-blue-400/30 bg-slate-950/65 px-3 py-2 shadow-inner sm:py-2.5">
                    <p className="truncate text-sm font-extrabold tracking-tight text-amber-200/95 blur-[0.35px] sm:text-base">
                      {teaserName || '...'}
                    </p>
                  </div>
                </div>
              ) : card.charging ? (
                <>
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 to-amber-500 text-slate-950 shadow-[0_0_25px_rgba(251,191,36,0.75)] sm:h-16 sm:w-16">
                    <Sparkles className="h-6 w-6 animate-pulse sm:h-8 sm:w-8" />
                  </span>
                  <p className="mt-2.5 text-sm font-extrabold uppercase tracking-[0.14em] text-amber-200 sm:mt-3 sm:text-base">
                    Ai sẽ xuất hiện?
                  </p>
                </>
              ) : canManualFlip ? (
                <>
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-300 ring-1 ring-amber-300/50 transition group-hover:scale-110 sm:h-14 sm:w-14">
                    <Hand className="h-5 w-5 animate-bounce sm:h-7 sm:w-7" />
                  </span>
                  <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 px-3.5 py-1 text-xs font-black uppercase tracking-wider text-slate-950 shadow-md sm:mt-3 sm:px-4 sm:py-1.5 sm:text-xs">
                    Chạm để mở thẻ
                  </span>
                </>
              ) : card.locked ? (
                <>
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-500/20 text-blue-300 ring-1 ring-blue-400/40 sm:h-14 sm:w-14">
                    <Lock className="h-5 w-5 sm:h-7 sm:w-7" />
                  </span>
                  <p className="mt-2 text-sm font-bold text-blue-100 sm:mt-2.5 sm:text-base">
                    Chờ đến lượt mở...
                  </p>
                </>
              ) : (
                <>
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-blue-300 ring-1 ring-white/15 sm:h-15 sm:w-15">
                    <Dices className="h-5 w-5 sm:h-8 sm:w-8" strokeWidth={1.8} />
                  </span>
                  <p className="mt-2 text-sm font-bold text-white/90 sm:mt-3 sm:text-base">
                    Thẻ bí ẩn
                  </p>
                  <p className="mt-0.5 hidden text-xs font-medium text-slate-400 sm:block">
                    Bấm quay để xáo & lật mở
                  </p>
                </>
              )}
            </div>

            {/* Footer trang trí nhỏ */}
            <div className="flex items-center justify-center gap-1.5 opacity-55">
              <span className="h-1 w-1 rounded-full bg-amber-300" />
              <span className="h-1 w-6 rounded-full bg-white/30" />
              <span className="h-1 w-1 rounded-full bg-blue-300" />
            </div>
          </div>
        </div>

        {/* ==================== MẶT NGỬA (KẾT QUẢ) ==================== */}
        <div
          className="flip-face flip-face-back card-winner-surface border-2 border-blue-600 shadow-[0_18px_40px_-16px_rgba(37,99,235,0.45)]"
          aria-hidden={!card.flipped}
        >
          {/* Dải màu rực rỡ trên đỉnh thẻ */}
          <div
            className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-amber-400 to-indigo-600"
            aria-hidden="true"
          />

          {card.justRevealed ? (
            <div className="card-reveal-gloss" aria-hidden="true" />
          ) : null}

          <div className="flex h-[calc(100%-6px)] flex-col justify-between p-3.5 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-2.5 py-1 text-[11px] font-extrabold text-white shadow-xs sm:px-3 sm:py-1 sm:text-xs">
                {cardLabel}
              </span>
              <span
                className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-extrabold text-amber-700 ring-1 ring-amber-200 sm:text-xs"
                title="Người may mắn"
              >
                <Crown className="h-3 w-3 text-amber-500 sm:h-3.5 sm:w-3.5" />
                May mắn
              </span>
            </div>

            <div className="my-auto flex flex-col items-center justify-center px-1.5 text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-600/80 sm:text-xs">
                Xin chúc mừng
              </p>
              <p
                className={`mt-1.5 text-balance break-words font-black leading-tight tracking-tight text-slate-900 sm:mt-2 ${nameSizeClass}`}
              >
                {card.name}
              </p>
            </div>

            {excludePicked ? (
              <p className="flex items-center justify-center gap-1 text-center text-[10px] font-semibold text-emerald-700/85 sm:gap-1.5 sm:text-xs">
                <CheckCheck className="h-3.5 w-3.5 text-emerald-600" />
                Đã lưu & loại khỏi lượt sau
              </p>
            ) : (
              <div className="flex items-center justify-center gap-1 text-[10px] font-semibold text-slate-400 sm:text-xs">
                <Sparkles className="h-3 w-3 text-amber-500" />
                Kết quả ngẫu nhiên công bằng
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
