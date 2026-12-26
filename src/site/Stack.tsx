import { useEffect, useRef, useState, type CSSProperties } from "react";
import { KEYS, LAYERS, SHORT, TOOLS, tool } from "./KitData";
import { glide } from "./Scroll";
import { nearScreen } from "./ProofKit";
import "./Stack.css";

/* THE KIT, ON ONE SCREEN. Every tool, the same stickers, the same six layers and red square, without the eight-screen ride.
   It opens as a poster (every logo stuck over the count), one short scroll files each sticker into its layer, and then the
   number becomes the answer: pick a build and it counts its tools, pick a tool and it counts its builds. */
const SHAPE = ["circle", "square", "diamond", "arch", "quarter", "pill"];
const ORDER = LAYERS.flatMap(l => l.tools);
const ALL = TOOLS.length, DE = TOOLS.filter(t => t.group === "de").length;
const usedBy = (k: string) => TOOLS.filter(t => t.used.includes(k));
const LONG: Record<string, string> = { PNW: "PNWER", MED: "the Medicare app", TRU: "truthtable", NYC: "the taxi lakehouse", FUN: "the funnel lakehouse", OLI: "the Olist warehouse", CRY: "the crypto analyzer", CHA: "Chatflow", TRI: "TripMate" };
const cl = (v: number) => Math.min(1, Math.max(0, v));
const io = (t: number) => t * t * (3 - 2 * t);
type Pick = { kind: "build" | "tool"; id: string } | null;

