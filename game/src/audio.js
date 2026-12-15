// 100% WebAudio synthesis: find chimes that climb with the combo, a soft
// thud for mistakes, a small fanfare, and a gentle per-scene ambience bed
// (filtered noise + slow oscillator swells). No audio files, no network.
export class AtelierAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.ambienceNodes = [];
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return true;
  }

  tone(freq, at, dur, type = 'sine', gain = 0.16) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(gain, at + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    osc.connect(g).connect(this.master);
    osc.start(at);
    osc.stop(at + dur + 0.05);
  }

  find(combo) {
    if (this.muted || !this.ensure()) return;
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5, 1568];
    const note = scale[Math.min(combo, scale.length - 1)];
    const now = this.ctx.currentTime;
    this.tone(note, now, 0.45, 'sine', 0.18);
    this.tone(note * 2, now, 0.25, 'triangle', 0.05);
    this.tone(note * 1.5, now + 0.07, 0.35, 'sine', 0.08);
  }

  wrong() {
    if (this.muted || !this.ensure()) return;
    const now = this.ctx.currentTime;
    this.tone(130, now, 0.22, 'triangle', 0.16);
    this.tone(98, now + 0.02, 0.26, 'sine', 0.14);
  }

  hint() {
    if (this.muted || !this.ensure()) return;
    const now = this.ctx.currentTime;
    this.tone(1568, now, 0.5, 'sine', 0.07);
    this.tone(2093, now + 0.12, 0.5, 'sine', 0.05);
  }

  fanfare() {
    if (this.muted || !this.ensure()) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, now + i * 0.13, 0.7, 'triangle', 0.14));
    this.tone(1318.5, now + 0.55, 0.9, 'sine', 0.1);
  }

  lose() {
    if (this.muted || !this.ensure()) return;
    const now = this.ctx.currentTime;
    [392, 329.63, 261.63].forEach((f, i) => this.tone(f, now + i * 0.2, 0.6, 'sine', 0.11));
  }

  // Ambience kinds: 'waves' | 'market' | 'night' | 'bubbles' | 'bakery' | 'station'
  startAmbience(kind) {
    this.stopAmbience();
    if (this.muted || !this.ensure()) return;
    const ctx = this.ctx;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02; // brown-ish, soft
      data[i] = last * 3.2;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = kind === 'bubbles' ? 'bandpass' : 'lowpass';
    filter.frequency.value = { waves: 480, market: 900, night: 300, bubbles: 700, bakery: 650, station: 420 }[kind] || 500;
    const gain = ctx.createGain();
    gain.gain.value = kind === 'night' ? 0.025 : 0.045;
    // Slow swell so waves / crowd / steam breathe instead of hissing flat.
    const lfo = ctx.createOscillator();
    lfo.frequency.value = kind === 'waves' ? 0.12 : 0.07;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = gain.gain.value * 0.55;
    lfo.connect(lfoGain).connect(gain.gain);
    noise.connect(filter).connect(gain).connect(this.master);
    noise.start();
    lfo.start();
    this.ambienceNodes = [noise, lfo];
    if (kind === 'night' || kind === 'market') {
      // Sparse distant chime/bell, very quiet, on a slow timer.
      const bell = setInterval(() => {
        if (this.muted || !this.ctx) return;
        this.tone(kind === 'night' ? 1975 : 1568, this.ctx.currentTime, 0.8, 'sine', 0.012);
      }, 7000);
      this.ambienceNodes.push({ stop: () => clearInterval(bell) });
    }
  }

  stopAmbience() {
    for (const node of this.ambienceNodes) {
      try { node.stop(); } catch { /* already stopped */ }
    }
    this.ambienceNodes = [];
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) this.stopAmbience();
    return this.muted;
  }
}
