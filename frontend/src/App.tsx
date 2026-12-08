import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from './services/api';
import { useKidStore } from './store/useKidStore';
import { Navbar } from './components/layout/Navbar';
import { ProfileSelector } from './components/layout/ProfileSelector';
import { HomeHub } from './pages/HomeHub';
import { ShopPage } from './pages/ShopPage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { LuckyWheelGame } from './games/lucky-wheel/LuckyWheelGame';
import { MemoryMatchGame } from './games/memory-match/MemoryMatchGame';
import { WhackAMoleGame } from './games/whack-a-mole/WhackAMoleGame';
import { MathDashGame } from './games/math-dash/MathDashGame';
import { KidsQuizGame } from './games/kids-quiz/KidsQuizGame';

export function App() {
  const { activeProfile, setActiveProfile, currentRoute } = useKidStore();
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const { data: profiles = [], isError } = useQuery({
    queryKey: ['profiles'],
    queryFn: api.getProfiles,
  });

  useEffect(() => {
    if (profiles.length === 0) return;
    if (!activeProfile) {
      setActiveProfile(profiles[0]);
      return;
    }
    const fresh = profiles.find((p) => p.id === activeProfile.id);
    if (fresh) {
      if (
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
      case 'shop':
        return <ShopPage />;
      case 'leaderboard':
        return <LeaderboardPage />;
      default:
        return <HomeHub />;
    }
  };

  return (
    <div className="min-h-screen bg-toy-dots pb-12">
      <Navbar onOpenProfileSelector={() => setProfileModalOpen(true)} />

      {isError && (
        <div className="mx-auto mt-4 max-w-3xl px-4">
          <div className="rounded-2xl bg-rose-50 border-2 border-rose-200 p-4 text-center font-bold text-rose-600">
            ⚠️ Không thể kết nối máy chủ Backend (.NET API tại http://localhost:5000). Hãy khởi chạy Backend để lưu điểm và sao nhé!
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
            transition={{ duration: 0.2 }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>

      <ProfileSelector
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        profiles={profiles}
      />
    </div>
  );
}

export default App;
