import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { rest, steady } from "./gpu";
import { glide } from "./Scroll";
import type { Row } from "./beyond/Dominoes";
import "./Beyond.css";

/* 03 · BEYOND THE PIPELINE, taken literally. You ride down the pipe, past the five data builds on its walls, and come out of the end of
   it. Out there it is one long day, and each number proves itself: 87 dominoes go down, two products sail, 63 sheets line up, and the last
   one is the frame rate of the world you are standing in. The sun is yours to move. After Nancy Holt's Sun Tunnels.
   The words are here; the world is beyond/Desert.ts (one WebGL2 shader, no library) and beyond/Dominoes.ts (the chain, simulated), and neither
   is fetched until a visitor is four screens away. No WebGL, or reduced motion: the same words and numbers, standing still. */
const MAIN = ["Medicare Gap Analyzer", "NYC Taxi Lakehouse", "Funnel Lakehouse", "Olist Warehouse", "Crypto Analyzer"];
const A = ({ h, children }: { h: string; children: string }) => <a href={h} target="_blank" rel="noopener noreferrer">{children}<i aria-hidden="true"> ↗︎</i></a>;
type Role = { role: ReactNode; n: string; line: ReactNode; by: ReactNode; status: string; open?: boolean };
const ROLES: Role[] = [
  { role: <>AI / LLM <em>engineering</em></>, n: "87", line: <><b>87 of 88 requests</b> were making a model call nobody asked for. I found it in the traces and took it out. The one still standing was clean.</>, by: <A h="https://github.com/DiazSk/tripmate">TripMate</A>, status: "Shipped" },
  { role: <>Product <em>engineering</em></>, n: "2", line: <><b>2 products</b> shipped end to end: a chat system that lost none of a million confirmed messages in failure tests, and a trip planner that checks itself.</>, by: <><A h="https://github.com/DiazSk/chatflow-messaging-system">Chatflow</A><A h="https://github.com/DiazSk/tripmate">TripMate</A></>, status: "Shipped" },
  { role: <>UI/UX &amp; product <em>design</em></>, n: "63", line: <><b>63 revisions</b> of the one Home screen I kept, out of eight. It hangs on a family's kitchen wall and is read from across the room.</>, by: <b>Kitchen</b>, open: true, status: "Still in progress" },
  { role: <>Design <em>engineering</em></>, n: "60", line: <><b>Frames a second</b>, measured on your screen just now. Designed in MagicPath, built with Claude Code. Drag the sun and watch it keep up.</>, by: <b>This site</b>, status: "Still in progress" },
];
/* the dominoes start at your feet and fall away from you, so you see every face, and the last one stands in the light beside the 87 */
const PATH = [[-4.7, 7.2], [-2.7, 7.1], [-.5, 6.3], [1.3, 5.3], [1.75, 4.3], [.7, 3.5], [-1.3, 2.7], [-3.1, 1.7], [-4.3, .8]];
/* Kitchen has no public repo, so its case opens on the page. Real screens, demo data, names changed */
const KITCHEN = {
  shot: {
    photo: "/assets/site/kitchen-home.webp",
    alt: "Kitchen's Calm Wall home screen on the wall tablet: a large 5:40 clock and greeting, today's events, tonight's dinner, shopping, reminders, lunchboxes and family notes, with labelled tabs along the bottom. Demo data, names changed.",
    caption: "Calm Wall · the Home it became",
  },
  paths: {
    photo: "/assets/site/kitchen-directions.webp",
    alt: "Five earlier directions for the same Home screen: an editorial page, a fridge-door board, a retro appliance panel, a magnet board and a refined appliance panel.",
    caption: "Five of the eight directions I explored first · A Morning Market · D Fridge Door 2.0 · E Appliance · G Magnet Board · H Appliance (principled)",
  },
  facts: ["8 Home directions explored", "63 revisions on the one I chose", "13 screens redesigned · 3 new", "4 viewports × day and night"],
  chose: "Calm Wall: one quiet Home that answers \"what's next?\" at a glance, with the clock, today, tonight's dinner and the family's lists each in its own card",
  over: "Seven louder directions I designed first, from an editorial page to fridge doors, a magnet board and retro appliance panels",
  because: "The tablet hangs on a kitchen wall. It is read from 2–3 m and touched with wet or messy hands, so the clock and the next thing due have to carry across the room, and every control needs a 48 px target with space around it.",
  did: [
    "Explored eight Home directions side by side on one MagicPath canvas, then took Calm Wall through 63 revisions and a phone version.",
    "Wrote the UX rules before the screens: a six-step type scale from 14 to 96 px, 48 px minimum targets, one job per colour, 4.5:1 contrast, and a 5-second Undo on every check-off, timer stop and star.",
    "Split the wall into two zones: a Glance view with no controls for reading across the room, and the Touch board for arm's length.",
    "Rebuilt every screen in code in one pull request, adding school lunches, a Morning board and a Family board, then checked every route at four viewports in day and night themes.",
  ],
  tech: "MagicPath · Claude Code · Next.js · React · TypeScript · Tailwind CSS · Framer Motion · Postgres",
};
const STOPS = 6, cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), sm = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); };
export const Beyond = () => {
  const root = useRef<HTMLElement>(null), st = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), hint = useRef<HTMLDivElement>(null), kase = useRef<HTMLDialogElement>(null);
  const [at, setAt] = useState(0), [flat, setFlat] = useState(false), [ready, setReady] = useState(false), [hz, setHz] = useState(""), [life, setLife] = useState(0);
  useEffect(() => { if (!flat) return; let n = 0, t0 = 0, raf = requestAnimationFrame(function f(t) { t0 ||= t; if (t - t0 > 900) { setHz(String(Math.round(n * 1000 / (t - t0)))); return; } n++; raf = requestAnimationFrame(f); }); return () => cancelAnimationFrame(raf); }, [flat]);
  useEffect(() => {
    const el = root.current!, s0 = st.current!; if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setFlat(true); return; }
    let gone = false, stop = () => {}; const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); Promise.all([import("./beyond/Desert"), import("./beyond/Dominoes")]).then(async ([d, o]) => { if (!gone) await begin(d, o); }).catch(() => { if (!gone) setFlat(true); }); }, { rootMargin: "-2px 0px 400% 0px" }); io.observe(el);
    const begin = async ({ AT, DAY, desert }: typeof import("./beyond/Desert"), { row }: typeof import("./beyond/Dominoes")) => {
    const canvas = cv.current!;
    /* a phone can take the graphics away from a page in the background: start again on a fresh canvas, twice at most */
    const lost = () => { if (gone) return; if (life < 2) { setReady(false); setLife(life + 1); } else setFlat(true); }; canvas.addEventListener("webglcontextlost", lost);
    const D = await desert(canvas, MAIN, ROLES.map((r, i) => i === 3 ? "–" : r.n), () => setReady(true)); if (gone) { D?.stop(); return; } if (!D) { setFlat(true); return; } let pace = steady(D.sharp);
    let raf = 0, last = 0, q = 0, seen = -1, mx = 0, my = 0, ex = 0, ey = 0, t = 0, n = 0, t0 = 0, told = "", lo = -.9, bs = 0, gs = 0, push = 0, drag = 0, grip = false, set: Row | null = null, was = false, F = 0, day = 0, light = false, early = 0, best = 99; /* out of sight: one frame to wake the card, three to time it, so a slow machine arrives already at the right sharpness */ void rest(el).then(() => { early = 4; }); const hist: number[] = [];
    const key = (i: number, tall: boolean) => { /* camera at each stop: in the pipe, at its mouth, then one per number */
      if (i === 0) return { p: [0, 1.42, 33], y: 0, x: 0, f: .62 }; if (i === 1) return { p: [0, 1.5, 7.5], y: 0, x: 0, f: .62 };
      const a = AT[i - 2], up = i === 2 ? (tall ? 2.1 : 1.85) : .62; return tall ? { p: [a[0] - .25, up, a[1] + 17], y: 0, x: .035, f: .5 } : { p: [a[0] - 2.75, up, a[1] + 11.2], y: 0, x: .035, f: .5 }; };
    const tick = (ms: number) => {
      raf = requestAnimationFrame(tick); const gap = ms - last, dt = Math.min(.05, gap / 1000 || .016); last = ms; let probe = 0; const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) { t0 = 0; if (!early) return; early--; probe = performance.now(); } else { early = 0; pace(gap); } t += dt;
      const to = cl(-r.top / (r.height - innerHeight)) * (STOPS - 1); q += (to - q) * (1 - Math.exp(-dt * (glide.smooth ? 22 : 7))); if (Math.abs(to - q) < 1e-4) q = to;
      const tall = r.width < 761, i = Math.min(STOPS - 2, Math.floor(q)), f = q - i, e = i < 1 ? f : sm((f - .13) / .74), a = key(i, tall), b = key(i + 1, tall), k = 1 - Math.exp(-dt * 4), pq = cl(q - 2, 0, 3), pi = Math.min(2, Math.floor(pq)), pe = sm((pq - pi - .28) / .44); ex += (mx - ex) * k; ey += (my - ey) * k;
      const L = (x: number, y: number) => x + (y - x) * e; let z = L(a.p[2], b.p[2]); const x = i > 1 ? a.p[0] + (b.p[0] - a.p[0]) * sm((e - .38) / .62) : i === 1 ? (b.p[0] - a.p[0]) * sm((e - .5) / .5) : 0; const bump = i > 1 ? Math.sin(e * Math.PI) : 0; z += 0;
      /* the sun: dead centre in the mouth of the pipe, then a place for each number, plus wherever you have dragged it */
      const R = q < 1 ? .15 : .15 + (tall ? .015 : .085) * sm((q - 1) / .8), rest = tall ? [0, .08, .02, .09, .26] : [0, .15, .30, .15, .46], si = Math.floor(cl(q - 1, 0, 3.999)), se = q < 1 ? 0 : sm((q - 1 - si - .2) / .6), base = q >= 5 ? rest[4] : rest[si] + (rest[Math.min(4, si + 1)] - rest[si]) * se;
      if (!grip && Math.round(q) !== gs) drag *= Math.exp(-dt * 5); bs = base; lo = tall ? -.3 : Math.min(base, -.22 * .5 * r.width / innerHeight + R); push += (drag - push) * (1 - Math.exp(-dt * 14)); const last5 = sm((q - 4.35) / .5), az = cl(base + push, lo, .95), arc = Math.sin(Math.PI / 2 * cl((rest[4] - az) / (rest[4] - lo))), el5 = -.03 + (tall ? .15 : .36) * arc, h0 = tall ? .12 : .19, h2 = tall ? .10 : .145, elev = q < 3 ? .07 + (h2 - .07) * sm((q - 1.3) / .6) + (h0 - h2) * sm((q - 2.2) / .6) : h0 * (1 - last5) + el5 * last5 - .10 * Math.abs(push) * (1 - last5);
      day = last5 * sm((arc - .2) / .6); const lit = day > .55; if (lit !== light) { light = lit; el.classList.toggle("day", lit); } const C = DAY[pi].map((c, j) => c.map((v, m) => { const x = v + (DAY[pi + 1][j][m] - v) * pe; return x + (DAY[0][j][m] - x) * day; })).flat();
      if (!set || was !== tall) { was = tall; set = row(PATH.map(([x, z]) => [AT[0][0] + x * (tall ? .42 : 1) + (tall ? .1 : 0), AT[0][1] + (tall ? 1 + (z - 1) * 1.15 : z)])); } if (q > 1.7 && q < 2.9) { set.push(); set.run(dt); } else if (q < 1.45 || q > 3) set.reset(); if (q > 3.7 && q < 4.6) F += dt * 27; else if (q < 3.4 || q > 5) F = q > 4.6 ? 90 : 0;
      D.frame({ sr: R, boat: tall ? [-1.55, 5.6] : [-4.1, 3.4], sk: [0, 1, 2, 3].map(j => j ? 5.5 * (1 - sm((q - j - 1.34) / .5)) : 0).concat(0, 1.9 * (1 - sm((q - 2.5) / .36))), day: C, sun: [az, elev], row: q < 2.9 ? set : null, me: tall ? [-2.35, 1.9] : [-5.4, 1.5], ray: C.slice(30, 33).map(v => v * (q < 1.2 ? .9 : .8)), wet: sm((q - 2.42) / .42) * (1 - sm((q - 3.25) / .4)), F: Math.min(F, 90), lum: .25 + .75 * sm(q), p: [x + ex * .22, L(a.p[1], b.p[1]) + bump * .35 + Math.sin(t * .5) * .012, z], look: [(grip ? 0 : -ex * .05) - (i > 1 ? Math.sin(e * Math.PI * 2) * .05 : 0), L(a.x, b.x) - ey * .025], fov: L(a.f, b.f), shift: tall && q > 1 ? .5 * sm(q - 1) : 0, t, who: Math.max(0, Math.min(3, Math.round(q - 1.6))) });
      if (probe) { D.sync(); if (early < 3) best = Math.min(best, performance.now() - probe); if (!early && best > 10) pace = steady(D.sharp, Math.max(.35, Math.sqrt(9 / best))); }
      const near = Math.round(q), off = Math.abs(q - near); s0.style.setProperty("--k", String(1 - cl((off - .16) / .16))); if (near !== seen) { seen = near; setAt(near); }
      n++; if (!t0) { t0 = ms; n = 0; } else if (ms - t0 > 500) { const v = n * 1000 / (ms - t0); t0 = ms; n = 0; hist.push(v); if (hist.length > 6) hist.shift(); const s = String(Math.round([...hist].sort((a, b) => a - b)[hist.length >> 1])); if ((q < 4.3 || !told) && s !== told && hist.length > 4) { told = s; D.cell(3, s); } }
    };
    raf = requestAnimationFrame(tick); const mv = (e: PointerEvent) => { if (e.pointerType === "mouse") { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; } }; s0.addEventListener("pointermove", mv);
    let gx = 0; const dn = (e: PointerEvent) => { if (e.button || q < 1.6 || (e.target as HTMLElement).closest("a,button")) return; grip = true; gs = Math.round(q); gx = e.clientX; s0.classList.add("grab"); }, dr = (e: PointerEvent) => { if (!grip) return; drag = cl(drag + (e.clientX - gx) * 1.05 / innerHeight, lo - bs, .95 - bs); gx = e.clientX; }, up = () => { grip = false; s0.classList.remove("grab"); }; s0.addEventListener("pointerdown", dn); addEventListener("pointermove", dr); addEventListener("pointerup", up); addEventListener("pointercancel", up);
    const kd = (e: KeyboardEvent) => { if (q < 1.6 || document.activeElement !== hint.current || e.key !== "ArrowLeft" && e.key !== "ArrowRight") return; e.preventDefault(); gs = Math.round(q); drag = cl(drag + (e.key === "ArrowLeft" ? -.12 : .12), lo - bs, .95 - bs); hint.current?.setAttribute("aria-valuenow", String(Math.round((bs + drag) * 57))); }; addEventListener("keydown", kd); const ro = new ResizeObserver(D.size); ro.observe(canvas);
    stop = () => { canvas.removeEventListener("webglcontextlost", lost); cancelAnimationFrame(raf); ro.disconnect(); s0.removeEventListener("pointermove", mv); s0.removeEventListener("pointerdown", dn); removeEventListener("pointermove", dr); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); removeEventListener("keydown", kd); D.stop(); };
    };
    return () => { gone = true; io.disconnect(); stop(); };
  }, [life]);
  return <section ref={root} id="beyond" className={`oe${flat ? " flat" : ""}${ready ? " ready" : ""}${at < 2 ? " in" : ` s${at}`}`} style={{ "--n": STOPS } as CSSProperties} aria-labelledby="oe-h">
    <div ref={st} className="oe-stage">
      {!flat && <canvas key={life} ref={cv} aria-hidden="true" />}
      <p className="oe-top"><b>03</b> Beyond the pipeline</p>
      {!flat && <div ref={hint} role="slider" aria-valuemin={-52} aria-valuemax={54} aria-valuenow={0} className={`oe-hint${at > 1 ? " on" : ""}`} tabIndex={at > 1 ? 0 : -1} aria-label="Sun position, in degrees">← Drag the sun →</div>}
      <div className={`oe-b oe-title${at === 0 ? " on" : ""}`}><h2 id="oe-h">Beyond<br />the <em>pipeline.</em></h2></div>
      <p className={`oe-b oe-in${at === 1 ? " on" : ""}`}>Data engineering is the job I'm going for first. <em>This is what's at the other end of it.</em></p>
      {ROLES.map((r, i) => <article key={i} className={`oe-b oe-c${at === i + 2 ? " on" : ""}`} onFocus={() => { if (!flat && at !== i + 2) glide.jump(root.current!.getBoundingClientRect().top + scrollY + (i + 2) * .95 * innerHeight); }}><h3>{r.role}</h3>{flat && <strong aria-hidden="true">{i === 3 ? hz : r.n}</strong>}<p className="oe-line">{r.line}</p><p className="oe-by">{r.by}{r.open && <button type="button" onClick={() => kase.current?.showModal()}>Open the case</button>}<span>{r.status}</span></p></article>)}
    </div>
    <dialog ref={kase} className="oe-case" aria-label="Kitchen, the case" data-lenis-prevent onClick={e => { if (e.target === e.currentTarget) kase.current?.close(); }}>
      <div className="oe-case-in">
        <header><h3>Kitchen</h3><button type="button" onClick={() => kase.current?.close()}>Close</button></header>
        <div className="oe-case-shot">
          <figure><img src={KITCHEN.shot.photo} alt={KITCHEN.shot.alt} loading="lazy" decoding="async" width={1600} height={1000} /><figcaption>{KITCHEN.shot.caption} · Kitchen · demo data, names changed</figcaption></figure>
          <ul className="oe-case-facts">{KITCHEN.facts.map(f => <li key={f}>{f}</li>)}</ul>
          <figure className="oe-case-paths"><img src={KITCHEN.paths.photo} alt={KITCHEN.paths.alt} loading="lazy" decoding="async" width={1592} height={195} /><figcaption>{KITCHEN.paths.caption}</figcaption></figure>
        </div>
        <div className="oe-case-txt">
          <dl className="oe-case-dec">
            <div><dt>Chose</dt><dd>{KITCHEN.chose}</dd></div>
            <div><dt>Over</dt><dd>{KITCHEN.over}</dd></div>
            <div><dt>Because</dt><dd>{KITCHEN.because}</dd></div>
            <div><dt>Did</dt><dd><ul className="oe-case-did">{KITCHEN.did.map(d => <li key={d}>{d}</li>)}</ul></dd></div>
          </dl>
          <p className="oe-case-tech">{KITCHEN.tech}</p>
        </div>
      </div>
    </dialog>
  </section>;
};
