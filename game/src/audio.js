// 程序化 Web Audio 音效：海风环境音、点亮信标和弦、收集碎晶与推进器嗡鸣
export function createAudioSystem() {
  let ctx = null;
  let unlocked = false;

  function ensureContext() {
    if (unlocked || typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      ctx = ctx || new AudioCtx();
      if (ctx.state === 'suspended') ctx.resume();
      unlocked = true;
      return ctx;
    } catch {
      return null;
    }
  }

  function playTone(freq, duration, type = 'sine', gainPeak = 0.08, delay = 0) {
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  return {
    unlock() {
      ensureContext();
    },
    playBeaconLit() {
      if (!ensureContext()) return;
      [392, 493.88, 587.33, 783.99, 987.77].forEach((f, idx) => {
        playTone(f, 0.85, 'triangle', 0.085, idx * 0.09);
      });
    },
    playShard() {
      if (!ensureContext()) return;
      playTone(659.25, 0.25, 'sine', 0.075, 0);
      playTone(987.77, 0.35, 'triangle', 0.065, 0.06);
    },
    playMount(mounted) {
      if (!ensureContext()) return;
      playTone(mounted ? 260 : 320, 0.22, 'sine', 0.06, 0);
      playTone(mounted ? 390 : 210, 0.28, 'triangle', 0.05, 0.07);
    },
    playDiscover() {
      if (!ensureContext()) return;
      playTone(523.25, 0.5, 'sine', 0.06, 0);
      playTone(659.25, 0.65, 'sine', 0.055, 0.14);
    },
  };
}
