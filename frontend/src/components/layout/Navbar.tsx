import React from 'react';
import { motion } from 'framer-motion';
import {
  Home,
  ShoppingBag,
  Star,
  Trophy,
  Volume2,
  VolumeX,
  Users,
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
    <header className="sticky top-0 z-40 border-b-4 border-sky-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        {/* Brand */}
        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => {
            playClick();
            setRoute('home');
          }}
          className="flex items-center gap-2.5 cursor-pointer"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-2xl shadow-md border-b-4 border-orange-600">
            🎮
          </div>
          <div className="text-left">
            <div className="text-xl font-black leading-none text-sky-600">
              Tiny Arcade
            </div>
            <div className="text-xs font-extrabold text-amber-500">
              Khu Vui Chơi Nhỏ
            </div>
          </div>
        </motion.button>

        {/* Quick Nav */}
        <div className="flex flex-wrap items-center gap-2">
          {currentRoute !== 'home' && (
            <ToyButton
              size="sm"
              color="white"
              onClick={() => setRoute('home')}
            >
              <Home className="h-4 w-4 text-sky-500" />
              <span className="hidden sm:inline">Trang chủ</span>
            </ToyButton>
          )}

          <ToyButton
            size="sm"
            color={currentRoute === 'shop' ? 'purple' : 'white'}
            onClick={() => setRoute('shop')}
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Cửa Hàng</span>
          </ToyButton>

          <ToyButton
            size="sm"
            color={currentRoute === 'leaderboard' ? 'orange' : 'white'}
            onClick={() => setRoute('leaderboard')}
          >
            <Trophy className="h-4 w-4" />
            <span className="hidden sm:inline">Xếp Hạng</span>
          </ToyButton>

          {/* Star Badge */}
          {activeProfile && (
            <motion.div
              key={activeProfile.totalStars}
              initial={{ scale: 1.2 }}
              animate={{ scale: 1 }}
              className="flex items-center gap-1.5 rounded-2xl bg-amber-100 border-2 border-amber-300 px-3.5 py-1.5 font-black text-amber-700 shadow-xs"
            >
              <Star className="h-5 w-5 fill-amber-400 text-amber-500" />
              <span>{activeProfile.totalStars}</span>
            </motion.div>
          )}

          {/* Profile Switcher */}
          {activeProfile && (
            <button
              onClick={() => {
                playClick();
                onOpenProfileSelector();
              }}
              className="flex items-center gap-2 rounded-2xl bg-sky-50 hover:bg-sky-100 border-2 border-sky-200 px-3 py-1.5 cursor-pointer transition-colors"
              title="Đổi hồ sơ bé"
            >
              <span className="text-2xl leading-none">
                {activeProfile.avatarEmoji}
              </span>
              <div className="hidden md:block text-left leading-tight">
                <div className="text-sm font-black text-slate-800">
                  {activeProfile.displayName}
                </div>
                <div className="text-[11px] font-bold text-sky-600">
                  {activeProfile.ageGroup === 1 ? '6–7 tuổi' : '8–10 tuổi'}
                </div>
              </div>
              <Users className="h-4 w-4 text-sky-500" />
            </button>
          )}

          {/* Sound Toggle */}
          <ToyButton
            size="sm"
            color={soundEnabled ? 'green' : 'slate'}
            onClick={toggleSound}
            silent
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
