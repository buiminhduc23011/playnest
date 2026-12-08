import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { HelpCircle, Sparkles, Star } from 'lucide-react';
import { api } from '../../services/api';
import { useKidStore } from '../../store/useKidStore';
import { useSoundEffects } from '../../hooks/useSoundEffects';
import { ToyButton } from '../../components/ui/ToyButton';
import { VictoryModal } from '../../components/ui/VictoryModal';

const OPTION_COLORS = ['blue', 'orange', 'green', 'purple'] as const;
const OPTION_LABELS = ['A', 'B', 'C', 'D'];

export const KidsQuizGame: React.FC = () => {
  const { activeProfile, updateStars, setRoute } = useKidStore();
  const { playCorrect, playWrong, playClick } = useSoundEffects();
  const queryClient = useQueryClient();

  const ageGroup = activeProfile?.ageGroup ?? 1;
  const [roundSeed, setRoundSeed] = useState(0);

  const {
    data: questions = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['quiz-questions', ageGroup, roundSeed],
    queryFn: () => api.getQuizQuestions(ageGroup, 10),
  });

  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [hiddenOptions, setHiddenOptions] = useState<number[]>([]);
  const [usingLifeline, setUsingLifeline] = useState(false);
  const [startTime, setStartTime] = useState(Date.now());
  const [victory, setVictory] = useState<{
    open: boolean;
    score: number;
    stars: number;
    correct: number;
  }>({ open: false, score: 0, stars: 0, correct: 0 });

  const currentQuestion = questions[currentIdx];

  const resetGame = () => {
    playClick();
    setCurrentIdx(0);
    setScore(0);
    setCorrectCount(0);
    setSelectedIdx(null);
    setHiddenOptions([]);
    setStartTime(Date.now());
    setVictory({ open: false, score: 0, stars: 0, correct: 0 });
    setRoundSeed((s) => s + 1);
  };

  const handleUse5050 = async () => {
    if (
      !currentQuestion ||
      !activeProfile ||
      selectedIdx !== null ||
      hiddenOptions.length > 0 ||
      activeProfile.totalStars < 10 ||
      usingLifeline
    ) {
      return;
    }

    setUsingLifeline(true);
    try {
      const updatedProfile = await api.spendStars(
        activeProfile.id,
        10,
        'KidsQuiz 50/50'
      );
      updateStars(updatedProfile.totalStars);
      queryClient.invalidateQueries({ queryKey: ['profiles'] });

      const wrongIndices = currentQuestion.options
        .map((_, idx) => idx)
        .filter((idx) => idx !== currentQuestion.correctIndex)
        .sort(() => Math.random() - 0.5)
        .slice(0, 2);

      playClick();
      setHiddenOptions(wrongIndices);
    } catch {
      playWrong();
    } finally {
      setUsingLifeline(false);
    }
  };

  const handleAnswer = (optIdx: number) => {
    if (!currentQuestion || selectedIdx !== null) return;
    setSelectedIdx(optIdx);

    const isRight = optIdx === currentQuestion.correctIndex;
    const nextScore = isRight ? score + 100 : score;
    const nextCorrect = isRight ? correctCount + 1 : correctCount;

    if (isRight) {
      playCorrect();
      setScore(nextScore);
      setCorrectCount(nextCorrect);
    } else {
      playWrong();
    }

    setTimeout(() => {
      if (currentIdx + 1 >= questions.length) {
        const duration = Math.max(
          1,
          Math.round((Date.now() - startTime) / 1000)
        );
        const starsEarned = Math.max(5, nextCorrect * 4);
        setVictory({
          open: true,
          score: nextScore,
          stars: starsEarned,
          correct: nextCorrect,
        });

        if (activeProfile) {
          api
            .submitGameResult({
              kidProfileId: activeProfile.id,
              gameType: 'KidsQuiz',
              score: nextScore,
              starsEarned,
              durationSeconds: duration,
            })
            .then((res) => {
              updateStars(res.newTotalStars);
              queryClient.invalidateQueries({ queryKey: ['profiles'] });
              queryClient.invalidateQueries({ queryKey: ['leaderboard'] });
            })
            .catch(() => {});
        }
      } else {
        setCurrentIdx((i) => i + 1);
        setSelectedIdx(null);
        setHiddenOptions([]);
      }
    }, 950);
  };

  if (isLoading) {
    return (
      <div className="py-20 text-center text-xl font-black text-sky-600">
        💡 Đang chuẩn bị 10 câu đố vui cho bé...
      </div>
    );
  }

  if (isError || !currentQuestion) {
    return (
      <div className="py-20 text-center">
        <p className="text-xl font-black text-rose-500">
          Không tải được câu hỏi, bé thử lại nhé!
        </p>
        <ToyButton className="mt-4" onClick={resetGame}>
          Thử lại
        </ToyButton>
      </div>
    );
  }

  const canUse5050 =
    selectedIdx === null &&
    hiddenOptions.length === 0 &&
    (activeProfile?.totalStars ?? 0) >= 10;

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-800">
            💡 Đố Vui Emoji
          </h1>
          <p className="text-base font-bold text-slate-500">
            Gói câu hỏi dành riêng cho bé {ageGroup === 1 ? '6–7 tuổi' : '8–10 tuổi'}!
          </p>
        </div>

        <ToyButton
          size="sm"
          color={canUse5050 ? 'yellow' : 'slate'}
          disabled={!canUse5050 || usingLifeline}
          onClick={handleUse5050}
          title="Ẩn 2 đáp án sai (tốn 10 Sao)"
        >
          <HelpCircle className="h-4 w-4" />
          Trợ giúp 50/50 (-10
          <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-600 inline" />)
        </ToyButton>
      </div>

      {/* Progress & Score */}
      <div className="mb-5 flex items-center justify-between gap-4">
        <div className="rounded-2xl bg-white px-4 py-2 font-black text-sky-600 shadow-xs border-2 border-sky-100">
          Câu {currentIdx + 1} / {questions.length}
        </div>
        <div className="flex-1 h-3.5 rounded-full bg-white border border-sky-100 overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-sky-400 to-violet-500"
            animate={{
              width: `${((currentIdx + 1) / questions.length) * 100}%`,
            }}
          />
        </div>
        <div className="rounded-2xl bg-amber-100 px-4 py-2 font-black text-amber-700 border-2 border-amber-200">
          {score} điểm
        </div>
      </div>

      {/* Question Card */}
      <motion.div
        key={currentQuestion.id}
        initial={{ y: 16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="rounded-3xl bg-white p-6 sm:p-8 shadow-xl border-4 border-pink-200"
      >
        <div className="flex flex-col items-center text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-pink-100 px-4 py-1 text-xs font-black uppercase tracking-wider text-pink-600">
            <Sparkles className="h-3.5 w-3.5" />
            {currentQuestion.category}
          </span>

          <motion.div
            animate={{ scale: [1, 1.12, 1] }}
            transition={{ repeat: Infinity, duration: 2.5 }}
            className="my-5 text-7xl sm:text-8xl drop-shadow-sm"
          >
            {currentQuestion.mediaEmoji}
          </motion.div>

          <h2 className="text-2xl sm:text-3xl font-black text-slate-800 leading-snug">
            {currentQuestion.questionText}
          </h2>
        </div>

        {/* Options */}
        <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {currentQuestion.options.map((opt, idx) => {
            const isHidden = hiddenOptions.includes(idx);
            if (isHidden) {
              return (
                <div
                  key={idx}
                  className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 py-4 text-center text-sm font-bold text-slate-300 select-none"
                >
                  Đã loại bỏ (50/50)
                </div>
              );
            }

            let btnColor: 'blue' | 'orange' | 'green' | 'purple' | 'red' =
              OPTION_COLORS[idx];
            if (selectedIdx !== null) {
              if (idx === currentQuestion.correctIndex) {
                btnColor = 'green';
              } else if (idx === selectedIdx) {
                btnColor = 'red';
              }
            }

            return (
              <ToyButton
                key={idx}
                size="lg"
                color={btnColor}
                disabled={selectedIdx !== null}
                onClick={() => handleAnswer(idx)}
                silent
                className="justify-start text-left py-4"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/25 text-base font-black">
                  {OPTION_LABELS[idx]}
                </span>
                <span className="text-lg leading-tight">{opt}</span>
              </ToyButton>
            );
          })}
        </div>
      </motion.div>

      <VictoryModal
        isOpen={victory.open}
        title="Nhà Thông Thái Nhí!"
        subtitle={`Bé trả lời đúng ${victory.correct}/${questions.length} câu hỏi!`}
        emoji="🎓"
        score={victory.score}
        starsEarned={victory.stars}
        onPlayAgain={resetGame}
        onGoHome={() => setRoute('home')}
      />
    </div>
  );
};
