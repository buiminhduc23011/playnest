import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { MotionConfig } from 'framer-motion';
import { api } from './services/api';
import { bindGameAudio } from './services/audio';
import { DEFAULT_BE_XOAI_PROFILE, readLocationRoute, useKidStore } from './store/useKidStore';
import { Navbar } from './components/layout/Navbar';
import { ProfileSelector } from './components/layout/ProfileSelector';
import { HomeHub, type CategoryFilter } from './pages/HomeHub';
import { ShopPage } from './pages/ShopPage';
import { BadgesPage } from './pages/BadgesPage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { LUCKY_WHEEL_URL } from './config/links';
import { MemoryMatchGame } from './games/memory-match/MemoryMatchGame';
import { WhackAMoleGame } from './games/whack-a-mole/WhackAMoleGame';
import { MathDashGame } from './games/math-dash/MathDashGame';
import { KidsQuizGame } from './games/kids-quiz/KidsQuizGame';
import { BubblePopGame } from './games/bubble-pop/BubblePopGame';
import { AnimalPianoGame } from './games/animal-piano/AnimalPianoGame';
import { MagicCanvasGame } from './games/magic-canvas/MagicCanvasGame';

function LuckyWheelRedirect() {
  useEffect(() => {
    window.location.replace(LUCKY_WHEEL_URL);
  }, []);

  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <div className="text-5xl" aria-hidden="true">🎡</div>
      <p className="mt-4 text-lg font-black text-slate-700">
        Đang chuyển sang Vòng Quay May Mắn…
      </p>
      <a className="mt-3 inline-block text-sm font-bold text-pink-600 underline" href={LUCKY_WHEEL_URL}>
        Mở {LUCKY_WHEEL_URL}
      </a>
    </div>
  );
}

export function App() {
  const { activeProfile, setActiveProfile, currentRoute } = useKidStore();
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const homeScroll = useRef(0);
  const inGame = !['home', 'badges', 'shop', 'leaderboard'].includes(currentRoute);
  useEffect(bindGameAudio, []);

  useEffect(() => {
    const restoreRoute = () => {
      setProfileModalOpen(false);
      useKidStore.setState({ currentRoute: readLocationRoute() });
    };
    const scrollMode = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    window.addEventListener('hashchange', restoreRoute);
    return () => {
      window.history.scrollRestoration = scrollMode;
      window.removeEventListener('hashchange', restoreRoute);
    };
  }, []);

  useLayoutEffect(() => useKidStore.subscribe((next, prev) => {
    if (prev.currentRoute === 'home' && next.currentRoute !== 'home') {
      homeScroll.current = window.scrollY;
    }
  }), []);

  useLayoutEffect(() => {
    window.scrollTo(0, currentRoute === 'home' ? homeScroll.current : 0);
  }, [currentRoute]);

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
        return <LuckyWheelRedirect />;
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
        return <HomeHub filter={filter} onFilter={setFilter} />;
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="play-app" data-in-game={inGame}>
        <Navbar onOpenProfileSelector={() => setProfileModalOpen(true)} />

        <main key={currentRoute}>{renderContent()}</main>

        {isError && (
          <p className="offline-note">Đang chơi ngoại tuyến · Sao được lưu trên máy này.</p>
        )}

        <ProfileSelector
          isOpen={profileModalOpen}
          onClose={() => setProfileModalOpen(false)}
          profiles={profiles}
        />
      </div>
    </MotionConfig>
  );
}

export default App;
