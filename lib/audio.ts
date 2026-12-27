type Cue = "key" | "agents" | "payments" | "vpn" | "all" | "done" | "flip" | "surprise" | "reset";

class StudioAudio {
  private ctx: AudioContext | null = null;
  private comp: DynamicsCompressorNode | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private muted = false;
  private last: Partial<Record<Cue, number>> = {};
  private live = new Set<AudioNode>();

  async enable(): Promise<boolean> {
    const Ctor = this.ctor();
    if (!Ctor) return false;
    try {
      let ctx = this.ctx;
      if (!ctx) {
        ctx = new Ctor();
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -18; comp.knee.value = 14; comp.ratio.value = 3;
        comp.attack.value = 0.003; comp.release.value = 0.1;
        const master = ctx.createGain();
        master.gain.value = 0.24;
        comp.connect(master); master.connect(ctx.destination);
        this.ctx = ctx; this.comp = comp; this.master = master;
      }
      if (ctx.state === "suspended") await ctx.resume();
      this.muted = false;
      const master = this.master;
      if (!master) return false;
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(0.24, now);
      return ctx.state === "running";
    } catch { return false; }
  }

  mute(): void {
    this.muted = true;
    const ctx = this.ctx, master = this.master;
    if (!ctx || !master) return;
    const now = ctx.currentTime, gain = master.gain, pending = [...this.live];
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(Math.max(0.0001, gain.value), now);
    gain.exponentialRampToValueAtTime(0.0001, now + 0.012);
    gain.setValueAtTime(0, now + 0.014);
    this.live.clear();
    for (const node of pending) this.halt(node, now + 0.016);
    setTimeout(() => pending.forEach((n) => { try { n.disconnect(); } catch { void 0; } }), 26);
  }

  play(cue: Cue): void {
    const ctx = this.ctx;
    if (this.muted || !ctx || !this.comp || ctx.state !== "running") return;
    const now = ctx.currentTime;
    const gap = cue === "key" || cue === "flip" ? 0.03 : cue === "vpn" || cue === "all" ? 0.46 : cue === "agents" || cue === "surprise" ? 0.28 : 0.14;
    if (now - (this.last[cue] ?? -10) < gap) return;
    this.last[cue] = now;
    const run: Record<Cue, (t: number) => void> = {
      key: (t) => this.key(t), agents: (t) => this.agents(t), payments: (t) => this.payments(t),
      vpn: (t) => this.vpn(t), all: (t) => this.all(t), done: (t) => this.done(t),
      flip: (t) => this.flip(t), surprise: (t) => this.surprise(t), reset: (t) => this.reset(t),
    };
    run[cue](now);
  }

