import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Music, Play, RotateCcw, Sparkles } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { useKidStore } from '../../store/useKidStore';
import {
  useSoundEffects,
  type ToyInstrument,
} from '../../hooks/useSoundEffects';
import { ToyButton } from '../../components/ui/ToyButton';
import { VictoryModal } from '../../components/ui/VictoryModal';

interface PianoKeyDef {
  idx: number;
  noteName: string;
  solfege: string;
  freq: number;
  emoji: string;
  bgClass: string;
  borderClass: string;
}

const PIANO_KEYS: PianoKeyDef[] = [
  {
    idx: 0,
    noteName: 'C5',
    solfege: 'Đồ',
    freq: 523.25,
    emoji: '🍓',
    bgClass: 'from-rose-400 to-pink-500',
    borderClass: 'border-rose-700',
  },
  {
    idx: 1,
    noteName: 'D5',
    solfege: 'Rê',
    freq: 587.33,
    emoji: '🥭',
    bgClass: 'from-orange-400 to-amber-500',
    borderClass: 'border-orange-700',
  },
  {
    idx: 2,
    noteName: 'E5',
    solfege: 'Mi',
    freq: 659.25,
    emoji: '🍋',
    bgClass: 'from-amber-300 to-yellow-400 !text-amber-950',
    borderClass: 'border-amber-600',
  },
  {
    idx: 3,
    noteName: 'F5',
    solfege: 'Pha',
    freq: 698.46,
    emoji: '🥝',
    bgClass: 'from-emerald-400 to-green-500',
    borderClass: 'border-emerald-700',
  },
  {
    idx: 4,
    noteName: 'G5',
    solfege: 'Son',
    freq: 783.99,
    emoji: '🦋',
    bgClass: 'from-cyan-400 to-sky-500',
    borderClass: 'border-sky-700',
  },
  {
    idx: 5,
    noteName: 'A5',
    solfege: 'La',
    freq: 880.0,
    emoji: '🫐',
    bgClass: 'from-indigo-400 to-blue-600',
    borderClass: 'border-indigo-800',
  },
  {
    idx: 6,
    noteName: 'B5',
    solfege: 'Si',
    freq: 987.77,
    emoji: '🦄',
    bgClass: 'from-violet-400 to-purple-600',
    borderClass: 'border-purple-800',
  },
  {
    idx: 7,
    noteName: 'C6',
    solfege: 'Đố',
    freq: 1046.5,
    emoji: '👑',
    bgClass: 'from-fuchsia-400 to-pink-600',
    borderClass: 'border-fuchsia-800',
  },
];

const INSTRUMENTS: Array<{
  id: ToyInstrument;
  label: string;
  emoji: string;
}> = [
  { id: 'piano', label: 'Piano Kẹo', emoji: '🎹' },
  { id: 'cat', label: 'Mèo Meo', emoji: '🐱' },
  { id: 'duck', label: 'Vịt Vàng', emoji: '🐤' },
  { id: 'bell', label: 'Chuông Tiên', emoji: '✨' },
];

interface SongDef {
  id: string;
  title: string;
  emoji: string;
  stars: number;
  notes: number[]; // indices into PIANO_KEYS
}

const SONGS: SongDef[] = [
  {
    id: 'butterfly',
    title: 'Kìa Con Bướm Vàng',
    emoji: '🦋',
    stars: 20,
    // Đồ Rê Mi Đồ | Đồ Rê Mi Đồ | Mi Pha Son | Mi Pha Son
    notes: [0, 1, 2, 0, 0, 1, 2, 0, 2, 3, 4, 2, 3, 4],
  },
  {
    id: 'twinkle',
    title: 'Ngôi Sao Lấp Lánh',
    emoji: '⭐',
    stars: 25,
    // Đồ Đồ Son Son La La Son | Pha Pha Mi Mi Rê Rê Đồ
    notes: [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0],
  },
  {
    id: 'birthday',
    title: 'Mừng Sinh Nhật Bé Xoài',
    emoji: '🎂',
    stars: 25,
    // Đồ Đồ Rê Đồ Pha Mi | Đồ Đồ Rê Đồ Son Pha
    notes: [0, 0, 1, 0, 3, 2, 0, 0, 1, 0, 4, 3],
  },
];

interface FloatingNote {
  id: number;
  emoji: string;
  keyIdx: number;
}

