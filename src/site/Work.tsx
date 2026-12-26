import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { PROJECTS } from "./W1Data";
import { EvidencePlate, hasPlate, isHot } from "./Evidence";
import { TwoWays } from "./TwoWays";
import { glide } from "./Scroll";
import { nearScreen } from "./ProofKit";
import "./Work.css";

/* WORK, NUMBERS FIRST. The same line, tightened: the sentence opens it once, then every stop is one project filling the
   screen with its result as the biggest thing on it, and the last move pulls back so all nine results read at once.
   Scroll drives the camera, but each stop has a flat spot in the scroll, so the number holds still while it is read. */
const N = PROJECTS.length, STOPS = N + 2, SEG = 0.8; /* screens of scroll per stop */
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const io = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const pad = (n: number) => String(n).padStart(2, "0");
const CHIP = ["PNWER", "Medicare", "Truthtable", "Taxi", "Funnel", "Olist", "Crypto", "Chatflow", "TripMate"];

/* "12.8ms" → its number, its unit, and how wide it sets, so every result can fill the same measure */
const parts = PROJECTS.map(p => {
  const m = p.metric.value.match(/^(\D*)([\d.,]+)(.*)$/)!, n = Number(m[2].replace(/,/g, "")), dec = m[2].split(".")[1]?.length ?? 0;
  const unit = m[3] === "pp" ? "pts" : m[3], big = unit === "M" || unit === "%";
  const [lead, ...rest] = p.metric.label.replace(/^msg\/s/, "messages a second").split(" · ");
  const W = (s: string) => Array.from(s).reduce((a, c) => a + (/[.,]/.test(c) ? 0.25 : c === "M" ? 0.68 : c === "%" ? 0.8 : 0.5), 0);
  return { pre: m[1], n, dec, comma: m[2].includes(","), unit, big, lead, rest: rest.join(" · "), w: Math.max(1.02, W(m[1] + m[2]) + (big ? W(unit) : W(unit) * 0.42 + 0.06)) };
});
const show = (i: number, k: number) => { const q = parts[i], v = q.n * k; return q.pre + (q.comma ? Math.round(v).toLocaleString("en-US") : v.toFixed(q.dec)); };

type Pt = [number, number];
const chamfer = (p: Pt[], r: number) => p.map((b, i) => {
  if (!i || i === p.length - 1) return `${i ? "L" : "M"}${b[0]} ${b[1]}`;
  const a = p[i - 1], c = p[i + 1], l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.min(r, l1 / 2, l2 / 2);
  return `L${b[0] - (b[0] - a[0]) / l1 * k} ${b[1] - (b[1] - a[1]) / l1 * k}L${b[0] + (c[0] - b[0]) / l2 * k} ${b[1] + (c[1] - b[1]) / l2 * k}`;
}).join("");

