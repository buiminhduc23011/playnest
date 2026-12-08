import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, Play, Sparkles } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { useKidStore } from '../../store/useKidStore';
import { useSoundEffects } from '../../hooks/useSoundEffects';
import { ToyButton } from '../../components/ui/ToyButton';
import { VictoryModal } from '../../components/ui/VictoryModal';

type MathLevel = 'grade12' | 'grade35';

interface MathProblem {
  expression: string;
  answer: number;
  options: number[];
}

function generateProblem(level: MathLevel): MathProblem {
  let a = 0;
  let b = 0;
  let answer = 0;
  let op = '+';

  if (level === 'grade12') {
    op = Math.random() < 0.55 ? '+' : '-';
    if (op === '+') {
      a = 1 + Math.floor(Math.random() * 12);
      b = 1 + Math.floor(Math.random() * (20 - a));
      answer = a + b;
    } else {
      a = 4 + Math.floor(Math.random() * 17); // 4..20
      b = 1 + Math.floor(Math.random() * (a - 1));
      answer = a - b;
    }
  } else {
    const ops = ['+', '-', '×', '÷'];
    op = ops[Math.floor(Math.random() * ops.length)];
    if (op === '+') {
      a = 12 + Math.floor(Math.random() * 45);
      b = 10 + Math.floor(Math.random() * (100 - a));
      answer = a + b;
    } else if (op === '-') {
      a = 25 + Math.floor(Math.random() * 75);
      b = 5 + Math.floor(Math.random() * (a - 5));
      answer = a - b;
    } else if (op === '×') {
      a = 2 + Math.floor(Math.random() * 9); // 2..10
      b = 2 + Math.floor(Math.random() * 9);
      answer = a * b;
    } else {
      b = 2 + Math.floor(Math.random() * 8); // 2..9
      answer = 2 + Math.floor(Math.random() * 10); // 2..11
      a = b * answer;
    }
  }

  const opts = new Set<number>([answer]);
  while (opts.size < 4) {
    const offset = (Math.floor(Math.random() * 7) + 1) * (Math.random() < 0.5 ? 1 : -1);
    const candidate = answer + offset;
    if (candidate >= 0 && candidate !== answer) {
      opts.add(candidate);
    }
  }

  return {
    expression: `${a} ${op} ${b} = ?`,
    answer,
    options: Array.from(opts).sort(() => Math.random() - 0.5),
  };
}

const OPTION_COLORS = ['blue', 'orange', 'green', 'purple'] as const;
const TOTAL_TIME = 60;