export const Stack = () => {
  const root = useRef<HTMLElement>(null);
  const [pick, setPick] = useState<Pick>(null);
  const toggle = (kind: "build" | "tool", id: string) => setPick(p => (p?.kind === kind && p.id === id ? null : { kind, id }));
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && setPick(null); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, []);

  useEffect(() => {
    const el = root.current!, stage = el.querySelector<HTMLElement>(".kt-stage")!, stk = [...el.querySelectorAll<HTMLElement>(".kt-stk")], foot = el.querySelector<HTMLElement>(".kt-builds")!, coin = el.querySelector<HTMLElement>(".kt-coin")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches, phone = matchMedia("(max-width: 760px)");
    /* where each sticker sits on the opening poster: a loose sunflower over the number, measured from its filed place */
    const lay = () => {
      stage.style.setProperty("--foot", `${foot.offsetHeight}px`);
      const S = stage.getBoundingClientRect();
      /* the disc and its number are one piece: the poster is that same piece, moved to the middle and enlarged */
      let cx = coin.offsetWidth / 2, cy = coin.offsetHeight / 2; for (let n: HTMLElement | null = coin; n && n !== stage; n = n.offsetParent as HTMLElement | null) { cx += n.offsetLeft; cy += n.offsetTop; }
      stage.style.setProperty("--dx", `${(S.width / 2 - cx).toFixed(1)}px`); stage.style.setProperty("--dy", `${(S.height / 2 - cy).toFixed(1)}px`); stage.style.setProperty("--ds", (Math.min(S.height * 0.86, S.width * 0.8) / coin.offsetWidth - 1).toFixed(4));
      /* every sticker takes the free poster spot nearest its own shelf, so the flights stay short and rarely cross */
      const home = stk.map(n => { const h = n.parentElement!.getBoundingClientRect(); return [h.left - S.left + n.offsetWidth / 2, h.top - S.top + h.height / 2]; });
      const spots = stk.map((_, i) => { const a = i * 2.39996 + 0.5, r = Math.sqrt((i + 1.6) / (ALL + 1.6)); return [S.width * (0.5 + Math.cos(a) * r * 0.45), S.height * (0.5 + Math.sin(a) * r * 0.42)]; });
      const pairs = home.flatMap((h, i) => spots.map((q, j) => ({ i, j, d: Math.hypot((h[0] - S.width * 0.68) / 1.9 + S.width / 2 - q[0] * 1, h[1] - q[1]) }))).sort((x, y) => x.d - y.d);
      const got = new Map<number, number>(), used = new Set<number>();
      pairs.forEach(p => { if (!got.has(p.i) && !used.has(p.j)) { got.set(p.i, p.j); used.add(p.j); } });
      stk.forEach((n, i) => {
        const q = spots[got.get(i)!];
        n.style.setProperty("--fx", `${(q[0] - home[i][0]).toFixed(1)}px`);
        n.style.setProperty("--fy", `${(q[1] - home[i][1]).toFixed(1)}px`);
        n.style.setProperty("--fr", `${(i % 2 ? 1 : -1) * (10 + (i * 37) % 22)}deg`);
      });
    };
    lay(); const ro = new ResizeObserver(lay); ro.observe(stage);
    const near = nearScreen(el);
    let raf = 0, cur = -1, last = -1;
    const frame = () => {
      raf = requestAnimationFrame(frame); if (!near.state.on) return;
      const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      const want = still || phone.matches ? 1 : cl(-r.top / (r.height - innerHeight) / 0.9);
      cur = cur < 0 || glide.smooth ? want : cur + (want - cur) * 0.16; if (Math.abs(want - cur) < 0.0005) cur = want;
      if (cur === last) return; last = cur;
      stage.style.setProperty("--p", io(cl(cur * 1.12)).toFixed(4));
      stk.forEach((n, i) => n.parentElement!.style.setProperty("--k", (1 - io(cl((cur - ((i * 9) % ALL) / ALL * 0.2) / 0.74))).toFixed(4)));
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); near.stop(); };
  }, []);

  const lit = pick?.kind === "build" ? usedBy(pick.id).map(t => t.name) : pick ? [pick.id] : [];
  const t = pick?.kind === "tool" ? tool(pick.id) : null, n = pick ? (t ? t.used.length : lit.length) : ALL;
  const layer = lit.length ? LAYERS.findIndex(l => l.tools.includes(lit[0])) : 0;
  return (
    <section ref={root} id="stack" className={`kt${pick ? " picked" : ""}`} aria-labelledby="kt-h">
      <div className="kt-stage">
        <div className="kt-top"><span><b>02</b> Work · the kit</span>{pick ? <button type="button" onClick={() => setPick(null)}>Show all {ALL}</button> : <span>Pick a build or a tool</span>}</div>
        <div className="kt-n" aria-live="polite">
          <span className="kt-coin"><span className="kt-big"><span key={pick ? pick.id : "all"}>{pick ? n : <>{String(ALL)[0]}<i>{String(ALL).slice(1)}</i></>}</span></span></span>
          <h2 id="kt-h" className="kt-cap">{t ? <>{n === 1 ? "build runs on" : "builds run on"} <em>{t.name}.</em></> : pick ? <>tools behind <em>{LONG[pick.id]}.</em></> : <>tools. Every one <em>shipped.</em></>}</h2>
          <p className="kt-sub">{t ? t.used.map(u => SHORT[u]).join(", ") : pick ? "Pick another build, or a tool." : `${DE} for data engineering, ${ALL - DE} for software and AI`}</p>
        </div>
        <span className="kt-axis" aria-hidden="true"><i style={{ transform: `translateY(calc((100vh - 56px - var(--foot, 92px)) / 6 * ${layer + 0.5} - 14px)) rotate(${layer * 90}deg)` }} /></span>
        <div className="kt-rows">
          {LAYERS.map((l, i) => (
            <div key={l.k} className="kt-row">
              <h3>{l.name}</h3>
              <ul>{l.tools.map(tool).map((x, j) => (
                <li key={x.name}>
                  <button type="button" className={`kt-t${lit.includes(x.name) ? " lit" : ""}`} aria-pressed={pick?.id === x.name} onClick={() => toggle("tool", x.name)} style={{ "--j": Math.max(0, lit.indexOf(x.name)) } as CSSProperties}>
                    <span className={`kt-stk ${SHAPE[(i * 2 + j) % 6]} b${Math.min(3, x.used.length)}${(i + j) % 2 ? " ink" : ""}`} style={{ "--r": `${[-7, 5, -3, 8][j]}deg`, zIndex: ORDER.indexOf(x.name) } as CSSProperties} aria-hidden="true">
                      <span /><span>{x.logos.length ? x.logos.map(s => <img key={s} src={s} alt="" draggable={false} loading="lazy" decoding="async" />) : <b>{x.sym}</b>}</span>
                    </span>
                    <span className="kt-name">{x.name}</span>
                  </button>
                </li>
              ))}</ul>
            </div>
          ))}
        </div>
        <ul className="kt-builds" aria-label="Builds">
          {KEYS.map(k => <li key={k}><button type="button" className={t?.used.includes(k) ? "lit" : ""} aria-pressed={pick?.id === k} onClick={() => toggle("build", k)}><b>{SHORT[k]}</b><span>{usedBy(k).length} {usedBy(k).length === 1 ? "tool" : "tools"}</span></button></li>)}
        </ul>
      </div>
    </section>
  );
};
