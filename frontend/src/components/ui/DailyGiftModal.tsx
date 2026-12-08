import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Sparkles, Star, X } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { useKidStore } from '../../store/useKidStore';
import { useSoundEffects } from '../../hooks/useSoundEffects';
import { ToyButton } from './ToyButton';

interface DailyGiftModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DAILY_FORTUNES = [
  {
    emoji: '🧚‍♀️',
    stars: 30,
    wish: 'Hôm nay Công Chúa Xoài cười tươi rạng rỡ như nắng mùa xuân!',
  },
  {
    emoji: '🦄',
    stars: 35,
    wish: 'Kỳ Lân Cầu Vồng gửi tặng Bé Xoài phép thuật thông minh và ngoan ngoãn!',
  },
  {
    emoji: '🥭',
    stars: 40,
    wish: 'Siêu quà Xoài Vàng ngọt lịm! Chúc Bé Xoài một ngày tràn ngập niềm vui!',
  },
  {
    emoji: '👑',
    stars: 30,
    wish: 'Vương miện lấp lánh dành tặng cô bé đáng yêu nhất nhà hôm nay!',
  },
];

export const DailyGiftModal: React.FC<DailyGiftModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { activeProfile, updateStars, addLocalStars, claimDailyGift } =
    useKidStore();
  const { playPop, playWin, playSparkle } = useSoundEffects();
  const queryClient = useQueryClient();

  const [taps, setTaps] = useState(0);
  const [reward, setReward] = useState<(typeof DAILY_FORTUNES)[number] | null>(
    null
  );

  useEffect(() => {
    if (isOpen) {
      setTaps(0);
      setReward(null);
    }
  }, [isOpen]);

  const handleTapBox = () => {
    if (reward) return;
    const next = taps + 1;
    setTaps(next);

    if (next < 3) {
      playPop(1 + next * 0.25);
      return;
    }

    // 3rd tap -> open!
    const picked =
      DAILY_FORTUNES[Math.floor(Math.random() * DAILY_FORTUNES.length)];
    setReward(picked);
    playWin();
    playSparkle();
    confetti({
      particleCount: 110,
      spread: 85,
      origin: { y: 0.55 },
    });

    const todayStr = new Date().toISOString().slice(0, 10);
    claimDailyGift(todayStr);

    if (activeProfile) {
      api
        .earnStars(activeProfile.id, picked.stars, 'Hộp quà bí ẩn hàng ngày')
        .then((updated) => {
          updateStars(updated.totalStars);
          queryClient.invalidateQueries({ queryKey: ['profiles'] });
        })
        .catch(() => {
          addLocalStars(picked.stars);
        });
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs"
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.85, opacity: 0 }}
            className="relative w-full max-w-md rounded-3xl bg-white p-6 sm:p-8 text-center shadow-2xl border-4 border-pink-300"
          >
            <button
              onClick={onClose}
              className="absolute right-4 top-4 rounded-full p-2 text-slate-400 hover:bg-pink-50 hover:text-pink-600 cursor-pointer"
              aria-label="Đóng"
            >
              <X className="h-5 w-5" />
            </button>

            {!reward ? (
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-pink-100 px-3.5 py-1 text-xs font-black uppercase text-pink-600 mb-3">
                  <Sparkles className="h-3.5 w-3.5" />
                  Quà Tặng Mỗi Ngày Cho Bé Xoài
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-800">
                  Hộp Quà Bí Ẩn!
                </h2>
                <p className="mt-1 text-sm sm:text-base font-bold text-slate-500">
                  Chạm vào hộp quà {3 - taps} lần nữa để mở bất ngờ nhé!
                </p>

                <motion.button
                  type="button"
                  onClick={handleTapBox}
                  animate={
                    taps === 0
                      ? { rotate: [0, -5, 5, 0], scale: [1, 1.05, 1] }
                      : taps === 1
                        ? { rotate: [-10, 10, -10, 10, 0], scale: 1.12 }
                        : { rotate: [-16, 16, -16, 16, 0], scale: 1.22 }
                  }
                  transition={{
                    repeat: taps === 0 ? Infinity : 0,
                    duration: taps === 0 ? 1.8 : 0.35,
                  }}
                  className="my-7 inline-flex h-36 w-36 items-center justify-center rounded-3xl bg-gradient-to-br from-pink-100 via-amber-50 to-rose-100 border-4 border-pink-200 text-8xl shadow-lg cursor-pointer select-none active:scale-95"
                >
                  🎁
                </motion.button>

                <div className="flex justify-center gap-2">
                  {[1, 2, 3].map((step) => (
                    <span
                      key={step}
                      className={[
                        'h-3 w-10 rounded-full transition-colors',
                        taps >= step ? 'bg-pink-500' : 'bg-slate-200',
                      ].join(' ')}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <div>
                <motion.div
                  initial={{ scale: 0.4, rotate: -12 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 16 }}
                  className="text-7xl sm:text-8xl mb-3"
                >
                  {reward.emoji}
                </motion.div>
                <div className="text-xs font-black uppercase tracking-wider text-pink-500">
                  ✨ Mở Quà Thành Công ✨
                </div>
                <div className="my-3 inline-flex items-center gap-2 rounded-2xl bg-amber-100 border-2 border-amber-300 px-5 py-2.5 text-2xl font-black text-amber-700">
                  <Star className="h-7 w-7 fill-amber-400 text-amber-500" />+
                  {reward.stars} Sao Vàng!
                </div>
                <p className="mt-2 mb-6 text-base font-extrabold text-slate-600 leading-relaxed">
                  “{reward.wish}”
                </p>
                <ToyButton
                  color="pink"
                  size="lg"
                  className="w-full"
                  onClick={onClose}
                >
                  Yêu quá đi! Cảm ơn hộp quà 💖
                </ToyButton>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