export const AnimalPianoGame: React.FC = () => {
  const {
    activeProfile,
    updateStars,
    addLocalStars,
    recordGamePlay,
    setRoute,
  } = useKidStore();
  const { playNote, playClick } = useSoundEffects();
  const queryClient = useQueryClient();

  const [instrument, setInstrument] = useState<ToyInstrument>('cat');
  const [selectedSongId, setSelectedSongId] = useState<string | 'free'>(
    'butterfly'
  );
  const [songStep, setSongStep] = useState(0);
  const [activeKeyIdx, setActiveKeyIdx] = useState<number | null>(null);
  const [isDemoPlaying, setIsDemoPlaying] = useState(false);
  const [floatingNotes, setFloatingNotes] = useState<FloatingNote[]>([]);
  const [startTime, setStartTime] = useState(Date.now());
  const [victory, setVictory] = useState<{
    open: boolean;
    songTitle: string;
    stars: number;
    score: number;
  }>({ open: false, songTitle: '', stars: 0, score: 0 });

  const demoTimersRef = useRef<number[]>([]);

  const clearDemo = () => {
    demoTimersRef.current.forEach((t) => window.clearTimeout(t));
    demoTimersRef.current = [];
    setIsDemoPlaying(false);
  };

  useEffect(() => {
    return () => clearDemo();
  }, []);

  const currentSong =
    selectedSongId === 'free'
      ? null
      : SONGS.find((s) => s.id === selectedSongId) ?? null;

  const expectedKeyIdx = currentSong ? currentSong.notes[songStep] : null;

  const spawnFloatingNote = (keyIdx: number) => {
    const icons = ['🎵', '🎶', '💖', '✨', '🥭', '🌸'];
    const item: FloatingNote = {
      id: Date.now() + Math.random(),
      emoji: icons[Math.floor(Math.random() * icons.length)],
      keyIdx,
    };
    setFloatingNotes((prev) => [...prev.slice(-12), item]);
    window.setTimeout(() => {
      setFloatingNotes((prev) => prev.filter((n) => n.id !== item.id));
    }, 850);
  };

  const triggerKey = (keyDef: PianoKeyDef, fromUser = true) => {
    playNote(keyDef.freq, instrument);
    setActiveKeyIdx(keyDef.idx);
    spawnFloatingNote(keyDef.idx);
    window.setTimeout(() => {
      setActiveKeyIdx((curr) => (curr === keyDef.idx ? null : curr));
    }, 200);

    if (!fromUser || !currentSong || isDemoPlaying) return;

    if (keyDef.idx === currentSong.notes[songStep]) {
      const nextStep = songStep + 1;
      if (nextStep >= currentSong.notes.length) {
        // Song finished!
        setSongStep(0);
        const duration = Math.max(
          2,
          Math.round((Date.now() - startTime) / 1000)
        );
        const finalScore = currentSong.notes.length * 25;
        confetti({ particleCount: 90, spread: 75, origin: { y: 0.6 } });
        setVictory({
          open: true,
          songTitle: currentSong.title,
          stars: currentSong.stars,
          score: finalScore,
        });
        recordGamePlay('AnimalPiano');

        if (activeProfile) {
          api
            .submitGameResult({
              kidProfileId: activeProfile.id,
              gameType: 'AnimalPiano',
              score: finalScore,
              starsEarned: currentSong.stars,
              durationSeconds: duration,
            })
            .then((res) => {
              updateStars(res.newTotalStars);
              queryClient.invalidateQueries({ queryKey: ['profiles'] });
              queryClient.invalidateQueries({ queryKey: ['leaderboard'] });
            })
            .catch(() => {
              addLocalStars(currentSong.stars);
            });
        }
      } else {
        setSongStep(nextStep);
      }
    }
  };

  const handlePlayDemo = () => {
    if (!currentSong || isDemoPlaying) return;
    clearDemo();
    setIsDemoPlaying(true);

    currentSong.notes.forEach((noteIdx, step) => {
      const t = window.setTimeout(() => {
        triggerKey(PIANO_KEYS[noteIdx], false);
      }, step * 680);
      demoTimersRef.current.push(t);
    });
    demoTimersRef.current.push(window.setTimeout(() => {
      setIsDemoPlaying(false);
    }, currentSong.notes.length * 680));
  };

  const currentInstrumentObj =
    INSTRUMENTS.find((i) => i.id === instrument) ?? INSTRUMENTS[0];

  return (
    <div className="mx-auto max-w-4xl px-3 sm:px-4 py-4 sm:py-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-800">
            🎹 Đàn nhạc thú cưng
          </h1>
          <p className="text-sm sm:text-base font-bold text-slate-500">
            Chọn một giọng rồi chạm phím để đàn.
          </p>
        </div>
      </div>

      {/* Instrument Selector */}
      <div className="mb-4 rounded-3xl bg-white p-3.5 sm:p-4 shadow-md border-2 border-pink-200">
        <div className="text-xs font-extrabold uppercase tracking-wider text-pink-500 mb-2">
          Chọn giọng đàn
        </div>
        <div className="grid grid-cols-4 gap-2">
          {INSTRUMENTS.map((inst) => {
            const selected = instrument === inst.id;
            return (
              <button
                key={inst.id}
                aria-pressed={selected}
                type="button"
                onClick={() => {
                  clearDemo();
                  setInstrument(inst.id);
                  playNote(523.25, inst.id);
                }}
                className={[
                  'flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 rounded-2xl border-2 py-2 px-1 text-xs sm:text-base font-black transition-all cursor-pointer active:scale-95',
                  selected
                    ? 'border-pink-500 bg-pink-50 text-pink-700 shadow-xs scale-[1.02]'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-pink-200',
                ].join(' ')}
              >
                <span className="text-2xl">{inst.emoji}</span>
                <span>{inst.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Piano Stage */}
      <div className="relative mb-4 rounded-3xl bg-gradient-to-b from-pink-100 via-rose-50 to-amber-50 p-4 sm:p-6 shadow-xl border-4 border-pink-300">
        {/* Dancing Choir Mascot Header */}
        <div className="mb-3 flex items-center justify-center gap-3">
          <motion.div
            animate={
              activeKeyIdx !== null
                ? { scale: 1.25, rotate: [-8, 8, 0], y: -6 }
                : { scale: 1, y: 0 }
            }
            transition={{ duration: 0.18 }}
            className="flex h-10 w-10 sm:h-16 sm:w-16 items-center justify-center rounded-2xl bg-white text-3xl sm:text-4xl shadow-md border-2 border-pink-200"
          >
            {currentInstrumentObj.emoji}
          </motion.div>
          <div className="text-left">
            <div className="text-sm sm:text-base font-black text-pink-700">
              {currentSong ? currentSong.title : currentInstrumentObj.label}
            </div>
            <div className="text-xs font-bold text-slate-500">
              {expectedKeyIdx !== null ? `Chạm nốt ${PIANO_KEYS[expectedKeyIdx].solfege} 🎵` : 'Chạm phím bé thích 🎵'}
            </div>
          </div>
        </div>

        {/* Keys: 4x2 chunky touch pads on Phone (<sm), 8 rainbow piano keys side-by-side on Tablet/Desktop (>=sm) */}
        <div
          style={{ touchAction: 'manipulation' }}
          className="grid grid-cols-4 sm:grid-cols-8 gap-2.5 sm:gap-3"
        >
          {PIANO_KEYS.map((k) => {
            const isPressed = activeKeyIdx === k.idx;
            const isTarget =
              !isDemoPlaying && expectedKeyIdx === k.idx;

            return (
              <div key={k.idx} className="relative">
                {/* Floating musical notes */}
                <AnimatePresence>
                  {floatingNotes
                    .filter((fn) => fn.keyIdx === k.idx)
                    .map((fn) => (
                      <motion.div
                        key={fn.id}
                        initial={{ opacity: 1, y: 0, scale: 0.8 }}
                        animate={{ opacity: 0, y: -55, scale: 1.3 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.8 }}
                        className="pointer-events-none absolute -top-4 left-1/2 z-30 -translate-x-1/2 text-2xl"
                      >
                        {fn.emoji}
                      </motion.div>
                    ))}
                </AnimatePresence>

                {/* Target Guide Bounce Badge */}
                {isTarget && (
                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{ repeat: Infinity, duration: 0.8 }}
                    className="pointer-events-none absolute -top-3 left-1/2 z-20 -translate-x-1/2 rounded-full bg-amber-400 border-2 border-white px-2 py-0.5 text-[11px] font-black text-amber-950 shadow-md whitespace-nowrap"
                  >
                    👇 Bấm!
                  </motion.div>
                )}

                <motion.button
                  type="button"
                  onPointerDown={() => triggerKey(k, true)}
                  onClick={e => { if (e.detail === 0) triggerKey(k, true); }}
                  animate={isPressed ? { y: 5, scale: 0.96 } : { y: 0, scale: 1 }}
                  transition={{ duration: 0.08 }}
                  className={[
                    'flex w-full flex-col items-center justify-between rounded-2xl bg-gradient-to-b text-white p-3 sm:py-5 h-20 sm:h-48 md:h-56 shadow-lg border-b-[6px] select-none cursor-pointer transition-shadow',
                    k.bgClass,
                    k.borderClass,
                    isTarget
                      ? 'ring-4 ring-amber-400 ring-offset-2'
                      : '',
                  ].join(' ')}
                >
                  <span className="text-2xl sm:text-3xl drop-shadow-xs">
                    {k.emoji}
                  </span>
                  <div className="flex flex-col items-center">
                    <span className="text-lg sm:text-xl font-black leading-none">
                      {k.solfege}
                    </span>
                    <span className="mt-1 text-[10px] sm:text-xs font-extrabold opacity-80">
                      {k.noteName}
                    </span>
                  </div>
                </motion.button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mode / Song Selector */}
      <div className="mb-5 rounded-3xl bg-white p-3.5 sm:p-4 shadow-md border-2 border-violet-200">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <span className="text-xs font-extrabold uppercase tracking-wider text-violet-500">
            Chọn bài hát
          </span>
          {currentSong && (
            <div className="flex items-center gap-2">
              <ToyButton
                size="sm"
                color="purple"
                disabled={isDemoPlaying}
                onClick={handlePlayDemo}
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                {isDemoPlaying ? 'Đang đàn mẫu...' : 'Nghe mẫu'}
              </ToyButton>
              <ToyButton
                size="sm"
                color="slate"
                title="Đàn lại từ đầu"
                onClick={() => {
                  clearDemo();
                  setSongStep(0);
                  setStartTime(Date.now());
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </ToyButton>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2 pb-1">
          <ToyButton
            size="sm"
            color={selectedSongId === 'free' ? 'pink' : 'white'}
            onClick={() => {
              clearDemo();
              playClick();
              setSelectedSongId('free');
            }}
            className="shrink-0"
          >
            <Music className="h-4 w-4" />
            Đàn tự do
          </ToyButton>

          {SONGS.map((song) => (
            <ToyButton
              key={song.id}
              size="sm"
              color={selectedSongId === song.id ? 'orange' : 'white'}
              onClick={() => {
                clearDemo();
                playClick();
                setSelectedSongId(song.id);
                setSongStep(0);
                setStartTime(Date.now());
              }}
              className="shrink-0"
            >
              <span>{song.emoji}</span>
              <span>{song.title}</span>
              <span className="rounded-full bg-black/10 px-1.5 py-0.5 text-[11px]">
                +{song.stars}⭐
              </span>
            </ToyButton>
          ))}
        </div>

        {/* Song sheet indicator */}
        {currentSong && (
          <div className="mt-3 rounded-2xl bg-violet-50 border-2 border-violet-100 p-3">
            <div className="flex items-center justify-between text-xs font-extrabold text-violet-700 mb-2">
              <span>
                Tiến độ bài {currentSong.emoji} {currentSong.title}:{' '}
                {songStep}/{currentSong.notes.length} nốt
              </span>
              {expectedKeyIdx !== null && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-300 px-2.5 py-0.5 text-amber-950">
                  <Sparkles className="h-3 w-3" />
                  Bấm nốt: {PIANO_KEYS[expectedKeyIdx].solfege}
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {currentSong.notes.map((nIdx, idx) => {
                const done = idx < songStep;
                const current = idx === songStep;
                return (
                  <span
                    key={idx}
                    className={[
                      'inline-flex items-center justify-center rounded-xl px-2 py-1 text-xs font-black transition-all',
                      done
                        ? 'bg-emerald-400 text-white'
                        : current
                          ? 'bg-amber-400 text-amber-950 ring-2 ring-amber-600 scale-110'
                          : 'bg-white text-slate-400 border border-slate-200',
                    ].join(' ')}
                  >
                    {PIANO_KEYS[nIdx].solfege}
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <VictoryModal
        isOpen={victory.open}
        title="Nhạc Sĩ Tí Hon Tài Ba!"
        subtitle={`Bé Xoài đã đàn hoàn chỉnh bài "${victory.songTitle}"!`}
        emoji="🎹"
        score={victory.score}
        starsEarned={victory.stars}
        onPlayAgain={() => {
          setVictory({ open: false, songTitle: '', stars: 0, score: 0 });
          setSongStep(0);
          setStartTime(Date.now());
        }}
        onGoHome={() => setRoute('home')}
      />
    </div>
  );
};
