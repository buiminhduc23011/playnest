import React from 'react';
import { Award, Home, ShoppingBag, Trophy } from 'lucide-react';
import { useKidStore } from '../../store/useKidStore';
import { useSoundEffects } from '../../hooks/useSoundEffects';
import type { GameRoute } from '../../types';

const NAV_ITEMS: Array<{
  route: GameRoute;
  label: string;
  icon: React.FC<{ className?: string }>;
  activeClass: string;
}> = [
  {
    route: 'home',
    label: 'Vui chơi',
    icon: Home,
    activeClass: 'bg-pink-500 text-white shadow-sm',
  },
  {
    route: 'badges',
    label: 'Huy hiệu',
    icon: Award,
    activeClass: 'bg-rose-500 text-white shadow-sm',
  },
  {
    route: 'shop',
    label: 'Tủ đồ',
    icon: ShoppingBag,
    activeClass: 'bg-violet-500 text-white shadow-sm',
  },
  {
    route: 'leaderboard',
    label: 'Bảng vàng',
    icon: Trophy,
    activeClass: 'bg-amber-400 text-amber-950 shadow-sm',
  },
];

export const MobileBottomNav: React.FC = () => {
  const { currentRoute, setRoute } = useKidStore();
  const { playClick } = useSoundEffects();

  const isGameActive = ![
    'home',
    'badges',
    'shop',
    'leaderboard',
  ].includes(currentRoute);

  return (
    <nav
      aria-label="Điều hướng di động"
      className="fixed inset-x-0 bottom-0 z-40 md:hidden border-t-4 border-pink-200 bg-white/95 backdrop-blur-md pb-safe"
    >
      <div className="mx-auto grid max-w-lg grid-cols-4 gap-1.5 px-2.5 pt-2 pb-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            currentRoute === item.route ||
            (item.route === 'home' && isGameActive);

          return (
            <button
              key={item.route}
              onClick={() => {
                playClick();
                setRoute(item.route);
              }}
              className={[
                'flex flex-col items-center justify-center gap-0.5 rounded-2xl py-2 px-1 text-xs font-extrabold transition-all cursor-pointer active:scale-95',
                isActive
                  ? item.activeClass
                  : 'text-slate-500 hover:bg-pink-50 hover:text-pink-600',
              ].join(' ')}
            >
              <Icon className="h-5 w-5" />
              <span className="leading-none truncate">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
