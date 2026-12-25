import { useEffect, useRef, useState, type CSSProperties } from "react";
import { FOOTBALL, GEAR } from "./OffPassions";
import { OffGames } from "./OffGames";
import { OffPlayer } from "./OffPlayer";
import { makeGlobe } from "./OffGlobe";
import { HOME, PLACES, near } from "./OffPlaces";
import { glide } from "./Scroll";
import { nearScreen } from "./ProofKit";
import "./OffTheClock.css";

/* OFF THE CLOCK, TIGHTER. The same sideways ride, cut to what is really his. The ride stops once, on Travel: while the panel
   fills the screen, scroll flies a globe from Seattle to Mumbai, then the track moves on. Gym is a Swiss poster of close crops of him; Tech is one word seen through the three screens he named. */
const PATH: [string, string, string][] = [["2020 to 2024", "BE Computer Engineering (AI/ML)", "St. Francis Institute of Technology, Mumbai"], ["2025 to 2026", "MS Computer Science, 4.0", "Northeastern University, Khoury College, Seattle"], ["Spring 2025", "Technical Lead, CS5200", "Database Management Systems, Northeastern"], ["2025 to 2026", "NLP project: LLM paraphrase drift", "Academic project, Northeastern"], ["Summer 2026", "TA, graduate Machine Learning", "Northeastern, Seattle"], ["Dec 2026", "Available full-time", "Data, AI and product engineering, remote or Seattle"]];
const cl = (v: number) => Math.min(1, Math.max(0, v));

const HOLD = 1.5; /* how long the ride waits on the globe, in screen widths of track */

