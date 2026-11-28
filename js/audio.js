// All sounds are synthesized with the Web Audio API, so there are no audio files.
// Browsers only allow audio after the player interacts, so init() is called on the first input.

export class Sound {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.noiseBuffer = null;
    this.thrustGain = null;
  }

  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      // Continuous engine noise, faded in while thrusting
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 700;
      this.thrustGain = ctx.createGain(); this.thrustGain.gain.value = 0;
      src.connect(filter); filter.connect(this.thrustGain); this.thrustGain.connect(ctx.destination); src.start();
      this.ctx = ctx; this.noiseBuffer = buf;
    } catch (e) { this.ctx = null; }
  }

  toggleMute() { this.muted = !this.muted; this.setThrust(false); }

  setThrust(on) { if (this.thrustGain) this.thrustGain.gain.value = on && !this.muted ? 0.09 : 0; }

  tone(freq, dur, type = 'sine', vol = 0.15, slide = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.ctx.destination); o.start(t); o.stop(t + dur + 0.02);
  }

  noise(dur, vol = 0.4, freq = 900) {
    if (!this.ctx || this.muted || !this.noiseBuffer) return;
    const t = this.ctx.currentTime, s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    s.buffer = this.noiseBuffer; f.type = 'lowpass';
    f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(80, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.ctx.destination); s.start(t); s.stop(t + dur);
  }

  crystal() { this.tone(1320, 0.09, 'triangle', 0.12); setTimeout(() => this.tone(1980, 0.12, 'triangle', 0.1), 50); }
  energy() { this.tone(660, 0.12, 'square', 0.06); setTimeout(() => this.tone(990, 0.18, 'square', 0.06), 90); }
  shield() { this.tone(300, 0.35, 'sawtooth', 0.08, 600); }
  warn() { this.tone(880, 0.08, 'square', 0.06); }
  meteor() { this.noise(0.6, 0.25, 2400); }
  smash() { this.noise(0.35, 0.35, 1800); this.tone(180, 0.25, 'square', 0.08, -100); }
  boom() { this.noise(0.9, 0.6, 1400); this.tone(120, 0.6, 'sawtooth', 0.15, -80); }
  click() { this.tone(520, 0.06, 'triangle', 0.08); }
}
