export class Sfx {
  private ctx: AudioContext | null = null;
  private engine: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  muted = false;

  unlock() {
    if (typeof window === "undefined") return;
    const AC =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    if (!this.ctx) {
      const ctx = new AC();
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.value = 58;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 220;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      this.ctx = ctx;
      this.engine = osc;
      this.engineGain = gain;
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
  }

  purr(speedNorm: number, on: boolean) {
    if (!this.ctx || !this.engine || !this.engineGain) return;
    const now = this.ctx.currentTime;
    const vol = !on || this.muted ? 0 : 0.016 + speedNorm * 0.022;
    this.engine.frequency.setTargetAtTime(54 + speedNorm * 48, now, 0.12);
    this.engineGain.gain.setTargetAtTime(vol, now, 0.08);
  }

  private tone(freq: number, dur: number, type: OscillatorType, gain: number, slide = 0) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), now + dur);
    amp.gain.setValueAtTime(gain, now);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(amp);
    amp.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  jump() {
    this.tone(420, 0.14, "sine", 0.07, 280);
  }

  flower() {
    this.tone(660, 0.1, "sine", 0.06, 220);
    window.setTimeout(() => this.tone(880, 0.12, "sine", 0.05), 70);
  }

  yeah() {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const dur = 0.38;
    const osc = ctx.createOscillator();
    const shaper = ctx.createWaveShaper();
    const curve = new Float32Array(256);
    for (let i = 0; i < 256; i++) curve[i] = Math.tanh((i / 128 - 1) * 2.4);
    shaper.curve = curve;
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(460, now + 0.07);
    osc.frequency.exponentialRampToValueAtTime(210, now + dur);

    const noise = ctx.createBufferSource();
    const nbuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.06), ctx.sampleRate);
    const data = nbuf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noise.buffer = nbuf;
    const nfilt = ctx.createBiquadFilter();
    nfilt.type = "highpass";
    nfilt.frequency.value = 1800;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.08, now);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);

    const formants: { f: number; q: number; g: number; glide?: number }[] = [
      { f: 520, q: 7, g: 0.85, glide: 680 },
      { f: 2200, q: 9, g: 0.38, glide: 1450 },
      { f: 2900, q: 6, g: 0.16 },
    ];
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.exponentialRampToValueAtTime(0.2, now + 0.025);
    amp.gain.setValueAtTime(0.16, now + 0.12);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(shaper);
    for (const spec of formants) {
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      filter.type = "bandpass";
      filter.Q.value = spec.q;
      filter.frequency.setValueAtTime(spec.f, now);
      if (spec.glide) filter.frequency.exponentialRampToValueAtTime(spec.glide, now + 0.16);
      gain.gain.value = spec.g;
      shaper.connect(filter);
      filter.connect(gain);
      gain.connect(amp);
    }
    noise.connect(nfilt);
    nfilt.connect(ng);
    ng.connect(amp);
    amp.connect(ctx.destination);
    osc.start(now);
    noise.start(now);
    osc.stop(now + dur + 0.02);
    noise.stop(now + 0.06);
  }

  ting() {
    this.tone(1560, 0.07, "sine", 0.045, 180);
    window.setTimeout(() => this.tone(1880, 0.09, "sine", 0.04, 120), 115);
  }

  loan() {
    this.tone(520, 0.08, "sine", 0.06, 160);
    window.setTimeout(() => this.tone(780, 0.12, "sine", 0.05, 80), 80);
  }

  cheer() {
    this.tone(523, 0.12, "sine", 0.06);
    window.setTimeout(() => this.tone(659, 0.12, "sine", 0.055), 120);
    window.setTimeout(() => this.tone(784, 0.18, "sine", 0.05), 240);
  }

  nope() {
    this.tone(280, 0.16, "triangle", 0.07, -120);
  }

  hurt() {
    this.tone(180, 0.22, "triangle", 0.08, -100);
  }

  over() {
    this.tone(392, 0.16, "sine", 0.06);
    window.setTimeout(() => this.tone(330, 0.22, "sine", 0.05), 140);
  }
}