export const OffTheClock = () => {
  const root = useRef<HTMLElement>(null), [pick, setPick] = useState<string | null>(null), chosen = useRef<string | null>(null);
  chosen.current = pick;
  const choose = (p: string | null) => setPick(q => (q === p ? null : p)), to = PLACES.find(p => p.place === pick);
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && setPick(null); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, []);
  useEffect(() => {
    const el = root.current!, $ = <T extends HTMLElement = HTMLElement>(s: string) => el.querySelector<T>(s)!;
    const track = $(".oc-track"), bar = $(".oc-bar i"), travel = $(".oc-travel"), km = $(".oc-km b"), over = $<HTMLCanvasElement>(".oc-over");
    /* 76,000 points: built on the way down to it, a section early, so it costs neither the first paint nor the ride */
    let globe: ReturnType<typeof makeGlobe> | null = null;
    const panels = [...el.querySelectorAll<HTMLElement>(".oc-p")].map(p => ({ p, word: p.querySelector<HTMLElement>("h3.oc-w.drift"), room: 0 }));
    const photo = $(".oc-foot img"), foot = $(".oc-foot"), games = $(".oc-games"), gym = $(".oc-gym"), tech = $(".oc-tech"), posters = [...el.querySelectorAll<HTMLElement>(".gp-t")];
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches, phone = matchMedia("(max-width: 760px)");
    const measure = () => panels.forEach(q => { if (!q.word) return; const r = document.createRange(); r.selectNodeContents(q.word); q.room = Math.min(innerWidth * 0.12, Math.max(0, q.p.clientWidth - q.word.offsetLeft * 2 - r.getBoundingClientRect().width)); });
    measure(); document.fonts.ready.then(measure); addEventListener("resize", measure);
    /* drag to spin; a press that does not move picks the place under it */
    let grab: { x: number; y: number; far: number } | null = null, held = 0;
    const down = (e: PointerEvent) => { grab = { x: e.clientX, y: e.clientY, far: 0 }; over.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => { if (!grab) return; const dx = e.clientX - grab.x, dy = e.clientY - grab.y; grab.far += Math.hypot(dx, dy); grab.x = e.clientX; grab.y = e.clientY; globe?.spin(dx, e.pointerType === "touch" ? 0 : dy); held = performance.now(); };
    const up = (e: PointerEvent) => { if (grab && grab.far < 5) { const b = over.getBoundingClientRect(), hit = globe?.at(e.clientX - b.left, e.clientY - b.top); if (hit) choose(hit); } grab = null; };
    over.addEventListener("pointerdown", down); over.addEventListener("pointermove", move); over.addEventListener("pointerup", up); over.addEventListener("pointercancel", () => { grab = null; });
    const nearby = nearScreen(el);
    let raf = 0, cur = -1, v = 0, was = -1, seen = 0;
    const frame = (time: number) => {
      raf = requestAnimationFrame(frame); if (!nearby.state.on) return;
      const r = el.getBoundingClientRect(); if (!globe) { if (r.top > innerHeight * 2) return; globe = makeGlobe($<HTMLCanvasElement>(".oc-land"), over); globe.draw(0, null, time, still); }
      if (r.bottom < 0 || r.top > innerHeight) return;
      const vw = innerWidth;
      if (phone.matches) { const b = over.getBoundingClientRect(); seen = Math.max(seen, still ? 1 : cl((innerHeight * 0.85 - b.top) / (innerHeight * 0.62))); v += (seen - v) * 0.08; if (seen - v < 0.004) v = seen; const lift = (n: HTMLElement) => cl((innerHeight - n.getBoundingClientRect().top) / (innerHeight * 0.8)).toFixed(3); gym.style.setProperty("--g", still ? "1" : lift(gym)); tech.style.setProperty("--g", still ? "1" : lift(tech)); }
      else {
        const want = cl(-r.top / (r.height - innerHeight)); cur = cur < 0 || still || glide.smooth ? want : cur + (want - cur) * 0.16; if (Math.abs(want - cur) < 0.0002) cur = want;
        const hold = HOLD * vw, d = cur * (track.scrollWidth - vw + hold), A = travel.offsetLeft, x = d < A ? d : Math.max(A, d - hold);
        track.style.transform = `translate3d(${(-x).toFixed(2)}px,0,0)`; bar.style.transform = `scaleX(${cur.toFixed(4)})`;
        v = still ? 1 : cl((d - A + 0.42 * vw) / (0.42 * vw + hold * 0.8));
        const off = (p: HTMLElement) => (still ? 0 : Math.min(1, Math.max(-1, (p.offsetLeft - x) / vw))); /* 0 when the panel meets the left edge */
        /* a word only drifts as far as its own panel has room, so no letter is ever cut */
        panels.forEach(q => { if (q.word) q.word.style.transform = `translate3d(${(Math.max(0, off(q.p)) * q.room).toFixed(1)}px,0,0)`; });
        photo.style.transform = `translate3d(${(off(foot) * -3).toFixed(2)}%,0,0)`;
        gym.style.setProperty("--g", still ? "1" : cl((0.86 - off(gym)) / 0.5).toFixed(3)); tech.style.setProperty("--g", still ? "1" : cl((1 - off(tech)) / 0.9).toFixed(3));
        posters.forEach((e, k) => { e.style.clipPath = `inset(0 0 ${(100 * (1 - cl((1.02 - off(games) - k * 0.09) / 0.42)) ** 2).toFixed(1)}% 0)`; });
      }
      const b = over.getBoundingClientRect(); if (b.right < 0 || b.left > vw || b.bottom < 0 || b.top > innerHeight) return;
      if (v !== was) { if (Math.abs(v - was) > 0.004 && v < 0.98 && chosen.current) setPick(null); was = v; if (!chosen.current) km.textContent = near(HOME.km * Math.min(1, v * 1.09)); travel.classList.toggle("landed", v > 0.96); if (!grab) held = 0; }
      if (!grab && time - held > 2600) globe.settle();
      globe.draw(v, chosen.current, time, still);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); nearby.stop(); removeEventListener("resize", measure); globe?.stop(); over.removeEventListener("pointerdown", down); over.removeEventListener("pointermove", move); over.removeEventListener("pointerup", up); };
  }, []);
  return (
    <section ref={root} id="off-the-clock" className="oc" aria-label="Off the clock">
      <div className="oc-stage">
        <div className="oc-track">
          <article className="oc-p oc-home">
            <p className="oc-k"><span><b>04</b> Off the clock</span></p>
            <h2 className="oc-w"><span>From Mumbai.</span><em>Based in Seattle.</em></h2>
            <div className="oc-story">
              <p>I came to this work from Mumbai, where I took a BE in Computer Engineering. Now I'm finishing an MS in Computer Science at Northeastern in Seattle, and teaching the graduate Machine Learning course as a TA. Off the clock, it's six things.</p>
              <ul className="oc-six">{["Travel", "Football", "Games", "Music", "Gym", "Tech"].map(x => <li key={x}>{x}</li>)}</ul>
            </div>
            <ol className="oc-path">{PATH.map(([w, a, b]) => <li key={a}><span>{w}</span><b>{a}</b>{b}</li>)}</ol>
          </article>

          <article className="oc-p oc-travel">
            <canvas className="oc-land" aria-hidden="true" />
            <canvas className="oc-over" role="img" aria-label="A globe with the places I've been, joined to Seattle at their true distance" />
            <p className="oc-k"><span>True distances from Seattle</span><span>Drag to spin it</span></p>
            <div className="oc-km"><p className="oc-w" aria-live="polite"><b key={pick ?? "all"}>{near((to ?? HOME).km)}</b></p><p>{to ? <>kilometres from Seattle to {to.place}</> : "kilometres from where it started to where I am now"}</p></div>
            <h3 className="oc-w drift">Travel</h3>
            <ol className="oc-list"><li><button type="button" onClick={() => setPick(null)}>Seattle<span>home base</span></button></li>{PLACES.map(p => <li key={p.place}><button type="button" aria-pressed={pick === p.place} onClick={() => choose(p.place)}>{p.place}<span>{near(p.km)} km</span></button></li>)}</ol>
          </article>

          <article className="oc-p oc-foot">
            <img loading="lazy" decoding="async" src="/assets/site/c954411b8fc66094bcee0cf5d686aa74a880e63ebf009f8ed102c8b4b9fbde09.webp" alt="Cristiano Ronaldo, number 7, finger raised to the crowd" />
            <dl>{FOOTBALL.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            <h3 className="oc-w drift">Football</h3>
          </article>

          <article className="oc-p oc-gym">
            <h3 className="gy-sr">Gym</h3>
            {/* a nine-field poster: the word steps down the diagonal, four fragments of him, carved to marble, fill the rest */}
            {["G", "back", "arm", "Y", "fist", "shoulder", "M"].map((t, i) => (
              <div key={t} className={`gy gy-${t}`} style={{ "--i": i } as CSSProperties}>
                {t.length === 1 ? <b className="oc-w" aria-hidden="true">{t}</b> : <img loading="lazy" decoding="async" src={{ back: "/assets/site/5042bd6a12f64afdd380544f5bcd804b714705083151e3aab659d815e006f9b1.webp", arm: "/assets/site/9ad09eb64b06dc2e5cb98baf5a71e906e58c5b36b0c99bd92dcc381d28ba757e.webp", fist: "/assets/site/b5753b6c417177d5dfc9f177016f1b951fedd9491e010128d0dedcd5aa7bdc13.webp", shoulder: "/assets/site/62176b70069043ea439cc8b2c14af783ca7ae6931a5c7341c11b3455c9634f0e.webp" }[t]} alt={{ back: "My back and shoulders, as a marble statue", arm: "My left arm, flexed, as a marble fragment", fist: "My right fist and chain bracelet, in marble", shoulder: "My shoulder, in marble" }[t]} />}
              </div>
            ))}
          </article>

          <article className="oc-p oc-games"><p className="oc-k"><span>Six I've played</span></p><OffGames /><h3 className="oc-w drift">Games</h3></article>

          <article className="oc-p oc-tech">
            <p className="oc-k"><span>What it all runs on</span></p>
            <h3 className="oc-w tc-w">Tech</h3>
            {(["pc", "mac", "phone"] as const).map((k, i) => <figure key={k} className={`tc ${k}`}><span className="tc-s" aria-hidden="true"><span className="oc-w tc-w">Tech</span></span><i /><figcaption>{[GEAR[1], GEAR[0], GEAR[2]][i]}</figcaption></figure>)}
          </article>

          <article className="oc-p oc-music"><p className="oc-k"><span>Live from Spotify</span></p><OffPlayer /><h3 className="oc-w drift">Music</h3></article>
        </div>
        <div className="oc-bar" aria-hidden="true"><i /></div>
      </div>
    </section>
  );
};
