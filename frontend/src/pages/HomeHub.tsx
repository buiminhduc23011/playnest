import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Award,
  Gift,
  Heart,
  MessageCircleHeart,
  ShoppingBag,
  Sparkles,
  Star,
} from 'lucide-react';
import { useKidStore } from '../store/useKidStore';
import { useSoundEffects } from '../hooks/useSoundEffects';
import { GameCard } from '../components/ui/GameCard';
import { ToyButton } from '../components/ui/ToyButton';
import { DailyGiftModal } from '../components/ui/DailyGiftModal';
import type { GameRoute } from '../types';

const XOAI_QUOTES = [
  'Chào Công Chúa Bé Xoài xinh đẹp! Hôm nay mình chơi trò gì trước nào? 🥭💖',
  'Ú òa! Bé Xoài cười một cái là cả khu vườn sáng bừng lên luôn đó! 🌸✨',
  'Măm măm! Xoài chín ngọt lịm, thưởng cho Bé Xoài thật nhiều năng lượng vui vẻ! 🧃',
  'Bé Xoài ơi, thử đánh đàn tiếng Mèo Meo đi, buồn cười lắm luôn á! 🐱🎹',
  'Đừng quên mở Hộp Quà Bí Ẩn mỗi ngày để nhận cơn mưa Sao vàng nhé! 🎁⭐',
  'Bé Xoài nhớ ngồi thẳng lưng và giữ khoảng cách mắt khi chơi trên máy nhé! 👀🌷',
  'Oa! Cảm ơn Bé Xoài đã thả tim, Tiên Xoài yêu bé nhất trên đời! 🥰🦋',
];

type CategoryFilter = 'all' | 'creative' | 'brain' | 'action';

interface GameCatalogItem {
  route: GameRoute;
  title: string;
  subtitle: string;
  emoji: string;
  badge: string;
  category: CategoryFilter;
  isNew?: boolean;
  gradientClass: string;
  borderClass: string;
}

const GAMES_CATALOG: GameCatalogItem[] = [
  {
    route: 'bubble-pop',
    title: 'Bong Bóng Xoài Diệu Kỳ',
    subtitle:
      'Chạm vỡ bong bóng kẹo ngọt, săn Xoài vàng 🥭 và Cầu vồng phép thuật!',
    emoji: '🫧',
    badge: 'Mới • Cực Vui',
    category: 'action',
    isNew: true,
    gradientClass: 'bg-gradient-to-br from-pink-400 via-rose-400 to-amber-400',
    borderClass: 'border-rose-600',
  },
  {
    route: 'animal-piano',
    title: 'Đàn Nhạc Thú Cưng',
    subtitle:
      'Đánh đàn tiếng Mèo Meo 🐱, Vịt Vàng 🐤 vui nhộn và học bài hát thiếu nhi!',
    emoji: '🎹',
    badge: 'Mới • Âm Nhạc',
    category: 'creative',
    isNew: true,
    gradientClass: 'bg-gradient-to-br from-fuchsia-400 to-violet-600',
    borderClass: 'border-violet-800',
  },
  {
    route: 'magic-canvas',
    title: 'Xưởng Vẽ & Sticker',
    subtitle:
      'Tô màu Bé Xoài, Lâu đài cổ tích bằng Cọ Cầu Vồng 🌈 và dán Sticker xinh!',
    emoji: '🎨',
    badge: 'Mới • Sáng Tạo',
    category: 'creative',
    isNew: true,
    gradientClass: 'bg-gradient-to-br from-amber-400 via-orange-400 to-pink-500',
    borderClass: 'border-pink-700',
  },
  {
    route: 'lucky-wheel',
    title: 'Vòng Quay May Mắn',
    subtitle:
      'Quay vòng kỳ diệu nhận phần thưởng bất ngờ và cộng Sao vàng liền tay!',
    emoji: '🎡',
    badge: 'May Mắn',
    category: 'creative',
    gradientClass: 'bg-gradient-to-br from-orange-400 to-rose-500',
    borderClass: 'border-rose-700',
  },
  {
    route: 'memory-match',
    title: 'Lật Thẻ Trí Nhớ',
    subtitle:
      'Lật mở các cặp hình 3D siêu cute: Thú cưng, Trái cây ngọt và Vũ trụ.',
    emoji: '🃏',
    badge: 'Trí Nhớ',
    category: 'brain',
    gradientClass: 'bg-gradient-to-br from-sky-400 to-indigo-500',
    borderClass: 'border-indigo-700',
  },
  {
    route: 'kids-quiz',
    title: 'Đố Vui Cổ Tích & Emoji',
    subtitle:
      'Khám phá Cổ tích, Trái cây, Động vật có giọng đọc tiếng Việt & trợ giúp 50/50!',
    emoji: '💡',
    badge: 'Đố Vui',
    category: 'brain',
    gradientClass: 'bg-gradient-to-br from-pink-500 to-purple-600',
    borderClass: 'border-purple-800',
  },
  {
    route: 'whack-a-mole',
    title: 'Bắt Thỏ & Hái Sao',
    subtitle:
      'Phản xạ cực nhanh trong 60 giây! Chạm bắt 🐰 🐭 ⭐ và tránh quả bom 💣.',
    emoji: '🔨',
    badge: 'Phản Xạ',
    category: 'action',
    gradientClass: 'bg-gradient-to-br from-emerald-400 to-teal-600',
    borderClass: 'border-teal-800',
  },
  {
    route: 'math-dash',
    title: 'Toán Học Kẹo Ngọt',
    subtitle:
      'Tính nhẩm siêu tốc phù hợp độ tuổi, giữ chuỗi Streak nhận thưởng lớn!',
    emoji: '🧮',
    badge: 'Toán Học',
    category: 'brain',
    gradientClass: 'bg-gradient-to-br from-violet-400 to-indigo-600',
    borderClass: 'border-indigo-800',
  },
];

