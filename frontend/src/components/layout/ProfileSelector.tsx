import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Star, Trash2, X } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { KidProfile } from '../../types';
import { api } from '../../services/api';
import { useKidStore } from '../../store/useKidStore';
import { useSoundEffects } from '../../hooks/useSoundEffects';
import { ToyButton } from '../ui/ToyButton';
import { ParentGateModal } from '../ui/ParentGateModal';

interface ProfileSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  profiles: KidProfile[];
}

const STARTER_AVATARS = [
  '🥭',
  '🧚‍♀️',
  '🦄',
  '🐰',
  '🐱',
  '🎀',
  '👸',
  '🦋',
];

export const ProfileSelector: React.FC<ProfileSelectorProps> = ({
  isOpen,
  onClose,
  profiles,
}) => {
  const { activeProfile, setActiveProfile } = useKidStore();
  const { playClick, playCorrect } = useSoundEffects();
  const queryClient = useQueryClient();

  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState('🥭');
  const [ageGroup, setAgeGroup] = useState<1 | 2>(1);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const displayProfiles =
    profiles.length > 0
      ? profiles
      : activeProfile
        ? [activeProfile]
        : [];

  const createMutation = useMutation({
    mutationFn: api.createProfile,
    onSuccess: (created) => {
      playCorrect();
      queryClient.invalidateQueries({ queryKey: ['profiles'] });
      setActiveProfile(created);
      setName('');
      setShowCreate(false);
      onClose();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: api.deleteProfile,
    onSuccess: (_, deletedId) => {
      queryClient.invalidateQueries({ queryKey: ['profiles'] });
      if (activeProfile?.id === deletedId) {
        const remaining = displayProfiles.filter((p) => p.id !== deletedId);
        setActiveProfile(remaining[0] ?? null);
      }
      setPendingDeleteId(null);
    },
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    createMutation.mutate({
      displayName: name.trim(),
      avatarEmoji: avatar,
      ageGroup,
    });
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 sm:p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-lg rounded-3xl bg-white p-5 sm:p-6 shadow-2xl border-4 border-pink-200 max-h-[88dvh] overflow-y-auto"
            >
              <button
                onClick={onClose}
                aria-label="Đóng hồ sơ"
                className="absolute right-2 top-2 grid h-11 w-11 place-items-center rounded-full text-slate-500 hover:bg-pink-50 hover:text-pink-600 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              <h2 className="text-xl sm:text-2xl font-black text-slate-800 text-center pr-6">
                🌸 Hồ Sơ Của Bé Xoài & Bạn Bè
              </h2>

              {!showCreate ? (
                <div className="mt-5 space-y-3">
                  {displayProfiles.map((p) => {
                    const isSelected = activeProfile?.id === p.id;
                    return (
                      <div
                        key={p.id}
                        className={[
                          'flex items-center justify-between rounded-2xl border-3 p-3 sm:p-3.5 transition-all',
                          isSelected
                            ? 'border-pink-400 bg-pink-50/80 shadow-sm'
                            : 'border-slate-200 bg-white hover:border-pink-200',
                        ].join(' ')}
                      >
                        <button
                          onClick={() => {
                            playClick();
                            setActiveProfile(p);
                            onClose();
                          }}
                          className="flex flex-1 items-center gap-3 text-left cursor-pointer min-w-0"
                        >
                          <span className="flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-100 to-amber-100 text-3xl">
                            {p.avatarEmoji}
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5 text-base sm:text-lg font-black text-slate-800">
                              <span className="truncate">{p.displayName}</span>
                              {isSelected && (
                                <span className="rounded-full bg-pink-500 px-2 py-0.5 text-[11px] text-white">
                                  Đang chơi
                                </span>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm font-bold text-slate-500">
                              <span>
                                {p.ageGroup === 1 ? '🌸 6–7 tuổi' : '✨ 8–10 tuổi'}
                              </span>
                              <span className="inline-flex items-center gap-1 text-amber-600">
                                <Star className="h-3.5 w-3.5 fill-amber-400" />
                                {p.totalStars} Sao
                              </span>
                            </div>
                          </div>
                        </button>

                        {displayProfiles.length > 1 && (
                          <button
                            onClick={() => setPendingDeleteId(p.id)}
                            title="Xóa hồ sơ (Cần Cổng Phụ Huynh)"
                            className="ml-2 rounded-xl p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-500 cursor-pointer"
                          >
                            <Trash2 className="h-5 w-5" />
                          </button>
                        )}
                      </div>
                    );
                  })}

                  <div className="pt-2">
                    <ToyButton
                      color="pink"
                      className="w-full"
                      onClick={() => setShowCreate(true)}
                    >
                      <Plus className="h-5 w-5" />
                      Thêm Hồ Sơ Bạn Chơi Cùng
                    </ToyButton>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleCreate} className="mt-4 space-y-4">
                  <div>
                    <label className="block text-sm font-extrabold text-slate-700 mb-1.5">
                      Tên của bé
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={30}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ví dụ: Bé Xoài, Bé Dâu..."
                      className="w-full rounded-2xl border-2 border-slate-200 px-4 py-3 text-base sm:text-lg font-bold focus:border-pink-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-extrabold text-slate-700 mb-1.5">
                      Chọn biểu tượng đáng yêu
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {STARTER_AVATARS.map((em) => (
                        <button
                          type="button"
                          key={em}
                          onClick={() => {
                            playClick();
                            setAvatar(em);
                          }}
                          className={[
                            'rounded-2xl py-2.5 text-3xl border-2 cursor-pointer transition-transform',
                            avatar === em
                              ? 'border-pink-500 bg-pink-50 scale-105'
                              : 'border-slate-200 hover:bg-slate-50',
                          ].join(' ')}
                        >
                          {em}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-extrabold text-slate-700 mb-1.5">
                      Độ tuổi của bé
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setAgeGroup(1)}
                        className={[
                          'rounded-2xl border-2 py-3 text-sm sm:text-base font-extrabold cursor-pointer',
                          ageGroup === 1
                            ? 'border-pink-500 bg-pink-50 text-pink-700'
                            : 'border-slate-200 text-slate-600',
                        ].join(' ')}
                      >
                        🌸 6 – 7 tuổi
                      </button>
                      <button
                        type="button"
                        onClick={() => setAgeGroup(2)}
                        className={[
                          'rounded-2xl border-2 py-3 text-sm sm:text-base font-extrabold cursor-pointer',
                          ageGroup === 2
                            ? 'border-violet-500 bg-violet-50 text-violet-700'
                            : 'border-slate-200 text-slate-600',
                        ].join(' ')}
                      >
                        ✨ 8 – 10 tuổi
                      </button>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <ToyButton
                      color="slate"
                      className="flex-1"
                      onClick={() => setShowCreate(false)}
                    >
                      Quay lại
                    </ToyButton>
                    <ToyButton
                      type="submit"
                      color="pink"
                      className="flex-1"
                      disabled={createMutation.isPending}
                    >
                      Tạo (+80⭐)
                    </ToyButton>
                  </div>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ParentGateModal
        isOpen={pendingDeleteId !== null}
        title="Xác Nhận Xóa Hồ Sơ"
        onClose={() => setPendingDeleteId(null)}
        onSuccess={() => {
          if (pendingDeleteId) {
            deleteMutation.mutate(pendingDeleteId);
          }
        }}
      />
    </>
  );
};
