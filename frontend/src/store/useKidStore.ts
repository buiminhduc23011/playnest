import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { GAME_ROUTES, type GameRoute, type KidProfile } from '../types';

export function readLocationRoute(): GameRoute {
  const hash = window.location.hash.slice(1);
  return GAME_ROUTES.find(route => route === hash) ?? 'home';
}

export const DEFAULT_BE_XOAI_PROFILE: KidProfile = {
  id: '11111111-1111-1111-1111-111111111111',
  displayName: 'Bé Xoài',
  avatarEmoji: '🥭',
  ageGroup: 1,
  totalStars: 80,
  unlockedAvatars: ['🥭', '🧚‍♀️', '🐰', '🦄', '🐱', '🎀'],
  createdAt: new Date().toISOString(),
};

interface KidState {
  activeProfile: KidProfile | null;
  soundEnabled: boolean;
  currentRoute: GameRoute;
  lastDailyGiftDate: string | null;
  mascotHearts: number;
  gamesPlayedCounts: Record<string, number>;
  setActiveProfile: (profile: KidProfile | null) => void;
  updateStars: (newTotalStars: number) => void;
  addLocalStars: (delta: number) => void;
  unlockLocalAvatar: (emoji: string, cost: number) => void;
  equipLocalAvatar: (emoji: string) => void;
  toggleSound: () => void;
  setRoute: (route: GameRoute) => void;
  claimDailyGift: (dateStr: string) => void;
  addMascotHeart: () => void;
  recordGamePlay: (gameType: string) => void;
}

export const useKidStore = create<KidState>()(
  persist(
    (set, get) => ({
      activeProfile: DEFAULT_BE_XOAI_PROFILE,
      soundEnabled: true,
      currentRoute: readLocationRoute(),
      lastDailyGiftDate: null,
      mascotHearts: 5,
      gamesPlayedCounts: {},
      setActiveProfile: (profile) => set({ activeProfile: profile }),
      updateStars: (newTotalStars) =>
        set((state) =>
          state.activeProfile
            ? {
                activeProfile: {
                  ...state.activeProfile,
                  totalStars: newTotalStars,
                },
              }
            : state
        ),
      addLocalStars: (delta) =>
        set((state) =>
          state.activeProfile
            ? {
                activeProfile: {
                  ...state.activeProfile,
                  totalStars: Math.max(0, state.activeProfile.totalStars + delta),
                },
              }
            : state
        ),
      unlockLocalAvatar: (emoji, cost) =>
        set((state) => {
          if (!state.activeProfile) return state;
          if (state.activeProfile.totalStars < cost) return state;
          const unlocked = state.activeProfile.unlockedAvatars.includes(emoji)
            ? state.activeProfile.unlockedAvatars
            : [...state.activeProfile.unlockedAvatars, emoji];
          return {
            activeProfile: {
              ...state.activeProfile,
              totalStars: state.activeProfile.totalStars - cost,
              unlockedAvatars: unlocked,
              avatarEmoji: emoji,
            },
          };
        }),
      equipLocalAvatar: (emoji) =>
        set((state) =>
          state.activeProfile
            ? {
                activeProfile: {
                  ...state.activeProfile,
                  avatarEmoji: emoji,
                },
              }
            : state
        ),
      toggleSound: () => set((state) => ({ soundEnabled: !state.soundEnabled })),
      setRoute: (route) => {
        const from = get().currentRoute;
        if (from === route) return;
        if (route === 'home' && window.history.state?.playnestFrom === 'home') {
          window.history.back();
          return;
        }
        const url = new URL(window.location.href);
        url.hash = route === 'home' ? '' : route;
        window.history.pushState({ playnestFrom: from }, '', url);
        set({ currentRoute: route });
      },
      claimDailyGift: (dateStr) => set({ lastDailyGiftDate: dateStr }),
      addMascotHeart: () =>
        set((state) => ({ mascotHearts: state.mascotHearts + 1 })),
      recordGamePlay: (gameType) =>
        set((state) => ({
          gamesPlayedCounts: {
            ...state.gamesPlayedCounts,
            [gameType]: (state.gamesPlayedCounts[gameType] ?? 0) + 1,
          },
        })),
    }),
    {
      name: 'be-xoai-arcade-store',
      partialize: (state) => ({
        activeProfile: state.activeProfile,
        soundEnabled: state.soundEnabled,
        lastDailyGiftDate: state.lastDailyGiftDate,
        mascotHearts: state.mascotHearts,
        gamesPlayedCounts: state.gamesPlayedCounts,
      }),
    }
  )
);
