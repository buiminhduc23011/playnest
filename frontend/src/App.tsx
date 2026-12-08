import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from './services/api';
import { DEFAULT_BE_XOAI_PROFILE, useKidStore } from './store/useKidStore';
import { Navbar } from './components/layout/Navbar';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { ProfileSelector } from './components/layout/ProfileSelector';
import { HomeHub } from './pages/HomeHub';
import { ShopPage } from './pages/ShopPage';
import { BadgesPage } from './pages/BadgesPage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { LuckyWheelGame } from './games/lucky-wheel/LuckyWheelGame';
import { MemoryMatchGame } from './games/memory-match/MemoryMatchGame';
import { WhackAMoleGame } from './games/whack-a-mole/WhackAMoleGame';
import { MathDashGame } from './games/math-dash/MathDashGame';
import { KidsQuizGame } from './games/kids-quiz/KidsQuizGame';
import { BubblePopGame } from './games/bubble-pop/BubblePopGame';
import { AnimalPianoGame } from './games/animal-piano/AnimalPianoGame';
import { MagicCanvasGame } from './games/magic-canvas/MagicCanvasGame';

export function App() {
  const { activeProfile, setActiveProfile, currentRoute } = useKidStore();
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const { data: profiles = [], isError } = useQuery({
    queryKey: ['profiles'],
    queryFn: api.getProfiles,
    retry: 1,
  });

  // Ensure legacy localStorage ("Bé Bông" / "Bé Bin" or null) upgrades to Bé Xoài immediately
  useEffect(() => {
    if (
      !activeProfile ||
      activeProfile.displayName === 'Bé Bông' ||
      activeProfile.displayName === 'Bé Bin'
    ) {
      setActiveProfile(DEFAULT_BE_XOAI_PROFILE);
    }
  }, [activeProfile, setActiveProfile]);

  useEffect(() => {
    if (profiles.length === 0) return;
    if (!activeProfile) {
      setActiveProfile(profiles[0]);
      return;
    }
    const fresh = profiles.find((p) => p.id === activeProfile.id);
    if (fresh) {
      if (
        fresh.displayName !== activeProfile.displayName ||
        fresh.totalStars !== activeProfile.totalStars ||
        fresh.avatarEmoji !== activeProfile.avatarEmoji ||
        fresh.unlockedAvatars.length !== activeProfile.unlockedAvatars.length
      ) {
        setActiveProfile(fresh);
      }
    } else {
      setActiveProfile(profiles[0]);
    }
  }, [profiles, activeProfile, setActiveProfile]);

  const renderContent = () => {
    switch (currentRoute) {
      case 'lucky-wheel':
        return <LuckyWheelGame />;
      case 'memory-match':
        return <MemoryMatchGame />;
      case 'whack-a-mole':
        return <WhackAMoleGame />;
      case 'math-dash':
        return <MathDashGame />;
      case 'kids-quiz':
        return <KidsQuizGame />;
      case 'bubble-pop':
        return <BubblePopGame />;
      case 'animal-piano':
        return <AnimalPianoGame />;
      case 'magic-canvas':
        return <MagicCanvasGame />;
      case 'badges':
        return <BadgesPage />;
      case 'shop':
        return <ShopPage />;
      case 'leaderboard':
        return <LeaderboardPage />;
      default:
        return <HomeHub />;
    }
  };

  return (
    <div className="min-h-dvh bg-toy-dots pb-24 md:pb-12">
      <Navbar onOpenProfileSelector={() => setProfileModalOpen(true)} />

      {isError && (
        <div className="mx-auto mt-2.5 max-w-4xl px-3 sm:px-4">
          <div className="rounded-2xl bg-amber-50/95 border-2 border-amber-200 px-3.5 py-2 text-center text-xs sm:text-sm font-extrabold text-amber-800">
            ✨ Đang chơi ở chế độ Ngoại tuyến cho Bé Xoài (Sao vẫn được lưu trên thiết bị này!).
          </div>
        </div>
      )}

      <main>
        <AnimatePresence mode="wait">
          <motion.div
            key={currentRoute}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.18 }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>

      <MobileBottomNav />

      <ProfileSelector
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        profiles={profiles}
      />
    </div>
  );
}

export default App;
