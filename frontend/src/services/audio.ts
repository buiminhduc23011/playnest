import { useKidStore } from '../store/useKidStore';

let context: AudioContext | undefined;
let output: GainNode | undefined;
let player: HTMLAudioElement | undefined;
let retryClipUntil = 0;

export type SoundClip = 'click' | 'start' | 'pop' | 'sparkle' | 'tick' | 'correct' | 'wrong' | 'win'
  | 'piano' | 'cat' | 'duck' | 'bell';

function audioEnabled() {
  return useKidStore.getState().soundEnabled && !document.hidden;
}

function getContext() {
  if (!audioEnabled()) return;
  if (!context || context.state === 'closed') {
    const Audio = window.AudioContext ??
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Audio) return;
    try {
      context = new Audio();
      output = undefined;
    } catch {
      return;
    }
  }
  return context;
}

function playClip(clip: SoundClip, rate: number) {
  if (!window.Audio) return;
  player ??= new Audio();
  const src = `/sounds/${clip}.wav`;
  if (player.getAttribute('src') !== src) player.src = src;
  else player.currentTime = 0;
  player.preservesPitch = false;
  player.playbackRate = rate;
  retryClipUntil = performance.now() + 900;
  void player.play().catch(() => {});
}

export function playWhenReady(clip: SoundClip, play: (ctx: AudioContext, out: GainNode) => void, rate = 1) {
  if (!audioEnabled()) return;
  const ctx = getContext();
  if (!ctx) {
    playClip(clip, rate);
    return;
  }
  if (!output) {
    output = ctx.createGain();
    output.connect(ctx.destination);
  }
  const channel = output;
  if (ctx.state === 'running') {
    play(ctx, channel);
    return;
  }

  // Touch devices can grant activation on release, after the first piano key went down.
  let handled = false;
  const finish = () => {
    if (handled) return;
    handled = true;
    window.clearTimeout(timeout);
    if (channel !== output || !audioEnabled()) return;
    if (ctx.state === 'running') play(ctx, channel);
    else playClip(clip, rate);
  };
  const timeout = window.setTimeout(finish, 350);
  void ctx.resume().then(finish, finish);
}

export function cancelSpeech() {
  window.speechSynthesis?.cancel();
}

function silence() {
  // Disconnect even notes already scheduled for later in a melody.
  output?.disconnect();
  output = undefined;
  retryClipUntil = 0;
  player?.pause();
  cancelSpeech();
}

export function bindGameAudio() {
  const unlock = () => {
    if (!audioEnabled()) return;
    const ctx = getContext();
    if (ctx && ctx.state !== 'running') void ctx.resume().catch(() => {});
    if (player?.paused && !player.ended && performance.now() < retryClipUntil) {
      void player.play().catch(() => {});
    }
  };
  const onVisibilityChange = () => {
    if (document.hidden) silence();
  };
  const gestures = ['touchend', 'pointerup', 'keydown', 'click'] as const;
  for (const event of gestures) window.addEventListener(event, unlock, { capture: true, passive: true });
  document.addEventListener('visibilitychange', onVisibilityChange);
  const unsubscribe = useKidStore.subscribe((next, prev) => {
    if (prev.soundEnabled && !next.soundEnabled) silence();
    else if (prev.currentRoute !== next.currentRoute) cancelSpeech();
  });
  return () => {
    for (const event of gestures) window.removeEventListener(event, unlock, true);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    unsubscribe();
    silence();
  };
}
