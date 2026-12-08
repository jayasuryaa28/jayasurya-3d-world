export class Soundscape {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.isPlaying = false;
    this.oscs = [];
  }

  init() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(this.ctx.destination);

    // Warm Mediterranean harmonic pad (Dmaj9: D3, A3, E4, F#4, C#5)
    const freqs = [146.83, 220.0, 329.63, 369.99, 554.37];
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 620;
    filter.Q.value = 0.8;
    filter.connect(this.master);

    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      osc.detune.value = (idx - 2) * 3.5;
      gain.gain.value = 0.08 / (idx + 1);
      osc.connect(gain);
      gain.connect(filter);
      osc.start();
      this.oscs.push({ osc, gain });
    });
  }

  toggle() {
    this.init();
    if (!this.ctx) return false;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    this.isPlaying = !this.isPlaying;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(this.isPlaying ? 0.42 : 0, now, 0.45);
    return this.isPlaying;
  }

  playChime(freq = 587.33) {
    if (!this.isPlaying || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.08, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 1.9);
  }
}
