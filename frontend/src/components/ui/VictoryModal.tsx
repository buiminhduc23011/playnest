import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Home, RotateCcw, Star } from 'lucide-react';
import { ToyButton } from './ToyButton';
import { useSoundEffects } from '../../hooks/useSoundEffects';

interface VictoryModalProps {
  isOpen: boolean;
  title?: string;
  subtitle?: string;
  emoji?: string;
  score?: number;
  starsEarned: number;
  onPlayAgain: () => void;
  onGoHome: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  isOpen,
  title = 'Xuất Sắc Quá Bé Ơi!',
  subtitle,
  emoji = '🏆',
  score,
  starsEarned,
  onPlayAgain,
  onGoHome,
}) => {
  const { playWin } = useSoundEffects();

  useEffect(() => {
    if (!isOpen) return;
    playWin();
    confetti({
      particleCount: 90,
      spread: 75,
      origin: { y: 0.6 },
      colors: ['#FFD93D', '#FF6B6B', '#4D96FF', '#6BCB77', '#A66CFF'],
    });
  }, [isOpen, playWin]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <motion.div
            initial={{ scale: 0.7, opacity: 0, rotate: -4 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 20 }}
            className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-2xl border-4 border-amber-300"
          >
            <motion.div
              animate={{ scale: [1, 1.18, 1], rotate: [0, -8, 8, 0] }}
              transition={{ repeat: Infinity, duration: 2.2 }}
              className="text-7xl mb-3"
            >
              {emoji}
            </motion.div>

            <h2 className="text-3xl font-black text-slate-800">{title}</h2>
            {subtitle && (
              <p className="mt-1 text-base font-bold text-slate-500">
                {subtitle}
              </p>
            )}

            <div className="my-6 grid grid-cols-2 gap-3">
              {score !== undefined && (
                <div className="rounded-2xl bg-sky-50 border-2 border-sky-200 p-4">
                  <div className="text-xs font-extrabold uppercase text-sky-600">
                    Điểm số
                  </div>
                  <div className="mt-1 text-3xl font-black text-sky-700">
                    {score}
                  </div>
                </div>
              )}
              <div
                className={[
                  'rounded-2xl bg-amber-50 border-2 border-amber-200 p-4',
                  score === undefined ? 'col-span-2' : '',
                ].join(' ')}
              >
                <div className="text-xs font-extrabold uppercase text-amber-600">
                  Sao thưởng
                </div>
                <div className="mt-1 flex items-center justify-center gap-1.5 text-3xl font-black text-amber-600">
                  <Star className="h-7 w-7 fill-amber-400 text-amber-500" />+
                  {starsEarned}
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <ToyButton color="slate" className="flex-1" onClick={onGoHome}>
                <Home className="h-5 w-5" />
                Trang chủ
              </ToyButton>
              <ToyButton color="green" className="flex-1" onClick={onPlayAgain}>
                <RotateCcw className="h-5 w-5" />
                Chơi lại
              </ToyButton>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
