import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Save, Trash2, X } from 'lucide-react';
import type { WheelConfig, WheelSegment } from '../../types';
import { ToyButton } from '../../components/ui/ToyButton';

interface WheelSettingsModalProps {
  isOpen: boolean;
  configs: WheelConfig[];
  selectedConfigId: string;
  onSelectConfig: (id: string) => void;
  onSave: (id: string, title: string, segments: WheelSegment[]) => void;
  isSaving: boolean;
  onClose: () => void;
}

const PRESET_COLORS = [
  '#FF78C4',
  '#4ECDC4',
  '#FFD93D',
  '#6BCB77',
  '#A66CFF',
  '#FF9F43',
  '#4D96FF',
  '#FF6B6B',
];

export const WheelSettingsModal: React.FC<WheelSettingsModalProps> = ({
  isOpen,
  configs,
  selectedConfigId,
  onSelectConfig,
  onSave,
  isSaving,
  onClose,
}) => {
  const activeConfig =
    configs.find((c) => c.id === selectedConfigId) ?? configs[0];

  const [title, setTitle] = useState('');
  const [segments, setSegments] = useState<WheelSegment[]>([]);

  useEffect(() => {
    if (activeConfig) {
      setTitle(activeConfig.title);
      setSegments(activeConfig.segments.map((s) => ({ ...s })));
    }
  }, [activeConfig, isOpen]);

  const handleSegmentChange = (
    idx: number,
    field: keyof WheelSegment,
    value: string | number
  ) => {
    setSegments((prev) =>
      prev.map((seg, i) => (i === idx ? { ...seg, [field]: value } : seg))
    );
  };

  const handleAddSegment = () => {
    const color = PRESET_COLORS[segments.length % PRESET_COLORS.length];
    setSegments((prev) => [
      ...prev,
      {
        id: `seg-${Date.now()}`,
        label: 'Phần thưởng mới',
        emoji: '🎁',
        color,
        weight: 1,
        starReward: 0,
      },
    ]);
  };

  const handleRemoveSegment = (idx: number) => {
    if (segments.length <= 2) return;
    setSegments((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConfig || segments.length < 2) return;
    onSave(activeConfig.id, title.trim() || activeConfig.title, segments);
  };

  return (
    <AnimatePresence>
      {isOpen && activeConfig && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 sm:p-4 backdrop-blur-xs"
        >
          <motion.div
            initial={{ scale: 0.92, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0 }}
            className="relative w-full max-w-2xl rounded-3xl bg-white p-4 sm:p-6 shadow-2xl border-4 border-violet-200 max-h-[88dvh] overflow-y-auto"
          >
            <button
              onClick={onClose}
              className="absolute right-3.5 top-3.5 rounded-full p-2 text-slate-400 hover:bg-slate-100 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="text-xl sm:text-2xl font-black text-slate-800 pr-8">
              ⚙️ Cài Đặt Vòng Quay (Phụ Huynh)
            </h2>

            {/* Switch preset */}
            <div className="mt-4 flex gap-2 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap">
              {configs.map((cfg) => (
                <button
                  key={cfg.id}
                  type="button"
                  onClick={() => onSelectConfig(cfg.id)}
                  className={[
                    'shrink-0 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-extrabold border-2 cursor-pointer transition-colors',
                    cfg.id === activeConfig.id
                      ? 'bg-violet-500 text-white border-violet-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-violet-50',
                  ].join(' ')}
                >
                  {cfg.title}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-sm font-extrabold text-slate-700 mb-1">
                  Tên bộ vòng quay
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-xl border-2 border-slate-200 px-3.5 py-2 font-bold focus:border-violet-400 focus:outline-none"
                />
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-extrabold text-slate-700">
                    Các ô trên vòng quay ({segments.length} ô)
                  </span>
                  <ToyButton
                    size="sm"
                    color="green"
                    onClick={handleAddSegment}
                  >
                    <Plus className="h-4 w-4" />
                    Thêm ô
                  </ToyButton>
                </div>

                {segments.map((seg, idx) => (
                  <div
                    key={seg.id}
                    className="flex flex-col sm:grid sm:grid-cols-12 sm:items-center gap-2 rounded-2xl bg-slate-50 p-2.5 border border-slate-200"
                  >
                    <div className="flex items-center gap-2 sm:col-span-7">
                      <input
                        type="text"
                        value={seg.emoji}
                        onChange={(e) =>
                          handleSegmentChange(idx, 'emoji', e.target.value)
                        }
                        className="w-12 sm:w-14 shrink-0 rounded-xl border border-slate-200 bg-white py-1.5 text-center text-xl"
                        title="Emoji"
                      />
                      <input
                        type="text"
                        value={seg.label}
                        onChange={(e) =>
                          handleSegmentChange(idx, 'label', e.target.value)
                        }
                        placeholder="Nội dung ô..."
                        className="flex-1 min-w-0 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-bold"
                      />
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-2 sm:col-span-5">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-slate-400 sm:hidden">
                          Sao:
                        </span>
                        <input
                          type="number"
                          min={0}
                          max={200}
                          value={seg.starReward ?? 0}
                          onChange={(e) =>
                            handleSegmentChange(
                              idx,
                              'starReward',
                              Math.max(0, parseInt(e.target.value || '0', 10))
                            )
                          }
                          className="w-16 rounded-xl border border-slate-200 bg-white px-2 py-1.5 text-center text-sm font-bold text-amber-600"
                          title="Số sao thưởng"
                        />
                      </div>

                      <input
                        type="color"
                        value={seg.color}
                        onChange={(e) =>
                          handleSegmentChange(idx, 'color', e.target.value)
                        }
                        className="h-9 w-11 shrink-0 cursor-pointer rounded-lg border-0 bg-transparent"
                        title="Màu ô"
                      />

                      <button
                        type="button"
                        disabled={segments.length <= 2}
                        onClick={() => handleRemoveSegment(idx)}
                        className="rounded-xl p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-500 disabled:opacity-30 cursor-pointer"
                        title="Xóa ô"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
                <p className="text-xs font-semibold text-slate-400">
                  Mẹo: Ô số màu vàng là số Sao tự động cộng cho Bé Xoài khi quay trúng.
                </p>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <ToyButton color="slate" onClick={onClose}>
                  Đóng
                </ToyButton>
                <ToyButton type="submit" color="purple" disabled={isSaving}>
                  <Save className="h-4 w-4" />
                  {isSaving ? 'Đang lưu...' : 'Lưu thay đổi'}
                </ToyButton>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
