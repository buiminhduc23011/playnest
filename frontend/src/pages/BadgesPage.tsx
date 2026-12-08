import React, { useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Award, CheckCircle2, Lock, Sparkles } from 'lucide-react';
import { useKidStore } from '../store/useKidStore';
import { useSoundEffects } from '../hooks/useSoundEffects';
import { ToyButton } from '../components/ui/ToyButton';
import type { GameRoute } from '../types';

interface BadgeDef {
  id: string;
  emoji: string;
  title: string;
  desc: string;
  gradient: string;
  unlocked: boolean;
  actionRoute?: GameRoute;
  actionLabel?: string;
}

export const BadgesPage: React.FC = () => {
  const { activeProfile, mascotHearts, gamesPlayedCounts, setRoute } =
    useKidStore();
  const { playSparkle, speakVietnamese } = useSoundEffects();
  const [selectedToast, setSelectedToast] = useState<string>('');

  const stars = activeProfile?.totalStars ?? 0;
  const unlockedOutfits = activeProfile?.unlockedAvatars.length ?? 0;
  const totalPlays = Object.values(gamesPlayedCounts).reduce(
    (sum, n) => sum + n,
    0
  );

  const badges: BadgeDef[] = [
    {
      id: 'princess-xoai',
      emoji: '🥭',
      title: 'Công Chúa Bé Xoài',
      desc: 'Chủ nhân đáng yêu của khu vui chơi phép thuật!',
      gradient: 'from-amber-100 to-pink-100 border-pink-300',
      unlocked: true,
    },
    {
      id: 'best-friend',
      emoji: '💖',
      title: 'Bạn Thân Tiên Xoài',
      desc: `Trò chuyện & thả tim cùng Bé Xoài 10 lần (${Math.min(10, mascotHearts)}/10)`,
      gradient: 'from-rose-100 to-pink-100 border-rose-300',
      unlocked: mascotHearts >= 10,
      actionRoute: 'home',
      actionLabel: 'Về thả tim',
    },
    {
      id: 'bubble-princess',
      emoji: '🫧',
      title: 'Công Chúa Bong Bóng',
      desc: 'Hoàn thành 1 màn săn Bong Bóng Xoài Diệu Kỳ',
      gradient: 'from-sky-100 to-pink-100 border-sky-300',
      unlocked: (gamesPlayedCounts['BubblePop'] ?? 0) >= 1,
      actionRoute: 'bubble-pop',
      actionLabel: 'Chơi Bong Bóng',
    },
    {
      id: 'tiny-musician',
      emoji: '🎹',
      title: 'Nhạc Sĩ Tí Hon',
      desc: 'Đàn trọn vẹn một bài hát trên Đàn Nhạc Thú Cưng',
      gradient: 'from-violet-100 to-fuchsia-100 border-violet-300',
      unlocked: (gamesPlayedCounts['AnimalPiano'] ?? 0) >= 1,
      actionRoute: 'animal-piano',
      actionLabel: 'Đánh đàn ngay',
    },
    {
      id: 'fairy-artist',
      emoji: '🎨',
      title: 'Họa Sĩ Cổ Tích',
      desc: 'Sáng tác và khoe 1 bức tranh ở Xưởng Vẽ Sticker',
      gradient: 'from-emerald-100 to-teal-100 border-emerald-300',
      unlocked: (gamesPlayedCounts['MagicCanvas'] ?? 0) >= 1,
      actionRoute: 'magic-canvas',
      actionLabel: 'Vào vẽ tranh',
    },
    {
      id: 'super-gamer',
      emoji: '🕹️',
      title: 'Nhà Thám Hiểm Nhí',
      desc: `Hoàn thành tổng cộng 5 lượt chơi bất kỳ (${Math.min(5, totalPlays)}/5)`,
      gradient: 'from-orange-100 to-amber-100 border-orange-300',
      unlocked: totalPlays >= 5,
      actionRoute: 'home',
      actionLabel: 'Chơi tiếp',
    },
    {
      id: 'fashion-star',
      emoji: '👗',
      title: 'Ngôi Sao Thời Trang',
      desc: `Sưu tập từ 8 biểu tượng trong Tủ Đồ (${Math.min(8, unlockedOutfits)}/8)`,
      gradient: 'from-fuchsia-100 to-pink-100 border-fuchsia-300',
      unlocked: unlockedOutfits >= 8,
      actionRoute: 'shop',
      actionLabel: 'Mở Tủ Đồ',
    },
    {
      id: 'queen-200',
      emoji: '👑',
      title: 'Nữ Hoàng Sao Vàng',
      desc: `Tích lũy đạt 150 Sao vàng lấp lánh (${Math.min(150, stars)}/150)`,
      gradient: 'from-yellow-100 to-amber-200 border-amber-400',
      unlocked: stars >= 150,
      actionRoute: 'lucky-wheel',
      actionLabel: 'Săn thêm Sao',
    },
  ];

  const unlockedCount = badges.filter((b) => b.unlocked).length;

  const handleTapBadge = (b: BadgeDef) => {
    if (!b.unlocked) return;
    playSparkle();
    confetti({ particleCount: 40, spread: 55, origin: { y: 0.65 } });
    const msg = `Chúc mừng Bé Xoài đạt danh hiệu ${b.title}!`;
    setSelectedToast(`✨ ${msg}`);
    speakVietnamese(msg);
  };

  return (
    <div className="mx-auto max-w-5xl px-3 sm:px-4 py-4 sm:py-6">
      <div className="mb-5 sm:mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-rose-400 via-pink-500 to-amber-400 p-5 sm:p-6 text-white shadow-lg border-b-[5px] border-rose-700">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/25 px-3 py-1 text-xs font-black uppercase">
            <Award className="h-3.5 w-3.5" />
            Bộ Sưu Tập Danh Hiệu
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl md:text-4xl font-black">
            🏅 Sổ Sticker Vinh Danh Bé Xoài
          </h1>
          <p className="mt-1 text-sm sm:text-base font-bold text-white/95">
            Chạm vào huy hiệu đã mở để nghe lời khen và bắn pháo hoa lấp lánh nhé!
          </p>
        </div>

        <div className="self-start sm:self-auto rounded-2xl bg-white/95 px-4 sm:px-5 py-3 text-center text-pink-600 shadow-md shrink-0">
          <div className="text-xs font-extrabold uppercase text-slate-400">
            Đã sưu tập
          </div>
          <div className="text-2xl sm:text-3xl font-black">
            {unlockedCount} / {badges.length}
          </div>
        </div>
      </div>

      {selectedToast && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 rounded-2xl bg-amber-100 border-2 border-amber-300 px-4 py-3 text-center text-sm sm:text-base font-black text-amber-800"
        >
          {selectedToast}
        </motion.div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {badges.map((b) => (
          <motion.div
            key={b.id}
            whileHover={{ y: -4 }}
            onClick={() => handleTapBadge(b)}
            className={[
              'flex flex-col items-center justify-between rounded-3xl p-4 sm:p-5 text-center border-4 shadow-md transition-all',
              b.unlocked
                ? `bg-gradient-to-br ${b.gradient} cursor-pointer`
                : 'bg-white/80 border-slate-200 opacity-85',
            ].join(' ')}
          >
            <div className="w-full flex justify-end">
              {b.unlocked ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-black text-emerald-600">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Đã đạt
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-extrabold text-slate-400">
                  <Lock className="h-3 w-3" />
                  Chưa mở
                </span>
              )}
            </div>

            <motion.div
              animate={b.unlocked ? { rotate: [0, -6, 6, 0] } : undefined}
              transition={{ repeat: Infinity, duration: 3.5 }}
              className={[
                'my-3 text-5xl sm:text-6xl drop-shadow-sm',
                b.unlocked ? '' : 'grayscale opacity-45',
              ].join(' ')}
            >
              {b.emoji}
            </motion.div>

            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-800 leading-snug">
                {b.title}
              </h3>
              <p className="mt-1 text-xs font-bold text-slate-600 leading-relaxed">
                {b.desc}
              </p>
            </div>

            <div className="mt-3 w-full">
              {b.unlocked ? (
                <span className="inline-flex items-center justify-center gap-1 text-xs font-black text-pink-600">
                  <Sparkles className="h-3.5 w-3.5" />
                  Chạm để phát sáng!
                </span>
              ) : (
                b.actionRoute && (
                  <ToyButton
                    size="sm"
                    color="white"
                    className="w-full !text-xs"
                    onClick={() => setRoute(b.actionRoute!)}
                  >
                    {b.actionLabel ?? 'Khám phá'}
                  </ToyButton>
                )
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
