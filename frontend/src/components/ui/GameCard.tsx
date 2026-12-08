import React from 'react';
import { motion } from 'framer-motion';
import { Play } from 'lucide-react';
import { useSoundEffects } from '../../hooks/useSoundEffects';

interface GameCardProps {
  title: string;
  subtitle: string;
  emoji: string;
  badge: string;
  gradientClass: string;
  borderClass: string;
  onPlay: () => void;
}

export const GameCard: React.FC<GameCardProps> = ({
  title,
  subtitle,
  emoji,
  badge,
  gradientClass,
  borderClass,
  onPlay,
}) => {
  const { playClick } = useSoundEffects();

  const handleClick = () => {
    playClick();
    onPlay();
  };

  return (
    <motion.div
      onClick={handleClick}
      whileHover={{ y: -5, scale: 1.015 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 380, damping: 22 }}
      className={[
        'group relative cursor-pointer rounded-3xl p-4 sm:p-5 text-white shadow-lg border-b-[6px] overflow-hidden select-none',
        gradientClass,
        borderClass,
      ].join(' ')}
    >
      {/* Decorative soft bubbles */}
      <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/15 blur-sm" />
      <div className="pointer-events-none absolute -left-8 -bottom-8 h-20 w-20 rounded-full bg-black/10" />

      <div className="relative z-10 flex flex-col h-full justify-between gap-3.5">
        <div className="flex items-start justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-white/25 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider backdrop-blur-xs">
            {badge}
          </span>
          <motion.div
            animate={{ rotate: [0, -6, 6, 0] }}
            transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
            className="text-4xl sm:text-5xl drop-shadow-md shrink-0"
          >
            {emoji}
          </motion.div>
        </div>

        <div>
          <h3 className="text-xl sm:text-2xl font-black drop-shadow-xs leading-snug">
            {title}
          </h3>
          <p className="mt-1 text-xs sm:text-sm font-bold text-white/92 leading-snug">
            {subtitle}
          </p>
        </div>

        <div className="pt-0.5">
          <span className="inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-2 text-xs sm:text-sm font-black text-slate-800 shadow-sm group-hover:scale-105 transition-transform">
            <Play className="h-4 w-4 fill-current text-pink-500" />
            Chơi ngay!
          </span>
        </div>
      </div>
    </motion.div>
  );
};
