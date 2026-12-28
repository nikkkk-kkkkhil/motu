import { CUSTOM_MUSIC_URL } from "./customMusic";

/**
 * A tiny generative "romantic instrumental" built on the Web Audio API.
 * Soft pad + gentle arpeggio + music-box melody, drenched in reverb, looping
 * forever. It is 100% original (no copyrighted audio) and needs no file.
 *
 * If a file exists in src/assets/music it is used instead (see customMusic.ts),
 * and we fall back to the generated score if that file cannot be loaded.
 */

export interface MusicState {
  started: boolean;
  playing: boolean;
  muted: boolean;
  volume: number; // 0..1
  source: "synth" | "file";
  error: string | null;
}

const INITIAL: MusicState = {
  started: false,
  playing: false,
  muted: false,
  volume: 0.6,
  source: "synth",
  error: null,
};

/* ----------------------------- score data ------------------------------ */

const BPM = 66;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;
const EIGHTH = BEAT / 2;

const SEMI: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function freq(name: string): number {
  const m = /^([A-G])(#|b)?(\d)$/.exec(name);
  if (!m) return 440;
  const s = SEMI[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
  const midi = 12 * (parseInt(m[3], 10) + 1) + s;
  return 440 * Math.pow(2, (midi - 69) / 12);
}

interface Bar {
  bass: string;
  pad: string[];
  arp: string[];
}

// D – A – Bm – F#m – G – D – G – A  (a classic, warm progression in D major)
const BARS: Bar[] = [
  { bass: "D2", pad: ["D3", "A3", "F#4"], arp: ["D4", "F#4", "A4", "D5", "A4", "F#4", "A4", "F#4"] },
  { bass: "A2", pad: ["E3", "A3", "C#4"], arp: ["A3", "C#4", "E4", "A4", "E4", "C#4", "E4", "C#4"] },
  { bass: "B1", pad: ["D3", "F#3", "B3"], arp: ["B3", "D4", "F#4", "B4", "F#4", "D4", "F#4", "D4"] },
  { bass: "F#2", pad: ["C#3", "F#3", "A3"], arp: ["F#3", "A3", "C#4", "F#4", "C#4", "A3", "C#4", "A3"] },
  { bass: "G2", pad: ["D3", "G3", "B3"], arp: ["G3", "B3", "D4", "G4", "D4", "B3", "D4", "B3"] },
  { bass: "D2", pad: ["D3", "A3", "F#4"], arp: ["D4", "F#4", "A4", "D5", "A4", "F#4", "A4", "F#4"] },
  { bass: "G2", pad: ["D3", "G3", "B3"], arp: ["G3", "B3", "D4", "G4", "D4", "B3", "D4", "B3"] },
  { bass: "A2", pad: ["E3", "A3", "C#4"], arp: ["A3", "C#4", "E4", "A4", "E4", "C#4", "E4", "C#4"] },
];

// [note | null (rest), beats]
const MELODY: [string | null, number][][] = [
  [["A4", 1], ["D5", 1], ["F#5", 2]],
  [["E5", 1.5], ["C#5", 0.5], ["E5", 2]],
  [["D5", 1], ["F#5", 1], ["E5", 1], ["D5", 1]],
  [["C#5", 2], ["A4", 1], ["C#5", 1]],
  [["B4", 1], ["D5", 1], ["G5", 2]],
  [["F#5", 1.5], ["E5", 0.5], ["D5", 2]],
  [["B4", 1], ["D5", 1], ["E5", 1], ["D5", 1]],
  [["C#5", 2], ["E5", 1.5], [null, 0.5]],
];

type Listener = () => void;

export class MusicEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private bus: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private timer: number | null = null;
  private pauseTimer: number | null = null;
  private stopTimer: number | null = null;
  private nextBarTime = 0;
  private barIndex = 0;
  private audioEl: HTMLAudioElement | null = null;
  private listeners = new Set<Listener>();
  private state: MusicState = { ...INITIAL };

  /* --------------------- external-store plumbing ----------------------- */
  subscribe = (l: Listener) => {
    this.listeners.add(l);
    return () => {
      this.listeners.delete(l);
    };
  };
  getSnapshot = () => this.state;
  private set(patch: Partial<MusicState>) {
    this.state = { ...this.state, ...patch };
    this.listeners.forEach((l) => l());
  }
  getAnalyser() {
    return this.analyser;
  }

  /* ------------------------------ public API --------------------------- */

  /** Must be called from a user gesture (the YES click). */
  start = () => {
    if (this.state.started) {
      void this.play();
      return;
    }
    if (this.stopTimer) {
      window.clearTimeout(this.stopTimer);
      this.stopTimer = null;
      this.teardown();
    }
    const Ctor: typeof AudioContext | undefined =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) {
      this.set({ error: "Music isn't supported on this browser." });
      return;
    }
    try {
      this.ctx = new Ctor();
      void this.ctx.resume();
      this.buildGraph();
      this.set({ started: true, playing: true, error: null });
      this.fadeTo(this.targetGain(), 2.8, true);
      document.addEventListener("visibilitychange", this.onVisibility);
      if (CUSTOM_MUSIC_URL) this.startFile(CUSTOM_MUSIC_URL);
      else this.startSynth();
    } catch {
      this.set({ error: "Couldn't start the music. Tap play to try again.", started: false });
    }
  };

  play = async () => {
    const ctx = this.ctx;
    if (!ctx) return this.start();
    if (this.pauseTimer) {
      window.clearTimeout(this.pauseTimer);
      this.pauseTimer = null;
    }
    try {
      await ctx.resume();
      if (this.state.source === "file" && this.audioEl) await this.audioEl.play();
      this.fadeTo(this.targetGain(), 0.6);
      this.set({ playing: true, error: null });
    } catch {
      this.set({ error: "Couldn't play the music. Tap play to try again." });
    }
  };

  pause = () => {
    const ctx = this.ctx;
    if (!ctx || !this.state.playing) return;
    this.set({ playing: false });
    this.fadeTo(0, 0.18);
    if (this.pauseTimer) window.clearTimeout(this.pauseTimer);
    this.pauseTimer = window.setTimeout(() => {
      if (this.state.source === "file") this.audioEl?.pause();
      else void ctx.suspend();
    }, 260);
  };

  toggle = () => {
    if (this.state.playing) this.pause();
    else void this.play();
  };

  setVolume = (v: number) => {
    const volume = Math.min(1, Math.max(0, v));
    // moving the slider up un-mutes, like most players do
    const muted = volume === 0 ? true : false;
    this.set({ volume, muted });
    this.fadeTo(this.targetGain(), 0.08);
  };

  toggleMute = () => {
    const muted = !this.state.muted;
    let volume = this.state.volume;
    if (!muted && volume === 0) volume = 0.5;
    this.set({ muted, volume });
    this.fadeTo(this.targetGain(), 0.12);
  };

  /** Fade out and fully reset (used by "replay"). */
  stop = () => {
    if (!this.state.started) return;
    this.fadeTo(0, 0.5);
    this.set({ playing: false });
    this.stopTimer = window.setTimeout(() => {
      this.stopTimer = null;
      this.teardown();
      this.set({ ...INITIAL, volume: this.state.volume, muted: this.state.muted });
    }, 650);
  };

  /* ------------------------------ internals ---------------------------- */

  private targetGain() {
    return this.state.muted ? 0 : this.state.volume * 0.9;
  }

  private fadeTo(value: number, seconds: number, fromZero = false) {
    const ctx = this.ctx;
    const g = this.master?.gain;
    if (!ctx || !g) return;
    const now = ctx.currentTime;
    g.cancelScheduledValues(now);
    g.setValueAtTime(fromZero ? 0 : g.value, now);
    g.linearRampToValueAtTime(value, now + Math.max(0.02, seconds));
  }

  private onVisibility = () => {
    if (document.visibilityState === "visible" && this.state.playing && this.ctx?.state === "suspended") {
      void this.ctx.resume();
    }
  };

  private buildGraph() {
    const ctx = this.ctx!;
    const master = ctx.createGain();
    master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 3;
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 64;
    analyser.smoothingTimeConstant = 0.82;
    master.connect(comp);
    comp.connect(analyser);
    analyser.connect(ctx.destination);

    const bus = ctx.createGain();
    const dry = ctx.createGain();
    dry.gain.value = 0.8;
    const wet = ctx.createGain();
    wet.gain.value = 0.55;
    const verb = ctx.createConvolver();
    verb.buffer = this.makeImpulse(ctx, 2.8, 2.6);
    bus.connect(dry);
    dry.connect(master);
    bus.connect(verb);
    verb.connect(wet);
    wet.connect(master);

    this.master = master;
    this.bus = bus;
    this.analyser = analyser;
  }

  private makeImpulse(ctx: AudioContext, seconds: number, decay: number) {
    const rate = ctx.sampleRate;
    const len = Math.floor(rate * seconds);
    const buf = ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
      }
    }
    return buf;
  }

  /* ---- file mode ---- */
  private startFile(url: string) {
    const ctx = this.ctx!;
    try {
      const el = new Audio();
      el.src = url;
      el.loop = true;
      el.preload = "auto";
      this.audioEl = el;
      const src = ctx.createMediaElementSource(el);
      src.connect(this.master!);
      this.set({ source: "file" });
      el.addEventListener("error", () => this.fallbackToSynth(), { once: true });
      el.play().catch(() => this.fallbackToSynth());
    } catch {
      this.fallbackToSynth();
    }
  }

  private fallbackToSynth() {
    if (this.state.source === "synth" && this.timer) return;
    try {
      this.audioEl?.pause();
    } catch {
      /* ignore */
    }
    this.audioEl = null;
    this.set({ source: "synth" });
    this.startSynth();
  }

  /* ---- synth mode ---- */
  private startSynth() {
    const ctx = this.ctx!;
    this.barIndex = 0;
    this.nextBarTime = ctx.currentTime + 0.2;
    if (this.timer) window.clearInterval(this.timer);
    this.tick();
    this.timer = window.setInterval(this.tick, 400);
  }

  private tick = () => {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== "running") return;
    while (this.nextBarTime < ctx.currentTime + 4.5) {
      this.scheduleBar(this.barIndex, this.nextBarTime);
      this.nextBarTime += BAR;
      this.barIndex++;
    }
  };

  private scheduleBar(index: number, t: number) {
    const bar = BARS[index % BARS.length];
    const cycle = Math.floor(index / BARS.length);
    this.bass(freq(bar.bass), t, BAR);
    bar.pad.forEach((n) => this.pad(freq(n), t, BAR));
    bar.arp.forEach((n, k) => {
      const accent = k % 4 === 0 ? 1 : k % 2 === 0 ? 0.75 : 0.55;
      this.pluck(freq(n), t + k * EIGHTH, accent, 1.9, k % 2 === 0 ? -0.28 : 0.28);
    });
    // melody joins after the first gentle loop
    if (cycle >= 1) {
      let mt = t;
      MELODY[index % BARS.length].forEach(([note, beats]) => {
        if (note) this.bell(freq(note), mt, 0.9, beats * BEAT + 1.6);
        mt += beats * BEAT;
      });
    }
  }

  private connectOut(node: AudioNode, pan = 0) {
    const ctx = this.ctx!;
    if (pan !== 0 && typeof ctx.createStereoPanner === "function") {
      const p = ctx.createStereoPanner();
      p.pan.value = pan;
      node.connect(p);
      p.connect(this.bus!);
    } else {
      node.connect(this.bus!);
    }
  }

  private bass(f: number, t: number, dur: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.value = f;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.2, t + 0.25);
    g.gain.setValueAtTime(0.2, t + dur * 0.6);
    g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.3);
    o.connect(g);
    this.connectOut(g);
    o.start(t);
    o.stop(t + dur + 0.4);
  }

  private pad(f: number, t: number, dur: number) {
    const ctx = this.ctx!;
    const g = ctx.createGain();
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 1000;
    lp.Q.value = 0.2;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.045, t + 1.4);
    g.gain.setValueAtTime(0.045, t + dur - 0.2);
    g.gain.linearRampToValueAtTime(0.0001, t + dur + 1.5);
    [-7, 7].forEach((detune) => {
      const o = ctx.createOscillator();
      o.type = "triangle";
      o.frequency.value = f;
      o.detune.value = detune;
      o.connect(lp);
      o.start(t);
      o.stop(t + dur + 1.6);
    });
    lp.connect(g);
    this.connectOut(g);
  }

  /** soft piano-ish pluck */
  private pluck(f: number, t: number, vel: number, dur: number, pan: number) {
    const ctx = this.ctx!;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.16 * vel, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 3200;

    const o1 = ctx.createOscillator();
    o1.type = "sine";
    o1.frequency.value = f;
    const o2 = ctx.createOscillator();
    o2.type = "triangle";
    o2.frequency.value = f * 2;
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.28, t);
    g2.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.35);

    o1.connect(lp);
    o2.connect(g2);
    g2.connect(lp);
    lp.connect(g);
    this.connectOut(g, pan);
    o1.start(t);
    o2.start(t);
    o1.stop(t + dur + 0.1);
    o2.stop(t + dur + 0.1);
  }

  /** music-box / celesta melody voice */
  private bell(f: number, t: number, vel: number, dur: number) {
    const ctx = this.ctx!;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.2 * vel, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    const o1 = ctx.createOscillator();
    o1.type = "sine";
    o1.frequency.value = f;
    const o2 = ctx.createOscillator();
    o2.type = "sine";
    o2.frequency.value = f * 2.005;
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.3, t);
    g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    const o3 = ctx.createOscillator();
    o3.type = "sine";
    o3.frequency.value = f * 4.01;
    const g3 = ctx.createGain();
    g3.gain.setValueAtTime(0.08, t);
    g3.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);

    o1.connect(g);
    o2.connect(g2);
    g2.connect(g);
    o3.connect(g3);
    g3.connect(g);
    this.connectOut(g, 0.08);
    [o1, o2, o3].forEach((o) => {
      o.start(t);
      o.stop(t + dur + 0.1);
    });
  }

  private teardown() {
    if (this.timer) window.clearInterval(this.timer);
    if (this.pauseTimer) window.clearTimeout(this.pauseTimer);
    this.timer = null;
    this.pauseTimer = null;
    document.removeEventListener("visibilitychange", this.onVisibility);
    try {
      this.audioEl?.pause();
    } catch {
      /* ignore */
    }
    this.audioEl = null;
    const ctx = this.ctx;
    this.ctx = null;
    this.master = null;
    this.bus = null;
    this.analyser = null;
    if (ctx) void ctx.close().catch(() => undefined);
  }
}

export const music = new MusicEngine();
