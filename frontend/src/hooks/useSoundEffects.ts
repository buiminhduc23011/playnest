import { useCallback } from 'react';
import { useKidStore } from '../store/useKidStore';
import { playWhenReady, type SoundClip } from '../services/audio';

export type ToyInstrument = 'piano' | 'cat' | 'duck' | 'bell';

interface Tone {
  hz: number;
  to?: number;
  at?: number;
  length: number;
  volume?: number;
  wave?: OscillatorType;
}

function playTones(clip: SoundClip, notes: Tone[], rate = 1) {
  playWhenReady(clip, (ctx, out) => {
    for (const { hz, to, at = 0, length, volume = 0.16, wave = 'sine' } of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = ctx.currentTime + at;
      osc.type = wave;
      osc.frequency.setValueAtTime(hz, start);
      if (to) osc.frequency.exponentialRampToValueAtTime(to, start + length);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(volume, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, start + length);
      osc.connect(gain).connect(out);
      osc.start(start);
      osc.stop(start + length + 0.01);
    }
  }, rate);
}

export function useSoundEffects() {
  const playClick = useCallback(() => playTones('click', [
    { hz: 510, to: 690, length: 0.15 },
  ]), []);

  const playStart = useCallback(() => playTones('start', [
    { hz: 392, length: 0.24, wave: 'triangle' },
    { hz: 523.25, at: 0.18, length: 0.38, wave: 'triangle' },
  ]), []);

  const playPop = useCallback((pitch = 1) => playTones('pop', [
    { hz: 350 * pitch, to: 770 * pitch, length: 0.18, volume: 0.22 },
  ], pitch), []);

  const playSparkle = useCallback(() => playTones('sparkle',
    [784, 988, 1175, 1568].map((hz, i) => ({ hz, at: i * 0.08, length: 0.26, volume: 0.12 }))
  ), []);

  const playNote = useCallback((freq: number, instrument: ToyInstrument = 'piano') => {
    playWhenReady(instrument, (ctx, out) => {
      const now = ctx.currentTime;

      if (instrument === 'cat') {
        // Playful "Meow" pitch-bend formant synth
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq * 0.92, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.12, now + 0.09);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.96, now + 0.36);

        filter.type = 'bandpass';
        filter.Q.setValueAtTime(4.5, now);
        filter.frequency.setValueAtTime(750, now);
        filter.frequency.exponentialRampToValueAtTime(1650, now + 0.11);
        filter.frequency.exponentialRampToValueAtTime(900, now + 0.36);

        gain.gain.setValueAtTime(0.01, now);
        gain.gain.linearRampToValueAtTime(0.28, now + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(out);
        osc.start(now);
        osc.stop(now + 0.44);
        return;
      }

      if (instrument === 'duck') {
        // Funny "Quack" nasal filter synth
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = 'square';
        osc.frequency.setValueAtTime(freq * 1.05, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.88, now + 0.18);

        filter.type = 'bandpass';
        filter.Q.setValueAtTime(6, now);
        filter.frequency.setValueAtTime(1800, now);
        filter.frequency.exponentialRampToValueAtTime(650, now + 0.18);

        gain.gain.setValueAtTime(0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(out);
        osc.start(now);
        osc.stop(now + 0.26);
        return;
      }

      if (instrument === 'bell') {
        // Magical Music-Box Celesta (fundamental + harmonic overtone)
        [1, 2.0].forEach((mult, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq * mult, now);
          gain.gain.setValueAtTime(idx === 0 ? 0.22 : 0.08, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

          osc.connect(gain);
          gain.connect(out);
          osc.start(now);
          osc.stop(now + 0.68);
        });
        return;
      }

      // Default warm Toy Piano
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc2.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2, now);

      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.06, now);
      overtoneGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

      osc.connect(gain);
      osc2.connect(overtoneGain);
      overtoneGain.connect(gain);
      gain.connect(out);

      osc.start(now);
      osc2.start(now);
      osc.stop(now + 0.52);
      osc2.stop(now + 0.28);
    }, freq / 523.25);
  }, []);

  const playWheelTick = useCallback(() => playTones('tick', [
    { hz: 680, to: 350, length: 0.07, volume: 0.12, wave: 'triangle' },
  ]), []);

  const playCorrect = useCallback(() => playTones('correct', [
    { hz: 523.25, length: 0.22 },
    { hz: 659.25, at: 0.12, length: 0.24 },
    { hz: 784, at: 0.24, length: 0.32 },
  ]), []);

  const playWrong = useCallback(() => playTones('wrong', [
    { hz: 349, length: 0.19, wave: 'triangle' },
    { hz: 294, at: 0.16, length: 0.25, wave: 'triangle' },
  ]), []);

  const playWin = useCallback(() => playTones('win',
    [523.25, 659.25, 784, 1046.5].map((hz, i) => ({
      hz, at: i * 0.15, length: i === 3 ? 0.48 : 0.23, wave: 'triangle',
    }))
  ), []);

  const speakVietnamese = useCallback((text: string) => {
    if (!useKidStore.getState().soundEnabled || document.hidden || !window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'vi-VN';
      utterance.rate = 0.88;
      window.speechSynthesis.speak(utterance);
    } catch {
      // Some embedded browsers expose speech synthesis without a speech engine.
    }
  }, []);

  return { playClick, playStart, playPop, playSparkle, playNote, playWheelTick, playCorrect, playWrong, playWin, speakVietnamese };
}
