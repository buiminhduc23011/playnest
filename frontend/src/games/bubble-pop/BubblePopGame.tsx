import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Flame, Play, Sparkles, Timer } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { useKidStore } from '../../store/useKidStore';
import { useSoundEffects } from '../../hooks/useSoundEffects';
import { ToyButton } from '../../components/ui/ToyButton';
import { VictoryModal } from '../../components/ui/VictoryModal';

type BubbleKind = 'mango' | 'unicorn' | 'sweet' | 'rainbow' | 'cloud';

interface BubbleEntity {
  id: number;
  kind: BubbleKind;
  emoji: string;
  points: number;
  xPct: number; // 10..88
  sizePx: number;
  durationSec: number;
  gradient: string;
}

interface PopBurst {
  id: number;
  xPct: number;
  yPct: number;
  text: string;
  isNegative: boolean;
}

const BUBBLE_TYPES: Array<{
  kind: BubbleKind;
  emojis: string[];
  points: number;
  weight: number;
  gradient: string;
}> = [
  {
    kind: 'mango',
    emojis: ['🥭'],
    points: 25,
    weight: 24,
    gradient:
      'from-amber-200/80 via-yellow-100/70 to-orange-300/80 border-amber-300',
  },
  {
    kind: 'unicorn',
    emojis: ['🦄', '🧚‍♀️', '👑'],
    points: 30,
    weight: 16,
    gradient:
      'from-pink-200/85 via-fuchsia-100/70 to-violet-300/85 border-pink-300',
  },
  {
    kind: 'sweet',
    emojis: ['🍓', '🍭', '🌸', '🎀', '🦋'],
    points: 15,
    weight: 38,
    gradient:
      'from-rose-100/85 via-pink-100/70 to-sky-200/80 border-rose-200',
  },
  {
    kind: 'rainbow',
    emojis: ['🌈'],
    points: 40,
    weight: 8,
    gradient:
      'from-rose-300/85 via-amber-200/80 to-sky-300/85 border-white ring-2 ring-amber-300',
  },
  {
    kind: 'cloud',
    emojis: ['🌧️'],
    points: -12,
    weight: 14,
    gradient:
      'from-slate-300/85 via-slate-200/75 to-slate-400/85 border-slate-400',
  },
];

const GAME_DURATION = 45;
const PENTATONIC_MULTS = [1, 1.125, 1.25, 1.5, 1.667, 2];

function createRandomBubble(id: number, fastMode: boolean): BubbleEntity {
  const total = BUBBLE_TYPES.reduce((acc, item) => acc + item.weight, 0);
  let r = Math.random() * total;
  let chosen = BUBBLE_TYPES[0];
  for (const item of BUBBLE_TYPES) {
    r -= item.weight;
    if (r <= 0) {
      chosen = item;
      break;
    }
  }

  const emoji =
    chosen.emojis[Math.floor(Math.random() * chosen.emojis.length)];
  const sizePx =
    chosen.kind === 'rainbow'
      ? 80
      : 64 + Math.floor(Math.random() * 20);
  const xPct = 10 + Math.random() * 76;
  const durationSec = fastMode
    ? 2.8 + Math.random() * 1.4
    : 3.8 + Math.random() * 1.8;

  return {
    id,
    kind: chosen.kind,
    emoji,
    points: chosen.points,
    xPct,
    sizePx,
    durationSec,
    gradient: chosen.gradient,
  };
}

