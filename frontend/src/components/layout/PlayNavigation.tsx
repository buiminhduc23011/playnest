import { Award, Gamepad2, ShoppingBag, Trophy } from 'lucide-react';
import { useKidStore } from '../../store/useKidStore';
import { useSoundEffects } from '../../hooks/useSoundEffects';

const DESTINATIONS = [
  { route: 'home', label: 'Sân chơi', icon: Gamepad2 },
  { route: 'badges', label: 'Huy hiệu', icon: Award },
  { route: 'shop', label: 'Tủ đồ', icon: ShoppingBag },
  { route: 'leaderboard', label: 'Bảng vàng', icon: Trophy },
] as const;

export function PlayNavigation() {
  const { currentRoute, setRoute } = useKidStore();
  const { playClick } = useSoundEffects();
  return (
    <nav className="play-navigation" aria-label="Điều hướng chính">
      {DESTINATIONS.map(({ route, label, icon: Icon }) => (
        <button key={route} type="button" aria-current={currentRoute === route ? 'page' : undefined}
          onClick={() => { playClick(); setRoute(route); }}>
          <Icon aria-hidden="true" size={20} /><span>{label}</span>
        </button>
      ))}
    </nav>
  );
}
