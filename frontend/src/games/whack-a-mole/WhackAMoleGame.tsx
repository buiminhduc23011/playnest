import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Timer, Zap } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { useKidStore } from '../../store/useKidStore';
import { useSoundEffects } from '../../hooks/useSoundEffects';
import { ToyButton } from '../../components/ui/ToyButton';
import { VictoryModal } from '../../components/ui/VictoryModal';

type CritterType = 'mouse' | 'bunny' | 'star' | 'bomb';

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
  { type: 'mouse', emoji: '🐭', points: 10, weight: 40 },
  { type: 'bunny', emoji: '🐰', points: 15, weight: 28 },
  { type: 'star', emoji: '⭐', points: 20, weight: 16 },
  { type: 'bomb', emoji: '💣', points: -15, weight: 16 },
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
  return { type: 'mouse', emoji: '🐭', points: 10 };
}

export const WhackAMoleGame: React.FC = () => {
  const { activeProfile, updateStars, setRoute } = useKidStore();
  const { playCorrect, playWrong, playClick } = useSoundEffects();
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
  const spawnTimerRef = useRef<number | null>(null);

  const clearTimers = () => {
    if (spawnTimerRef.current) {
      window.clearTimeout(spawnTimerRef.current);
      spawnTimerRef.current = null;
    }
  };

  const finishGame = useCallback(() => {
    clearTimers();
    setIsPlaying(false);
    setHoles(Array(9).fill(null));
    const finalScore = Math.max(0, scoreRef.current);
    const stars = Math.max(5, Math.min(45, Math.round(finalScore / 15)));
    setVictory({ open: true, score: finalScore, stars });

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
        .catch(() => {});
    }
  }, [activeProfile, queryClient, updateStars]);

  const scheduleNextSpawn = useCallback(() => {
    const fastMode = timeLeftRef.current <= 20;
    const interval = fastMode ? 480 : 780;
    const stayDuration = fastMode ? 880 : 1250;

    spawnTimerRef.current = window.setTimeout(() => {
      if (timeLeftRef.current <= 0) return;

      setHoles((prev) => {
        const emptyIndices = prev
          .map((h, i) => (h === null ? i : -1))
          .filter((i) => i !== -1);
        if (emptyIndices.length === 0) return prev;

        const chosenIdx =
          emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
        const critter = pickRandomCritter();
        const eid = entityIdRef.current++;

        const next = [...prev];
        next[chosenIdx] = { id: eid, ...critter };

        window.setTimeout(() => {
          setHoles((curr) =>
            curr[chosenIdx]?.id === eid
              ? curr.map((item, idx) => (idx === chosenIdx ? null : item))
              : curr
          );
        }, stayDuration);

        return next;
      });

      scheduleNextSpawn();
    }, interval);
  }, []);

  const startGame = () => {
    playClick();
    clearTimers();
    scoreRef.current = 0;
    timeLeftRef.current = 60;
    setScore(0);
    setTimeLeft(60);
    setHoles(Array(9).fill(null));
    setFeedbacks([]);
    setVictory({ open: false, score: 0, stars: 0 });
    setIsPlaying(true);
    scheduleNextSpawn();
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

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const handleWhack = (idx: number) => {
    const entity = holes[idx];
    if (!entity || !isPlaying) return;

    // Remove immediately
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

  const isSpeedUp = isPlaying && timeLeft <= 20;

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-800">
            🔨 Đập Chuột & Bắt Sao
          </h1>
          <p className="text-base font-bold text-slate-500">
            Chạm nhanh vào 🐭 🐰 ⭐ để ghi điểm, cẩn thận né quả bom 💣 nhé!
          </p>
        </div>

        {!isPlaying && (
          <ToyButton color="green" size="md" onClick={startGame}>
            <Play className="h-5 w-5 fill-current" />
            Bắt đầu chơi
          </ToyButton>
        )}
      </div>

      {/* HUD */}
      <div className="mb-5 grid grid-cols-2 gap-4">
        <div className="flex items-center justify-between rounded-2xl bg-white px-5 py-3.5 shadow-sm border-2 border-sky-200">
          <div className="flex items-center gap-2 font-extrabold text-slate-600">
            <Timer className="h-6 w-6 text-sky-500" />
            Thời gian
          </div>
          <div
            className={[
              'text-3xl font-black',
              timeLeft <= 15 ? 'text-rose-500 animate-pulse' : 'text-sky-600',
            ].join(' ')}
          >
            {timeLeft}s
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl bg-white px-5 py-3.5 shadow-sm border-2 border-amber-200">
          <div className="font-extrabold text-slate-600">Điểm số</div>
          <div className="text-3xl font-black text-amber-500">{score}</div>
        </div>
      </div>

      {isSpeedUp && (
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="mb-4 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 py-2 font-black text-white shadow-md"
        >
          <Zap className="h-5 w-5 fill-yellow-300 text-yellow-300" />
          20 GIÂY CUỐI — TĂNG TỐC SIÊU NHANH!
        </motion.div>
      )}

      {/* 3x3 Meadow Board */}
      <motion.div
        animate={shake ? { x: [-10, 10, -8, 8, 0] } : { x: 0 }}
        transition={{ duration: 0.3 }}
        className="relative rounded-3xl bg-gradient-to-b from-emerald-200 via-emerald-300 to-green-400 p-5 sm:p-8 shadow-xl border-4 border-emerald-500"
      >
        {!isPlaying && !victory.open && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-3xl bg-slate-900/35 backdrop-blur-[2px] p-6 text-center">
            <div className="text-6xl mb-3">🐭⭐🐰</div>
            <h2 className="text-3xl font-black text-white drop-shadow">
              Sẵn sàng chưa bé ơi?
            </h2>
            <p className="mt-1 mb-5 text-white/95 font-bold">
              🐭 +10 • 🐰 +15 • ⭐ +20 • 💣 -15 điểm
            </p>
            <ToyButton size="xl" color="yellow" onClick={startGame}>
              <Play className="h-6 w-6 fill-current" />
              CHƠI NGAY!
            </ToyButton>
          </div>
        )}

        <div className="grid grid-cols-3 gap-4 sm:gap-6">
          {holes.map((entity, idx) => (
            <div
              key={idx}
              onClick={() => handleWhack(idx)}
              className="relative flex aspect-square cursor-pointer flex-col items-center justify-end overflow-hidden rounded-3xl bg-emerald-600/30 p-2 select-none"
            >
              {/* Floating score feedback */}
              <AnimatePresence>
                {feedbacks
                  .filter((f) => f.holeIndex === idx)
                  .map((f) => (
                    <motion.div
                      key={f.id}
                      initial={{ opacity: 1, y: 0, scale: 0.9 }}
                      animate={{ opacity: 0, y: -44, scale: 1.25 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.6 }}
                      className={[
                        'pointer-events-none absolute top-2 z-30 text-xl sm:text-2xl font-black drop-shadow',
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
                    initial={{ y: 75, scale: 0.6 }}
                    animate={{ y: -8, scale: 1 }}
                    exit={{ y: 75, scale: 0.6 }}
                    transition={{ type: 'spring', stiffness: 460, damping: 22 }}
                    className="z-10 text-5xl sm:text-6xl drop-shadow-md"
                  >
                    {entity.emoji}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Grass/Soil Mound */}
              <div className="z-20 h-7 w-full rounded-full bg-amber-800/80 border-t-4 border-amber-950/40 shadow-inner" />
            </div>
          ))}
        </div>
      </motion.div>

      <VictoryModal
        isOpen={victory.open}
        title="Nhanh Tay Lẹ Mắt Quá!"
        subtitle="Bé đã hoàn thành 60 giây siêu tốc!"
        emoji="🌟"
        score={victory.score}
        starsEarned={victory.stars}
        onPlayAgain={startGame}
        onGoHome={() => setRoute('home')}
      />
    </div>
  );
};
