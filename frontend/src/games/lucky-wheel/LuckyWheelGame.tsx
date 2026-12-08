import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Settings, Sparkles, Star } from 'lucide-react';
import { api } from '../../services/api';
import type { WheelConfig, WheelSegment } from '../../types';
import { useKidStore } from '../../store/useKidStore';
import { useSoundEffects } from '../../hooks/useSoundEffects';
import { ToyButton } from '../../components/ui/ToyButton';
import { ParentGateModal } from '../../components/ui/ParentGateModal';
import { WheelSettingsModal } from './WheelSettingsModal';

const FALLBACK_WHEEL_CONFIGS: WheelConfig[] = [
  {
    id: 'local-xoai-rewards',
    title: 'Quà Xinh Cho Bé Xoài',
    isDefault: true,
    segments: [
      { id: 'r1', label: 'Ăn kem dâu mát lạnh', color: '#FF78C4', emoji: '🍦', weight: 1, starReward: 0 },
      { id: 'r2', label: '+30 Sao Công Chúa', color: '#FFD93D', emoji: '⭐', weight: 1, starReward: 30 },
      { id: 'r3', label: 'Sinh tố Xoài ngọt lịm', color: '#FF9F43', emoji: '🥭', weight: 1, starReward: 15 },
      { id: 'r4', label: 'Đi công viên chơi', color: '#6BCB77', emoji: '🎡', weight: 1, starReward: 0 },
      { id: 'r5', label: 'Thêm 1 lượt quay', color: '#A66CFF', emoji: '🔄', weight: 1, starReward: 10 },
      { id: 'r6', label: '+25 Sao Lấp Lánh', color: '#4ECDC4', emoji: '🌟', weight: 1, starReward: 25 },
      { id: 'r7', label: 'Nghe mẹ kể cổ tích', color: '#FF6B6B', emoji: '📖', weight: 1, starReward: 0 },
      { id: 'r8', label: 'Chọn món ăn tối', color: '#4D96FF', emoji: '🍕', weight: 1, starReward: 0 },
    ],
  },
];

