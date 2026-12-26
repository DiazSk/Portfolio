import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Nav } from "./Nav";
import { shoot, STOPS } from "./darkroom/Shot";
import { steps } from "./darkroom/Steps";
import { steady } from "./gpu";
import "./Darkroom.css";

/* THE DARKROOM: the hero and 01 Measured as one shot of seven stops. The portrait develops in the tray, the camera falls through a
   lens of the sunglasses, reads four numbers and backs out into a room with the lights on. One scroll is one stop (darkroom/Steps.ts);
   the camera and the walls are darkroom/Shot.ts. No WebGL, or reduced motion: the same words and numbers, standing still. */
const EMAIL = "zaid07sk@gmail.com";
const DASH = "https://diazsk.github.io/medicare-reimbursement-gap-analyzer/";
const TRAY = "/assets/site/darkroom/tray-full.webp", TRAY_TALL = "/assets/site/darkroom/tray-full-tall.webp";
type Claim = { lines: string[]; n: string; label: string; more?: string; receipt: string; tone: "ink" | "paper" | "red" };
const CLAIMS: Claim[] = [
  { lines: ["Every architectural", "layer is a", "*deliberate* decision."], n: "120M+", tone: "ink", label: "records processed across 6 platforms.", more: "12,000 grains of silver; each one stands for 10,000.", receipt: "Optimized for throughput, correctness, and the engineers who maintain it afterwards." },
  { lines: ["Decisions", "*over*", "tools."], n: "0", tone: "paper", label: "trades missed and 0 duplicates, across 8 pairs.", receipt: "Any two candidates list Airflow and Kafka. The difference is why one was chosen over the other, and what it cost." },
  { lines: ["A measurement is only", "*evidence* if you can", "say how it was taken."], n: "41%", tone: "red", label: "too high. That was one of my own Medicare panels, until the parity suite caught it.", receipt: "It looked entirely plausible." },
  { lines: ["When a result", "does not hold up,", "*say so.*"], n: "2/5", tone: "ink", label: "hypotheses my data could not answer, and the dashboard says so.", receipt: "I had called both refuted. The corrections are public." },
];
const FACTS = [["Role", "Data Engineer"], ["Based", "Seattle, WA"], ["Available", "Full-time from Dec 2026"], ["Studying", "MS CS, Northeastern · 4.0"]];
const NAMES = ["Portrait", "The line", ...CLAIMS.map(c => c.n), "Lights on"];
const MEASURED = 2, END = STOPS - 1; /* the first number's stop, and the last stop */
const Line = ({ s }: { s: string }) => <>{s.split(/(\*[^*]+\*)/).map((p, k) => p.startsWith("*") ? <em key={k}>{p.slice(1, -1)}</em> : p)}</>;

/* the menu cuts its strips from this too, so it must not wait for the canvas: that never draws while it is off screen */
export const Still = () => <picture className="hm-still"><source media="(max-aspect-ratio: 1/1)" srcSet={TRAY_TALL} /><img src={TRAY} alt="Zaid Shaikh's portrait in a darkroom tray, under red light" /></picture>;

