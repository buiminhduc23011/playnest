import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { HelpCircle, Sparkles, Star, Volume2 } from 'lucide-react';
import { cancelSpeech } from '../../services/audio';
import { api } from '../../services/api';
import type { QuizQuestion } from '../../types';
import { useKidStore } from '../../store/useKidStore';
import { useSoundEffects } from '../../hooks/useSoundEffects';
import { ToyButton } from '../../components/ui/ToyButton';
import { VictoryModal } from '../../components/ui/VictoryModal';

const OPTION_COLORS = ['pink', 'orange', 'blue', 'purple'] as const;
const OPTION_LABELS = ['A', 'B', 'C', 'D'];

const OFFLINE_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 901,
    ageGroup: 1,
    category: 'Cổ tích & Trái cây',
    questionText:
      'Quả gì chín vàng ươm, thơm lừng ngọt lịm và trùng tên với Bé Xoài đáng yêu?',
    mediaEmoji: '🥭',
    options: ['Quả xoài', 'Quả ổi', 'Quả chanh', 'Quả mận'],
    correctIndex: 0,
  },
  {
    id: 902,
    ageGroup: 1,
    category: 'Cổ tích & Trái cây',
    questionText:
      'Nàng công chúa nào đánh rơi chiếc giày thủy tinh trong đêm dạ hội?',
    mediaEmoji: '👠',
    options: [
      'Nàng Bạch Tuyết',
      'Cô bé Lọ Lem',
      'Nàng Tiên Cá',
      'Công chúa Tóc Mây',
    ],
    correctIndex: 1,
  },
  {
    id: 903,
    ageGroup: 1,
    category: 'Động vật',
    questionText: 'Chú gấu trúc đáng yêu thích ăn nhất món gì?',
    mediaEmoji: '🐼',
    options: ['Cà rốt', 'Lá tre, trúc', 'Cá rán', 'Kem dâu'],
    correctIndex: 1,
  },
  {
    id: 904,
    ageGroup: 1,
    category: 'Khoa học vui',
    questionText: 'Cầu vồng sau cơn mưa có bao nhiêu màu sắc chính?',
    mediaEmoji: '🌈',
    options: ['3 màu', '5 màu', '7 màu', '10 màu'],
    correctIndex: 2,
  },
  {
    id: 905,
    ageGroup: 1,
    category: 'Cổ tích & Trái cây',
    questionText:
      'Nàng Bạch Tuyết sống cùng bao nhiêu chú lùn tốt bụng trong rừng?',
    mediaEmoji: '🍎',
    options: ['3 chú lùn', '5 chú lùn', '7 chú lùn', '9 chú lùn'],
    correctIndex: 2,
  },
  {
    id: 906,
    ageGroup: 1,
    category: 'Vũ trụ',
    questionText: 'Vào đêm rằm Trung thu, Mặt Trăng có hình dạng gì?',
    mediaEmoji: '🌕',
    options: ['Hình vuông', 'Hình tam giác', 'Hình tròn', 'Hình ngôi sao'],
    correctIndex: 2,
  },
  {
    id: 907,
    ageGroup: 1,
    category: 'Đố vui dân gian',
    questionText:
      'Con gì hai mắt tròn xoe, thích bắt chuột và kêu "Meo meo"?',
    mediaEmoji: '🐱',
    options: ['Con chó', 'Con mèo', 'Con chuột', 'Con thỏ'],
    correctIndex: 1,
  },
  {
    id: 908,
    ageGroup: 1,
    category: 'Khoa học vui',
    questionText:
      'Khi trộn màu Đỏ và màu Vàng với nhau, Bé Xoài được màu gì?',
    mediaEmoji: '🎨',
    options: ['Màu xanh lá', 'Màu cam', 'Màu tím', 'Màu đen'],
    correctIndex: 1,
  },
];

