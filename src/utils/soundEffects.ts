// Lightweight Web Audio API 8-bit Sound Synthesizer
let audioCtx: AudioContext | null = null;
let isMuted = false;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  return audioCtx;
}

// HTTPS pages require a user gesture to resume AudioContext.
if (typeof window !== 'undefined') {
  const tryResume = () => {
    if (audioCtx?.state === 'suspended') audioCtx.resume();
  };
  document.addEventListener('pointerdown', tryResume, { passive: true });
  document.addEventListener('keydown', tryResume, { passive: true });
}

export function toggleAudioMute(): boolean {
  isMuted = !isMuted;
  return isMuted;
}
export function getAudioMuteState(): boolean { return isMuted; }

export function playEatSound() {
  if (isMuted) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'square';
  o.frequency.setValueAtTime(300, now);
  o.frequency.exponentialRampToValueAtTime(800, now + 0.1);
  g.gain.setValueAtTime(0.12, now);
  g.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
  o.connect(g); g.connect(ctx.destination);
  o.start(now); o.stop(now + 0.1);
}

export function playLevelUpSound() {
  if (isMuted) return;
  const ctx = getCtx();
  if (!ctx) return;
  [261.63, 329.63, 392.00, 523.25, 659.25, 783.99].forEach((f, i) => {
    const now = ctx.currentTime + i * 0.08;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(f, now);
    g.gain.setValueAtTime(0.15, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    o.connect(g); g.connect(ctx.destination);
    o.start(now); o.stop(now + 0.15);
  });
}

export function playClickSound() {
  if (isMuted) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(440, now);
  o.frequency.exponentialRampToValueAtTime(220, now + 0.05);
  g.gain.setValueAtTime(0.08, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
  o.connect(g); g.connect(ctx.destination);
  o.start(now); o.stop(now + 0.05);
}