export const HomeHub: React.FC = () => {
  const {
    activeProfile,
    lastDailyGiftDate,
    mascotHearts,
    addMascotHeart,
    setRoute,
  } = useKidStore();
  const { playSparkle, speakVietnamese, playClick } = useSoundEffects();

  const [quoteIdx, setQuoteIdx] = useState(0);
  const [heartPop, setHeartPop] = useState(false);
  const [giftOpen, setGiftOpen] = useState(false);
  const [filter, setFilter] = useState<CategoryFilter>('all');

  const todayStr = new Date().toISOString().slice(0, 10);
  const canClaimDailyGift = lastDailyGiftDate !== todayStr;

  const handlePetMascot = () => {
    playSparkle();
    addMascotHeart();
    const nextIdx = (quoteIdx + 1) % XOAI_QUOTES.length;
    setQuoteIdx(nextIdx);
    setHeartPop(true);
    window.setTimeout(() => setHeartPop(false), 600);
    speakVietnamese(XOAI_QUOTES[nextIdx].replace(/[^\p{L}\p{N}\s,!?.]/gu, ''));
  };

  const filteredGames =
    filter === 'all'
      ? GAMES_CATALOG
      : GAMES_CATALOG.filter((g) => g.category === filter);

  return (
    <div className="mx-auto max-w-6xl px-3 sm:px-4 py-4 sm:py-7">
      {/* Magical Hero Banner for Bé Xoài */}
      <motion.div
        initial={{ y: 12, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="relative mb-6 sm:mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-pink-500 via-rose-400 to-amber-400 p-4 sm:p-7 text-white shadow-xl border-b-[6px] border-rose-700"
      >
        <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-white/20 blur-md" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-28 w-28 rounded-full bg-amber-200/25 blur-md" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          {/* Mascot + Greeting */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-left">
            <div className="relative shrink-0">
              <motion.button
                type="button"
                onClick={handlePetMascot}
                animate={
                  heartPop
                    ? { scale: [1, 1.25, 0.95, 1.08, 1], rotate: [0, -10, 10, 0] }
                    : { y: [0, -6, 0] }
                }
                transition={{
                  repeat: heartPop ? 0 : Infinity,
                  duration: heartPop ? 0.5 : 2.6,
                  ease: 'easeInOut',
                }}
                className="flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-3xl bg-white/25 text-5xl sm:text-6xl shadow-inner backdrop-blur-xs border-3 border-white/50 cursor-pointer select-none active:scale-95"
                title="Chạm để cưng nựng Bé Xoài!"
              >
                {activeProfile?.avatarEmoji ?? '🥭'}
              </motion.button>

              <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-black text-pink-600 shadow-sm whitespace-nowrap">
                <Heart className="h-3 w-3 fill-pink-500 text-pink-500" />
                {mascotHearts}
              </span>

              <AnimatePresence>
                {heartPop && (
                  <motion.div
                    initial={{ opacity: 1, y: 0, scale: 0.7 }}
                    animate={{ opacity: 0, y: -42, scale: 1.4 }}
                    exit={{ opacity: 0 }}
                    className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 text-3xl"
                  >
                    💖✨
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="min-w-0 flex-1">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/25 px-3 py-1 text-[11px] sm:text-xs font-extrabold uppercase tracking-wider">
                <Sparkles className="h-3.5 w-3.5 text-amber-200" />
                Vương Quốc Của Công Chúa Nhỏ
              </div>
              <h1 className="mt-1.5 text-2xl sm:text-3xl md:text-4xl font-black leading-tight">
                Xin chào, {activeProfile?.displayName ?? 'Bé Xoài'}! 🥭👑
              </h1>

              {/* Interactive Speech Bubble */}
              <motion.div
                key={quoteIdx}
                initial={{ opacity: 0.6, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                onClick={handlePetMascot}
                className="mt-2.5 inline-flex items-start gap-2 rounded-2xl bg-white/95 px-3.5 py-2.5 text-left text-xs sm:text-sm font-extrabold text-pink-700 shadow-md cursor-pointer hover:bg-white"
              >
                <MessageCircleHeart className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 text-pink-500 mt-0.5" />
                <span>{XOAI_QUOTES[quoteIdx]}</span>
              </motion.div>
            </div>
          </div>

          {/* Action Buttons Grid (Full width 2x2 on phone, neat row on tablet/desktop) */}
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center gap-2.5 sm:gap-3 shrink-0">
            <div className="flex items-center justify-center gap-1.5 rounded-2xl bg-amber-300 px-4 py-2.5 sm:py-3 text-amber-950 font-black text-base sm:text-lg shadow-md border-b-4 border-amber-500">
              <Star className="h-5 w-5 fill-amber-600 text-amber-700 shrink-0" />
              <span>{activeProfile?.totalStars ?? 0} Sao</span>
            </div>

            <ToyButton
              color={canClaimDailyGift ? 'yellow' : 'white'}
              size="md"
              onClick={() => setGiftOpen(true)}
              className={
                canClaimDailyGift ? 'animate-bounce !py-2.5 sm:!py-3' : '!py-2.5 sm:!py-3'
              }
            >
              <Gift className="h-5 w-5 text-pink-600 shrink-0" />
              <span className="truncate">
                {canClaimDailyGift ? 'Quà Hôm Nay!' : 'Đã Mở Quà'}
              </span>
            </ToyButton>

            <ToyButton
              color="purple"
              size="md"
              onClick={() => setRoute('shop')}
              className="!py-2.5 sm:!py-3"
            >
              <ShoppingBag className="h-5 w-5 shrink-0" />
              <span>Tủ Đồ</span>
            </ToyButton>

            <ToyButton
              color="white"
              size="md"
              onClick={() => setRoute('badges')}
              className="!py-2.5 sm:!py-3 !text-pink-600"
            >
              <Award className="h-5 w-5 shrink-0" />
              <span>Huy Hiệu</span>
            </ToyButton>
          </div>
        </div>
      </motion.div>

      {/* Section Header + Category Filter Pills */}
      <div className="mb-4 sm:mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="text-xl sm:text-2xl font-black text-slate-800">
          🎡 8 Trò Chơi Vui Nhộn Của Bé Xoài
        </h2>

        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {(
            [
              { id: 'all', label: '🌟 Tất cả (8)' },
              { id: 'creative', label: '🎨 Sáng tạo & Nhạc' },
              { id: 'action', label: '🫧 Phản xạ vui' },
              { id: 'brain', label: '🧠 Trí tuệ thông thái' },
            ] as Array<{ id: CategoryFilter; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                playClick();
                setFilter(tab.id);
              }}
              className={[
                'shrink-0 rounded-2xl px-3.5 py-2 text-xs sm:text-sm font-black border-b-4 transition-all cursor-pointer active:translate-y-0.5',
                filter === tab.id
                  ? 'bg-pink-500 text-white border-pink-700 shadow-xs'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-pink-200',
              ].join(' ')}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Responsive Games Grid: 1 col on narrow phone, 2 cols on large phone/tablet portrait, 3-4 cols on tablet landscape/desktop */}
      <div className="grid grid-cols-1 gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredGames.map((game) => (
          <GameCard
            key={game.route}
            title={game.title}
            subtitle={game.subtitle}
            emoji={game.emoji}
            badge={game.badge}
            gradientClass={game.gradientClass}
            borderClass={game.borderClass}
            onPlay={() => setRoute(game.route)}
          />
        ))}
      </div>

      <DailyGiftModal isOpen={giftOpen} onClose={() => setGiftOpen(false)} />
    </div>
  );
};
