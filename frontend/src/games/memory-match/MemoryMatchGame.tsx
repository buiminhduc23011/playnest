import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, RotateCcw, Sparkles } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { useKidStore } from '../../store/useKidStore';
import { useSoundEffects } from '../../hooks/useSoundEffects';
import { ToyButton } from '../../components/ui/ToyButton';
import { VictoryModal } from '../../components/ui/VictoryModal';

type Difficulty = 'easy' | 'medium' | 'hard';
type ThemeKey = 'animals' | 'fruits' | 'space';

interface CardItem {
  uid: string;
  emoji: string;
  isFlipped: boolean;
  isMatched: boolean;
}

const THEMES: Record<ThemeKey, { label: string; icon: string; items: string[] }> = {
  animals: {
    label: 'Động vật',
    icon: '🐾',
    items: ['🐶', '🐱', '🐰', '🐼', '🦁', '🐸', '🦊', '🐵', '🐧', '🦄'],
  },
  fruits: {
    label: 'Trái cây',
    icon: '🍓',
    items: ['🍎', '🍌', '🍉', '🍇', '🍓', '🍍', '🍑', '🥝', '🍒', '🥭'],
  },
  space: {
    label: 'Vũ trụ',
    icon: '🚀',
    items: ['🚀', '🪐', '🌍', '🌕', '⭐', '☄️', '🛸', '👩‍🚀', '🌞', '🌌'],
  },
};

const DIFFICULTIES: Record<
  Difficulty,
  { label: string; pairs: number; colsClass: string; baseStars: number }
> = {
  easy: { label: 'Dễ (3×4)', pairs: 6, colsClass: 'grid-cols-3 sm:grid-cols-4', baseStars: 15 },
  medium: { label: 'Vừa (4×4)', pairs: 8, colsClass: 'grid-cols-4', baseStars: 25 },
  hard: { label: 'Khó (4×5)', pairs: 10, colsClass: 'grid-cols-4 sm:grid-cols-5', baseStars: 35 },
};

export const MemoryMatchGame: React.FC = () => {
  const { activeProfile, updateStars, setRoute } = useKidStore();
  const { playClick, playCorrect, playWrong } = useSoundEffects();
  const queryClient = useQueryClient();

  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [theme, setTheme] = useState<ThemeKey>('animals');
  const [cards, setCards] = useState<CardItem[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [isLocked, setIsLocked] = useState(false);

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

        setTimeout(() => {
          playCorrect();
          const matchedDeck = updated.map((c, i) =>
            i === firstIdx || i === secondIdx ? { ...c, isMatched: true } : c
          );
          setCards(matchedDeck);
          setCombo(nextCombo);
          setScore(nextScore);
          setFlippedIndices([]);
          setIsLocked(false);

          // Check victory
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
                .catch(() => {});
            }
          }
        }, 320);
      } else {
        setTimeout(() => {
          playWrong();
          setCards((prev) =>
            prev.map((c, i) =>
              i === firstIdx || i === secondIdx ? { ...c, isFlipped: false } : c
            )
          );
          setCombo(0);
          setFlippedIndices([]);
          setIsLocked(false);
        }, 780);
      }
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-800">
            🃏 Lật Thẻ Trí Nhớ
          </h1>
          <p className="text-base font-bold text-slate-500">
            Tìm các cặp hình giống nhau với ít lượt lật nhất nhé!
          </p>
        </div>

        <ToyButton
          color="orange"
          size="sm"
          onClick={() => initGame(difficulty, theme)}
        >
          <RotateCcw className="h-4 w-4" />
          Chơi ván mới
        </ToyButton>
      </div>

      {/* Controls */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-white p-4 shadow-md border-2 border-sky-100">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(DIFFICULTIES) as Difficulty[]).map((d) => (
            <ToyButton
              key={d}
              size="sm"
              color={difficulty === d ? 'blue' : 'white'}
              onClick={() => setDifficulty(d)}
            >
              {DIFFICULTIES[d].label}
            </ToyButton>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {(Object.keys(THEMES) as ThemeKey[]).map((t) => (
            <ToyButton
              key={t}
              size="sm"
              color={theme === t ? 'green' : 'white'}
              onClick={() => setTheme(t)}
            >
              <span>{THEMES[t].icon}</span>
              {THEMES[t].label}
            </ToyButton>
          ))}
        </div>
      </div>

      {/* Stats bar */}
      <div className="mb-5 grid grid-cols-3 gap-3">
        <div className="rounded-2xl bg-white p-3 text-center shadow-xs border-2 border-sky-100">
          <div className="text-xs font-extrabold uppercase text-slate-400">
            Lượt lật
          </div>
          <div className="text-2xl font-black text-sky-600">{moves}</div>
        </div>
        <div className="rounded-2xl bg-white p-3 text-center shadow-xs border-2 border-amber-100">
          <div className="text-xs font-extrabold uppercase text-slate-400">
            Điểm số
          </div>
          <div className="text-2xl font-black text-amber-600">{score}</div>
        </div>
        <div className="rounded-2xl bg-white p-3 text-center shadow-xs border-2 border-orange-100">
          <div className="text-xs font-extrabold uppercase text-slate-400">
            Chuỗi Combo
          </div>
          <div className="flex items-center justify-center gap-1 text-2xl font-black text-orange-500">
            {combo >= 2 && <Flame className="h-6 w-6 fill-orange-400" />}
            x{combo}
          </div>
        </div>
      </div>

      {/* Board */}
      <div
        className={[
          'grid gap-3 sm:gap-4 mx-auto max-w-2xl',
          DIFFICULTIES[difficulty].colsClass,
        ].join(' ')}
      >
        {cards.map((card, idx) => {
          const revealed = card.isFlipped || card.isMatched;
          return (
            <div
              key={card.uid}
              onClick={() => handleCardClick(idx)}
              className="perspective-1000 aspect-square cursor-pointer select-none"
            >
              <motion.div
                animate={{ rotateY: revealed ? 180 : 0 }}
                transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                className="relative h-full w-full preserve-3d"
              >
                {/* Card Back */}
                <div className="backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-indigo-500 border-b-[5px] border-indigo-700 shadow-md">
                  <Sparkles className="h-8 w-8 text-white/80" />
                </div>

                {/* Card Front */}
                <div
                  className={[
                    'backface-hidden rotate-y-180 absolute inset-0 flex items-center justify-center rounded-2xl border-4 shadow-md transition-all',
                    card.isMatched
                      ? 'bg-emerald-50 border-emerald-400 shadow-emerald-200/80 ring-4 ring-emerald-200/60'
                      : 'bg-white border-amber-300',
                  ].join(' ')}
                >
                  <span className="text-4xl sm:text-5xl">{card.emoji}</span>
                </div>
              </motion.div>
            </div>
          );
        })}
      </div>

      <VictoryModal
        isOpen={victoryInfo.open}
        title="Trí Nhớ Siêu Đỉnh!"
        subtitle={`Bé hoàn thành chỉ trong ${moves} lượt lật!`}
        emoji="🧠"
        score={victoryInfo.score}
        starsEarned={victoryInfo.stars}
        onPlayAgain={() => initGame(difficulty, theme)}
        onGoHome={() => setRoute('home')}
      />
    </div>
  );
};
