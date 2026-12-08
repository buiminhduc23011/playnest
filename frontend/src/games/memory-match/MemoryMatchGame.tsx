import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, RotateCcw, Sparkles } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { useKidStore } from '../../store/useKidStore';
import { useSoundEffects } from '../../hooks/useSoundEffects';
import { ToyButton } from '../../components/ui/ToyButton';
import { VictoryModal } from '../../components/ui/VictoryModal';

type Difficulty = 'easy' | 'medium' | 'hard';
type ThemeKey = 'princess' | 'fruits' | 'animals' | 'space';

interface CardItem {
  uid: string;
  emoji: string;
  isFlipped: boolean;
  isMatched: boolean;
}

const THEMES: Record<
  ThemeKey,
  { label: string; icon: string; items: string[] }
> = {
  princess: {
    label: 'Công chúa',
    icon: '👑',
    items: ['🥭', '👑', '🦄', '🧚‍♀️', '🎀', '🌸', '🍭', '🦋', '💖', '🩰'],
  },
  fruits: {
    label: 'Trái cây',
    icon: '🥭',
    items: ['🥭', '🍓', '🍑', '🍒', '🍍', '🍉', '🍇', '🥝', '🍎', '🍌'],
  },
  animals: {
    label: 'Thú cưng',
    icon: '🐰',
    items: ['🐰', '🐱', '🐶', '🐼', '🦊', '🦁', '🐸', '🐵', '🐧', '🦄'],
  },
  space: {
    label: 'Vũ trụ',
    icon: '🚀',
    items: ['🚀', '🪐', '🌍', '🌕', '⭐', '☄️', '🛸', '👩‍🚀', '🌞', '🌈'],
  },
};

const DIFFICULTIES: Record<
  Difficulty,
  { label: string; pairs: number; colsClass: string; baseStars: number }
> = {
  easy: {
    label: 'Dễ (3×4)',
    pairs: 6,
    colsClass: 'grid-cols-4',
    baseStars: 15,
  },
  medium: {
    label: 'Vừa (4×4)',
    pairs: 8,
    colsClass: 'grid-cols-4',
    baseStars: 25,
  },
  hard: {
    label: 'Khó (4×5)',
    pairs: 10,
    colsClass: 'grid-cols-5',
    baseStars: 35,
  },
};

