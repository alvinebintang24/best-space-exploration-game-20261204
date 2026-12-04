// Starfall Survey — synthesised Web Audio. No audio files, no network:
// every sound is an oscillator shaped in code. The context only starts
// after the player's first gesture, so the page never autoplays.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.engineOsc = null;
    this.engineGain = null;
    this.muted = false;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
      // A low engine hum that follows thrust: sawtooth through a low-pass.
      this.engineOsc = this.ctx.createOscillator();
      this.engineOsc.type = 'sawtooth';
      this.engineOsc.frequency.value = 52;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 220;
      this.engineGain = this.ctx.createGain();
      this.engineGain.gain.value = 0;
      this.engineOsc.connect(filter);
      filter.connect(this.engineGain);
      this.engineGain.connect(this.master);
      this.engineOsc.start();
    } catch {
      this.ctx = null;
    }
  }

  setThrust(on, amount) {
    if (!this.ctx || !this.engineGain) return;
    const target = on ? 0.05 + 0.06 * amount : 0;
    this.engineGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08);
    if (this.engineOsc) {
      this.engineOsc.frequency.setTargetAtTime(52 + 46 * amount, this.ctx.currentTime, 0.1);
    }
  }

  // Silence everything (engine hum included) without tearing the graph down.
  setMuted(muted) {
    this.muted = muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.5, this.ctx.currentTime, 0.05);
    }
  }

  blip(freq, dur, type, vol, slideTo) {
    if (!this.ctx || !this.master) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, t);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      gain.gain.setValueAtTime(vol || 0.16, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    } catch {
      // Sound is garnish: a failed blip never breaks the game.
    }
  }

  scanPing() {
    this.blip(880, 0.5, 'sine', 0.14, 1760);
  }

  discoveryChime() {
    this.blip(523, 0.35, 'triangle', 0.18);
    setTimeout(() => this.blip(784, 0.4, 'triangle', 0.16), 110);
    setTimeout(() => this.blip(1046, 0.55, 'triangle', 0.14), 230);
  }

  alarm() {
    this.blip(220, 0.3, 'square', 0.08, 165);
  }

  thud() {
    this.blip(90, 0.25, 'sine', 0.22, 45);
  }

  dock() {
    this.blip(392, 0.3, 'sine', 0.14, 523);
  }
}
