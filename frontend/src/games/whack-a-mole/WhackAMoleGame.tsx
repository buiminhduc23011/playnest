import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Timer } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { useKidStore } from '../../store/useKidStore';
import { useSoundEffects } from '../../hooks/useSoundEffects';
import { ToyButton } from '../../components/ui/ToyButton';
import { VictoryModal } from '../../components/ui/VictoryModal';

type CritterType = 'bunny' | 'mouse' | 'mango' | 'star' | 'bomb';

interface HoleEntity {
  id: number;
  type: CritterType;
  emoji: string;
  points: number;
}

interface FloatingFeedback {
  id: number;
  holeIndex: number;
  text: string;
  isBomb: boolean;
}

const CRITTERS: Array<{
  type: CritterType;
  emoji: string;
  points: number;
  weight: number;
}> = [
  { type: 'bunny', emoji: '🐰', points: 15, weight: 32 },
  { type: 'mouse', emoji: '🐭', points: 10, weight: 28 },
  { type: 'mango', emoji: '🥭', points: 25, weight: 14 },
  { type: 'star', emoji: '⭐', points: 20, weight: 12 },
  { type: 'bomb', emoji: '💣', points: -15, weight: 14 },
];

function pickRandomCritter(): Omit<HoleEntity, 'id'> {
  const total = CRITTERS.reduce((sum, c) => sum + c.weight, 0);
  let r = Math.random() * total;
  for (const c of CRITTERS) {
    r -= c.weight;
    if (r <= 0) {
      return { type: c.type, emoji: c.emoji, points: c.points };
    }
  }
  return { type: 'bunny', emoji: '🐰', points: 15 };
}

