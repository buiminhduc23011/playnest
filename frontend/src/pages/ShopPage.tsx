import React, { useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Check, Lock, Sparkles, Star } from 'lucide-react';
import { api } from '../services/api';
import { useKidStore } from '../store/useKidStore';
import { useSoundEffects } from '../hooks/useSoundEffects';
import { ToyButton } from '../components/ui/ToyButton';

interface AvatarItem {
  emoji: string;
  name: string;
  cost: number;
  rarity: string;
}

const SHOP_AVATARS: AvatarItem[] = [
  { emoji: '🥭', name: 'Bé Xoài Ngọt Ngào', cost: 0, rarity: 'Đặc biệt' },
  { emoji: '🧚‍♀️', name: 'Tiên Nữ Xoài Hồng', cost: 0, rarity: 'Cơ bản' },
  { emoji: '🐰', name: 'Thỏ Bông Trắng', cost: 0, rarity: 'Cơ bản' },
  { emoji: '🦄', name: 'Kỳ Lân Cầu Vồng', cost: 0, rarity: 'Cơ bản' },
  { emoji: '🐱', name: 'Mèo Con Xinh Xắn', cost: 0, rarity: 'Cơ bản' },
  { emoji: '🎀', name: 'Nơ Hồng Đáng Yêu', cost: 0, rarity: 'Cơ bản' },
  { emoji: '🐼', name: 'Gấu Trúc Kẹo Bông', cost: 20, rarity: 'Dễ thương' },
  { emoji: '🦋', name: 'Bướm Pha Lê', cost: 25, rarity: 'Lấp lánh' },
  { emoji: '🌸', name: 'Hoa Anh Đào', cost: 25, rarity: 'Dễ thương' },
  { emoji: '🩰', name: 'Vũ Công Ba Lê', cost: 30, rarity: 'Hiếm' },
  { emoji: '🧜‍♀️', name: 'Nàng Tiên Cá', cost: 40, rarity: 'Cổ tích' },
  { emoji: '👸', name: 'Công Chúa Vương Quốc', cost: 50, rarity: 'Hoàng Gia' },
  { emoji: '🧸', name: 'Gấu Teddy Ôm Tim', cost: 35, rarity: 'Hiếm' },
  { emoji: '🍭', name: 'Kẹo Mút Cầu Vồng', cost: 30, rarity: 'Ngọt ngào' },
  { emoji: '🦢', name: 'Thiên Nga Trắng', cost: 55, rarity: 'Hoàng Gia' },
  { emoji: '👑', name: 'Vương Miện Pha Lê', cost: 75, rarity: 'Huyền Thoại' },
];

