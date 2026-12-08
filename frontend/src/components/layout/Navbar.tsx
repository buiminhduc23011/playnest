import React from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  ChevronLeft,
  Home,
  ShoppingBag,
  Star,
  Trophy,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useKidStore } from '../../store/useKidStore';
import { useSoundEffects } from '../../hooks/useSoundEffects';
import { ToyButton } from '../ui/ToyButton';

interface NavbarProps {
  onOpenProfileSelector: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenProfileSelector }) => {
  const { activeProfile, soundEnabled, currentRoute, toggleSound, setRoute } =
    useKidStore();
  const { playClick } = useSoundEffects();

  return (
    <header className="sticky top-0 z-40 border-b-4 border-pink-200 bg-white/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:px-4 sm:py-3">
        {/* Left: Back button on mobile when inside a game, or Brand */}
        <div className="flex items-center gap-2 min-w-0">
          {currentRoute !== 'home' && (
            <button
              onClick={() => {
                playClick();
                setRoute('home');
              }}
              className="flex md:hidden h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-pink-50 border-2 border-pink-200 text-pink-600 active:scale-95 cursor-pointer"
              aria-label="Về trang chủ"
            >
              <ChevronLeft className="h-5 w-5 stroke-[2.8]" />
            </button>
          )}

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => {
              playClick();
              setRoute('home');
            }}
            className="flex items-center gap-2 sm:gap-2.5 cursor-pointer min-w-0"
          >
            <div className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-400 via-rose-400 to-amber-400 text-2xl shadow-md border-b-4 border-rose-600">
              🥭
            </div>
            <div className="text-left truncate">
              <div className="text-base sm:text-xl font-black leading-tight bg-gradient-to-r from-pink-600 to-amber-500 bg-clip-text text-transparent truncate">
                Bé Xoài Wonder
              </div>
              <div className="hidden xs:block text-[11px] sm:text-xs font-extrabold text-pink-400 truncate">
                Khu Vui Chơi Công Chúa Nhỏ ✨
              </div>
            </div>
          </motion.button>
        </div>

        {/* Center/Right Nav (Tablet & Desktop >= md) */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <nav className="hidden md:flex items-center gap-2">
            {currentRoute !== 'home' && (
              <ToyButton
                size="sm"
                color="white"
                onClick={() => setRoute('home')}
              >
                <Home className="h-4 w-4 text-pink-500" />
                <span>Trang chủ</span>
              </ToyButton>
            )}

            <ToyButton
              size="sm"
              color={currentRoute === 'badges' ? 'pink' : 'white'}
              onClick={() => setRoute('badges')}
            >
              <Award className="h-4 w-4 text-pink-500" />
              <span>Huy Hiệu</span>
            </ToyButton>

            <ToyButton
              size="sm"
              color={currentRoute === 'shop' ? 'purple' : 'white'}
              onClick={() => setRoute('shop')}
            >
              <ShoppingBag className="h-4 w-4 text-violet-500" />
              <span>Tủ Đồ</span>
            </ToyButton>

            <ToyButton
              size="sm"
              color={currentRoute === 'leaderboard' ? 'orange' : 'white'}
              onClick={() => setRoute('leaderboard')}
            >
              <Trophy className="h-4 w-4 text-amber-500" />
              <span>Bảng Vàng</span>
            </ToyButton>
          </nav>

          {/* Star Badge */}
          {activeProfile && (
            <motion.button
              key={activeProfile.totalStars}
              initial={{ scale: 1.18 }}
              animate={{ scale: 1 }}
              onClick={() => {
                playClick();
                setRoute('shop');
              }}
              className="flex items-center gap-1 sm:gap-1.5 rounded-2xl bg-amber-100 border-2 border-amber-300 px-2.5 sm:px-3.5 py-1.5 font-black text-sm sm:text-base text-amber-700 shadow-xs cursor-pointer"
              title="Số Sao vàng của bé"
            >
              <Star className="h-4 w-4 sm:h-5 sm:w-5 fill-amber-400 text-amber-500" />
              <span>{activeProfile.totalStars}</span>
            </motion.button>
          )}

          {/* Profile Switcher */}
          {activeProfile && (
            <button
              onClick={() => {
                playClick();
                onOpenProfileSelector();
              }}
              className="flex items-center gap-1.5 sm:gap-2 rounded-2xl bg-pink-50 hover:bg-pink-100 border-2 border-pink-200 px-2.5 sm:px-3 py-1.5 cursor-pointer transition-colors"
              title="Hồ sơ của bé"
            >
              <span className="text-xl sm:text-2xl leading-none">
                {activeProfile.avatarEmoji}
              </span>
              <div className="hidden lg:block text-left leading-tight">
                <div className="text-sm font-black text-slate-800">
                  {activeProfile.displayName}
                </div>
                <div className="text-[11px] font-bold text-pink-600">
                  {activeProfile.ageGroup === 1 ? '6–7 tuổi' : '8–10 tuổi'}
                </div>
              </div>
              <Users className="hidden sm:block h-3.5 w-3.5 text-pink-500" />
            </button>
          )}

          {/* Sound Toggle */}
          <ToyButton
            size="sm"
            color={soundEnabled ? 'pink' : 'slate'}
            onClick={toggleSound}
            silent
            className="!px-2.5 sm:!px-3.5"
            title={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4" />
            )}
          </ToyButton>
        </div>
      </div>
    </header>
  );
};