export const WhackAMoleGame: React.FC = () => {
  const {
    activeProfile,
    updateStars,
    addLocalStars,
    recordGamePlay,
    setRoute,
  } = useKidStore();
  const { playCorrect, playWrong, playStart, playPop } = useSoundEffects();
  const queryClient = useQueryClient();

  const [isPlaying, setIsPlaying] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [holes, setHoles] = useState<(HoleEntity | null)[]>(
    Array(9).fill(null)
  );
  const [feedbacks, setFeedbacks] = useState<FloatingFeedback[]>([]);
  const [shake, setShake] = useState(false);
  const [victory, setVictory] = useState<{
    open: boolean;
    score: number;
    stars: number;
  }>({ open: false, score: 0, stars: 0 });

  const scoreRef = useRef(0);
  const timeLeftRef = useRef(60);
  const entityIdRef = useRef(1);

  const finishGame = useCallback(() => {
    setIsPlaying(false);
    setHoles(Array(9).fill(null));
    const finalScore = Math.max(0, scoreRef.current);
    const stars = Math.max(5, Math.min(45, Math.round(finalScore / 15)));
    setVictory({ open: true, score: finalScore, stars });
    recordGamePlay('WhackAMole');

    if (activeProfile) {
      api
        .submitGameResult({
          kidProfileId: activeProfile.id,
          gameType: 'WhackAMole',
          score: finalScore,
          starsEarned: stars,
          durationSeconds: 60,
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
  }, [
    activeProfile,
    addLocalStars,
    queryClient,
    recordGamePlay,
    updateStars,
  ]);

  useEffect(() => {
    if (!isPlaying) return;
    const expiryTimers = new Set<number>();
    const spawn = (critter: Omit<HoleEntity, 'id'>) => {
      const entity = { ...critter, id: entityIdRef.current++ };
      const start = Math.floor(Math.random() * 9);
      setHoles(prev => {
        const firstFree = prev.findIndex((_, offset) => prev[(start + offset) % prev.length] === null);
        if (firstFree < 0) return prev;
        const idx = (start + firstFree) % prev.length;
        return prev.map((hole, i) => i === idx ? entity : hole);
      });
      const timer = window.setTimeout(() => {
        setHoles(prev => prev.map(hole => hole?.id === entity.id ? null : hole));
        expiryTimers.delete(timer);
      }, 2800);
      expiryTimers.add(timer);
    };

    spawn(CRITTERS[0]);
    const interval = window.setInterval(() => {
      spawn(pickRandomCritter());
      playPop(0.65);
    }, 1800);
    return () => {
      window.clearInterval(interval);
      expiryTimers.forEach(id => window.clearTimeout(id));
    };
  }, [isPlaying, playPop]);

  const startGame = () => {
    playStart();
    scoreRef.current = 0;
    timeLeftRef.current = 60;
    setScore(0);
    setTimeLeft(60);
    setHoles(Array(9).fill(null));
    setFeedbacks([]);
    setVictory({ open: false, score: 0, stars: 0 });
    setIsPlaying(true);
  };

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      timeLeftRef.current -= 1;
      setTimeLeft(timeLeftRef.current);
      if (timeLeftRef.current <= 0) {
        window.clearInterval(id);
        finishGame();
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPlaying, finishGame]);

  const handleWhack = (idx: number) => {
    const entity = holes[idx];
    if (!entity || !isPlaying) return;

    setHoles((prev) => prev.map((h, i) => (i === idx ? null : h)));

    const isBomb = entity.type === 'bomb';
    const nextScore = Math.max(0, scoreRef.current + entity.points);
    scoreRef.current = nextScore;
    setScore(nextScore);

    if (isBomb) {
      playWrong();
      setShake(true);
      setTimeout(() => setShake(false), 320);
    } else {
      playCorrect();
    }

    const fbId = Date.now() + Math.random();
    setFeedbacks((prev) => [
      ...prev,
      {
        id: fbId,
        holeIndex: idx,
        text: isBomb ? `${entity.points} 💥` : `+${entity.points} ✨`,
        isBomb,
      },
    ]);
    setTimeout(() => {
      setFeedbacks((prev) => prev.filter((f) => f.id !== fbId));
    }, 650);
  };

  return (
    <div className="reaction-game mx-auto max-w-3xl px-3 sm:px-4 py-4 sm:py-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-800">
            🐰 Bắt thỏ hái sao
          </h1>
          <p className="text-sm sm:text-base font-bold text-slate-500">
            Chạm vào 🐰 🥭 ⭐ để ghi điểm, cẩn thận né quả bom 💣 nhé!
          </p>
        </div>

      </div>

      {/* HUD */}
      <div className="reaction-hud mb-4 grid grid-cols-2 gap-3 sm:gap-4">
        <div className="flex items-center justify-between rounded-2xl bg-white px-4 sm:px-5 py-2.5 sm:py-3.5 shadow-xs border-2 border-pink-200">
          <div className="flex items-center gap-1.5 sm:gap-2 text-sm sm:text-base font-extrabold text-slate-600">
            <Timer className="h-5 w-5 sm:h-6 sm:w-6 text-pink-500" />
            Thời gian
          </div>
          <div
            className={[
              'text-2xl sm:text-3xl font-black',
              timeLeft <= 15 ? 'text-rose-500 animate-pulse' : 'text-pink-600',
            ].join(' ')}
          >
            {timeLeft}s
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl bg-white px-4 sm:px-5 py-2.5 sm:py-3.5 shadow-xs border-2 border-amber-200">
          <div className="text-sm sm:text-base font-extrabold text-slate-600">
            Điểm số
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-500">
            {score}
          </div>
        </div>
      </div>

      {/* 3x3 Meadow Board */}
      <motion.div
        animate={shake ? { x: [-10, 10, -8, 8, 0] } : { x: 0 }}
        transition={{ duration: 0.3 }}
        style={{ touchAction: 'manipulation' }}
        className="reaction-stage mole-board relative mx-auto w-full max-w-[clamp(240px,calc(100dvh-275px),36rem)] rounded-3xl bg-gradient-to-b from-emerald-200 via-emerald-300 to-green-400 p-3 sm:p-6 shadow-xl border-4 border-emerald-500"
      >
        {!isPlaying && !victory.open && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-3xl bg-slate-900/40 backdrop-blur-[2px] p-5 text-center">
            <div className="text-5xl sm:text-6xl mb-3">🐰🥭⭐</div>
            <h2 className="text-2xl sm:text-3xl font-black text-white drop-shadow">
              Thỏ sắp ló tai rồi!
            </h2>
            <p className="mt-1 mb-5 text-sm sm:text-base text-white/95 font-bold">
              🐭 +10 • 🐰 +15 • ⭐ +20 • 🥭 +25 • 💣 -15
            </p>
            <ToyButton size="xl" color="yellow" onClick={startGame} silent>
              <Play className="h-6 w-6 fill-current" />
              Bắt đầu
            </ToyButton>
          </div>
        )}

        <div className="grid grid-cols-3 gap-2.5 sm:gap-5">
          {holes.map((entity, idx) => (
            <button
              key={idx}
              type="button"
              disabled={!isPlaying}
              aria-label={`Ô ${idx + 1}${entity ? ' ' + entity.emoji : ''}`}
              onClick={() => handleWhack(idx)}
              className="relative flex aspect-square cursor-pointer flex-col items-center justify-end overflow-hidden rounded-2xl sm:rounded-3xl bg-emerald-700/25 p-1.5 sm:p-2 select-none active:scale-95 transition-transform"
            >
              {/* Floating score feedback */}
              <AnimatePresence>
                {feedbacks
                  .filter((f) => f.holeIndex === idx)
                  .map((f) => (
                    <motion.div
                      key={f.id}
                      initial={{ opacity: 1, y: 0, scale: 0.9 }}
                      animate={{ opacity: 0, y: -38, scale: 1.25 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.6 }}
                      className={[
                        'pointer-events-none absolute top-1.5 z-30 text-base sm:text-2xl font-black drop-shadow',
                        f.isBomb ? 'text-rose-600' : 'text-amber-200',
                      ].join(' ')}
                    >
                      {f.text}
                    </motion.div>
                  ))}
              </AnimatePresence>

              {/* Pop-up Critter */}
              <AnimatePresence>
                {entity && (
                  <motion.div
                    key={entity.id}
                    initial={{ y: 65, scale: 0.6 }}
                    animate={{ y: -6, scale: 1 }}
                    exit={{ y: 65, scale: 0.6 }}
                    transition={{ type: 'spring', stiffness: 460, damping: 22 }}
                    className="z-10 text-4xl xs:text-5xl sm:text-6xl drop-shadow-md"
                  >
                    {entity.emoji}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Grass/Soil Mound */}
              <div className="z-20 h-5 sm:h-7 w-full rounded-full bg-amber-800/85 border-t-4 border-amber-950/40 shadow-inner" />
            </button>
          ))}
        </div>
      </motion.div>

      <VictoryModal
        isOpen={victory.open}
        title="Nhanh Tay Lẹ Mắt Quá!"
        subtitle="Bé đã chơi trọn một lượt bắt thỏ!"
        emoji="🌟"
        score={victory.score}
        starsEarned={victory.stars}
        onPlayAgain={startGame}
        onGoHome={() => setRoute('home')}
      />
    </div>
  );
};
