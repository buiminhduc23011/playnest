import { useEffect, useRef, useState } from 'react';
import { Brain, Heart, LayoutGrid, Palette, Play, Sparkles, Zap } from 'lucide-react';
import { useKidStore } from '../store/useKidStore';
import { useSoundEffects } from '../hooks/useSoundEffects';
import { GameCard } from '../components/ui/GameCard';
import { DailyGiftModal } from '../components/ui/DailyGiftModal';
import { LUCKY_WHEEL_URL } from '../config/links';
import type { GameRoute } from '../types';

const FILTERS = [
  { id: 'all', label: 'Tất cả', icon: LayoutGrid },
  { id: 'action', label: 'Phản xạ', icon: Zap },
  { id: 'creative', label: 'Sáng tạo', icon: Palette },
  { id: 'brain', label: 'Trí tuệ', icon: Brain },
] as const;

export type CategoryFilter = typeof FILTERS[number]['id'];

interface CatalogItem {
  route: GameRoute;
  title: string;
  category: Exclude<CategoryFilter, 'all'>;
  label: string;
  art: string;
  color: string;
  ink: string;
}

const GAMES: CatalogItem[] = [
  { route: 'bubble-pop', title: 'Bong bóng diệu kỳ', category: 'action', label: 'Phản xạ', art: 'bubbles', color: '#ceeffa', ink: '#1a7896' },
  { route: 'animal-piano', title: 'Đàn nhạc thú cưng', category: 'creative', label: 'Âm nhạc', art: 'piano', color: '#eadcfb', ink: '#8152b1' },
  { route: 'magic-canvas', title: 'Xưởng vẽ của bé', category: 'creative', label: 'Sáng tạo', art: 'palette', color: '#ffe4ca', ink: '#ae5c2b' },
  { route: 'lucky-wheel', title: 'Vòng quay may mắn', category: 'creative', label: 'May mắn', art: 'wheel', color: '#d7efdf', ink: '#337d61' },
  { route: 'memory-match', title: 'Lật thẻ trí nhớ', category: 'brain', label: 'Trí nhớ', art: 'memory', color: '#ffdbde', ink: '#a54064' },
  { route: 'kids-quiz', title: 'Đố vui cổ tích', category: 'brain', label: 'Đố vui', art: 'lightbulb', color: '#ffedba', ink: '#966513' },
  { route: 'whack-a-mole', title: 'Bắt thỏ hái sao', category: 'action', label: 'Phản xạ', art: 'rabbit', color: '#d9efca', ink: '#487a36' },
  { route: 'math-dash', title: 'Toán học kẹo ngọt', category: 'brain', label: 'Tính nhẩm', art: 'abacus', color: '#d8e5fc', ink: '#4266a3' },
];

const MASCOT_QUOTES = ['Ú òa! Xoài đây!', 'Cùng Xoài bắt bong bóng nhé!', 'Xoài tặng bé một trái tim!'];

interface HomeHubProps {
  filter: CategoryFilter;
  onFilter: (filter: CategoryFilter) => void;
}

export function HomeHub({ filter, onFilter }: HomeHubProps) {
  const { lastDailyGiftDate, mascotHearts, addMascotHeart, setRoute } = useKidStore();
  const { playSparkle, speakVietnamese, playClick } = useSoundEffects();
  const [giftOpen, setGiftOpen] = useState(false);
  const [quote, setQuote] = useState('');
  const quoteTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(quoteTimer.current), []);
  const giftClaimed = lastDailyGiftDate === new Date().toISOString().slice(0, 10);
  const games = filter === 'all' ? GAMES : GAMES.filter(game => game.category === filter);

  const openGame = (route: GameRoute) => {
    if (route === 'lucky-wheel') {
      playClick();
      window.open(LUCKY_WHEEL_URL, '_blank', 'noopener,noreferrer');
      return;
    }
    setRoute(route);
  };

  const petMascot = () => {
    const greeting = MASCOT_QUOTES[mascotHearts % MASCOT_QUOTES.length];
    addMascotHeart();
    playSparkle();
    speakVietnamese(greeting);
    setQuote(greeting);
    window.clearTimeout(quoteTimer.current);
    quoteTimer.current = window.setTimeout(() => setQuote(''), 2600);
  };

  return (
    <div className="playground">
      <section className="featured-game" aria-labelledby="featured-title">
        <div className="hero-copy">
          <span className="featured-label"><Sparkles size={15} /> Trò chơi nổi bật</span>
          <h1 id="featured-title">Bong bóng <br />diệu kỳ</h1>
          <p>Chạm bong bóng, gom sao cùng Bé Xoài!</p>
          <button type="button" className="hero-play" onClick={() => { playClick(); setRoute('bubble-pop'); }}>
            <Play size={18} fill="currentColor" /> Chơi ngay
          </button>
        </div>
        <div className="bubble-scene">
          <span aria-hidden="true" className="scene-orbit" />
          <span aria-hidden="true" className="soap-bubble bubble-small" />
          <span aria-hidden="true" className="soap-bubble bubble-star"><img src="/play/star.webp" alt="" /></span>
          <span aria-hidden="true" className="soap-bubble bubble-tiny" />
          <img className="scene-cloud cloud-left" src="/play/cloud.webp" alt="" />
          <img className="scene-cloud cloud-right" src="/play/cloud.webp" alt="" />
          <img className="scene-sparkles" src="/play/sparkles.webp" alt="" />
          <button type="button" className="soap-bubble mascot-bubble" onClick={petMascot} aria-label={`Tặng tim cho Xoài, ${mascotHearts} tim`}>
            <img src="/play/mango.webp" alt="" />
          </button>
          {quote && <span className="mascot-quote" role="status"><Heart size={14} fill="currentColor" /> {quote}</span>}
        </div>
      </section>

      <section aria-labelledby="games-title" className="game-library">
        <div className="library-heading">
          <h2 id="games-title"><img src="/play/gamepad.webp" alt="" /> Kho trò chơi</h2>
          <button type="button" className="gift-button" disabled={giftClaimed} onClick={() => { playClick(); setGiftOpen(true); }}>
            <img src="/play/gift.webp" alt="" /> {giftClaimed ? 'Đã nhận quà' : 'Quà hôm nay'}
          </button>
        </div>
        <div className="library-tools">
          <div className="game-filters" role="group" aria-label="Loại trò chơi">
            {FILTERS.map(({ id, label, icon: Icon }) => (
              <button key={id} type="button" aria-pressed={filter === id} onClick={() => { playClick(); onFilter(id); }}>
                <Icon aria-hidden="true" size={16} />{label}
              </button>
            ))}
          </div>
          <span className="game-count" role="status">{games.length} trò chơi</span>
        </div>
        <div className="game-grid">
          {games.map(game => (
            <GameCard key={game.route} title={game.title} category={game.label} art={game.art}
              color={game.color} ink={game.ink} onPlay={() => openGame(game.route)} />
          ))}
        </div>
      </section>
      <DailyGiftModal isOpen={giftOpen} onClose={() => setGiftOpen(false)} />
    </div>
  );
}