export const ShopPage: React.FC = () => {
  const {
    activeProfile,
    setActiveProfile,
    unlockLocalAvatar,
    equipLocalAvatar,
  } = useKidStore();
  const { playWin, playCorrect } = useSoundEffects();
  const queryClient = useQueryClient();
  const [message, setMessage] = useState<string>('');

  const unlockMutation = useMutation({
    mutationFn: ({ emoji, cost }: { emoji: string; cost: number }) =>
      api.unlockAvatar(activeProfile!.id, emoji, cost),
    onSuccess: (updated) => {
      playWin();
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
      setActiveProfile(updated);
      queryClient.invalidateQueries({ queryKey: ['profiles'] });
      setMessage(
        `🎉 Tuyệt vời! Bé Xoài đã mở khóa và diện ngay ${updated.avatarEmoji}!`
      );
    },
    onError: (_, vars) => {
      // Offline fallback so Bé Xoài can still enjoy the shop without Backend
      unlockLocalAvatar(vars.emoji, vars.cost);
      playWin();
      confetti({ particleCount: 70, spread: 65, origin: { y: 0.6 } });
      setMessage(`🎉 Bé Xoài đã mở khóa và diện ngay ${vars.emoji}!`);
    },
  });

  const equipMutation = useMutation({
    mutationFn: (emoji: string) => api.updateAvatar(activeProfile!.id, emoji),
    onSuccess: (updated) => {
      playCorrect();
      setActiveProfile(updated);
      queryClient.invalidateQueries({ queryKey: ['profiles'] });
      setMessage(`✨ Bé Xoài đã đổi biểu tượng sang ${updated.avatarEmoji}!`);
    },
    onError: (_, emoji) => {
      equipLocalAvatar(emoji);
      playCorrect();
      setMessage(`✨ Bé Xoài đã đổi biểu tượng sang ${emoji}!`);
    },
  });

  if (!activeProfile) return null;

  return (
    <div className="mx-auto max-w-5xl px-3 sm:px-4 py-4 sm:py-6">
      <div className="mb-5 sm:mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-3xl bg-gradient-to-r from-pink-500 via-fuchsia-500 to-violet-500 p-5 sm:p-6 text-white shadow-lg border-b-[5px] border-fuchsia-700">
        <div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black">
            👗 Tủ Đồ Phép Thuật Của {activeProfile.displayName}
          </h1>
          <p className="mt-1 text-sm sm:text-base font-bold text-white/90">
            Dùng Sao vàng tích lũy được để sưu tập trọn bộ biểu tượng công chúa & thú cưng nhé!
          </p>
        </div>

        <div className="self-start sm:self-auto flex items-center gap-2 rounded-2xl bg-amber-300 px-4 sm:px-5 py-2.5 text-lg sm:text-xl font-black text-amber-950 shadow-md border-b-4 border-amber-500 shrink-0">
          <Star className="h-5 w-5 sm:h-6 sm:w-6 fill-amber-600 text-amber-700" />
          {activeProfile.totalStars} Sao
        </div>
      </div>

      {message && (
        <motion.div
          initial={{ y: -8, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mb-5 rounded-2xl bg-pink-100 border-2 border-pink-300 px-4 py-3 text-sm sm:text-base font-extrabold text-pink-800"
        >
          {message}
        </motion.div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {SHOP_AVATARS.map((item) => {
          const isUnlocked =
            item.cost === 0 ||
            activeProfile.unlockedAvatars.includes(item.emoji);
          const isEquipped = activeProfile.avatarEmoji === item.emoji;
          const canAfford = activeProfile.totalStars >= item.cost;

          return (
            <motion.div
              key={item.emoji}
              whileHover={{ y: -4 }}
              className={[
                'flex flex-col items-center justify-between rounded-3xl bg-white p-3.5 sm:p-5 text-center shadow-md border-4 transition-all',
                isEquipped
                  ? 'border-pink-400 ring-4 ring-pink-100'
                  : isUnlocked
                    ? 'border-rose-200'
                    : 'border-slate-200',
              ].join(' ')}
            >
              <span className="inline-flex items-center gap-1 rounded-full bg-pink-50 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-extrabold text-pink-600">
                <Sparkles className="h-3 w-3 text-amber-500" />
                {item.rarity}
              </span>

              <div className="my-3 sm:my-4 text-5xl sm:text-6xl drop-shadow-xs">
                {item.emoji}
              </div>

              <div className="mb-3 sm:mb-4 text-sm sm:text-base font-black text-slate-800 leading-snug">
                {item.name}
              </div>

              {isEquipped ? (
                <ToyButton size="sm" color="pink" disabled className="w-full">
                  <Check className="h-4 w-4" />
                  Đang diện
                </ToyButton>
              ) : isUnlocked ? (
                <ToyButton
                  size="sm"
                  color="purple"
                  className="w-full"
                  disabled={equipMutation.isPending}
                  onClick={() => equipMutation.mutate(item.emoji)}
                >
                  Diện ngay
                </ToyButton>
              ) : (
                <ToyButton
                  size="sm"
                  color={canAfford ? 'yellow' : 'slate'}
                  className="w-full"
                  disabled={!canAfford || unlockMutation.isPending}
                  onClick={() =>
                    unlockMutation.mutate({
                      emoji: item.emoji,
                      cost: item.cost,
                    })
                  }
                >
                  {canAfford ? (
                    <Star className="h-4 w-4 fill-amber-600 text-amber-700" />
                  ) : (
                    <Lock className="h-4 w-4" />
                  )}
                  {item.cost} Sao
                </ToyButton>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
