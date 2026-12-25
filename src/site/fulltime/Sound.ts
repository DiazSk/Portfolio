/* Every sound is made on the spot from noise, tones and a few small loops worked out in code: nothing to download, nothing that belongs to anybody.
   One desk for both games: dry and room, left and right, a limiter at the end, and it goes quiet when the tab is out of sight. */
import { breathe } from "../gpu";
export type Put = { pan?: number; wet?: number; wait?: number; rise?: number };
type Loop = { s: AudioBufferSourceNode; f: BiquadFilterNode; g: GainNode; p: StereoPannerNode };
const TAU = Math.PI * 2;
export const sounds = (make: () => BaseAudioContext = () => new AudioContext({ latencyHint: "interactive" })) => {
  let c: BaseAudioContext | null = null, out: GainNode, bus: GainNode, room: GainNode, tune: GainNode, bed: GainNode, hiss: AudioBuffer, on = true; const loops = new Map<string, Loop>(), kept = new Map<string, AudioBuffer>();
  let song: ((i: number, t: number) => void) | null = null, beat = 0.12, i = 0, next = 0;
  const live = () => c as AudioContext, hide = () => { if (!c || !("close" in c)) return; if (document.hidden) void live().suspend(); else void live().resume(); };
  const store = (n: number, fill: (d: Float32Array, k: number, sr: number) => void, ch = 1) => { const b = c!.createBuffer(ch, Math.max(1, Math.round(n * c!.sampleRate)), c!.sampleRate); for (let k = 0; k < ch; k++) fill(b.getChannelData(k), k, c!.sampleRate); return b; };
  const go = (wake = true) => {
    if (c) { if (wake && "close" in c) void live().resume(); return true; }
    try {
      c = make(); out = c.createGain(); out.gain.value = on ? 0.9 : 0; const lim = c.createDynamicsCompressor(); lim.threshold.value = -14; lim.knee.value = 8; lim.ratio.value = 14; lim.attack.value = 0.002; lim.release.value = 0.14;
      bus = c.createGain(); bus.gain.value = 0.62; tune = c.createGain(); tune.gain.value = 0.5; tune.connect(bus); bed = c.createGain(); bed.connect(bus); const hp = c.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 28; bus.connect(hp).connect(lim).connect(out).connect(c.destination);
      room = c.createGain(); const cv = c.createConvolver(); const mine = c; void breathe().then(breathe).then(() => { if (c === mine) cv.buffer = store(1.7, (d, k, sr) => { let y = 0; for (let j = 0; j < d.length; j++) { const t = j / sr, a = 0.12 + 0.6 * Math.exp(-t * 5); y += ((Math.random() * 2 - 1) - y) * a; d[j] = y * Math.exp(-t * 3.6) * (t < 0.012 + k * 0.004 ? 0 : 1); } }, 2); }); room.connect(cv).connect(bus);
      hiss = store(2, d => { for (let j = 0; j < d.length; j++) d[j] = Math.random() * 2 - 1; }); if ("close" in c) document.addEventListener("visibilitychange", hide); return true;
    } catch { c = null; return false; }
  };
  /* where a voice goes: its place in the stereo field, then the desk and as much room as it asks for */
  const seat = (n: AudioNode, o: Put, to: AudioNode = bus) => { let e: AudioNode = n; if (o.pan) { const p = c!.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, o.pan)); n.connect(p); e = p; } e.connect(to); if (o.wet) { const w = c!.createGain(); w.gain.value = o.wet; e.connect(w).connect(room); } };
  const env = (vol: number, len: number, o: Put, t: number) => { const g = c!.createGain(), r = o.rise ?? 0.003; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + r); g.gain.exponentialRampToValueAtTime(0.0001, t + r + len); return g; };
  const me = {
    /* The first time a page opens the sound card the browser stops for about 150 ms. Loading a silent clip wakes the card without stopping anything,
       so: warm it while the ground is being built, open it a little later, and let it sleep until a click */
    warm() { new Audio("data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=").load(); },
    start: () => go(), prime: () => go(false), ready: () => !!c, now: () => (c ? c.currentTime : 0),
    mute(m: boolean) { on = !m; if (c) out.gain.setTargetAtTime(on ? 0.9 : 0, c.currentTime, 0.04); },
    puff(hz: number, len: number, vol: number, to = hz, q = 0.8, type: BiquadFilterType = "bandpass", o: Put = {}, dest?: AudioNode) { if (!c) return; const t = c.currentTime + (o.wait ?? 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = env(vol, len, o, t), end = t + (o.rise ?? 0.003) + len; s.buffer = hiss; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(hz, t); f.frequency.exponentialRampToValueAtTime(Math.max(20, to), end); s.connect(f).connect(g); seat(g, o, dest); s.start(t, Math.random() * 1.9); s.stop(end + 0.02); },
    tone(hz: number, len: number, vol: number, to = hz, type: OscillatorType = "sine", o: Put = {}, dest?: AudioNode) { if (!c) return; const t = c.currentTime + (o.wait ?? 0), s = c.createOscillator(), g = env(vol, len, o, t), end = t + (o.rise ?? 0.003) + len; s.type = type; s.frequency.setValueAtTime(hz, t); s.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + (o.rise ?? 0) + len * 0.6); s.connect(g); seat(g, o, dest); s.start(t); s.stop(end + 0.02); },
    /* something solid being struck: a handful of partials that die at their own speed */
    ring(f: number[], len: number, vol: number, o: Put = {}) { f.forEach((hz, k) => me.tone(hz * (0.99 + Math.random() * 0.02), len / (1 + k * 0.45), vol / (1 + k * 0.5), hz, "sine", o)); },
    /* a held note through a closing or opening filter */
    voice(hz: number[], len: number, vol: number, cut: [number, number], type: OscillatorType = "sawtooth", o: Put = {}, dest: AudioNode = tune) { if (!c) return; const t = c.currentTime + (o.wait ?? 0), r = o.rise ?? 0.01, f = c.createBiquadFilter(), g = c.createGain(), end = t + r + len; f.type = "lowpass"; f.Q.value = 1.1; f.frequency.setValueAtTime(cut[0], t); f.frequency.exponentialRampToValueAtTime(cut[1], end); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + r); g.gain.setTargetAtTime(0.0001, t + r + len * 0.45, len * 0.16); f.connect(g); seat(g, o, dest); for (const h of hz) { const s = c.createOscillator(); s.type = type; s.frequency.value = h; s.connect(f); s.start(t); s.stop(end + 0.05); } },
    /* a loop that keeps going, with loudness, speed, brightness and place set every frame */
    keep(name: string, vol: number, rate = 1, cut = 20000, pan = 0, shape?: { len: number; fill: (d: Float32Array, sr: number) => void; type?: BiquadFilterType; q?: number; wet?: number }) {
      if (!c) return; let b = loops.get(name); const t = c.currentTime;
      if (!b) { if (vol <= 0.0005) return; let k = kept.get(name); if (!k) { k = shape ? store(shape.len, (d, _, sr) => shape.fill(d, sr)) : hiss; kept.set(name, k); } const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), p = c.createStereoPanner(); s.buffer = k; s.loop = true; f.type = shape?.type ?? "lowpass"; f.Q.value = shape?.q ?? 0.6; f.frequency.value = Math.min(18000, cut); g.gain.value = 0; s.playbackRate.value = rate; s.connect(f).connect(g).connect(p).connect(bed); if (shape?.wet) { const w = c.createGain(); w.gain.value = shape.wet; p.connect(w).connect(room); } s.start(t, Math.random() * k.duration); b = { s, f, g, p }; loops.set(name, b); }
      b.g.gain.setTargetAtTime(vol, t, 0.045); b.s.playbackRate.setTargetAtTime(rate, t, 0.035); b.f.frequency.setTargetAtTime(Math.min(18000, cut), t, 0.05); b.p.pan.setTargetAtTime(Math.max(-1, Math.min(1, pan)), t, 0.06);
    },
    /* the band: called step by step, a little ahead of time */
    play(f: ((i: number, wait: number) => void) | null, step = 0.12) { song = f; beat = step; i = 0; if (c) { next = c.currentTime + 0.06; tune.gain.cancelScheduledValues(c.currentTime); tune.gain.setTargetAtTime(0.5, c.currentTime, 0.02); } },
    tick() { if (!c || !song) return; if (next < c.currentTime - 0.3) next = c.currentTime + 0.02; while (next < c.currentTime + 0.17) { song(i++, Math.max(0, next - c.currentTime)); next += beat; } },
    band: () => tune,
    duck(to = 0.25, back = 0.12, wait = 0) { if (!c) return; const t = c.currentTime + wait; tune.gain.setTargetAtTime(to, t, 0.006); tune.gain.setTargetAtTime(0.5, t + 0.05, back); },
    /* everything that hums steps back for a moment so a hit can be heard */
    clear(to = 0.35, back = 0.22) { if (!c) return; const t = c.currentTime; bed.gain.setTargetAtTime(to, t, 0.008); bed.gain.setTargetAtTime(1, t + 0.09, back); },
    hush(fade = 0.12) { song = null; if (c) for (const b of loops.values()) { b.g.gain.cancelScheduledValues(c.currentTime); b.g.gain.setTargetAtTime(0, c.currentTime, fade); } },
    end() { document.removeEventListener("visibilitychange", hide); if (c && "close" in c) void live().close(); c = null; loops.clear(); kept.clear(); },
  };
  return me;
};
export type Sounds = ReturnType<typeof sounds>;
/* a loop that comes round without a click: make a little too much, then fold the tail over the head */
export const folded = (d: Float32Array, k: number, f: (put: (i: number, v: number) => void, n: number) => void) => { const w = new Float32Array(d.length + k); f((i, v) => { w[i] = v; }, w.length); for (let i = 0; i < d.length; i++) d[i] = i < k ? w[i] * Math.sqrt(i / k) + w[d.length + i] * Math.sqrt(1 - i / k) : w[i]; };
export const level = (d: Float32Array, to: number) => { let m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); for (let i = 0; i < d.length; i++) d[i] *= to / (m || 1); };
export { TAU };