export const MemoryMatchGame: React.FC = () => {
  const {
    activeProfile,
    updateStars,
    addLocalStars,
    recordGamePlay,
    setRoute,
  } = useKidStore();
  const { playClick, playCorrect, playWrong } = useSoundEffects();
  const queryClient = useQueryClient();

  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [theme, setTheme] = useState<ThemeKey>('princess');
  const [cards, setCards] = useState<CardItem[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [isLocked, setIsLocked] = useState(false);
  const flipTimer = useRef<number | undefined>(undefined);

  const [moves, setMoves] = useState(0);
  const [combo, setCombo] = useState(0);
  const [score, setScore] = useState(0);
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [victoryInfo, setVictoryInfo] = useState<{
    open: boolean;
    score: number;
    stars: number;
  }>({ open: false, score: 0, stars: 0 });

  const initGame = useCallback((diff: Difficulty, th: ThemeKey) => {
    window.clearTimeout(flipTimer.current);
    const pairCount = DIFFICULTIES[diff].pairs;
    const pool = THEMES[th].items.slice(0, pairCount);
    const deck = [...pool, ...pool]
      .sort(() => Math.random() - 0.5)
      .map((emoji, idx) => ({
        uid: `${emoji}-${idx}-${Math.random()}`,
        emoji,
        isFlipped: false,
        isMatched: false,
      }));

    setCards(deck);
    setFlippedIndices([]);
    setIsLocked(false);
    setMoves(0);
    setCombo(0);
    setScore(0);
    setStartTime(Date.now());
    setVictoryInfo({ open: false, score: 0, stars: 0 });
  }, []);

  useEffect(() => {
    initGame(difficulty, theme);
    return () => window.clearTimeout(flipTimer.current);
  }, [difficulty, theme, initGame]);

  const handleCardClick = (index: number) => {
    if (isLocked) return;
    const clicked = cards[index];
    if (!clicked || clicked.isFlipped || clicked.isMatched) return;

    playClick();
    const updated = cards.map((c, i) =>
      i === index ? { ...c, isFlipped: true } : c
    );
    setCards(updated);

    const nextFlipped = [...flippedIndices, index];
    setFlippedIndices(nextFlipped);

    if (nextFlipped.length === 2) {
      setIsLocked(true);
      const nextMoves = moves + 1;
      setMoves(nextMoves);

      const [firstIdx, secondIdx] = nextFlipped;
      const firstCard = updated[firstIdx];
      const secondCard = updated[secondIdx];

      if (firstCard.emoji === secondCard.emoji) {
        const nextCombo = combo + 1;
        const gained = 100 + nextCombo * 25;
        const nextScore = score + gained;

        flipTimer.current = window.setTimeout(() => {
          playCorrect();
          const matchedDeck = updated.map((c, i) =>
            i === firstIdx || i === secondIdx ? { ...c, isMatched: true } : c
          );
          setCards(matchedDeck);
          setCombo(nextCombo);
          setScore(nextScore);
          setFlippedIndices([]);
          setIsLocked(false);

          if (matchedDeck.every((c) => c.isMatched)) {
            const duration = Math.max(
              1,
              Math.round((Date.now() - startTime) / 1000)
            );
            const efficiencyBonus = Math.max(
              0,
              (DIFFICULTIES[difficulty].pairs * 2 - nextMoves) * 20
            );
            const finalScore = nextScore + efficiencyBonus;
            const stars =
              DIFFICULTIES[difficulty].baseStars +
              (efficiencyBonus > 60 ? 10 : 0);

            setScore(finalScore);
            setVictoryInfo({ open: true, score: finalScore, stars });
            recordGamePlay('MemoryMatch');

            if (activeProfile) {
              api
                .submitGameResult({
                  kidProfileId: activeProfile.id,
                  gameType: 'MemoryMatch',
                  score: finalScore,
                  starsEarned: stars,
                  durationSeconds: duration,
                })
                .then((res) => {
                  updateStars(res.newTotalStars);
                  queryClient.invalidateQueries({ queryKey: ['profiles'] });
                  queryClient.invalidateQueries({ queryKey: ['leaderboard'] });
                })
                .catch(() => {
                  addLocalStars(stars);
                });
            }
          }
        }, 520);
      } else {
        flipTimer.current = window.setTimeout(() => {
          playWrong();
          setCards((prev) =>
            prev.map((c, i) =>
              i === firstIdx || i === secondIdx ? { ...c, isFlipped: false } : c
            )
          );
          setCombo(0);
          setFlippedIndices([]);
          setIsLocked(false);
        }, 1800);
      }
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-3 sm:px-4 py-4 sm:py-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-800">
            🃏 Lật thẻ trí nhớ
          </h1>
          <p className="text-sm sm:text-base font-bold text-slate-500">
            Chạm hai thẻ để tìm hình giống nhau.
          </p>
        </div>

        <ToyButton
          color="pink"
          size="sm"
          onClick={() => initGame(difficulty, theme)}
        >
          <RotateCcw className="h-4 w-4" />
          Ván mới
        </ToyButton>
      </div>

      {/* Responsive Controls */}
      <div className="mb-3 flex gap-2 lg:hidden">
        <select className="game-select" aria-label="Độ khó" value={difficulty} onChange={e => setDifficulty(e.target.value as Difficulty)}>
          {Object.entries(DIFFICULTIES).map(([d, value]) => <option key={d} value={d}>{value.label}</option>)}
        </select>
        <select className="game-select" aria-label="Chủ đề thẻ" value={theme} onChange={e => setTheme(e.target.value as ThemeKey)}>
          {Object.entries(THEMES).map(([t, value]) => <option key={t} value={t}>{value.icon} {value.label}</option>)}
        </select>
      </div>
      <div className="mb-4 hidden lg:flex lg:flex-wrap items-center justify-between gap-2.5 rounded-3xl bg-white p-4 shadow-md border-2 border-pink-100">
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {(Object.keys(DIFFICULTIES) as Difficulty[]).map((d) => (
            <ToyButton
              key={d}
              size="sm"
              color={difficulty === d ? 'pink' : 'white'}
              onClick={() => setDifficulty(d)}
              className="shrink-0"
            >
              {DIFFICULTIES[d].label}
            </ToyButton>
          ))}
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {(Object.keys(THEMES) as ThemeKey[]).map((t) => (
            <ToyButton
              key={t}
              size="sm"
              color={theme === t ? 'purple' : 'white'}
              onClick={() => setTheme(t)}
              className="shrink-0"
            >
              <span>{THEMES[t].icon}</span>
              {THEMES[t].label}
            </ToyButton>
          ))}
        </div>
      </div>

      {/* Stats bar */}
      <div className="mb-4 grid grid-cols-3 gap-2.5 sm:gap-3">
        <div className="rounded-2xl bg-white p-2.5 sm:p-3 text-center shadow-xs border-2 border-pink-100">
          <div className="text-[11px] sm:text-xs font-extrabold uppercase text-slate-400">
            Lượt lật
          </div>
          <div className="text-xl sm:text-2xl font-black text-pink-600">
            {moves}
          </div>
        </div>
        <div className="rounded-2xl bg-white p-2.5 sm:p-3 text-center shadow-xs border-2 border-amber-100">
          <div className="text-[11px] sm:text-xs font-extrabold uppercase text-slate-400">
            Điểm số
          </div>
          <div className="text-xl sm:text-2xl font-black text-amber-600">
            {score}
          </div>
        </div>
        <div className="rounded-2xl bg-white p-2.5 sm:p-3 text-center shadow-xs border-2 border-orange-100">
          <div className="text-[11px] sm:text-xs font-extrabold uppercase text-slate-400">
            Combo
          </div>
          <div className="flex items-center justify-center gap-1 text-xl sm:text-2xl font-black text-orange-500">
            {combo >= 2 && (
              <Flame className="h-5 w-5 sm:h-6 sm:w-6 fill-orange-400" />
            )}
            x{combo}
          </div>
        </div>
      </div>

      {/* Board */}
      <div
        className={[
          'grid gap-1.5 sm:gap-3.5 mx-auto max-w-[clamp(260px,calc(100dvh-318px),42rem)]',
          DIFFICULTIES[difficulty].colsClass,
        ].join(' ')}
      >
        {cards.map((card, idx) => {
          const revealed = card.isFlipped || card.isMatched;
          return (
            <button
              key={card.uid}
              type="button"
              aria-label={`Thẻ ${idx + 1}${revealed ? ': ' + card.emoji : ''}`}
              aria-pressed={revealed}
              onClick={() => handleCardClick(idx)}
              className="perspective-1000 aspect-square cursor-pointer select-none"
            >
              <motion.div
                animate={{ rotateY: revealed ? 180 : 0 }}
                transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                className="relative h-full w-full preserve-3d"
              >
                {/* Card Back */}
                <div className="backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-pink-400 via-rose-400 to-violet-500 border-b-4 sm:border-b-[5px] border-violet-700 shadow-md">
                  <Sparkles className="h-6 w-6 sm:h-8 sm:w-8 text-white/85" />
                </div>

                {/* Card Front */}
                <div
                  className={[
                    'backface-hidden rotate-y-180 absolute inset-0 flex items-center justify-center rounded-2xl border-3 sm:border-4 shadow-md transition-all',
                    card.isMatched
                      ? 'bg-emerald-50 border-emerald-400 shadow-emerald-200/80 ring-2 sm:ring-4 ring-emerald-200/60'
                      : 'bg-white border-pink-300',
                  ].join(' ')}
                >
                  <span className="text-3xl sm:text-5xl">{card.emoji}</span>
                </div>
              </motion.div>
            </button>
          );
        })}
      </div>

      <VictoryModal
        isOpen={victoryInfo.open}
        title="Trí Nhớ Pha Lê Siêu Đỉnh!"
        subtitle={`Bé Xoài hoàn thành chỉ trong ${moves} lượt lật!`}
        emoji="🧠"
        score={victoryInfo.score}
        starsEarned={victoryInfo.stars}
        onPlayAgain={() => initGame(difficulty, theme)}
        onGoHome={() => setRoute('home')}
      />
    </div>
  );
};