/* the board: a snake of nine cards, three across on a desk, two across on a phone; the opening sits before the first */
const plan = (vw: number, vh: number) => {
  const phone = vw <= 760, bar = phone ? 48 : 52, cols = phone ? 2 : 3;
  const W = phone ? vw - 28 : vw * 0.89, H = vh - bar - (phone ? 24 : Math.max(40, vh * 0.08));
  const gx = phone ? 40 : vw * 0.1, gy = phone ? 40 : vh * 0.12, cx = W + gx, cy = H + gy;
  const at = PROJECTS.map((_, i) => { const r = Math.floor(i / cols), c = i % cols; return { x: (r % 2 ? cols - 1 - c : c) * cx, y: r * cy, r, back: r % 2 === 1 }; });
  const intro = phone ? { x: -(vw - W) / 2, y: -vh - 20 } : { x: -vw - gx * 0.3, y: H / 2 - vh / 2 - bar / 2 };
  const pts: Pt[] = phone ? [[W * 0.5, -30], [W * 0.5, 60]] : [[intro.x + vw * 0.72, H * 0.72], [-gx * 0.5, H * 0.72], [-gx * 0.5, H * 0.4], [40, H * 0.4]];
  const marks = [pts.length - 1];
  for (let i = 1; i < N; i++) {
    const a = at[i - 1], b = at[i];
    if (a.r === b.r) { const s = a.back ? -1 : 1, ex = a.back ? a.x : a.x + W, en = b.back ? b.x + W : b.x, m = (ex + en) / 2; pts.push([ex - s * 40, a.y + H * 0.66], [m, a.y + H * 0.66], [m, a.y + H * 0.36], [en + s * 40, a.y + H * 0.36]); }
    else { const s = a.back ? -1 : 1, ex = a.back ? a.x : a.x + W, m = ex + s * gx * 0.45; pts.push([ex - s * 40, a.y + H * 0.66], [m, a.y + H * 0.66], [m, b.y + H * 0.36], [ex - s * 40, b.y + H * 0.36]); }
    marks.push(pts.length - 1);
  }
  const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const gw = cols * cx - gx, rows = Math.ceil(N / cols), gh = rows * cy - gy;
  /* pulled back: on a desk the board stands to the right of its title, on a phone it sits behind the list */
  const s = phone ? Math.min(vw * 0.9 / gw, vh * 0.66 / gh) : Math.min(vw * 0.54 / gw, (vh - bar) * 0.86 / gh);
  const cams = [{ x: intro.x + vw / 2, y: intro.y + vh / 2, s: 1, sy: vh / 2 }, ...at.map(a => ({ x: a.x + W / 2, y: a.y + H / 2, s: 1, sy: bar + (vh - bar) / 2 })), phone ? { x: gw / 2, y: gh / 2, s, sy: vh - 16 - gh * s / 2 } : { x: gw - vw * 0.47 / s, y: gh / 2, s, sy: bar + (vh - bar) / 2 }];
  return { vw, vh, W, H, at, intro, pts, d: chamfer(pts, phone ? 14 : 30), stops: [0, ...marks.map(m => len[m]), len[len.length - 1]], total: len[len.length - 1], cams, phone };
};

