import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { GameRoute, KidProfile } from '../types';

interface KidState {
  activeProfile: KidProfile | null;
  soundEnabled: boolean;
  currentRoute: GameRoute;
  setActiveProfile: (profile: KidProfile | null) => void;
  updateStars: (newTotalStars: number) => void;
  toggleSound: () => void;
  setRoute: (route: GameRoute) => void;
}

export const useKidStore = create<KidState>()(
  persist(
    (set) => ({
      activeProfile: null,
      soundEnabled: true,
      currentRoute: 'home',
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
      toggleSound: () => set((state) => ({ soundEnabled: !state.soundEnabled })),
      setRoute: (route) => set({ currentRoute: route }),
    }),
    {
      name: 'tiny-arcade-kid-store',
      partialize: (state) => ({
        activeProfile: state.activeProfile,
        soundEnabled: state.soundEnabled,
      }),
    }
  )
);