export const BubblePopGame: React.FC = () => {
  const {
    activeProfile,
    updateStars,
    addLocalStars,
    recordGamePlay,
    setRoute,
  } = useKidStore();
  const { playPop, playSparkle, playWrong, playClick } = useSoundEffects();
  const queryClient = useQueryClient();

  const [isPlaying, setIsPlaying] = useState(false);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [mangoCount, setMangoCount] = useState(0);
  const [bubbles, setBubbles] = useState<BubbleEntity[]>([]);
  const [bursts, setBursts] = useState<PopBurst[]>([]);
  const [victory, setVictory] = useState<{
    open: boolean;
    score: number;
    stars: number;
    mangoes: number;
  }>({ open: false, score: 0, stars: 0, mangoes: 0 });

  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const mangoRef = useRef(0);
  const timeLeftRef = useRef(GAME_DURATION);
  const nextIdRef = useRef(1);
  const spawnTimerRef = useRef<number | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const clearSpawner = () => {
    if (spawnTimerRef.current) {
      window.clearTimeout(spawnTimerRef.current);
      spawnTimerRef.current = null;
    }
  };

  const finishGame = useCallback(() => {
    clearSpawner();
    setIsPlaying(false);
    setBubbles([]);

    const finalScore = Math.max(0, scoreRef.current);
    const stars = Math.max(8, Math.min(50, Math.round(finalScore / 14)));
    setVictory({
      open: true,
      score: finalScore,
      stars,
      mangoes: mangoRef.current,
    });
    recordGamePlay('BubblePop');

    if (activeProfile) {
      api
        .submitGameResult({
          kidProfileId: activeProfile.id,
          gameType: 'BubblePop',
          score: finalScore,
          starsEarned: stars,
          durationSeconds: GAME_DURATION,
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

  const scheduleSpawn = useCallback(() => {
    const fast = timeLeftRef.current <= 15;
    const delay = fast ? 380 : 540;

    spawnTimerRef.current = window.setTimeout(() => {
      if (timeLeftRef.current <= 0) return;

      const bubble = createRandomBubble(nextIdRef.current++, fast);
      setBubbles((prev) => [...prev.slice(-18), bubble]);

      window.setTimeout(() => {
        setBubbles((curr) => curr.filter((b) => b.id !== bubble.id));
      }, bubble.durationSec * 1000);

      scheduleSpawn();
    }, delay);
  }, []);

  const startGame = () => {
    playClick();
    clearSpawner();
    scoreRef.current = 0;
    comboRef.current = 0;
    mangoRef.current = 0;
    timeLeftRef.current = GAME_DURATION;

    setScore(0);
    setCombo(0);
    setMangoCount(0);
    setTimeLeft(GAME_DURATION);
    setBubbles([]);
    setBursts([]);
    setVictory({ open: false, score: 0, stars: 0, mangoes: 0 });
    setIsPlaying(true);
    scheduleSpawn();
  };

  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => {
      timeLeftRef.current -= 1;
      setTimeLeft(timeLeftRef.current);
      if (timeLeftRef.current <= 0) {
        window.clearInterval(interval);
        finishGame();
      }
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isPlaying, finishGame]);

  useEffect(() => {
    return () => clearSpawner();
  }, []);

  const handlePopBubble = (
    e: React.PointerEvent<HTMLButtonElement>,
    bubble: BubbleEntity
  ) => {
    e.stopPropagation();
    if (!isPlaying) return;

    setBubbles((prev) => prev.filter((b) => b.id !== bubble.id));

    let yPct = 50;
    if (stageRef.current) {
      const rect = stageRef.current.getBoundingClientRect();
      yPct = Math.max(
        12,
        Math.min(88, ((e.clientY - rect.top) / rect.height) * 100)
      );
    }

    const isCloud = bubble.kind === 'cloud';
    if (isCloud) {
      playWrong();
      comboRef.current = 0;
      setCombo(0);
      scoreRef.current = Math.max(0, scoreRef.current + bubble.points);
      setScore(scoreRef.current);
    } else {
      const nextCombo = comboRef.current + 1;
      comboRef.current = nextCombo;
      setCombo(nextCombo);

      const pitch =
        PENTATONIC_MULTS[(nextCombo - 1) % PENTATONIC_MULTS.length];
      playPop(pitch);

      if (bubble.kind === 'rainbow') {
        playSparkle();
        confetti({
          particleCount: 35,
          spread: 55,
          origin: { y: 0.6 },
        });
      }

      if (bubble.kind === 'mango') {
        mangoRef.current += 1;
        setMangoCount(mangoRef.current);
      }

      const comboBonus = nextCombo >= 4 ? 5 : 0;
      scoreRef.current += bubble.points + comboBonus;
      setScore(scoreRef.current);
    }

    const burstId = Date.now() + Math.random();
    setBursts((prev) => [
      ...prev,
      {
        id: burstId,
        xPct: bubble.xPct,
        yPct,
        text: isCloud
          ? `${bubble.points} 💦`
          : `+${bubble.points + (comboRef.current >= 4 ? 5 : 0)} ✨`,
        isNegative: isCloud,
      },
    ]);

    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== burstId));
    }, 650);
  };

  return (
    <div className="mx-auto max-w-4xl px-3 sm:px-4 py-4 sm:py-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-800">
            🫧 Bong Bóng Xoài Diệu Kỳ
          </h1>
          <p className="text-sm sm:text-base font-bold text-slate-500">
            Chạm vỡ bong bóng 🥭 🦄 🌈 để gom điểm, tránh đám mây mưa 🌧️ nhé!
          </p>
        </div>

        {!isPlaying && (
          <ToyButton color="pink" size="md" onClick={startGame}>
            <Play className="h-5 w-5 fill-current" />
            Chơi ngay
          </ToyButton>
        )}
      </div>

      {/* HUD */}
      <div className="mb-4 grid grid-cols-3 gap-2.5 sm:gap-4">
        <div className="flex flex-col sm:flex-row items-center justify-between rounded-2xl bg-white px-3 sm:px-5 py-2.5 sm:py-3 shadow-xs border-2 border-pink-200">
          <span className="flex items-center gap-1 text-xs sm:text-sm font-extrabold text-slate-500">
            <Timer className="h-4 w-4 text-pink-500" />
            Thời gian
          </span>
          <span
            className={[
              'text-xl sm:text-2xl font-black',
              timeLeft <= 10 ? 'text-rose-500 animate-pulse' : 'text-pink-600',
            ].join(' ')}
          >
            {timeLeft}s
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between rounded-2xl bg-white px-3 sm:px-5 py-2.5 sm:py-3 shadow-xs border-2 border-amber-200">
          <span className="text-xs sm:text-sm font-extrabold text-slate-500">
            🥭 Xoài bắt được
          </span>
          <span className="text-xl sm:text-2xl font-black text-amber-500">
            {mangoCount}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between rounded-2xl bg-white px-3 sm:px-5 py-2.5 sm:py-3 shadow-xs border-2 border-violet-200">
          <span className="flex items-center gap-1 text-xs sm:text-sm font-extrabold text-slate-500">
            {combo >= 4 && (
              <Flame className="h-4 w-4 fill-orange-400 text-orange-500" />
            )}
            Điểm số
          </span>
          <span className="text-xl sm:text-2xl font-black text-violet-600">
            {score}
          </span>
        </div>
      </div>

      {/* Sky Bubble Stage */}
      <div
        ref={stageRef}
        style={{ touchAction: 'none' }}
        className="relative h-[390px] sm:h-[460px] md:h-[500px] w-full overflow-hidden rounded-3xl bg-gradient-to-b from-sky-200 via-pink-100 to-amber-100 shadow-xl border-4 border-pink-300 select-none"
      >
        {/* Soft decorative clouds */}
        <div className="pointer-events-none absolute left-6 top-6 text-4xl sm:text-5xl opacity-50">
          ☁️
        </div>
        <div className="pointer-events-none absolute right-8 top-12 text-5xl sm:text-6xl opacity-45">
          ☁️
        </div>
        <div className="pointer-events-none absolute left-1/3 bottom-6 text-3xl opacity-40">
          🌸✨🌸
        </div>

        {/* Combo Banner */}
        {isPlaying && combo >= 4 && (
          <motion.div
            key={combo}
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="pointer-events-none absolute left-1/2 top-3 z-20 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-pink-500 to-amber-500 px-4 py-1 text-xs sm:text-sm font-black text-white shadow-md"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Chuỗi Combo x{combo} (+5 điểm thưởng!)
          </motion.div>
        )}

        {/* Start Overlay */}
        {!isPlaying && !victory.open && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-white/55 backdrop-blur-[3px] p-5 text-center">
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 2.2 }}
              className="text-6xl sm:text-7xl mb-3"
            >
              🫧🥭🦄
            </motion.div>
            <h2 className="text-2xl sm:text-3xl font-black text-pink-600">
              Cơn Mưa Bong Bóng Kẹo Ngọt!
            </h2>
            <p className="mt-1.5 mb-5 max-w-md text-sm sm:text-base font-bold text-slate-600">
              Dùng ngón tay chạm thật nhanh vào bong bóng bay lên! Bong bóng Xoài 🥭 và Cầu Vồng 🌈 cho siêu nhiều điểm!
            </p>
            <ToyButton size="xl" color="pink" onClick={startGame}>
              <Play className="h-6 w-6 fill-current" />
              BẮT ĐẦU BẮT BONG BÓNG!
            </ToyButton>
          </div>
        )}

        {/* Floating Bubbles */}
        <AnimatePresence>
          {bubbles.map((b) => (
            <motion.button
              key={b.id}
              type="button"
              onPointerDown={(e) => handlePopBubble(e, b)}
              initial={{ y: 520, opacity: 0.95, scale: 0.7 }}
              animate={{
                y: -130,
                opacity: 1,
                scale: 1,
                x: [0, 12, -12, 6, 0],
              }}
              exit={{ scale: 1.45, opacity: 0, transition: { duration: 0.15 } }}
              transition={{
                y: { duration: b.durationSec, ease: 'linear' },
                x: {
                  duration: 2.2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                },
              }}
              style={{
                left: `${b.xPct}%`,
                width: `${b.sizePx}px`,
                height: `${b.sizePx}px`,
              }}
              className={[
                'absolute top-0 -translate-x-1/2 flex items-center justify-center rounded-full bg-gradient-to-br border-2 shadow-lg backdrop-blur-[1px] cursor-pointer active:scale-125',
                b.gradient,
              ].join(' ')}
            >
              {/* Glossy bubble highlight */}
              <span className="pointer-events-none absolute left-2.5 top-2 h-3 w-3 rounded-full bg-white/80" />
              <span className="text-3xl sm:text-4xl drop-shadow-xs">
                {b.emoji}
              </span>
            </motion.button>
          ))}
        </AnimatePresence>

        {/* Pop Score Feedback */}
        <AnimatePresence>
          {bursts.map((burst) => (
            <motion.div
              key={burst.id}
              initial={{ opacity: 1, scale: 0.8, y: 0 }}
              animate={{ opacity: 0, scale: 1.3, y: -36 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
              style={{ left: `${burst.xPct}%`, top: `${burst.yPct}%` }}
              className={[
                'pointer-events-none absolute z-30 -translate-x-1/2 text-lg sm:text-2xl font-black drop-shadow-sm',
                burst.isNegative ? 'text-rose-600' : 'text-pink-600',
              ].join(' ')}
            >
              {burst.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <VictoryModal
        isOpen={victory.open}
        title="Công Chúa Bong Bóng!"
        subtitle={`Bé đã bắt được ${victory.mangoes} quả Xoài vàng ngọt lịm!`}
        emoji="🫧"
        score={victory.score}
        starsEarned={victory.stars}
        onPlayAgain={startGame}
        onGoHome={() => setRoute('home')}
      />
    </div>
  );
};
