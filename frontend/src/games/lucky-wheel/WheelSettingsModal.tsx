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
  '#FF6B6B',
  '#4ECDC4',
  '#FFD93D',
  '#6BCB77',
  '#A66CFF',
  '#FF9F43',
  '#4D96FF',
  '#FF78C4',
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <motion.div
            initial={{ scale: 0.92, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0 }}
            className="relative w-full max-w-2xl rounded-3xl bg-white p-6 shadow-2xl border-4 border-violet-200 max-h-[90vh] overflow-y-auto"
          >
            <button
              onClick={onClose}
              className="absolute right-4 top-4 rounded-full p-2 text-slate-400 hover:bg-slate-100 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="text-2xl font-black text-slate-800">
              ⚙️ Cài Đặt Vòng Quay (Phụ Huynh)
            </h2>

            {/* Switch preset */}
            <div className="mt-4 flex flex-wrap gap-2">
              {configs.map((cfg) => (
                <button
                  key={cfg.id}
                  type="button"
                  onClick={() => onSelectConfig(cfg.id)}
                  className={[
                    'rounded-xl px-3.5 py-2 text-sm font-extrabold border-2 cursor-pointer transition-colors',
                    cfg.id === activeConfig.id
                      ? 'bg-violet-500 text-white border-violet-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-violet-50',
                  ].join(' ')}
                >
                  {cfg.title}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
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
                <div className="flex items-center justify-between">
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
                    className="grid grid-cols-12 items-center gap-2 rounded-2xl bg-slate-50 p-2.5 border border-slate-200"
                  >
                    <input
                      type="text"
                      value={seg.emoji}
                      onChange={(e) =>
                        handleSegmentChange(idx, 'emoji', e.target.value)
                      }
                      className="col-span-2 rounded-xl border border-slate-200 bg-white py-1.5 text-center text-xl"
                      title="Emoji"
                    />
                    <input
                      type="text"
                      value={seg.label}
                      onChange={(e) =>
                        handleSegmentChange(idx, 'label', e.target.value)
                      }
                      placeholder="Nội dung ô..."
                      className="col-span-5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-bold"
                    />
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
                      className="col-span-2 rounded-xl border border-slate-200 bg-white px-2 py-1.5 text-center text-sm font-bold text-amber-600"
                      title="Số sao thưởng"
                    />
                    <input
                      type="color"
                      value={seg.color}
                      onChange={(e) =>
                        handleSegmentChange(idx, 'color', e.target.value)
                      }
                      className="col-span-2 h-9 w-full cursor-pointer rounded-lg border-0 bg-transparent"
                      title="Màu ô"
                    />
                    <button
                      type="button"
                      disabled={segments.length <= 2}
                      onClick={() => handleRemoveSegment(idx)}
                      className="col-span-1 flex justify-center text-slate-400 hover:text-rose-500 disabled:opacity-30 cursor-pointer"
                      title="Xóa ô"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                <p className="text-xs font-semibold text-slate-400">
                  Mẹo: Cột số màu vàng là số Sao thưởng tự động cộng cho bé khi quay trúng ô đó.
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
