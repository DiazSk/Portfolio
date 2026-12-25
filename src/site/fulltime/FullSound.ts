import { folded, level, type Sounds } from "./Sound";
/* A full ground on a cold night: thousands of throats, one ball, and the lights going off in rows. */
const crowd = { len: 3.1, type: "lowpass" as const, q: 0.5, wet: 0.25, fill(d: Float32Array, sr: number) { const F = [330, 520, 780, 1150], y = [0, 0, 0, 0], v = [0, 0, 0, 0]; let g = 0; folded(d, Math.round(sr * 0.4), (put, n) => { for (let i = 0; i < n; i++) { const x = Math.random() * 2 - 1; g += ((Math.random() * 2 - 1) - g) * 0.0004; let o = 0; for (let k = 0; k < 4; k++) { const w = (6.283 * F[k]) / sr; v[k] += (x - y[k] - v[k] * 0.35) * w; y[k] += v[k] * w; o += y[k] / (1 + k * 0.4); } put(i, o * (0.7 + g * 14)); } }); level(d, 0.9); } };
const NOTES = [220, 261.6, 329.6, 392, 440, 523.3, 659.3, 784, 880, 1046.5];
export const match = (s: Sounds) => {
  const shout = (hz: [number, number], len: number, vol: number, rise: number) => { for (const [f, q] of [[1, 1], [1.6, 0.6], [2.5, 0.35]]) s.puff(hz[0] * f, len, vol * q, hz[1] * f, 1.6, "bandpass", { rise, wet: 0.5, pan: (f - 1.6) * 0.4 }); };
  let step = 0;
  const night = (i: number, w: number) => { if (i % 32 === 0) { const c = [[110, 164.8, 261.6], [87.3, 130.8, 220], [98, 146.8, 246.9], [82.4, 123.5, 196]][(i / 32) % 4]; s.voice(c, 4.6, 0.11, [420, 900], "sawtooth", { wait: w, rise: 1.3, wet: 0.5 }); } if ((i * 7) % 5 < 2) s.tone(NOTES[(i * 3 + (i >> 3)) % 10], 1.1, 0.05, NOTES[(i * 3 + (i >> 3)) % 10], "sine", { wait: w, pan: Math.sin(i * 1.3) * 0.7, wet: 0.7 }); };
  /* "one more kick": three syllables and three claps, from every side of the ground */
  const SAY: [number, number, number, number][] = [[0, 620, 1190, 1], [0.36, 480, 850, 0.95], [0.72, 400, 1900, 1.15]];
  const chant = (vol: number, n = 2, wait = 0) => { for (let r = 0; r < n; r++) { const w = wait + r * 2.3; for (const [t, a, b, v] of SAY) { for (const [f, q] of [[a, 1], [b, 0.6], [2500, 0.12]]) s.puff(f, 0.26, vol * v * q, f * 0.94, 4, "bandpass", { wait: w + t, rise: 0.05, wet: 0.55 }); for (let k = 0; k < 5; k++) { const f = (t > 0.7 ? 128 : 144) + k * 13 + Math.random() * 8; s.voice([f, f * 2.006], 0.24, vol * 0.11, [b * 1.5, a], "sawtooth", { wait: w + t, rise: 0.05, wet: 0.55, pan: k / 2.5 - 0.8 }, undefined); } } for (const t of [1.2, 1.5, 1.8]) for (let k = 0; k < 4; k++) s.puff(1250 + Math.random() * 700, 0.035, vol * 0.5, 800, 0.8, "bandpass", { wait: w + t + Math.random() * 0.035, pan: Math.random() * 1.8 - 0.9, wet: 0.6 }); } };
  return {
    chant,
    air(v: number, cut: number) { s.keep("crowd", v, 1, cut, 0, crowd); },
    heart(v: number) { s.tone(62, 0.13, 0.9 * v, 38, "sine", { rise: 0.012 }); s.tone(54, 0.16, 0.65 * v, 34, "sine", { wait: 0.21, rise: 0.014 }); },
    breath() { s.puff(900, 0.75, 0.2, 2100, 1.1, "bandpass", { rise: 0.35 }); s.puff(1500, 0.8, 0.16, 520, 0.9, "bandpass", { wait: 1.05, rise: 0.1 }); },
    rise() { s.tone(41, 3.6, 0.3, 82, "sawtooth", { rise: 1.6, wet: 0.3 }); s.voice([110, 164.8, 220], 3.4, 0.12, [180, 1500], "sawtooth", { rise: 2.2, wet: 0.5 }); },
    hold() { s.voice([55, 82.4], 2.6, 0.2, [140, 520], "sawtooth", { rise: 1.4, wet: 0.4 }); s.tone(1318, 2.2, 0.018, 1330, "sine", { rise: 1.2, wet: 0.6 }); },
    step(v: number) { s.puff(260, 0.07, 0.55 * v, 110, 0.8, "bandpass", { wet: 0.15 }); s.puff(3400, 0.035, 0.12 * v, 1700, 0.7); },
    tick(good: boolean) { s.tone(good ? 1568 : 330, good ? 0.35 : 0.12, 0.2, good ? 1568 : 240, "sine", { wet: 0.4 }); if (good) s.tone(2349, 0.4, 0.1, 2349, "sine", { wait: 0.05, wet: 0.5 }); },
    net() { s.puff(2600, 0.32, 0.4, 900, 0.5, "bandpass", { rise: 0.02, wet: 0.2 }); s.puff(6200, 0.18, 0.16, 3000, 0.6, "bandpass", { rise: 0.01 }); },
    run() { shout([620, 760], 2.2, 0.55, 0.3); s.voice([130.8, 196, 261.6, 392], 1.5, 0.16, [500, 2600], "sawtooth", { rise: 1.1, wet: 0.5 }); for (let k = 0; k < 7; k++) s.puff(240, 0.06, 0.3, 110, 0.8, "bandpass", { wait: 0.04 + k * 0.17 }); },
    leap() { s.puff(300, 0.5, 0.3, 1500, 1.2, "bandpass", { rise: 0.3 }); this.siu(0.0); },
    /* sixty thousand people on two vowels: a thin "see" that opens as he turns, and an "ooh" that lands when he does */
    siu(land = 1) { if (!land) { for (const [f, v] of [[290, 0.5], [2350, 0.42], [3100, 0.22]]) s.puff(f, 0.5, v, f * 1.02, 5, "bandpass", { rise: 0.32, wet: 0.45 }); for (let k = 0; k < 6; k++) { const f = 150 + k * 17 + Math.random() * 9; s.voice([f, f * 2.01], 0.5, 0.045, [2600, 2900], "sawtooth", { rise: 0.25, wet: 0.5, pan: k / 3 - 0.8 }, undefined); } return; }
      s.clear(0.4, 0.5); s.tone(74, 0.5, 0.95, 30, "sine", { wet: 0.3 }); s.puff(420, 0.14, 0.8, 110, 0.7, "bandpass", { wet: 0.4 }); for (const [a, b, v] of [[340, 300, 1], [1900, 780, 0.6], [2500, 2200, 0.1]]) s.puff(a, 1.9, v, b, 4, "bandpass", { rise: 0.05, wet: 0.6 }); for (let k = 0; k < 8; k++) { const f = 138 + k * 14 + Math.random() * 8; s.voice([f, f * 2.007], 1.7, 0.075, [1500, 520], "sawtooth", { rise: 0.05, wet: 0.6, pan: k / 4 - 0.9 }, undefined); }
      [[261.6, 392, 523.3], [220, 329.6, 440], [349.2, 523.3, 698.5], [392, 587.3, 784]].forEach((c, k) => s.voice(c, k === 3 ? 2.4 : 0.55, 0.2, [900, 3000], "sawtooth", { wait: 1.3 + k * 0.6, rise: 0.03, wet: 0.5 })); shout([560, 680], 3.4, 0.6, 0.5); chant(0.42, 1, 2.1); },
    thud() { s.puff(260, 0.12, 1, 90, 0.8, "bandpass", { wet: 0.25 }); s.puff(1200, 0.03, 0.4, 600, 0.7); },
    /* one bank of floodlights: a contactor slams, the ballast hums */
    bank(k: number, on: boolean) { s.puff(on ? 240 : 170, 0.12, 0.8, 60, 0.8, "lowpass", { pan: (k % 2 ? 1 : -1) * 0.5, wet: 0.7 }); s.ring([92, 187, 341], 0.5, 0.35, { pan: (k % 2 ? 1 : -1) * 0.5, wet: 0.7 }); if (on) s.tone(100, 0.9, 0.05, 100, "sawtooth", { wet: 0.2 }); },
    whistle() { for (let k = 0; k < 9; k++) s.tone(2780 + (k % 2) * 130, 0.045, 0.16, 2800, "triangle", { wait: k * 0.042, wet: 0.5, rise: 0.006 }); s.tone(2850, 0.26, 0.18, 2790, "triangle", { wait: 0.38, wet: 0.6 }); },
    pull(v: number) { s.keep("pull", v * 0.05, 0.5 + v * 0.5, 500 + v * 900, 0); },
    kick(v: number) { s.hush(0.02); s.clear(0.15, 0.7); s.tone(120, 0.22, 0.9, 32, "sine", { wet: 0.4 }); s.tone(170, 0.16, 0.95, 48, "sine", { wet: 0.15 }); s.puff(1500, 0.05, 0.75 * v, 420, 0.7, "bandpass", { wet: 0.2 }); s.puff(5200, 0.02, 0.35, 3000, 0.7); },
    pass(pan: number) { s.puff(700, 0.45, 0.32, 1900, 1.4, "bandpass", { pan, rise: 0.12 }); },
    goal() { shout([520, 620], 3.6, 0.9, 0.16); shout([430, 700], 2.4, 0.5, 0.05); s.puff(4200, 0.3, 0.5, 1800, 0.6, "bandpass", { wet: 0.2 }); [[261.6, 392, 523.3], [349.2, 440, 698.5], [392, 523.3, 784]].forEach((c, k) => s.voice(c, k === 2 ? 1.5 : 0.24, 0.24, [2600, 900], "sawtooth", { wait: 0.16 + k * 0.2, wet: 0.5 })); for (let k = 0; k < 10; k++) s.puff(180 + Math.random() * 90, 0.08, 0.35, 90, 1, "bandpass", { wait: 0.5 + k * 0.17 + Math.random() * 0.04, pan: Math.random() * 1.6 - 0.8, wet: 0.5 }); },
    ooh() { shout([560, 330], 1.7, 0.75, 0.1); },
    glove() { s.puff(420, 0.09, 1, 140, 0.8, "bandpass", { wet: 0.3 }); s.puff(1700, 0.03, 0.5, 900, 0.7); },
    post() { s.clear(0.15, 0.5); s.ring([418, 1130, 2170, 3510], 1.9, 0.6, { wet: 0.6 }); s.puff(2400, 0.02, 0.6, 1500, 0.6); },
    slam() { s.tone(92, 0.7, 0.8, 34, "sine", { wet: 0.3 }); s.puff(900, 0.16, 0.6, 200, 0.6, "bandpass", { wet: 0.4 }); },
    hang() { step = 0; s.play(night, 0.15); }, trail() { const f = NOTES[step++ % 10]; s.tone(f * 2, 0.5, 0.06, f * 2, "sine", { pan: Math.sin(step) * 0.8, wet: 0.7 }); },
  };
};
