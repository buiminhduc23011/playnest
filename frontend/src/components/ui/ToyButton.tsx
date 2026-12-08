import React from 'react';
import { motion } from 'framer-motion';
import { useSoundEffects } from '../../hooks/useSoundEffects';

type ToyColor =
  | 'blue'
  | 'orange'
  | 'green'
  | 'purple'
  | 'pink'
  | 'yellow'
  | 'red'
  | 'slate'
  | 'white';

type ToySize = 'sm' | 'md' | 'lg' | 'xl';

interface ToyButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  color?: ToyColor;
  size?: ToySize;
  disabled?: boolean;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  silent?: boolean;
  title?: string;
}

const COLOR_MAP: Record<ToyColor, string> = {
  blue: 'bg-sky-500 hover:bg-sky-400 text-white border-sky-700',
  orange: 'bg-orange-500 hover:bg-orange-400 text-white border-orange-700',
  green: 'bg-emerald-500 hover:bg-emerald-400 text-white border-emerald-700',
  purple: 'bg-violet-500 hover:bg-violet-400 text-white border-violet-700',
  pink: 'bg-pink-500 hover:bg-pink-400 text-white border-pink-700',
  yellow: 'bg-amber-400 hover:bg-amber-300 text-amber-950 border-amber-600',
  red: 'bg-rose-500 hover:bg-rose-400 text-white border-rose-700',
  slate: 'bg-slate-200 hover:bg-slate-100 text-slate-700 border-slate-400',
  white: 'bg-white hover:bg-slate-50 text-slate-800 border-slate-300',
};

const SIZE_MAP: Record<ToySize, string> = {
  sm: 'min-h-11 min-w-11 px-3.5 py-2 text-sm rounded-xl border-b-4',
  md: 'px-5 py-3 text-base rounded-2xl border-b-4',
  lg: 'px-7 py-4 text-lg rounded-2xl border-b-[5px]',
  xl: 'px-6 sm:px-9 py-3 sm:py-5 text-xl sm:text-2xl rounded-3xl border-b-[6px]',
};

export const ToyButton: React.FC<ToyButtonProps> = ({
  children,
  onClick,
  color = 'blue',
  size = 'md',
  disabled = false,
  className = '',
  type = 'button',
  silent = false,
  title,
}) => {
  const { playClick } = useSoundEffects();

  const handleClick = () => {
    if (disabled) return;
    if (!silent) playClick();
    onClick?.();
  };

  return (
    <motion.button
      type={type}
      title={title}
      disabled={disabled}
      onClick={handleClick}
      whileHover={disabled ? undefined : { scale: 1.03 }}
      whileTap={disabled ? undefined : { scale: 0.97, y: 2 }}
      transition={{ type: 'spring', stiffness: 450, damping: 22 }}
      className={[
        'inline-flex items-center justify-center gap-2 font-extrabold tracking-wide select-none cursor-pointer transition-colors shadow-sm',
        'active:brightness-95',
        'disabled:opacity-50 disabled:cursor-not-allowed disabled:active:translate-y-0',
        COLOR_MAP[color],
        SIZE_MAP[size],
        className,
      ].join(' ')}
    >
      {children}
    </motion.button>
  );
};