export const Work = () => {
  const [open, setOpen] = useState(-1);
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(-1); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, []);
  const root = useRef<HTMLElement>(null), path = useRef<SVGPathElement>(null);
  const [vp, setVp] = useState(() => [innerWidth, innerHeight]);
  const [now, setNow] = useState(0);
  const b = useMemo(() => plan(vp[0], vp[1]), [vp]);
  const jump = (i: number) => {
    const el = root.current!, top = el.getBoundingClientRect().top + scrollY, to = top + i * SEG * b.vh, near = Math.abs(i - now) <= 1;
    if (!near) scrollTo({ top: to - Math.sign(i - now) * 0.4 * SEG * b.vh, behavior: "instant" as ScrollBehavior });
    glide.to(to);
  };
  /* measured from the stage, not the window: on a phone the window grows and shrinks with the address bar, the stage does not */
  useEffect(() => { const st = root.current!.querySelector<HTMLElement>(".nw-stage")!, ro = new ResizeObserver(() => setVp(v => (v[0] === st.clientWidth && v[1] === st.clientHeight ? v : [st.clientWidth, st.clientHeight]))); ro.observe(st); return () => ro.disconnect(); }, []);
  useEffect(() => {
    const el = root.current!, q = <T extends Element>(s: string) => el.querySelector<T>(s)!;
    const world = q<HTMLElement>(".nw-world"), prog = q<HTMLElement>(".nw-bar i"), end = q<HTMLElement>(".nw-end"), intro = q<HTMLElement>(".nw-intro");
    const cards = [...el.querySelectorAll<HTMLElement>(".nw-card")].map((n, i) => ({ n, i, num: n.querySelector<HTMLElement>(".nw-num span")!, best: -1 }));
    const packs = [...el.querySelectorAll<SVGRectElement>(".nw-line rect")], line = path.current!, real = line.getTotalLength();
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const near = nearScreen(el);
    let raf = 0, cur = -1, stop = -1;
    const frame = (time: number) => {
      raf = requestAnimationFrame(frame); if (!near.state.on) return;
      const r = el.getBoundingClientRect(); if (r.bottom < -50 || r.top > innerHeight + 50) return;
      const want = cl(-r.top / (SEG * b.vh), 0, STOPS - 1);
      cur = cur < 0 || still || glide.smooth ? want : cur + (want - cur) * 0.16; if (Math.abs(want - cur) < 0.0005) cur = want;
      const t = still ? Math.round(cur) : cur, i = Math.min(STOPS - 2, Math.floor(t)), e = io(cl((t - i - 0.2) / 0.6)), A = b.cams[i], B = b.cams[i + 1];
      const last = i === STOPS - 2, dip = last ? 1 : 1 - 0.1 * Math.sin(Math.PI * e);
      const s = (last ? A.s * Math.pow(B.s / A.s, e) : 1) * dip, k = last ? (1 - s / A.s) / (1 - B.s / A.s) : e; /* pull back about the board's middle */
      const x = mix(A.x, B.x, k), y = mix(A.y, B.y, k), sy = mix(A.sy, B.sy, k);
      const tx = b.vw / 2 - x * s, ty = sy - y * s;
      world.style.transform = `translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) scale(${s.toFixed(5)})`;
      prog.style.transform = `scaleX(${(t / (STOPS - 1)).toFixed(4)})`;
      const pos = i + e;
      intro.style.visibility = pos > 0.995 ? "hidden" : "visible";
      cards.forEach(c => {
        const a = b.at[c.i], L = a.x * s + tx, T = a.y * s + ty, vis = L < b.vw && L + b.W * s > 0 && T < b.vh && T + b.H * s > 0;
        c.n.style.visibility = vis ? "visible" : "hidden";
        const f = Math.max(c.best, cl(1.25 - Math.abs(pos - 1 - c.i) * 1.25)); /* once a result has landed it stays */
        const shown = last ? 1 : f;
        if (shown > c.best + 0.001) { c.best = shown; c.n.style.setProperty("--f", shown.toFixed(3)); c.num.textContent = show(c.i, io(cl(shown * 1.15 - 0.15))); }
      });
      end.style.opacity = last ? String(cl((e - 0.55) / 0.35)) : "0";
      el.classList.toggle("far", last && e > 0.9);
      const lead = cl((mix(b.stops[Math.min(i, N)], b.stops[Math.min(i + 1, N)], e) + (i === 0 ? 260 * (1 - e) : 0)) / b.total);
      line.style.strokeDasharray = `${real * lead} ${real * 2}`;
      const from = last ? 0 : Math.max(0, real * lead - b.vw * 2.4), span = real * lead - from;
      const fit = Math.max(1, Math.min(packs.length, Math.floor(span / (last ? 60 : 110)))); /* never bumper to bumper */
      packs.forEach((p, j) => { p.style.opacity = j < fit ? "1" : "0"; if (j >= fit) return; const g = line.getPointAtLength(from + ((still ? 0 : time * 0.16) + j * span / fit) % Math.max(1, span)); const z = last ? mix(7, 26, e) : 7; p.setAttribute("x", String(g.x - z)); p.setAttribute("y", String(g.y - z)); p.setAttribute("width", String(z * 2)); p.setAttribute("height", String(z * 2)); });
      line.style.strokeWidth = String(last ? mix(5, 16, e) : 5);
      const st = Math.round(t); if (st !== stop) { stop = st; setNow(st); setOpen(-1); }
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); near.stop(); };
  }, [b]);
  const p = PROJECTS[now - 1];
  return (
    <section ref={root} id="work" className="nw" aria-label="Work" style={{ height: `calc(${(STOPS - 1) * SEG * 100 + 100} * 1svh)` }}>
      <div className="nw-stage">
        <nav className="nw-bar" aria-label="Projects">
          <span className="nw-hud"><b>02</b> Work{p ? ` · ${pad(now)}/${pad(N)}` : now ? " · All nine" : ""}{p && <small> {p.category}</small>}{!now && <span> · Nine systems, eight public repos</span>}</span>
          <ul className="nw-chips">{CHIP.map((c, i) => <li key={c}><button type="button" aria-current={now === i + 1} onClick={() => jump(i + 1)}>{c}</button></li>)}</ul>
          <i aria-hidden="true" />
        </nav>
        <div className="nw-world">
          <svg className="nw-line" aria-hidden="true"><path ref={path} d={b.d} />{Array.from({ length: 12 }, (_, i) => <rect key={i} />)}</svg>
          <header className="nw-intro" style={{ left: b.intro.x, top: b.intro.y, width: b.vw, height: b.vh }}>
            <h2 className="nw-disp"><span>Follow</span><span>the <em>data.</em></span></h2>
            <figure><img src="/assets/site/c954411b8fc66094bcee0cf5d686aa74a880e63ebf009f8ed102c8b4b9fbde09.webp" loading="lazy" decoding="async" alt="Cristiano Ronaldo, number 7, from behind" /></figure>
          </header>
          {PROJECTS.map((q, i) => {
            const m = parts[i], a = b.at[i];
            return (
              <article key={q.short} className={`nw-card${a.back ? " flip" : ""}${isHot(i) ? " on-hot" : ""}${open === i ? " open" : ""}`} aria-label={q.name}
                style={{ left: a.x, top: a.y, width: b.W, height: b.H, "--w": m.w } as CSSProperties} onClick={() => root.current!.classList.contains("far") && jump(i + 1)}>
                <div className="nw-txt">
                  <p className="nw-k"><b>P·{pad(i + 1)}</b><span>{q.category}</span></p>
                  <h3 className="nw-disp">{q.short}</h3>
                  <p className={`nw-num${m.comma ? " c" : ""}`} aria-label={q.metric.value}><span aria-hidden="true">{show(i, 0)}</span>{m.big ? m.unit : m.unit && <small>{m.unit}</small>}</p>
                  <p className="nw-lead">{m.lead[0].toUpperCase() + m.lead.slice(1)}</p>
                  {m.rest && <p className="nw-rest">{m.rest}</p>}
                  {/* the decision is its own button: the reason opens from the thing it explains */}
                  <button type="button" className="nw-dec" aria-expanded={open === i} onClick={e => { e.stopPropagation(); if (!root.current!.classList.contains("far")) setOpen(i); }}>
                    <span className="nw-dl"><span>Chose</span><span>{q.decision.chose}</span><span className="o">Over</span><span className="o"><s>{q.decision.over}</s></span></span>
                    <span className="nw-ask">Why this way<i aria-hidden="true">+</i></span>
                  </button>
                  {/* ways out of the site: always the card's last row, always the same order */}
                  <div className="nw-foot">
                    {q.live && <a className="go" href={q.live} target="_blank" rel="noreferrer">See it live<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 17 16 4M6 4h10v10" /></svg></a>}
                    {q.github && <a href={q.github} target="_blank" rel="noreferrer">Read the code<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 17 16 4M6 4h10v10" /></svg></a>}
                  </div>
                </div>
                <div className="nw-fig">
                  {hasPlate(i) ? <EvidencePlate i={i} /> : <img src="/assets/site/261ac4e8191c32835570fd31e6ff795dc7297659f60870643d3779d820d1294b.webp" loading="lazy" decoding="async" alt="The published PNWER dashboard: a map of critical-mineral sites across the Northwest" />}
                </div>
                <div className="nw-why" aria-hidden={open !== i}>{open === i || i === now - 1 ? <TwoWays i={i} live={open === i} close={() => setOpen(-1)} /> : null}</div>
              </article>
            );
          })}
        </div>
        <div className="nw-end"><p className="nw-disp">Nine systems, <em>one line.</em></p><p>Eight of the nine repos are public. Pick any result to go back to it.</p>
          <ol className="nw-all">{PROJECTS.map((q, i) => <li key={q.short}><button type="button" onClick={() => jump(i + 1)}>{CHIP[i]}<b>{show(i, 1)}{parts[i].unit}</b></button></li>)}</ol></div>
      </div>
    </section>
  );
};
