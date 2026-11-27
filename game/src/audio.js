// Synthesised sound for Gobbles' Great Escape — WebAudio only, no files.
// One job: tiny bleeps and jingles (flap, gobble, pickup, hit, fanfare).
export function createAudio() {
  let context = null;
  let muted = false;
  let unlocked = false; // sound only after a user gesture (avoids autoplay warnings)

  function ensureContext() {
    if (!context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    }
    if (context.state === 'suspended') context.resume();
    return context;
  }

  function tone(frequency, duration, type, volume, slideTo) {
    if (muted || !unlocked) return;
    const ctx = ensureContext();
    if (!ctx) return;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type || 'sine';
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
    if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + duration);
    gain.gain.setValueAtTime(volume || 0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start();
    oscillator.stop(ctx.currentTime + duration);
  }

  function gobble() {
    // A two-syllable comic gobble: low honk, higher honk.
    tone(220, 0.09, 'square', 0.1, 160);
    setTimeout(() => tone(330, 0.12, 'square', 0.1, 240), 110);
  }

  return {
    unlock() {
      unlocked = true;
      ensureContext();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    flap() {
      tone(520, 0.08, 'triangle', 0.1, 780);
    },
    pickup(golden) {
      tone(golden ? 880 : 660, 0.1, 'sine', 0.12, golden ? 1320 : 990);
      if (golden) setTimeout(() => tone(1320, 0.14, 'sine', 0.1, 1760), 90);
    },
    nearMiss() {
      tone(980, 0.07, 'sine', 0.08, 1240);
    },
    hit() {
      tone(180, 0.25, 'sawtooth', 0.16, 70);
    },
    spotted() {
      gobble();
    },
    stageUp() {
      [523, 659, 784].forEach((freq, i) => setTimeout(() => tone(freq, 0.14, 'triangle', 0.12), i * 110));
    },
    escaped() {
      [523, 659, 784, 1047, 1319].forEach((freq, i) => setTimeout(() => tone(freq, 0.2, 'triangle', 0.13), i * 130));
    },
    caught() {
      [392, 330, 262, 196].forEach((freq, i) => setTimeout(() => tone(freq, 0.22, 'sawtooth', 0.1), i * 150));
    },
  };
}