export const LuckyWheelGame: React.FC = () => {
  const { activeProfile, updateStars, addLocalStars, recordGamePlay } =
    useKidStore();
  const { playWheelTick, playWin, playClick } = useSoundEffects();
  const queryClient = useQueryClient();

  const { data: fetchedConfigs = [], isLoading } = useQuery({
    queryKey: ['wheel-configs'],
    queryFn: api.getWheelConfigs,
    retry: 1,
  });

  const configs =
    fetchedConfigs.length > 0 ? fetchedConfigs : FALLBACK_WHEEL_CONFIGS;

  const [selectedConfigId, setSelectedConfigId] = useState<string>('');
  const [isSpinning, setIsSpinning] = useState(false);
  const [pointerKick, setPointerKick] = useState(false);
  const [winner, setWinner] = useState<WheelSegment | null>(null);
  const [awardedStars, setAwardedStars] = useState(0);

  const [showParentGate, setShowParentGate] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rotationRef = useRef(0);
  const animFrameRef = useRef<number | null>(null);

  useEffect(() => {
    if (configs.length > 0 && !configs.some((c) => c.id === selectedConfigId)) {
      const def = configs.find((c) => c.isDefault) ?? configs[0];
      setSelectedConfigId(def.id);
    }
  }, [configs, selectedConfigId]);

  const currentConfig =
    configs.find((c) => c.id === selectedConfigId) ?? configs[0];
  const segments = currentConfig?.segments ?? [];

  const updateConfigMutation = useMutation({
    mutationFn: ({
      id,
      title,
      segs,
    }: {
      id: string;
      title: string;
      segs: WheelSegment[];
    }) => api.updateWheelConfig(id, { title, segments: segs }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wheel-configs'] });
      setShowSettings(false);
    },
  });

  const drawWheel = useCallback(
    (angleRad: number) => {
      const canvas = canvasRef.current;
      if (!canvas || segments.length === 0) return;

      const dpr = window.devicePixelRatio || 1;
      const size = 400;
      if (canvas.width !== size * dpr) {
        canvas.width = size * dpr;
        canvas.height = size * dpr;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, size, size);

      const cx = size / 2;
      const cy = size / 2;
      const radius = size / 2 - 14;
      const sliceAngle = (2 * Math.PI) / segments.length;

      // Outer toy rim
      ctx.beginPath();
      ctx.arc(cx, cy, radius + 10, 0, 2 * Math.PI);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#EC4899';
      ctx.stroke();

      // Segments
      segments.forEach((seg, i) => {
        const start = angleRad + i * sliceAngle;
        const end = start + sliceAngle;

        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, radius, start, end);
        ctx.closePath();
        ctx.fillStyle = seg.color;
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();

        // Label & Emoji
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(start + sliceAngle / 2);
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';

        ctx.font = '24px Nunito, sans-serif';
        ctx.fillText(seg.emoji, radius - 14, 0);

        ctx.font = '800 13px Nunito, sans-serif';
        ctx.fillStyle = '#1E293B';
        const shortLabel =
          seg.label.length > 16 ? seg.label.slice(0, 15) + '…' : seg.label;
        ctx.fillText(shortLabel, radius - 46, 0);
        ctx.restore();
      });

      // Decorative rim lights
      for (let i = 0; i < segments.length * 2; i++) {
        const a = angleRad + (i * Math.PI) / segments.length;
        const lx = cx + (radius + 5) * Math.cos(a);
        const ly = cy + (radius + 5) * Math.sin(a);
        ctx.beginPath();
        ctx.arc(lx, ly, 3.5, 0, 2 * Math.PI);
        ctx.fillStyle = i % 2 === 0 ? '#FBBF24' : '#FBCFE8';
        ctx.fill();
      }

      // Center cap
      ctx.beginPath();
      ctx.arc(cx, cy, 32, 0, 2 * Math.PI);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#EC4899';
      ctx.stroke();

      ctx.font = '26px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🥭', cx, cy + 1);

      ctx.restore();
    },
    [segments]
  );

  useEffect(() => {
    drawWheel(rotationRef.current);
  }, [drawWheel]);

  useEffect(() => {
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  const getSegmentIndexAtTop = (angleRad: number, count: number) => {
    const sliceAngle = (2 * Math.PI) / count;
    const normalized =
      ((-Math.PI / 2 - angleRad) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
    return Math.floor(normalized / sliceAngle) % count;
  };

  const extractStarReward = (seg: WheelSegment): number => {
    if (seg.starReward && seg.starReward > 0) return seg.starReward;
    const match = seg.label.match(/\+(\d+)\s*sao/i);
    return match ? parseInt(match[1], 10) : 0;
  };

  const handleSpin = () => {
    if (isSpinning || segments.length < 2) return;
    playClick();
    setWinner(null);
    setAwardedStars(0);
    setIsSpinning(true);

    const startAngle = rotationRef.current;
    const extraSpins = 5 + Math.random() * 4;
    const targetDelta = extraSpins * 2 * Math.PI;
    const duration = 4600 + Math.random() * 1000;
    const startTime = performance.now();

    let lastSegIdx = getSegmentIndexAtTop(startAngle, segments.length);

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - t, 4);
      const currentAngle = startAngle + targetDelta * eased;

      rotationRef.current = currentAngle;
      drawWheel(currentAngle);

      const segIdx = getSegmentIndexAtTop(currentAngle, segments.length);
      if (segIdx !== lastSegIdx) {
        lastSegIdx = segIdx;
        playWheelTick();
        setPointerKick(true);
        setTimeout(() => setPointerKick(false), 65);
      }

      if (t < 1) {
        animFrameRef.current = requestAnimationFrame(animate);
      } else {
        setIsSpinning(false);
        const landed = segments[segIdx];
        setWinner(landed);
        recordGamePlay('LuckyWheel');
        playWin();
        confetti({
          particleCount: 110,
          spread: 80,
          origin: { y: 0.55 },
        });

        const rewardStars = extractStarReward(landed);
        if (rewardStars > 0 && activeProfile) {
          setAwardedStars(rewardStars);
          api
            .submitGameResult({
              kidProfileId: activeProfile.id,
              gameType: 'LuckyWheel',
              score: rewardStars * 10,
              starsEarned: rewardStars,
              durationSeconds: Math.round(duration / 1000),
            })
            .then((res) => {
              updateStars(res.newTotalStars);
              queryClient.invalidateQueries({ queryKey: ['profiles'] });
            })
            .catch(() => {
              addLocalStars(rewardStars);
            });
        }
      }
    };

    animFrameRef.current = requestAnimationFrame(animate);
  };

  if (isLoading && fetchedConfigs.length === 0) {
    return (
      <div className="py-20 text-center text-xl font-black text-pink-600">
        🎡 Đang chuẩn bị Vòng Quay May Mắn cho Bé Xoài...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-3 sm:px-4 py-4 sm:py-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 sm:mb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-800">
            🎡 Vòng Quay May Mắn
          </h1>
          <p className="text-sm sm:text-base font-bold text-slate-500">
            Nhấn nút Quay Ngay để xem điều bất ngờ dành cho Bé Xoài!
          </p>
        </div>

        {fetchedConfigs.length > 0 && (
          <ToyButton
            color="purple"
            size="sm"
            onClick={() => setShowParentGate(true)}
          >
            <Settings className="h-4 w-4" />
            Cài đặt vòng quay
          </ToyButton>
        )}
      </div>

      {/* Config Switcher */}
      <div className="mb-5 flex gap-2 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap sm:justify-center">
        {configs.map((cfg) => (
          <ToyButton
            key={cfg.id}
            size="sm"
            color={cfg.id === currentConfig?.id ? 'pink' : 'white'}
            disabled={isSpinning}
            onClick={() => setSelectedConfigId(cfg.id)}
            className="shrink-0"
          >
            {cfg.title}
          </ToyButton>
        ))}
      </div>

      {/* Fluid Responsive Wheel Stage */}
      <div className="flex flex-col items-center rounded-3xl bg-white/92 p-4 sm:p-8 shadow-xl border-4 border-pink-200">
        <div className="relative flex w-full max-w-[275px] xs:max-w-[320px] sm:max-w-[390px] items-center justify-center">
          {/* Top Pointer */}
          <motion.div
            animate={pointerKick ? { rotate: -22 } : { rotate: 0 }}
            transition={{ type: 'spring', stiffness: 600, damping: 16 }}
            className="absolute -top-4 sm:-top-5 z-20 origin-top drop-shadow-md"
          >
            <svg
              className="h-10 w-9 sm:h-12 sm:w-11"
              viewBox="0 0 44 50"
              fill="none"
            >
              <path
                d="M22 48L4 12C2 7 5.5 2 11 2H33C38.5 2 42 7 40 12L22 48Z"
                fill="#EC4899"
                stroke="#FFFFFF"
                strokeWidth="4"
              />
              <circle cx="22" cy="14" r="5" fill="#FEF08A" />
            </svg>
          </motion.div>

          <canvas
            ref={canvasRef}
            className="w-full h-auto aspect-square drop-shadow-xl"
          />
        </div>

        <div className="mt-6 w-full sm:w-auto flex justify-center">
          <ToyButton
            size="xl"
            color="pink"
            disabled={isSpinning || segments.length < 2}
            onClick={handleSpin}
            className="w-full max-w-xs sm:min-w-[250px]"
          >
            <Sparkles className="h-6 w-6" />
            {isSpinning ? 'Đang quay...' : 'QUAY NGAY!'}
          </ToyButton>
        </div>
      </div>

      {/* Winner Celebration Modal */}
      <AnimatePresence>
        {winner && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 20 }}
              className="w-full max-w-md rounded-3xl bg-white p-6 sm:p-8 text-center shadow-2xl border-4 border-pink-300"
            >
              <motion.div
                animate={{ scale: [1, 1.25, 1] }}
                transition={{ repeat: Infinity, duration: 1.4 }}
                className="text-6xl sm:text-7xl mb-3"
              >
                {winner.emoji}
              </motion.div>
              <div className="text-xs sm:text-sm font-black uppercase tracking-wider text-pink-500">
                🎉 Chúc mừng Bé Xoài đã quay trúng!
              </div>
              <h2 className="mt-2 text-2xl sm:text-3xl font-black text-slate-800">
                {winner.label}
              </h2>

              {awardedStars > 0 && (
                <div className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-amber-100 border-2 border-amber-300 px-5 py-2 text-lg sm:text-xl font-black text-amber-700">
                  <Star className="h-6 w-6 fill-amber-400 text-amber-500" />
                  Đã cộng +{awardedStars} Sao!
                </div>
              )}

              <div className="mt-6">
                <ToyButton
                  size="lg"
                  color="pink"
                  className="w-full"
                  onClick={() => setWinner(null)}
                >
                  Tuyệt vời! Quay tiếp nào 💖
                </ToyButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Parent Gate & Settings */}
      <ParentGateModal
        isOpen={showParentGate}
        title="Mở Cài Đặt Vòng Quay"
        onClose={() => setShowParentGate(false)}
        onSuccess={() => {
          setShowParentGate(false);
          setShowSettings(true);
        }}
      />

      <WheelSettingsModal
        isOpen={showSettings}
        configs={configs}
        selectedConfigId={selectedConfigId}
        onSelectConfig={setSelectedConfigId}
        isSaving={updateConfigMutation.isPending}
        onSave={(id, title, segs) =>
          updateConfigMutation.mutate({ id, title, segs })
        }
        onClose={() => setShowSettings(false)}
      />
    </div>
  );
};
