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

const STARTER_AVATARS = ['🐰', '🦊', '🐻', '🐱', '🐶', '🐼', '🦁', '🐸'];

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
  const [avatar, setAvatar] = useState('🐰');
  const [ageGroup, setAgeGroup] = useState<1 | 2>(1);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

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
        const remaining = profiles.filter((p) => p.id !== deletedId);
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
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl border-4 border-sky-200 max-h-[90vh] overflow-y-auto"
            >
              <button
                onClick={onClose}
                className="absolute right-4 top-4 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              <h2 className="text-2xl font-black text-slate-800 text-center">
                🌟 Chọn Hồ Sơ Bé Chơi
              </h2>

              {!showCreate ? (
                <div className="mt-5 space-y-3">
                  {profiles.map((p) => {
                    const isSelected = activeProfile?.id === p.id;
                    return (
                      <div
                        key={p.id}
                        className={[
                          'flex items-center justify-between rounded-2xl border-3 p-3.5 transition-all',
                          isSelected
                            ? 'border-sky-400 bg-sky-50 shadow-sm'
                            : 'border-slate-200 bg-white hover:border-sky-200',
                        ].join(' ')}
                      >
                        <button
                          onClick={() => {
                            playClick();
                            setActiveProfile(p);
                            onClose();
                          }}
                          className="flex flex-1 items-center gap-3 text-left cursor-pointer"
                        >
                          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-3xl">
                            {p.avatarEmoji}
                          </span>
                          <div>
                            <div className="text-lg font-black text-slate-800">
                              {p.displayName}
                              {isSelected && (
                                <span className="ml-2 rounded-full bg-sky-500 px-2 py-0.5 text-xs text-white">
                                  Đang chơi
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-3 text-sm font-bold text-slate-500">
                              <span>
                                {p.ageGroup === 1 ? '6–7 tuổi' : '8–10 tuổi'}
                              </span>
                              <span className="inline-flex items-center gap-1 text-amber-600">
                                <Star className="h-4 w-4 fill-amber-400" />
                                {p.totalStars} Sao
                              </span>
                            </div>
                          </div>
                        </button>

                        {profiles.length > 1 && (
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

                  <div className="pt-3">
                    <ToyButton
                      color="green"
                      className="w-full"
                      onClick={() => setShowCreate(true)}
                    >
                      <Plus className="h-5 w-5" />
                      Thêm Hồ Sơ Bé Mới
                    </ToyButton>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleCreate} className="mt-5 space-y-4">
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
                      placeholder="Ví dụ: Bé Na, Bé Tít..."
                      className="w-full rounded-2xl border-2 border-slate-200 px-4 py-3 text-lg font-bold focus:border-sky-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-extrabold text-slate-700 mb-1.5">
                      Chọn thú cưng đại diện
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
                              ? 'border-sky-500 bg-sky-50 scale-105'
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
                          'rounded-2xl border-2 py-3 font-extrabold cursor-pointer',
                          ageGroup === 1
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                            : 'border-slate-200 text-slate-600',
                        ].join(' ')}
                      >
                        🐣 6 – 7 tuổi
                      </button>
                      <button
                        type="button"
                        onClick={() => setAgeGroup(2)}
                        className={[
                          'rounded-2xl border-2 py-3 font-extrabold cursor-pointer',
                          ageGroup === 2
                            ? 'border-violet-500 bg-violet-50 text-violet-700'
                            : 'border-slate-200 text-slate-600',
                        ].join(' ')}
                      >
                        🚀 8 – 10 tuổi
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
                      color="green"
                      className="flex-1"
                      disabled={createMutation.isPending}
                    >
                      Tạo hồ sơ (+50⭐)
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