  private ctor(): typeof AudioContext | null {
    if (typeof globalThis === "undefined") return null;
    const g = globalThis as typeof globalThis & { webkitAudioContext?: typeof AudioContext };
    return g.AudioContext ?? g.webkitAudioContext ?? null;
  }
  private halt(node: AudioNode, when: number): void {
    const src = node as AudioScheduledSourceNode;
    if (typeof src.stop !== "function") return;
    try { src.stop(when); } catch { try { src.stop(); } catch { void 0; } }
  }
  private own(src: AudioScheduledSourceNode, ...extra: AudioNode[]): void {
    const all = [src, ...extra];
    for (const node of all) this.live.add(node);
    src.onended = () => all.forEach((node) => {
      this.live.delete(node);
      try { node.disconnect(); } catch { void 0; }
    });
  }
  private tone(t: number, freq: number, dur: number, peak: number, type: OscillatorType = "sine", glide = 0, attack = 0): void {
    const ctx = this.ctx, bus = this.comp;
    if (!ctx || !bus || this.muted) return;
    const osc = ctx.createOscillator(), amp = ctx.createGain();
    const a = attack > 0 ? attack : Math.min(0.012, Math.max(0.003, dur * 0.2));
    const end = t + Math.max(dur, a + 0.005);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (glide > 0) osc.frequency.exponentialRampToValueAtTime(glide, end);
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a);
    amp.gain.exponentialRampToValueAtTime(0.0001, end);
    osc.connect(amp); amp.connect(bus);
    osc.start(t); osc.stop(end + 0.025);
    this.own(osc, amp);
  }
  private air(t: number, dur: number, f0: number, f1: number, peak: number, q: number, kind: BiquadFilterType = "bandpass"): void {
    const ctx = this.ctx, bus = this.comp;
    if (!ctx || !bus || this.muted) return;
    const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), amp = ctx.createGain();
    src.buffer = this.burst();
    filter.type = kind; filter.Q.value = q;
    filter.frequency.setValueAtTime(Math.max(30, f0), t);
    filter.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    const a = Math.max(0.002, Math.min(0.005, dur * 0.18));
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.exponentialRampToValueAtTime(peak, t + a);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter); filter.connect(amp); amp.connect(bus);
    src.start(t); src.stop(t + dur + 0.02);
    this.own(src, filter, amp);
  }
  private burst(): AudioBuffer {
    if (this.noise) return this.noise;
    const ctx = this.ctx!;
    const len = Math.floor(ctx.sampleRate * 0.35);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let s = 0;
    for (let i = 0; i < len; i++) {
      s = s * 0.84 + (Math.random() * 2 - 1) * 0.16;
      data[i] = Math.max(-1, Math.min(1, s * 2.4));
    }
    this.noise = buf;
    return buf;
  }
  private key(t: number): void {
    this.air(t, 0.016, 1600, 4800, 0.05, 0.55, "highpass");
    this.air(t + 0.001, 0.032, 680, 1500, 0.042, 0.8);
    this.tone(t, 174.61, 0.1, 0.11, "sine", 0, 0.003);
    this.tone(t, 176.9, 0.09, 0.038, "sine", 0, 0.003);
    this.tone(t, 349.23, 0.05, 0.026, "triangle", 0, 0.002);
  }
  private agents(t: number): void {
    [293.66, 349.23, 440, 523.25].forEach((f, i) => this.tone(t + i * 0.056, f, 0.09, 0.052, "sine", 0, 0.008));
    this.tone(t, 146.83, 0.2, 0.02, "sine", 0, 0.012);
  }
  private payments(t: number): void {
    ([ [0, 1760, 0.06], [0.064, 2349.3, 0.052] ] as const).forEach(([at, f, peak]) => {
      this.tone(t + at, f, 0.11, peak, "sine", 0, 0.002);
      this.tone(t + at, f * 2.01, 0.07, peak * 0.25, "sine", 0, 0.002);
      this.tone(t + at, f * 2.76, 0.045, peak * 0.08, "sine", 0, 0.002);
      this.air(t + at, 0.009, 3000, 5400, 0.016, 0.5, "highpass");
    });
  }
  private vpn(t: number): void {
    this.tone(t, 130.81, 0.36, 0.1, "sine", 73.42, 0.05);
    this.tone(t + 0.02, 523.25, 0.3, 0.022, "sine", 784, 0.055);
    this.tone(t + 0.04, 1046.5, 0.24, 0.011, "sine", 1568, 0.06);
  }
  private all(t: number): void {
    this.tone(t, 392, 0.16, 0.05, "sine", 0, 0.012);
    this.tone(t + 0.11, 493.88, 0.16, 0.046, "sine", 0, 0.01);
    this.tone(t + 0.22, 523.25, 0.42, 0.07, "sine", 0, 0.014);
    this.tone(t + 0.22, 261.63, 0.42, 0.028, "sine", 0, 0.018);
    this.tone(t + 0.24, 1046.5, 0.24, 0.01, "triangle", 0, 0.016);
  }
  private done(t: number): void {
    this.tone(t, 587.33, 0.08, 0.044, "sine", 0, 0.004);
    this.tone(t + 0.07, 440, 0.18, 0.05, "sine", 0, 0.007);
  }
  private flip(t: number): void {
    this.air(t, 0.042, 620, 3800, 0.08, 0.58);
    this.air(t + 0.007, 0.03, 2600, 760, 0.03, 1.4);
  }
  private surprise(t: number): void {
    [1318.5, 1568, 1975.5, 2637].forEach((f, i) => this.tone(t + i * 0.042, f, i === 3 ? 0.12 : 0.06, i === 3 ? 0.038 : 0.028, "sine", 0, 0.002));
    this.tone(t + 0.128, 3136, 0.08, 0.011, "triangle", 0, 0.002);
  }
  private reset(t: number): void {
    this.tone(t, 493.88, 0.07, 0.04, "sine", 0, 0.004);
    this.tone(t + 0.055, 349.23, 0.07, 0.036, "sine", 0, 0.004);
    this.tone(t + 0.11, 246.94, 0.12, 0.032, "sine", 0, 0.005);
  }
}

export const studioAudio = new StudioAudio();
