import { useEffect, useRef, useState, type PointerEvent as PE } from "react";
import { Frame, inField, usePlay } from "./Play";
import { pitch, type End, type Flight } from "./FullWorld";
import { NIGHTS } from "./Nights";
import { everyone, load, save, share, type Shot, type Wall } from "./shots";
import "./FullTime.css";

/* FULL TIME. One each, ninety plus four, and the free kick is yours. Pick a night that happened or make your own; what you leave is the flight of the ball,
   and it hangs over the pitch with everybody else's, yours in red. A kick cannot be rude, so nobody has to check them. */
type Mode = "home" | "intro" | "aim" | "run" | "fly" | "party" | "end" | "hang";
const WORD: Record<End, string> = { goal: "Goal", saved: "Saved", post: "Post", wall: "Blocked", wide: "Wide" };
const LINE: Record<End, string> = { goal: "Last kick of the game and you beat me. I'll be hearing about this one.", saved: "I got a glove to it. Put more bend on it and I go the wrong way.", post: "The woodwork saved me, not my gloves.", wall: "Straight into the wall. Bend it round them, or lift it over.", wide: "That one is still travelling." };
export const FullTime = () => {
  const [mode, setMode] = useState<Mode>("home"), [shots, setShots] = useState(load), [wall, setWall] = useState<Wall | null>(null), [num, setNum] = useState(0), [night, setNight] = useState(0), [res, setRes] = useState<Flight | null>(null), [slam, setSlam] = useState(""), [timing, setTiming] = useState(""), speed = useRef<HTMLElement>(null), style = useRef<HTMLSpanElement>(null), ring = useRef<HTMLElement>(null), pts = useRef<[number, number, number][] | null>(null), keys = useRef({ x: 0, y: 1.4, bend: 0, hold: 0 });
  const play = usePlay((cv, stage, snd, flat) => pitch(cv, stage, snd, flat, load(), {
    aim: (v, s) => { if (speed.current) speed.current.textContent = String(v); if (style.current) style.current.textContent = s || "km/h"; }, shot: n => setMode(n as Mode), run: () => setMode("run"), fly: () => setMode("fly"), sad: () => setSlam(""),
    ring: (x, y, s, a) => { const r = ring.current; if (r) { r.style.opacity = String(a); r.style.transform = `translate(${x * stage.clientWidth}px,${y * stage.clientHeight}px) translate(-50%,-50%) scale(${s})`; } },
    end: f => { setRes(f); const s: Shot = { k: f.k, end: f.end }; setNum(0); setShots(a => { const all = [...a, s]; save(all); return all; }); share(s).then(r => { if (!r) return; setNum(r.total); setWall(w => w && { ...w, total: r.total, goals: w.goals + (s.end === "goal" ? 1 : 0) }); setShots(a => { const all = a.map(q => (q === s ? { ...q, id: r.id } : q)); save(all); return all; }); }); setMode("end"); play.later(() => { setSlam(WORD[f.end]); play.world.current?.slam(); }, f.end === "goal" ? 420 : 260); play.later(() => setSlam(""), 1900); },
    party: () => { setSlam(""); setMode("party"); }, win: () => { setSlam("Winner"); play.world.current?.slam(); }, hang: () => { setSlam(""); setMode("hang"); },
  })), w = play.world, n = NIGHTS[night], total = shots.length, scored = shots.filter(s => s.end === "goal").length;
  useEffect(() => { w.current?.night(night); }, [night, play.state, w]);
  const crowd = useRef<Promise<Wall | null>>(null);
  useEffect(() => { let on = true; (crowd.current ??= everyone()).then(a => { if (!on || !a) return; setWall(b => b ?? a); if (play.state === "3d") w.current?.join(a.shots); }); return () => { on = false; }; }, [play.state, play.flat, w]);
  const kick = () => { play.snd.current.start(); play.clear(); setSlam(""); setTiming(""); setRes(null); keys.current = { x: 0, y: 1.4, bend: 0, hold: 0 }; w.current?.ready(); setMode(m => (m === "aim" ? m : w.current?.busy() === "aim" ? "aim" : "intro")); play.cv.current?.focus({ preventScroll: true }); };
  const home = () => { play.clear(); setSlam(""); setTiming(""); setRes(null); w.current?.home(); setMode("home"); };
  const next = () => { const i = (night + 1) % NIGHTS.length; setNight(i); w.current?.night(i); setTimeout(kick); };
  const press = () => { const s = w.current?.busy(); if (s === "run") { const t = w.current!.tap(); if (t) setTiming(t); } else if (s !== "aim") w.current?.skip(); };
  const drag = (e: PE<HTMLCanvasElement>) => {
    if (mode === "home" || mode === "hang") return; if (mode !== "aim") { if (e.type === "pointerdown") press(); return; } const r = e.currentTarget.getBoundingClientRect(), p: [number, number, number] = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, e.timeStamp];
    if (e.type === "pointerdown") { e.currentTarget.setPointerCapture(e.pointerId); pts.current = [p]; } else if (pts.current && e.type === "pointermove") { pts.current.push(p); if (pts.current[0][1] - p[1] > 0.06) w.current?.line(pts.current); }
    else if (pts.current) { const far = pts.current[0][1] - p[1] > 0.06; pts.current = null; if (far && e.type === "pointerup") w.current?.shoot(); else w.current?.drop(); }
  };
  useEffect(() => {
    if (mode === "home") return; const k = (e: KeyboardEvent) => { if (!play.seen.current) return; const down = e.type === "keydown"; if (down && e.key === "Escape") return home(); if (mode === "hang" || inField(e)) return; if (mode !== "aim") { if (down && !e.repeat && (e.key === " " || e.key === "Enter")) { e.preventDefault(); press(); } return; } const a = keys.current, put = () => w.current?.set(a.x, a.y, a.bend, a.hold); if (e.key === " ") { e.preventDefault(); if (down) { a.hold = Math.min(1, a.hold + (e.repeat ? 0.05 : 0.3)); put(); } else if (a.hold) { put(); w.current?.shoot(); a.hold = a.bend = 0; } } else if (down && e.key.startsWith("Arrow")) { e.preventDefault(); const dx = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0, dy = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0; if (e.shiftKey || a.hold) a.bend = Math.max(-1, Math.min(1, a.bend + dx * 0.1)); else { a.x = Math.max(-5, Math.min(5, a.x + dx * 0.25)); a.y = Math.max(0.2, Math.min(4, a.y + dy * 0.15)); } put(); } };
    addEventListener("keydown", k); addEventListener("keyup", k); return () => { removeEventListener("keydown", k); removeEventListener("keyup", k); };
  }, [mode]);
  const won = res?.end === "goal", rpm = res ? Math.round((Math.hypot(...res.k.w) * 60) / 6.283 / 10) * 10 : 0, busy = mode !== "home" && mode !== "hang";
  return (
    <Frame mode={mode} leave={home} play={play}>
      <canvas key={String(play.flat)} ref={play.cv} className="pl-gl" tabIndex={mode === "aim" || mode === "run" ? 0 : -1} aria-label="A free kick in the last minute. Draw a line from the ball to the goal and let go. Or aim with the arrow keys, add bend with shift and the arrow keys, and hold space to set the power. Press again as the boot meets the ball." onPointerDown={drag} onPointerMove={drag} onPointerUp={drag} onPointerCancel={drag} />
      {mode === "home" && <div className="pl-ui"><h2 id="ft-h">Last kick. <em>Win it.</em></h2><p className="pl-p">One each, ninety plus four, and I'm in goal. Start from a free kick that really went in.</p>
        <div className="ft-pick"><p className="ft-far"><b>{n.far}</b><span>v {n.who}, {n.date}{/\d/.test(n.min) ? `, ${n.min}` : ""}<br />{n.how}</span></p>
          <div className="ft-nights" role="group" aria-label="Pick a free kick">{NIGHTS.map((q, i) => <button key={q.date} aria-pressed={i === night} onClick={() => setNight(i)}><b>{q.who}</b><span>{q.year}</span></button>)}</div></div>
        <div className="pl-foot"><button className="pl-go" onPointerEnter={() => play.snd.current.prime()} onClick={kick}>Take it</button><p className="pl-how ft-up">{wall ? (wall.total ? `${wall.total.toLocaleString("en-US")} ${wall.total === 1 ? "shot" : "shots"} in the air, ${wall.goals.toLocaleString("en-US")} past me. Yours joins them` : "Be the first. Your shot stays up for everyone to see") : total > 1 ? `${total} of your shots still in the air` : total ? "Your last shot is still in the air" : "Whatever you hit stays in the air"}</p></div></div>}
      {busy && <p className="ft-bug"><b>You</b><i>{won ? "2–1" : "1–1"}</i><b>Zaid</b><span>90+4</span></p>}
      {mode === "intro" && <p className="ft-cap pl-how">{n.far} out. Press anywhere to skip</p>}
      {mode === "aim" && <div className="pl-ui ft-aim"><p className="ft-tip"><b>Draw the shot.</b><span className="pl-how">Ball to goal, then let go. Curve it to bend it. Hit it hard and straight for no spin.</span></p><p className="pl-n ft-v"><b ref={speed}>0</b><span>km/h<br /><span ref={style} /></span></p></div>}
      {(mode === "run" || mode === "fly") && <><i ref={ring} className="ft-ring" aria-hidden="true" /><p className="ft-cap ft-tap" data-t={timing}>{timing || "Press on contact"}</p></>}
      {slam && <div className="pl-slam" data-end={res?.end} data-win={slam === "Winner"}><b key={slam}>{slam}</b></div>}
      {mode === "hang" && res && <div className="pl-ui ft-end"><h2 id="ft-h">{won ? <>2–1. <em>You won it.</em></> : <>1–1. <em>So close.</em></>}</h2><p className="pl-p">{LINE[res.end]} {res.end === "wall" ? "" : num ? `Shot ${num.toLocaleString("en-US")} stays up with everyone else's.` : "Your shot stays up for when you come back."}</p>
        <div className="pl-foot"><div className="ft-btns"><button className="pl-go" onClick={kick}>Again</button><button className="pl-t" onClick={next}>Next: {NIGHTS[(night + 1) % NIGHTS.length].who} {NIGHTS[(night + 1) % NIGHTS.length].year}</button></div><p className="pl-n"><b>{Math.round(res.speed)}</b><span>km/h from<br />{Math.round(res.far)} metres,<br />{rpm} rpm</span></p><p className="pl-n ft-s"><b>{scored}<i>:</i>{total - scored}</b><span>you<br />v Zaid</span></p></div></div>}
      <p className="ft-live" aria-live="polite">{slam || timing}</p>
    </Frame>
  );
};