export const Darkroom = () => {
  const root = useRef<HTMLElement>(null), cv = useRef<HTMLCanvasElement>(null), over = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null), go = useRef((_: number) => {});
  const [at, setAt] = useState(0), [ready, setReady] = useState(false), [flat, setFlat] = useState(false), [life, setLife] = useState(0);
  useEffect(() => {
    const el = root.current!, canvas = cv.current!, st0 = stage.current!, shot = matchMedia("(prefers-reduced-motion: reduce)").matches ? null : shoot(canvas, { onReady: () => setReady(true), onFail: () => setFlat(true) });
    if (!shot) { setFlat(true); return; }
    const st = steps(el, st0, END); go.current = st.go;
    let raf = 0, last = 0, q = 0, h = 0, seen = 0; const pace = steady(shot.sharp);
    const tick = (ms: number) => {
      raf = requestAnimationFrame(tick); const gap = ms - last, dt = Math.min(.05, gap / 1000 || .016); last = ms;
      const r = el.getBoundingClientRect(), on = r.bottom > 0 && r.top < innerHeight; shot.near(on); q = st.tick(dt); if (!on) return; if (shot.ready()) pace(gap);
      const near = Math.round(q), off = Math.abs(q - near); h = q > 4.02 ? 1 : q < 3.98 ? 0 : Math.min(1, h + dt * .55);
      shot.set(q, h); shot.frame(dt);
      st0.style.setProperty("--k", String(1 - Math.min(1, Math.max(0, off - .015) / .16))); st0.style.setProperty("--q", q.toFixed(3));
      const m = shot.marks(), ov = over.current!; if (m && innerWidth > 760) { ov.style.opacity = "1"; ov.style.setProperty("--hi", m[0] * 100 + "%"); ov.style.setProperty("--lo", m[1] * 100 + "%"); ov.classList.toggle("true", h > .6); } else ov.style.opacity = "0";
      if (near !== seen) { seen = near; setAt(near); }
    };
    raf = requestAnimationFrame(tick);
    const mv = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); shot.point((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, e.pointerType === "touch"); };
    const dn = (e: PointerEvent) => { mv(e); shot.press(); };
    st0.addEventListener("pointermove", mv, { passive: true }); st0.addEventListener("pointerdown", dn, { passive: true }); const ro = new ResizeObserver(shot.size); ro.observe(canvas);
    /* a phone can take the graphics away from a page in the background: start again on a fresh canvas, twice at most */
    const lost = () => life < 2 ? setLife(life + 1) : setFlat(true); canvas.addEventListener("webglcontextlost", lost);
    return () => { canvas.removeEventListener("webglcontextlost", lost); cancelAnimationFrame(raf); st.stop(); ro.disconnect(); st0.removeEventListener("pointermove", mv); st0.removeEventListener("pointerdown", dn); shot.stop(); };
  }, [life]);
  const tone = at === END ? "paper" : at >= MEASURED ? CLAIMS[at - MEASURED].tone : "ink";
  const is = (i: number) => at === i ? " on" : "";

  return <section ref={root} className={`hm${flat ? " flat" : ""}`} style={{ "--long": STOPS } as CSSProperties} aria-label="Zaid Shaikh, data engineer, and what was measured">
    {!flat && <span id="proof" className="hm-anchor" style={{ "--i": MEASURED } as CSSProperties} />}
    <div ref={stage} className={`hm-stage ${tone}${at === END ? " end" : ""}`}>
      {!flat && <canvas key={life} ref={cv} aria-hidden="true" />}
      {/* drawn by the canvas; this copy stands here when there is no canvas */}
      {(flat || ready) && <Still />}
      <header className="hm-top"><span className={at >= MEASURED && at < END ? "on" : ""}><b>01</b> Measured</span>
        <nav aria-label="Stops">{NAMES.map((n, i) => <button key={n} type="button" aria-label={n} aria-current={at === i} style={{ "--i": i } as CSSProperties} onClick={() => go.current(i)}><i /></button>)}</nav></header>
      <div className={`hm-b hm-name${is(0)}`}><h1>Zaid Shaikh</h1><p>Data engineer<br />Seattle</p></div>
      <p className={`hm-b hm-hint${is(0)}`} aria-hidden="true"><span className="m">Move to develop<br /><b>Scroll once to go in</b></span><span className="t">Drag to develop<br /><b>Swipe up to go in</b></span></p>
      <div className={`hm-b hm-say${is(1)}`}><p>Every pipeline I build<br />ships with the <em>number</em><br />that <em>decided</em> it.</p></div>
      {CLAIMS.map((c, i) => <article key={c.n} id={flat && !i ? "proof" : undefined} className={`hm-b hm-c c${i}${is(i + MEASURED)}`}>
        <h2>{c.lines.map((l, j) => <span key={j}><Line s={l} /> </span>)}</h2>
        <div><strong className="hm-n">{c.n}</strong><p>{c.label}{c.more && <span className="hm-g"> {c.more}</span>}</p><small>{c.receipt}</small></div>
      </article>)}
      <div className="hm-over" ref={over} aria-hidden="true"><i /><i /><span className="hi">what it read</span><span className="lo">what it was</span></div>
      <div className={`hm-b hm-end${is(END)}`} onFocus={() => go.current(END)}>
        <p className="hm-act"><a href={`mailto:${EMAIL}`}>Email me</a><a href={DASH} target="_blank" rel="noopener noreferrer">Query the data<span className="hm-g"> in your browser</span></a></p>
        <dl>{FACTS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </div>
    </div>
    <Nav heroRef={root} />
  </section>;
};
