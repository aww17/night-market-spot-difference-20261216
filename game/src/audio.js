// Tiny WebAudio synthesiser: no files, no network, no samples. Every sound is a handful of
// oscillators with short envelopes, created on demand after the first gesture unlocks audio.

export function createAudio() {
  let context = null;
  let master = null;
  let muted = false;

  function ensure() {
    if (context) return context;
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    try {
      context = new Ctor();
      master = context.createGain();
      master.gain.value = muted ? 0 : 0.32;
      master.connect(context.destination);
    } catch {
      context = null;
      master = null;
    }
    return context;
  }

  function unlock() {
    const ctx = ensure();
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  }

  function setMuted(next) {
    muted = next;
    if (master && context) {
      master.gain.setTargetAtTime(muted ? 0 : 0.32, context.currentTime, 0.02);
    }
  }

  function tone(freq, start, duration, type, volume, slideTo = null) {
    const ctx = ensure();
    if (!ctx || !master || muted) return;
    const t0 = ctx.currentTime + start;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + duration);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + duration + 0.03);
  }

  function noiseBurst(start, duration, volume, lowpass = 900) {
    const ctx = ensure();
    if (!ctx || !master || muted) return;
    const t0 = ctx.currentTime + start;
    const frames = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let seed = 0x1234567;
    for (let i = 0; i < frames; i += 1) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      data[i] = ((seed / 4294967296) * 2 - 1) * (1 - i / frames);
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = ctx.createGain();
    gain.gain.value = volume;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start(t0);
  }

  return {
    unlock,
    setMuted,
    isMuted() {
      return muted;
    },
    toggle() {
      setMuted(!muted);
      if (!muted) unlock();
      return muted;
    },
    chime() {
      unlock();
      tone(659.25, 0, 0.16, 'sine', 0.16);
      tone(987.77, 0.055, 0.22, 'sine', 0.13);
      tone(1318.5, 0.11, 0.28, 'triangle', 0.08);
    },
    thud() {
      unlock();
      tone(130, 0, 0.18, 'triangle', 0.22, 58);
      noiseBurst(0, 0.09, 0.08, 500);
    },
    sparkle() {
      unlock();
      tone(1046.5, 0, 0.12, 'sine', 0.1);
      tone(1567.98, 0.06, 0.14, 'sine', 0.09);
      tone(2093, 0.12, 0.18, 'triangle', 0.06);
    },
    win() {
      unlock();
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((freq, i) => {
        tone(freq, i * 0.11, 0.42, i === notes.length - 1 ? 'sine' : 'triangle', 0.12);
      });
      tone(261.63, 0, 0.7, 'sine', 0.08);
    },
    click() {
      unlock();
      tone(520, 0, 0.045, 'square', 0.035);
    },
  };
}
