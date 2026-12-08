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
  { emoji: '🐰', name: 'Thỏ Trắng', cost: 0, rarity: 'Cơ bản' },
  { emoji: '🦊', name: 'Cáo Tinh Nghịch', cost: 0, rarity: 'Cơ bản' },
  { emoji: '🐻', name: 'Gấu Nâu', cost: 0, rarity: 'Cơ bản' },
  { emoji: '🐱', name: 'Mèo Con', cost: 0, rarity: 'Cơ bản' },
  { emoji: '🐼', name: 'Gấu Trúc', cost: 20, rarity: 'Dễ thương' },
  { emoji: '🦁', name: 'Sư Tử Nhỏ', cost: 25, rarity: 'Dũng cảm' },
  { emoji: '🦄', name: 'Kỳ Lân Phép Thuật', cost: 30, rarity: 'Hiếm' },
  { emoji: '🦖', name: 'Khủng Long T-Rex', cost: 35, rarity: 'Hiếm' },
  { emoji: '🚀', name: 'Phi Hành Gia', cost: 40, rarity: 'Siêu Ngầu' },
  { emoji: '🤖', name: 'Robot Thông Minh', cost: 45, rarity: 'Siêu Ngầu' },
  { emoji: '🐉', name: 'Rồng Lửa Nhí', cost: 60, rarity: 'Huyền Thoại' },
  { emoji: '👑', name: 'Vương Miện Vàng', cost: 80, rarity: 'Huyền Thoại' },
];

export const ShopPage: React.FC = () => {
  const { activeProfile, setActiveProfile } = useKidStore();
  const { playWin, playCorrect, playWrong } = useSoundEffects();
  const queryClient = useQueryClient();
  const [message, setMessage] = useState<string>('');

  const unlockMutation = useMutation({
    mutationFn: ({ emoji, cost }: { emoji: string; cost: number }) =>
      api.unlockAvatar(activeProfile!.id, emoji, cost),
    onSuccess: (updated) => {
      playWin();
      confetti({ particleCount: 70, spread: 65, origin: { y: 0.6 } });
      setActiveProfile(updated);
      queryClient.invalidateQueries({ queryKey: ['profiles'] });
      setMessage(`🎉 Tuyệt vời! Bé đã mở khóa và trang bị ${updated.avatarEmoji}!`);
    },
    onError: (err: Error) => {
      playWrong();
      setMessage(err.message);
    },
  });

  const equipMutation = useMutation({
    mutationFn: (emoji: string) => api.updateAvatar(activeProfile!.id, emoji),
    onSuccess: (updated) => {
      playCorrect();
      setActiveProfile(updated);
      queryClient.invalidateQueries({ queryKey: ['profiles'] });
      setMessage(`✨ Đã đổi ảnh đại diện sang ${updated.avatarEmoji}!`);
    },
  });

  if (!activeProfile) return null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-800">
            🛍️ Cửa Hàng Avatar Hiếm
          </h1>
          <p className="text-base font-bold text-slate-500">
            Dùng Sao bé tích lũy được để mở khóa thật nhiều hình đại diện siêu ngầu!
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-2xl bg-amber-100 border-3 border-amber-300 px-5 py-2.5 text-xl font-black text-amber-700 shadow-xs">
          <Star className="h-6 w-6 fill-amber-400 text-amber-500" />
          Số dư: {activeProfile.totalStars} Sao
        </div>
      </div>

      {message && (
        <motion.div
          initial={{ y: -8, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mb-5 rounded-2xl bg-violet-100 border-2 border-violet-300 px-5 py-3 font-extrabold text-violet-800"
        >
          {message}
        </motion.div>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {SHOP_AVATARS.map((item) => {
          const isUnlocked = activeProfile.unlockedAvatars.includes(item.emoji);
          const isEquipped = activeProfile.avatarEmoji === item.emoji;
          const canAfford = activeProfile.totalStars >= item.cost;

          return (
            <motion.div
              key={item.emoji}
              whileHover={{ y: -4 }}
              className={[
                'flex flex-col items-center justify-between rounded-3xl bg-white p-5 text-center shadow-md border-4 transition-all',
                isEquipped
                  ? 'border-emerald-400 ring-4 ring-emerald-100'
                  : isUnlocked
                    ? 'border-sky-200'
                    : 'border-slate-200',
              ].join(' ')}
            >
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-extrabold text-slate-500">
                <Sparkles className="h-3 w-3 text-amber-500" />
                {item.rarity}
              </span>

              <div className="my-4 text-6xl drop-shadow-xs">{item.emoji}</div>

              <div className="mb-4 font-black text-slate-800">{item.name}</div>

              {isEquipped ? (
                <ToyButton size="sm" color="green" disabled className="w-full">
                  <Check className="h-4 w-4" />
                  Đang dùng
                </ToyButton>
              ) : isUnlocked ? (
                <ToyButton
                  size="sm"
                  color="blue"
                  className="w-full"
                  disabled={equipMutation.isPending}
                  onClick={() => equipMutation.mutate(item.emoji)}
                >
                  Chọn dùng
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