export const KidsQuizGame: React.FC = () => {
  const {
    activeProfile,
    updateStars,
    addLocalStars,
    recordGamePlay,
    setRoute,
  } = useKidStore();
  const { playCorrect, playWrong, playClick, speakVietnamese } =
    useSoundEffects();
  const queryClient = useQueryClient();

  const ageGroup = activeProfile?.ageGroup ?? 1;
  const [roundSeed, setRoundSeed] = useState(0);

  const { data: apiQuestions, isLoading } = useQuery({
    queryKey: ['quiz-questions', ageGroup, roundSeed],
    queryFn: () => api.getQuizQuestions(ageGroup, 10),
    retry: 1,
  });

  const questions = useMemo(() => {
    if (apiQuestions?.length) return apiQuestions;
    return [...OFFLINE_QUIZ_QUESTIONS].sort(() => Math.random() - 0.5);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiQuestions, roundSeed]);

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

  const handleReadAloud = () => {
    if (!currentQuestion) return;
    const optsSpeech = currentQuestion.options
      .map((o, i) => `Đáp án ${OPTION_LABELS[i]}: ${o}`)
      .join('. ');
    speakVietnamese(`${currentQuestion.questionText}. ${optsSpeech}`);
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
    } catch {
      addLocalStars(-10);
    } finally {
      const wrongIndices = currentQuestion.options
        .map((_, idx) => idx)
        .filter((idx) => idx !== currentQuestion.correctIndex)
        .sort(() => Math.random() - 0.5)
        .slice(0, 2);

      playClick();
      setHiddenOptions(wrongIndices);
      setUsingLifeline(false);
    }
  };

  const handleAnswer = (optIdx: number) => {
    if (!currentQuestion || selectedIdx !== null || usingLifeline) return;
    cancelSpeech();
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

    if (currentIdx + 1 < questions.length) return;
    const duration = Math.max(
      1,
      Math.round((Date.now() - startTime) / 1000)
    );
    const starsEarned = Math.max(5, nextCorrect * 4);
    setVictory({
      open: false,
      score: nextScore,
      stars: starsEarned,
      correct: nextCorrect,
    });
    recordGamePlay('KidsQuiz');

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
        .catch(() => {
          addLocalStars(starsEarned);
        });
    }
  };

  const continueQuiz = () => {
    if (selectedIdx === null) return;
    cancelSpeech();
    if (currentIdx + 1 === questions.length) {
      setVictory(result => ({ ...result, open: true }));
      return;
    }
    setCurrentIdx(i => i + 1);
    setSelectedIdx(null);
    setHiddenOptions([]);
  };

  if (isLoading) {
    return (
      <div className="py-20 text-center text-xl font-black text-pink-600">
        💡 Đang chuẩn bị câu đố vui cho Bé Xoài...
      </div>
    );
  }

  if (!currentQuestion) return null;

  const canUse5050 =
    selectedIdx === null &&
    hiddenOptions.length === 0 &&
    (activeProfile?.totalStars ?? 0) >= 10;

  return (
    <div className="mx-auto max-w-3xl px-3 sm:px-4 py-4 sm:py-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-800">
            💡 Đố vui cổ tích
          </h1>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <ToyButton
            size="sm"
            color="white"
            onClick={handleReadAloud}
            title="Đọc to câu hỏi bằng tiếng Việt"
            className="!px-2"
          >
            <Volume2 className="h-4 w-4 text-pink-500" />
            Nghe câu hỏi
          </ToyButton>

          {selectedIdx !== null ? (
            <ToyButton color="purple" size="sm" onClick={continueQuiz}>
              {currentIdx + 1 === questions.length ? 'Xem kết quả' : 'Câu tiếp'} →
            </ToyButton>
          ) : (
            <ToyButton
              size="sm"
              color={canUse5050 ? 'yellow' : 'slate'}
              disabled={!canUse5050 || usingLifeline}
              onClick={handleUse5050}
              title="Ẩn 2 đáp án sai (tốn 10 Sao)"
              className="!px-2 !gap-1"
            >
              <HelpCircle className="h-4 w-4" />
              Gợi ý (−10 <Star aria-label="sao" className="h-3.5 w-3.5 fill-amber-500 text-amber-600" />)
            </ToyButton>
          )}
        </div>
      </div>

      {/* Progress & Score */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="rounded-2xl bg-white px-3.5 py-1.5 text-sm sm:text-base font-black text-pink-600 shadow-xs border-2 border-pink-100 shrink-0">
          Câu {currentIdx + 1}/{questions.length}
        </div>
        <div className="flex-1 h-3 sm:h-3.5 rounded-full bg-white border border-pink-100 overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-pink-400 to-violet-500"
            animate={{
              width: `${((currentIdx + 1) / questions.length) * 100}%`,
            }}
          />
        </div>
        <div className="rounded-2xl bg-amber-100 px-3.5 py-1.5 text-sm sm:text-base font-black text-amber-700 border-2 border-amber-200 shrink-0">
          {score} điểm
        </div>
      </div>

      {/* Question Card */}
      <motion.div
        key={currentQuestion.id}
        initial={{ y: 14, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="rounded-3xl bg-white p-4 sm:p-8 shadow-xl border-4 border-pink-200"
      >
        <div className="flex flex-wrap sm:flex-col gap-x-2 items-center justify-center text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-pink-100 px-3.5 py-1 text-xs font-black uppercase tracking-wider text-pink-600">
            <Sparkles className="h-3.5 w-3.5" />
            {currentQuestion.category}
          </span>

          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ repeat: Infinity, duration: 2.5 }}
            className="my-2 sm:my-5 text-4xl sm:text-8xl drop-shadow-sm"
          >
            {currentQuestion.mediaEmoji}
          </motion.div>

          <h2 className="w-full text-lg sm:text-2xl md:text-3xl font-black text-slate-800 leading-snug">
            {currentQuestion.questionText}
          </h2>
        </div>

        {/* Options */}
        <div className="mt-4 sm:mt-7 grid grid-cols-2 gap-2 sm:gap-4">
          {currentQuestion.options.map((opt, idx) => {
            const isHidden = hiddenOptions.includes(idx);
            if (isHidden) {
              return (
                <div
                  key={idx}
                  className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 py-3.5 text-center text-sm font-bold text-slate-300 select-none"
                >
                  Đã loại bỏ (50/50)
                </div>
              );
            }

            let btnColor:
              | 'pink'
              | 'orange'
              | 'blue'
              | 'purple'
              | 'green'
              | 'red' = OPTION_COLORS[idx];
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
                disabled={selectedIdx !== null || usingLifeline}
                onClick={() => handleAnswer(idx)}
                silent
                className="disabled:!opacity-100 !justify-start text-left min-h-14 !gap-1.5 !py-2 sm:!py-4 !px-2 sm:!px-6"
              >
                <span className="flex h-5 w-5 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-lg bg-white/25 text-sm sm:text-base font-black">
                  {selectedIdx !== null && idx === currentQuestion.correctIndex ? '✓' : OPTION_LABELS[idx]}
                </span>
                <span className="text-base sm:text-lg leading-tight">
                  {opt}
                </span>
              </ToyButton>
            );
          })}
        </div>
      </motion.div>

      <VictoryModal
        isOpen={victory.open}
        title="Công Chúa Thông Thái!"
        subtitle={`Bé Xoài trả lời đúng ${victory.correct}/${questions.length} câu hỏi!`}
        emoji="🎓"
        score={victory.score}
        starsEarned={victory.stars}
        onPlayAgain={resetGame}
        onGoHome={() => setRoute('home')}
      />
    </div>
  );
};
