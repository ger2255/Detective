// All audio is synthesised with the Web Audio API — no audio files, works offline.

type Sfx = 'click' | 'open' | 'discover' | 'correct' | 'wrong' | 'complete' | 'hint' | 'achievement';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicNodes: { stop: () => void } | null = null;
  sfxOn = true;
  musicOn = false;
  enabled = true;

  private ensure(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    if (!this.ctx) {
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  configure(opts: { enabled: boolean; sfx: boolean; music: boolean }) {
    this.enabled = opts.enabled;
    this.sfxOn = opts.sfx;
    const wantMusic = opts.enabled && opts.music;
    if (wantMusic && !this.musicNodes && this.ctx) this.startMusic();
    if (!wantMusic) this.stopMusic();
    this.musicOn = opts.music;
  }

  /** Must be called from a user gesture at least once (browser autoplay rules). */
  unlock() {
    this.ensure();
    if (this.enabled && this.musicOn && !this.musicNodes) this.startMusic();
  }

  private tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', vol = 0.15) {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0, ctx.currentTime + start);
    g.gain.linearRampToValueAtTime(vol, ctx.currentTime + start + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
    osc.connect(g).connect(this.master!);
    osc.start(ctx.currentTime + start);
    osc.stop(ctx.currentTime + start + dur + 0.05);
  }

  play(name: Sfx) {
    if (!this.enabled || !this.sfxOn) return;
    if (!this.ensure()) return;
    switch (name) {
      case 'click':
        this.tone(880, 0, 0.05, 'triangle', 0.06);
        break;
      case 'open':
        this.tone(520, 0, 0.08, 'sine', 0.08);
        this.tone(780, 0.05, 0.1, 'sine', 0.06);
        break;
      case 'discover':
        [660, 880, 1320].forEach((f, i) => this.tone(f, i * 0.07, 0.25, 'sine', 0.09));
        break;
      case 'correct':
        this.tone(660, 0, 0.12, 'triangle', 0.12);
        this.tone(990, 0.1, 0.25, 'triangle', 0.12);
        break;
      case 'wrong':
        this.tone(220, 0, 0.18, 'sawtooth', 0.06);
        this.tone(180, 0.12, 0.25, 'sawtooth', 0.05);
        break;
      case 'hint':
        this.tone(440, 0, 0.15, 'sine', 0.08);
        this.tone(554, 0.1, 0.2, 'sine', 0.07);
        break;
      case 'complete':
        [523, 659, 784, 1047].forEach((f, i) => this.tone(f, i * 0.12, 0.5, 'triangle', 0.1));
        break;
      case 'achievement':
        [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, i * 0.09, 0.4, 'sine', 0.09));
        break;
    }
  }

  private startMusic() {
    const ctx = this.ensure();
    if (!ctx || this.musicNodes) return;
    // Slow ambient pad: two detuned oscillators through a low-pass filter, cycling a minor progression.
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 700;
    const g = ctx.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 3);
    filter.connect(g).connect(this.master!);
    const chords = [
      [110, 164.8, 220],
      [98, 146.8, 196],
      [87.3, 130.8, 174.6],
      [98, 146.8, 185],
    ];
    const oscs = chords[0].flatMap((f) =>
      [-4, 4].map((det) => {
        const o = ctx.createOscillator();
        o.type = 'sawtooth';
        o.frequency.value = f;
        o.detune.value = det;
        o.connect(filter);
        o.start();
        return o;
      }),
    );
    let step = 0;
    const timer = window.setInterval(() => {
      step = (step + 1) % chords.length;
      oscs.forEach((o, i) => o.frequency.linearRampToValueAtTime(chords[step][Math.floor(i / 2)], ctx.currentTime + 2));
    }, 8000);
    this.musicNodes = {
      stop: () => {
        window.clearInterval(timer);
        g.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.5);
        oscs.forEach((o) => o.stop(ctx.currentTime + 0.6));
      },
    };
  }

  private stopMusic() {
    this.musicNodes?.stop();
    this.musicNodes = null;
  }
}

export const sound = new SoundEngine();
export type { Sfx };
