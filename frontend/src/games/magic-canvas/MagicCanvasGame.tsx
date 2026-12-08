import React, { useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Download,
  Eraser,
  Paintbrush,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { useKidStore } from '../../store/useKidStore';
import { useSoundEffects } from '../../hooks/useSoundEffects';
import { ToyButton } from '../../components/ui/ToyButton';
import { VictoryModal } from '../../components/ui/VictoryModal';

type ToolMode = 'crayon' | 'rainbow' | 'sparkle' | 'eraser' | 'sticker';
type TemplateKey = 'blank' | 'mango' | 'castle' | 'unicorn';

const PALETTE = [
  { name: 'Hồng Công Chúa', hex: '#EC4899' },
  { name: 'Đỏ Dâu Tây', hex: '#EF4444' },
  { name: 'Cam Đào', hex: '#F97316' },
  { name: 'Vàng Xoài Chín', hex: '#F59E0B' },
  { name: 'Xanh Ngọc Bích', hex: '#10B981' },
  { name: 'Xanh Bầu Trời', hex: '#0EA5E9' },
  { name: 'Tím Lavender', hex: '#8B5CF6' },
  { name: 'Nâu Sô-cô-la', hex: '#78350F' },
];

const STICKERS = [
  '🥭',
  '👑',
  '🦄',
  '🧚‍♀️',
  '🎀',
  '🌸',
  '🦋',
  '💖',
  '⭐',
  '🌈',
  '🍭',
  '🐱',
];

const TEMPLATES: Array<{ id: TemplateKey; label: string; emoji: string }> = [
  { id: 'mango', label: 'Bé Xoài Cute', emoji: '🥭' },
  { id: 'unicorn', label: 'Kỳ Lân Mơ Mộng', emoji: '🦄' },
  { id: 'castle', label: 'Lâu Đài Cổ Tích', emoji: '🏰' },
  { id: 'blank', label: 'Giấy Trắng Tự Do', emoji: '📄' },
];

const CANVAS_W = 800;
const CANVAS_H = 520;

export const MagicCanvasGame: React.FC = () => {
  const {
    activeProfile,
    updateStars,
    addLocalStars,
    recordGamePlay,
    setRoute,
  } = useKidStore();
  const { playClick, playSparkle, playPop } = useSoundEffects();
  const queryClient = useQueryClient();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const hueRef = useRef(0);

  const [tool, setTool] = useState<ToolMode>('crayon');
  const [color, setColor] = useState<string>(PALETTE[0].hex);
  const [brushSize, setBrushSize] = useState<number>(14);
  const [selectedSticker, setSelectedSticker] = useState<string>('🥭');
  const [template, setTemplate] = useState<TemplateKey>('mango');
  const [actionCount, setActionCount] = useState<number>(0);
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [victory, setVictory] = useState<{
    open: boolean;
    stars: number;
    score: number;
  }>({ open: false, stars: 0, score: 0 });

  const drawTemplateBackground = useCallback((tpl: TemplateKey) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Creamy paper background
    ctx.fillStyle = '#FFFDF9';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Cute soft border frame
    ctx.strokeStyle = '#FBCFE8';
    ctx.lineWidth = 10;
    ctx.strokeRect(12, 12, CANVAS_W - 24, CANVAS_H - 24);

    if (tpl === 'blank') return;

    ctx.save();
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (tpl === 'mango') {
      // Cute giant Mango character outline in center for coloring!
      ctx.beginPath();
      ctx.ellipse(400, 285, 130, 155, -0.18, 0, Math.PI * 2);
      ctx.stroke();

      // Leaf on top
      ctx.beginPath();
      ctx.moveTo(410, 130);
      ctx.quadraticCurveTo(475, 75, 505, 125);
      ctx.quadraticCurveTo(455, 155, 410, 130);
      ctx.stroke();

      // Stem
      ctx.beginPath();
      ctx.moveTo(405, 132);
      ctx.quadraticCurveTo(395, 100, 380, 92);
      ctx.stroke();

      // Cute kawaii eyes & smile
      ctx.fillStyle = '#94A3B8';
      ctx.beginPath();
      ctx.arc(355, 265, 10, 0, Math.PI * 2);
      ctx.arc(445, 265, 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(400, 285, 26, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();

      // Rosy cheek circles
      ctx.beginPath();
      ctx.arc(330, 288, 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(470, 288, 16, 0, Math.PI * 2);
      ctx.stroke();

      ctx.font = '800 24px Nunito, sans-serif';
      ctx.fillStyle = '#F472B6';
      ctx.textAlign = 'center';
      ctx.fillText('Tô màu cho Bé Xoài thật xinh nhé! 🥭✨', 400, 480);
    } else if (tpl === 'castle') {
      // Fairy-tale Princess Castle outline
      // Main body
      ctx.strokeRect(270, 230, 260, 210);
      // Center gate arch
      ctx.beginPath();
      ctx.moveTo(360, 440);
      ctx.lineTo(360, 350);
      ctx.arc(400, 350, 40, Math.PI, 0);
      ctx.lineTo(440, 440);
      ctx.stroke();

      // Left & Right towers
      ctx.strokeRect(200, 190, 70, 250);
      ctx.strokeRect(530, 190, 70, 250);
      // Center tall tower
      ctx.strokeRect(355, 130, 90, 100);

      // Conical roofs
      const drawRoof = (x1: number, y: number, w: number, peakH: number) => {
        ctx.beginPath();
        ctx.moveTo(x1 - 8, y);
        ctx.lineTo(x1 + w / 2, y - peakH);
        ctx.lineTo(x1 + w + 8, y);
        ctx.closePath();
        ctx.stroke();
      };
      drawRoof(200, 190, 70, 75);
      drawRoof(530, 190, 70, 75);
      drawRoof(355, 130, 90, 80);

      // Clouds & sun
      ctx.beginPath();
      ctx.arc(120, 105, 36, 0, Math.PI * 2);
      ctx.stroke();

      ctx.font = '800 22px Nunito, sans-serif';
      ctx.fillStyle = '#A855F7';
      ctx.textAlign = 'center';
      ctx.fillText('Lâu Đài Cổ Tích Của Công Chúa Xoài 🏰👑', 400, 485);
    } else if (tpl === 'unicorn') {
      // Rainbow & Clouds + Magical Star Heart for Unicorn Dreamland
      for (let r = 210; r >= 130; r -= 26) {
        ctx.beginPath();
        ctx.arc(400, 360, r, Math.PI, 0);
        ctx.stroke();
      }
      // Left & right fluffy clouds
      const drawCloud = (cx: number, cy: number) => {
        ctx.beginPath();
        ctx.arc(cx - 35, cy, 28, 0, Math.PI * 2);
        ctx.arc(cx, cy - 12, 34, 0, Math.PI * 2);
        ctx.arc(cx + 35, cy, 28, 0, Math.PI * 2);
        ctx.stroke();
      };
      drawCloud(210, 370);
      drawCloud(590, 370);

      // Big heart in center
      ctx.beginPath();
      ctx.moveTo(400, 390);
      ctx.bezierCurveTo(330, 340, 335, 275, 400, 310);
      ctx.bezierCurveTo(465, 275, 470, 340, 400, 390);
      ctx.stroke();

      ctx.font = '800 22px Nunito, sans-serif';
      ctx.fillStyle = '#EC4899';
      ctx.textAlign = 'center';
      ctx.fillText('Cầu Vồng Phép Thuật — Tô 7 sắc cầu vồng nhé! 🌈🦄', 400, 480);
    }

    ctx.restore();
  }, []);

  useEffect(() => {
    drawTemplateBackground(template);
    setActionCount(0);
    setStartTime(Date.now());
  }, [template, drawTemplateBackground]);

  const getCanvasCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const stampSparkles = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
    const sparkleColors = ['#F472B6', '#FBBF24', '#A78BFA', '#38BDF8', '#34D399'];
    for (let i = 0; i < 4; i++) {
      const ox = (Math.random() - 0.5) * brushSize * 2.4;
      const oy = (Math.random() - 0.5) * brushSize * 2.4;
      const r = 2 + Math.random() * 5;
      ctx.beginPath();
      ctx.fillStyle =
        sparkleColors[Math.floor(Math.random() * sparkleColors.length)];
      ctx.arc(x + ox, y + oy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pt = getCanvasCoords(e);

    if (tool === 'sticker') {
      playPop(1.25);
      ctx.save();
      ctx.font = '58px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(selectedSticker, pt.x, pt.y);
      ctx.restore();
      setActionCount((c) => c + 1);
      return;
    }

    canvas.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    lastPointRef.current = pt;
    setActionCount((c) => c + 1);

    if (tool === 'sparkle') {
      stampSparkles(ctx, pt.x, pt.y);
    } else {
      ctx.beginPath();
      ctx.fillStyle =
        tool === 'eraser'
          ? '#FFFDF9'
          : tool === 'rainbow'
            ? `hsl(${hueRef.current}, 90%, 60%)`
            : color;
      ctx.arc(pt.x, pt.y, brushSize / 2, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || tool === 'sticker') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx || !lastPointRef.current) return;

    const pt = getCanvasCoords(e);

    if (tool === 'sparkle') {
      stampSparkles(ctx, pt.x, pt.y);
      lastPointRef.current = pt;
      return;
    }

    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = tool === 'eraser' ? brushSize * 1.6 : brushSize;

    if (tool === 'eraser') {
      ctx.strokeStyle = '#FFFDF9';
    } else if (tool === 'rainbow') {
      hueRef.current = (hueRef.current + 5) % 360;
      ctx.strokeStyle = `hsl(${hueRef.current}, 90%, 58%)`;
    } else {
      ctx.strokeStyle = color;
    }

    ctx.stroke();
    lastPointRef.current = pt;
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
    lastPointRef.current = null;
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    playClick();
    const link = document.createElement('a');
    link.download = `tranh-be-xoai-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleFinishArtwork = () => {
    playSparkle();
    confetti({ particleCount: 95, spread: 80, origin: { y: 0.6 } });
    const stars = Math.min(35, 15 + Math.floor(actionCount / 3) * 2);
    const score = actionCount * 20 + 100;
    const duration = Math.max(3, Math.round((Date.now() - startTime) / 1000));

    setVictory({ open: true, stars, score });
    recordGamePlay('MagicCanvas');

    if (activeProfile) {
      api
        .submitGameResult({
          kidProfileId: activeProfile.id,
          gameType: 'MagicCanvas',
          score,
          starsEarned: stars,
          durationSeconds: duration,
        })
        .then((res) => {
          updateStars(res.newTotalStars);
          queryClient.invalidateQueries({ queryKey: ['profiles'] });
          queryClient.invalidateQueries({ queryKey: ['leaderboard'] });
        })
        .catch(() => {
          addLocalStars(stars);
        });
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-3 sm:px-4 py-4 sm:py-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-800">
            🎨 Xưởng Vẽ & Sticker Công Chúa
          </h1>
          <p className="text-sm sm:text-base font-bold text-slate-500">
            Tô màu bằng ngón tay với Cọ Cầu Vồng, Kim Tuyến và dán Sticker thật xinh nhé!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ToyButton size="sm" color="white" onClick={handleDownload}>
            <Download className="h-4 w-4 text-sky-600" />
            Lưu tranh
          </ToyButton>
          <ToyButton
            size="sm"
            color="slate"
            onClick={() => {
              playClick();
              drawTemplateBackground(template);
              setActionCount(0);
            }}
          >
            <Trash2 className="h-4 w-4" />
            Vẽ lại
          </ToyButton>
          <ToyButton
            size="sm"
            color="pink"
            disabled={actionCount < 3}
            onClick={handleFinishArtwork}
          >
            <Star className="h-4 w-4 fill-amber-300 text-amber-200" />
            Khoe tranh (+Sao)
          </ToyButton>
        </div>
      </div>

      {/* Template Switcher */}
      <div className="mb-3 flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {TEMPLATES.map((tpl) => (
          <ToyButton
            key={tpl.id}
            size="sm"
            color={template === tpl.id ? 'purple' : 'white'}
            onClick={() => setTemplate(tpl.id)}
            className="shrink-0"
          >
            <span>{tpl.emoji}</span>
            <span>{tpl.label}</span>
          </ToyButton>
        ))}
      </div>

      {/* Tool & Palette Bar */}
      <div className="mb-4 rounded-3xl bg-white p-3.5 sm:p-4 shadow-md border-2 border-pink-200 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Brush Modes */}
          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            <ToyButton
              size="sm"
              color={tool === 'crayon' ? 'pink' : 'white'}
              onClick={() => setTool('crayon')}
            >
              <Paintbrush className="h-4 w-4" />
              Bút màu
            </ToyButton>
            <ToyButton
              size="sm"
              color={tool === 'rainbow' ? 'orange' : 'white'}
              onClick={() => setTool('rainbow')}
            >
              🌈 Cầu vồng
            </ToyButton>
            <ToyButton
              size="sm"
              color={tool === 'sparkle' ? 'purple' : 'white'}
              onClick={() => setTool('sparkle')}
            >
              <Sparkles className="h-4 w-4" />
              Kim tuyến
            </ToyButton>
            <ToyButton
              size="sm"
              color={tool === 'sticker' ? 'green' : 'white'}
              onClick={() => setTool('sticker')}
            >
              🥭 Dán Sticker
            </ToyButton>
            <ToyButton
              size="sm"
              color={tool === 'eraser' ? 'slate' : 'white'}
              onClick={() => setTool('eraser')}
            >
              <Eraser className="h-4 w-4" />
              Tẩy
            </ToyButton>
          </div>

          {/* Brush Thickness */}
          {tool !== 'sticker' && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold text-slate-400">
                Nét cọ:
              </span>
              {[8, 16, 26].map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => {
                    playClick();
                    setBrushSize(sz);
                  }}
                  className={[
                    'flex h-9 w-9 items-center justify-center rounded-xl border-2 cursor-pointer',
                    brushSize === sz
                      ? 'border-pink-500 bg-pink-50'
                      : 'border-slate-200 bg-white',
                  ].join(' ')}
                  title={`Cỡ cọ ${sz}`}
                >
                  <span
                    style={{
                      width: `${Math.max(6, sz / 1.5)}px`,
                      height: `${Math.max(6, sz / 1.5)}px`,
                    }}
                    className="rounded-full bg-pink-500"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Color Swatches OR Sticker Tray */}
        {tool === 'sticker' ? (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
            <span className="text-xs font-extrabold text-emerald-600 shrink-0">
              Chọn hình rồi chạm lên tranh:
            </span>
            {STICKERS.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  playClick();
                  setSelectedSticker(st);
                }}
                className={[
                  'flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-2xl border-2 transition-transform cursor-pointer',
                  selectedSticker === st
                    ? 'border-emerald-500 bg-emerald-50 scale-110 shadow-xs'
                    : 'border-slate-200 bg-slate-50 hover:bg-white',
                ].join(' ')}
              >
                {st}
              </button>
            ))}
          </div>
        ) : (
          tool === 'crayon' && (
            <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar py-1">
              {PALETTE.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  title={c.name}
                  onClick={() => {
                    playClick();
                    setColor(c.hex);
                  }}
                  style={{ backgroundColor: c.hex }}
                  className={[
                    'h-9 w-9 sm:h-10 sm:w-10 shrink-0 rounded-full border-3 transition-transform cursor-pointer',
                    color === c.hex
                      ? 'border-slate-800 scale-115 ring-3 ring-pink-200'
                      : 'border-white shadow-sm',
                  ].join(' ')}
                />
              ))}
            </div>
          )
        )}
      </div>

      {/* Responsive Touch Canvas */}
      <div className="overflow-hidden rounded-3xl bg-white p-2 sm:p-3 shadow-xl border-4 border-pink-300">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          style={{ touchAction: 'none' }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="w-full h-auto aspect-[800/520] rounded-2xl cursor-crosshair select-none block"
        />
      </div>

      {actionCount < 3 && (
        <p className="mt-2.5 text-center text-xs sm:text-sm font-bold text-pink-500">
          ✨ Bé hãy vẽ hoặc dán ít nhất 3 nét để mở nút "Khoe tranh (+Sao)" nhé!
        </p>
      )}

      <VictoryModal
        isOpen={victory.open}
        title="Họa Sĩ Nhí Thiên Tài!"
        subtitle="Bức tranh của Bé Xoài đẹp lung linh như cổ tích!"
        emoji="🎨"
        score={victory.score}
        starsEarned={victory.stars}
        onPlayAgain={() => {
          setVictory({ open: false, stars: 0, score: 0 });
          drawTemplateBackground(template);
          setActionCount(0);
          setStartTime(Date.now());
        }}
        onGoHome={() => setRoute('home')}
      />
    </div>
  );
};
