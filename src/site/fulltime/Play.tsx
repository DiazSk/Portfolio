import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { breathe, rest } from "../gpu";
import { sounds, type Sounds } from "./Sound";
import "./Play.css";
/* What the page needs around the game: the frame, the sound desk, and a world that is built once, on the way down to it, and sleeps when nobody is looking. */
type World = { ok: () => boolean; end: () => void; halt: () => void; wake: () => void };
export const usePlay = <W extends World>(make: (cv: HTMLCanvasElement, stage: HTMLElement, snd: Sounds, flat: boolean) => Promise<W | null>) => {
  const cv = useRef<HTMLCanvasElement>(null), stage = useRef<HTMLDivElement>(null), world = useRef<W | null>(null), snd = useRef(sounds()), timers = useRef<number[]>([]), seen = useRef(true);
  const [state, setState] = useState<"wait" | "3d">("wait"), [flat, setFlat] = useState(false), [quiet, setQuiet] = useState(false), maker = useRef(make); maker.current = make;
  const later = useCallback((f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)); }, []), clear = useCallback(() => { timers.current.forEach(clearTimeout); timers.current = []; }, []);
  useEffect(() => {
    const s = snd.current; let gone = false;
    const io = new IntersectionObserver(([e]) => { seen.current = e.isIntersecting; if (seen.current) world.current?.wake(); else world.current?.halt(); }, { rootMargin: "-2px 0px 60% 0px" });
    s.warm(); maker.current(cv.current!, stage.current!, s, flat).catch(e => { console.warn(e); return null; }).then(async w => {
      if (w && w.ok() && !gone) await rest(stage.current!); if (gone) return w?.end(); if (!w || !w.ok()) { if (!flat) setFlat(true); return; }
      world.current = w; setState("3d"); w.wake(); later(() => s.prime(), 600); if (!seen.current) { await breathe(); if (!seen.current && !gone) w.halt(); }
    });
    io.observe(stage.current!); return () => { gone = true; io.disconnect(); timers.current.forEach(clearTimeout); world.current?.end(); world.current = null; };
  }, [flat, later]);
  useEffect(() => { const s = snd.current; return () => s.end(); }, []);
  useEffect(() => { snd.current.mute(quiet); }, [quiet]);
  return { flat, seen, cv, stage, world, snd, later, clear, state, quiet, setQuiet };
};
export const Frame = ({ mode, leave, play, children }: { mode: string; leave: () => void; play: { stage: React.RefObject<HTMLDivElement | null>; quiet: boolean; setQuiet: (f: (q: boolean) => boolean) => void; state: string }; children: ReactNode }) => (
  <section id="full-time" className="pl ft" data-mode={mode} data-3d={play.state} aria-labelledby="ft-h">
    <div className="pl-fix">
      <div className="pl-bar"><span><b>04</b> Off the clock · one free kick</span><p>Dates and distances from match reports. Pace and spin are reconstructed. People: Microsoft Rocketbox</p><div>{mode !== "home" && <button type="button" onClick={leave}>Leave</button>}<button type="button" aria-pressed={!play.quiet} onClick={() => play.setQuiet(q => !q)}>Sound</button></div></div>
      <div ref={play.stage} className="pl-stage">{children}</div>
    </div>
  </section>
);
export const inField = (e: KeyboardEvent) => (e.target as HTMLElement).tagName === "BUTTON";