export const MathDashGame: React.FC = () => {
  const { activeProfile, updateStars, setRoute } = useKidStore();
  const { playCorrect, playWrong, playClick } = useSoundEffects();
  const queryClient = useQueryClient();

  const [level, setLevel] = useState<MathLevel>(
    activeProfile?.ageGroup === 2 ? 'grade35' : 'grade12'
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME);
  const [problem, setProblem] = useState<MathProblem>(() =>
    generateProblem('grade12')
  );
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [victory, setVictory] = useState<{
    open: boolean;
    score: number;
    stars: number;
    correct: number;
  }>({ open: false, score: 0, stars: 0, correct: 0 });

  const scoreRef = useRef(0);
  const correctRef = useRef(0);

  const finishGame = useCallback(() => {
    setIsPlaying(false);
    const finalScore = scoreRef.current;
    const totalCorrect = correctRef.current;
    const stars = Math.max(5, Math.min(50, totalCorrect * 3));

    setVictory({
      open: true,
      score: finalScore,
      stars,
      correct: totalCorrect,
    });

    if (activeProfile) {
      api
        .submitGameResult({
          kidProfileId: activeProfile.id,
          gameType: 'MathDash',
          score: finalScore,
          starsEarned: stars,
          durationSeconds: TOTAL_TIME,
        })
        .then((res) => {
          updateStars(res.newTotalStars);
          queryClient.invalidateQueries({ queryKey: ['profiles'] });
          queryClient.invalidateQueries({ queryKey: ['leaderboard'] });
        })
        .catch(() => {});
    }
  }, [activeProfile, queryClient, updateStars]);

  const startGame = (selectedLevel: MathLevel = level) => {
    playClick();
    setLevel(selectedLevel);
    scoreRef.current = 0;
    correctRef.current = 0;
    setScore(0);
    setStreak(0);
    setCorrectCount(0);
    setTimeLeft(TOTAL_TIME);
    setProblem(generateProblem(selectedLevel));
    setFeedback(null);
    setVictory({ open: false, score: 0, stars: 0, correct: 0 });
    setIsPlaying(true);
  };

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          finishGame();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPlaying, finishGame]);

  const handleAnswer = (chosen: number) => {
    if (!isPlaying) return;
    if (chosen === problem.answer) {
      playCorrect();
      const nextStreak = streak + 1;
      const gained = 20 + (nextStreak >= 3 ? 10 : 0);
      scoreRef.current += gained;
      correctRef.current += 1;
      setScore(scoreRef.current);
      setCorrectCount(correctRef.current);
      setStreak(nextStreak);
      setFeedback('correct');
    } else {
      playWrong();
      setStreak(0);
      setFeedback('wrong');
    }

    setTimeout(() => {
      setFeedback(null);
      setProblem(generateProblem(level));
    }, 260);
  };

  const progressPct = (timeLeft / TOTAL_TIME) * 100;
  const barColor =
    progressPct > 50
      ? 'bg-emerald-500'
      : progressPct > 25
        ? 'bg-amber-400'
        : 'bg-rose-500';

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-800">
            🧮 Toán Học Siêu Tốc
          </h1>
          <p className="text-base font-bold text-slate-500">
            Tính nhẩm thật nhanh trong 60 giây để đốt cháy chuỗi Streak!
          </p>
        </div>

        {/* Level selector */}
        <div className="flex gap-2">
          <ToyButton
            size="sm"
            color={level === 'grade12' ? 'blue' : 'white'}
            onClick={() => {
              setLevel('grade12');
              if (isPlaying) startGame('grade12');
            }}
          >
            🐣 Lớp 1–2
          </ToyButton>
          <ToyButton
            size="sm"
            color={level === 'grade35' ? 'purple' : 'white'}
            onClick={() => {
              setLevel('grade35');
              if (isPlaying) startGame('grade35');
            }}
          >
            🚀 Lớp 3–5
          </ToyButton>
        </div>
      </div>

      {/* Main Card */}
      <div className="rounded-3xl bg-white p-6 sm:p-8 shadow-xl border-4 border-sky-200">
        {!isPlaying && !victory.open ? (
          <div className="py-10 text-center">
            <div className="text-7xl mb-4">🧮⚡</div>
            <h2 className="text-3xl font-black text-slate-800">
              Cấp độ: {level === 'grade12' ? 'Lớp 1 – 2 (Cộng Trừ ≤ 20)' : 'Lớp 3 – 5 (+ − × ÷ ≤ 100)'}
            </h2>
            <p className="mt-2 mb-6 text-base font-bold text-slate-500">
              Trả lời đúng 3 câu liên tiếp để kích hoạt ngọn lửa Streak thưởng điểm!
            </p>
            <ToyButton size="xl" color="green" onClick={() => startGame(level)}>
              <Play className="h-6 w-6 fill-current" />
              BẮT ĐẦU TÍNH NHẨM!
            </ToyButton>
          </div>
        ) : (
          <>
            {/* Top HUD */}
            <div className="flex items-center justify-between gap-4 mb-3">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-amber-100 px-4 py-1.5 font-black text-amber-700">
                  Điểm: {score}
                </div>
                <div className="rounded-2xl bg-sky-100 px-4 py-1.5 font-black text-sky-700">
                  Đúng: {correctCount}
                </div>
              </div>

              {/* Streak Flame */}
              <motion.div
                animate={
                  streak >= 3
                    ? { scale: [1, 1.15, 1] }
                    : { scale: 1 }
                }
                transition={{ repeat: streak >= 3 ? Infinity : 0, duration: 0.7 }}
                className={[
                  'flex items-center gap-1.5 rounded-2xl px-4 py-1.5 font-black',
                  streak >= 3
                    ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-md'
                    : 'bg-slate-100 text-slate-500',
                ].join(' ')}
              >
                <Flame
                  className={[
                    'h-5 w-5',
                    streak >= 3 ? 'fill-yellow-300 text-yellow-200' : '',
                  ].join(' ')}
                />
                Streak {streak}
              </motion.div>
            </div>

            {/* Progress Timer Bar */}
            <div className="mb-7">
              <div className="mb-1 flex justify-between text-xs font-extrabold text-slate-500">
                <span>Thời gian còn lại</span>
                <span className={timeLeft <= 15 ? 'text-rose-500' : ''}>
                  {timeLeft} giây
                </span>
              </div>
              <div className="h-4 w-full overflow-hidden rounded-full bg-slate-100 border border-slate-200">
                <motion.div
                  className={`h-full rounded-full transition-colors duration-300 ${barColor}`}
                  animate={{ width: `${progressPct}%` }}
                  transition={{ duration: 0.4 }}
                />
              </div>
            </div>

            {/* Big Equation */}
            <motion.div
              key={problem.expression}
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className={[
                'mb-7 rounded-3xl py-10 text-center text-5xl sm:text-6xl font-black tracking-wide border-4 transition-colors',
                feedback === 'correct'
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-700'
                  : feedback === 'wrong'
                    ? 'bg-rose-50 border-rose-400 text-rose-600'
                    : 'bg-sky-50 border-sky-200 text-slate-800',
              ].join(' ')}
            >
              {problem.expression}
            </motion.div>

            {/* 4 Big 3D Options */}
            <div className="grid grid-cols-2 gap-4">
              {problem.options.map((opt, i) => (
                <ToyButton
                  key={`${problem.expression}-${opt}-${i}`}
                  size="xl"
                  color={OPTION_COLORS[i]}
                  onClick={() => handleAnswer(opt)}
                  silent
                  className="py-6 text-3xl"
                >
                  {opt}
                </ToyButton>
              ))}
            </div>

            {streak >= 3 && (
              <div className="mt-4 flex items-center justify-center gap-1.5 text-sm font-black text-orange-500">
                <Sparkles className="h-4 w-4" />
                Siêu đỉnh! Bé đang có chuỗi {streak} câu đúng liên tiếp!
              </div>
            )}
          </>
        )}
      </div>

      <VictoryModal
        isOpen={victory.open}
        title="Thần Đồng Toán Học!"
        subtitle={`Bé đã giải đúng ${victory.correct} phép tính trong 60 giây!`}
        emoji="🧮"
        score={victory.score}
        starsEarned={victory.stars}
        onPlayAgain={() => startGame(level)}
        onGoHome={() => setRoute('home')}
      />
    </div>
  );
};
