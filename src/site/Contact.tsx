import { useEffect, useRef, useState, type FormEvent } from "react";
import { breathe, rest, steady } from "./gpu";
import { glide } from "./Scroll";
import type { Fleet } from "./contact/Cars";
import type { V3 } from "./contact/Plane";
import "./Contact.css";

/* 05 · CONTACT. "This page is a letter." The page is one sheet of paper. It folds itself into a plane, a city pops up out of the page behind it
   with the visitor's company on a roof, you throw it down the avenue, and it lands in Seattle, on the address. Scrolling does the same thing for anyone who would rather not play.
   The words and the form are here and work on their own; the plane and the city are contact/*.ts (WebGL2, no library, no model files), fetched when a visitor is a
   few screens away. Reduced motion: the letter, then the finished skyline as a still. No WebGL: the same on plain red. */
const EMAIL = "zaid07sk@gmail.com", RESUME = "/Zaid-Shaikh-Resume.pdf", LINKS = [["LinkedIn", "https://www.linkedin.com/in/zaidshaikhengineer"], ["GitHub", "https://github.com/DiazSk"]];
const copy = async (s: string) => { try { await navigator.clipboard.writeText(s); return true; } catch { const t = document.createElement("textarea"); t.value = s; t.style.cssText = "position:fixed;opacity:0"; document.body.append(t); t.select(); const ok = document.execCommand("copy"); t.remove(); return ok; } };
const TAP = matchMedia("(pointer:coarse)").matches; /* the word on the button */
const clock = () => new Date().toLocaleTimeString("en-US", { timeZone: "America/Los_Angeles", hour: "numeric", minute: "2-digit" });
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), sm = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); }, mx = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

export const Contact = () => {
  const root = useRef<HTMLElement>(null), st = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), bg = useRef<HTMLCanvasElement>(null), page = useRef<HTMLFormElement>(null), grip = useRef<HTMLButtonElement>(null), mail = useRef<HTMLButtonElement>(null), end = useRef<HTMLElement>(null), team_ = useRef(""), early = useRef(false), go = useRef<(k: "fold" | "throw") => void>(() => { early.current = true; });
  const [name, setName] = useState(""), [team, setTeam] = useState(""), [got, setGot] = useState(false), [flat, setFlat] = useState(false), [time, setTime] = useState(clock), [life, setLife] = useState(0);
  useEffect(() => { const t = setInterval(() => setTime(clock()), 20000); return () => clearInterval(t); }, []);
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches; if (still) setFlat(true);
    let gone = false, stop = () => {}; const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); Promise.all([import("./contact/City"), import("./contact/Plane")]).then(async ([c, p]) => { const fleet = await c.cars(); if (!gone) await begin(c, p, fleet); }).catch(() => { if (!gone) setFlat(true); }); }, { rootMargin: "-2px 0px 320% 0px" }); io.observe(root.current!);
    const begin = async ({ city }: typeof import("./contact/City"), { cross, sheet, unit }: typeof import("./contact/Plane"), fleet: Fleet) => {
    /* a phone can take the graphics away from a page in the background: start again on fresh canvases, twice at most */
    const both = [cv.current, bg.current].filter(c => !!c), lost = () => { if (gone) return; if (life < 2) setLife(life + 1); else setFlat(true); }; if (!still) both.forEach(c => c.addEventListener("webglcontextlost", lost));
    const C = await city(bg.current!, fleet), G = gone || still || !C ? null : await sheet(cv.current!); if (gone) return; const pace = steady(k => C?.sharp(k)), who = () => team_.current; if (C) await breathe();
    const foot = () => cl((end.current!.offsetTop + mail.current!.offsetTop) / Math.max(1, bg.current!.clientHeight) - .11, .26, .58);
    const names = () => C?.sign(who()); names();
    if (!G || !C) { setFlat(true); if (!C) return; const one = () => { C.size(); names(); C.frame({ fold: 1, fly: 1, t: 4, px: 0, py: 3, f: [1, 0, 0], u: [0, 1, 0], s: .1, base: cl(mail.current!.offsetTop / Math.max(1, bg.current!.clientHeight) - .11, .26, .58) }); }, o = new ResizeObserver(one); o.observe(bg.current!); document.fonts.ready.then(one); stop = () => o.disconnect(); return; }
    const el = root.current!, s0 = st.current!, gr = grip.current!; let raf = 0, last = 0, drew = 0, t = 0, fold = 0, auto = false, mode: "hold" | "air" | "home" | "rest" = "hold", drawn = true, air = 0, dir = 1, sp = 0, ga = 0 , h0 = 0, A: V3 = [0, 0, 0], held: { x: number; y: number } | null = null, slide = 0, fly = 0, V = 0, D = 0, B0 = 0, track: { x: number; y: number; t: number }[] = [], cls = "";
    const flatF = (): V3 => G.tall ? [0, 1, 0] : [1, 0, 0], P = { p: [0, 0, 0] as V3, f: flatF(), u: [0, 0, 1] as V3, s: 1, high: 0, flap: 0 };
    const HF = unit([.84, .24, .46]), HU = unit(cross(HF, unit(cross([-.10, .80, .60], HF)))); const box = () => s0.getBoundingClientRect();
    const show = (c: string) => { if (c === cls) return; cls = c; el.classList.remove("folding", "ready", "low", "sheet"); c.split(" ").forEach(x => x && el.classList.add(x)); };
    const send = (vx: number, vy: number) => { const v = Math.hypot(vx, vy); if (v < .5) { vx = 1.5; vy = .75; } dir = vx < 0 ? -1 : 1; sp = cl(Math.hypot(vx, vy), 1.25, 1.75); ga = cl(Math.atan2(vy, Math.abs(vx)), -.5, 1.15); air = 0; V = D = 0; B0 = P.p[0]; mode = "air"; slide = .75; held = null; };
    go.current = k => { if (k === "fold") { G.print(page.current!); names(); auto = true; } else if (mode === "hold" && fold > .9) send(0, 0); };
    const perch = (): V3 => { const b = box(), m = mail.current!, y = end.current!.offsetTop + m.offsetTop; return [G.ar * (G.tall ? .2 : .24), .5 - (y - (G.tall ? 26 : b.height * .055)) / b.height, .05]; };
    const tick = (ms: number) => {
      raf = requestAnimationFrame(tick); let dt = Math.min(.034, (ms - last) / 1000 || .016); last = ms; const r = el.getBoundingClientRect(), vh = innerHeight; if (r.bottom < 0 || r.top > vh) return; t += dt;
      const p = cl(-r.top / Math.max(1, r.height - s0.clientHeight)), low = p > .7, by = cl((p - .06) / .44) /* a little rest first: overshoot by a few pixels and the form is still there to fill in */; if (low && !auto) dt *= 1.7; /* scrolled straight here: they want the address, so the letter hurries */ if (mode !== "hold") fold = Math.min(1, fold + dt * .3);
      if (mode === "rest" && p < .5) { mode = "hold"; auto = false; } if (auto && p < .004 && mode === "rest") auto = false;
      if (fold < .001 && (auto || by > 0) && !drawn) { G.print(page.current!); names(); drawn = true; }
      if (mode === "hold") { const to = auto ? 1 : by, d = to - fold; fold += cl(d, -dt * 1.1, dt * (auto ? .42 : .8)); if (low && fold > .985) send(0, 0); }
      if (fold < .001 && mode === "hold" && Math.abs(P.s - 1) < .004) { fold = 0; if (drawn) { G.clear(); drawn = false; } P.p = [0, 0, 0]; P.f = flatF(); P.u = [0, 0, 1]; P.s = 1; show("sheet"); return; }
      const hs = G.tall ? Math.min(.6, G.ar * .8) : .6, fs = G.tall ? .3 : .25, ps = G.tall ? .2 : .17, e = (k: number) => 1 - Math.exp(-dt * k); let T: { p: V3; f: V3; u: V3; s: number; h: number }, kp = 9, kr = 9;
      if (mode === "hold") { const k = sm((fold - .42) / .58), b = Math.sin(t * 1.7) * .012 * k; T = { p: mx([0, 0, 0], [G.tall ? 0 : -.2, (G.tall ? .1 : .12) + b, .2], k), f: unit(mx(flatF(), HF, k)), u: unit(mx([0, 0, 1], HU, k)), s: 1 + (hs - 1) * k, h: k };
        if (fold < .02) kp = kr = 40; if (held) { const vx = track.length > 1 ? (track[track.length - 1].x - track[0].x) : 0, vy = track.length > 1 ? track[track.length - 1].y - track[0].y : 0; T.p = [held.x, held.y, .3]; T.f = unit([HF[0] + vx * 1.2, HF[1] + vy * 1.6, HF[2]]); kp = 22; }
        P.p = mx(P.p, T.p, e(kp)); P.s += (T.s - P.s) * e(kp); }
      else if (mode === "air") { /* a real glider: lift bends the path, gravity trades height for speed. Thrown hard, it loops */
        air += dt; for (let i = 0; i < 3; i++) { const h = dt / 3; if (ga > 5.2) { /* one loop is a flourish, two is a headache: after the first it levels out */ ga += (6.2832 + .16 * Math.sin(air * 3.4) - ga) * h * 5; sp += (.9 - sp) * h * 3; D += sp * h; P.p[1] += sp * Math.sin(ga) * h; continue; } ga += (4.4 * sp * sp - 1.05 * Math.cos(ga)) / Math.max(.35, sp) * h; if (P.p[1] > .02 && (Math.sin(ga) > 0 || Math.cos(ga) < 0)) ga += (P.p[1] - .02) * 34 * h; sp += (-1.05 * Math.sin(ga) - .34 * sp * sp) * h; sp = Math.max(.35, sp); D += sp * Math.cos(ga) * h; P.p[1] += sp * Math.sin(ga) * h; } P.p[1] += (cl(P.p[1], -.2, .3) - P.p[1]) * e(6);
        /* it flies away down the avenue and the camera chases it, so it never leaves the picture */
        V += (D - V) * e(2.6); const k = D - V, c = Math.cos(ga), n = Math.sin(ga), H = unit([dir * .5, 0, -.87]), w = Math.sin(air * 2.1) * dir * .10; P.p[0] += (B0 * .4 + dir * k * .42 * Math.min(1, G.ar) + w - P.p[0]) * e(5); P.p[2] += (cl(.1 - k * .9, -1.6, .5) - P.p[2]) * e(6); P.s += (fs * 1.25 - P.s) * e(2.2);
        T = { p: P.p, f: unit([H[0] * c, n + .42 * Math.max(0, c), H[2] * c]), u: unit([-H[0] * n - w * 3, c * .86 + .1, -H[2] * n + .5]), s: fs, h: 0 }; kr = 12; if (air > 2.5 && c > .3) { h0 = 0; mode = "home"; A = [...P.p]; } }
      else { const B = perch(); h0 = mode === "home" ? h0 + dt / 1.9 : 1; const q = 1 - (1 - cl(h0)) ** 2.2, m: V3 = [A[0] + (B[0] - A[0]) * .62, B[1] - .02, .2], g = (x: number): V3 => { const a = (1 - x) ** 2, b = 2 * x * (1 - x), c = x * x; return [a * A[0] + b * m[0] + c * B[0], a * A[1] + b * m[1] + c * B[1], a * A[2] + b * m[2] + c * B[2]]; }, now = g(q), nx = g(Math.min(1, q + .02)), d: V3 = [nx[0] - now[0], nx[1] - now[1], (nx[2] - now[2]) * .4], fly = unit(Math.hypot(...d) < 1e-4 ? [1, .1, .2] : d), rest = unit([.93, .13, .34]), k = sm((h0 - .62) / .38), f = unit(mx(fly, rest, k));
        P.p = now; P.s += (ps - P.s) * e(3); T = { p: now, f, u: unit([-.10, .80, .60]), s: ps, h: .9 - .72 * sm(h0) }; kr = 10; if (h0 >= 1) mode = "rest"; }
      P.f = unit(mx(P.f, T.f, e(kr))); P.u = unit(cross(P.f, unit(cross(unit(mx(P.u, T.u, e(kr))), P.f)))); P.high += (T.h - P.high) * e(7); P.flap = mode === "air" || mode === "home" ? Math.sin(t * 19) * 2.4 : held ? -4 : Math.sin(t * 2) * 1.2;
      fly = mode === "hold" ? Math.max(0, fly - dt * .7) : mode === "rest" ? Math.min(1, fly + dt * .8) : mode === "air" ? Math.max(fly, Math.min(.62, air / 4.1)) : Math.max(fly, .61 + .39 * cl(h0)); const go2 = fly * fly * (3 - 2 * fly);
      pace(ms - drew); drew = ms; C.frame({ fold, fly: go2, t, px: P.p[0], py: P.p[1], f: P.f, u: P.u, s: P.s, base: foot() }); G.frame(fold, P); drawn = true;
      if (slide > 0) { slide -= dt; if (slide <= 0 && !low) glide.to(scrollY + r.bottom - vh); }
      show(fold < .001 ? "sheet folding" : low && (fly > .72 || mode === "rest") ? "low" : mode === "hold" && fold > .93 ? "ready" : "folding");
    };
    const xy = (e: PointerEvent) => { const b = box(); return { x: ((e.clientX - b.left) / b.width - .5) * G.ar, y: .5 - (e.clientY - b.top) / b.height, t: performance.now() }; };
    const dn = (e: PointerEvent) => { if (mode !== "hold" || fold < .9) return; gr.setPointerCapture(e.pointerId); const q = xy(e); held = q; track = [q]; }, mv = (e: PointerEvent) => { if (!held) return; const q = xy(e); held = q; track.push(q); while (track.length > 2 && q.t - track[0].t > 90) track.shift(); };
    const up = (e: PointerEvent) => { if (!held) return; const q = xy(e), a = track[0], d = Math.max(.016, (q.t - a.t) / 1000), still = q.t - track[track.length - 1].t > 120; send(still ? 0 : (q.x - a.x) / d, still ? 0 : (q.y - a.y) / d); }, no = () => { held = null; }, key = (e: MouseEvent) => { if (e.detail === 0) go.current("throw"); };
    gr.addEventListener("pointerdown", dn); gr.addEventListener("pointermove", mv); gr.addEventListener("pointerup", up); gr.addEventListener("pointercancel", no); gr.addEventListener("click", key);
    const ro = new ResizeObserver(() => { G.size(); C.size(); if (fold) G.print(page.current!); }); ro.observe(cv.current!); document.fonts.ready.then(async () => { names(); await breathe(); if (!gone) G.print(page.current!); }); raf = requestAnimationFrame(tick); if (early.current) go.current("fold");
    void rest(el).then(async () => { const idle = () => !gone && !auto && fold === 0; if (!idle()) return; C.frame({ fold: 1, fly: .5, t: 0, px: 0, py: 0, f: [1, 0, 0], u: [0, 1, 0], s: .1, base: .4 }); await breathe(); if (!idle()) return; G.frame(.5, P); G.clear(); });
    stop = () => { both.forEach(c => c.removeEventListener("webglcontextlost", lost)); cancelAnimationFrame(raf); ro.disconnect(); gr.removeEventListener("pointerdown", dn); gr.removeEventListener("pointermove", mv); gr.removeEventListener("pointerup", up); gr.removeEventListener("pointercancel", no); gr.removeEventListener("click", key); };
    };
    return () => { gone = true; io.disconnect(); stop(); };
  }, [life]);
  const n = name.trim(), c = team.trim(), su = encodeURIComponent(c ? `Zaid × ${c}` : "A letter from your site"), body = encodeURIComponent(`Hi Zaid,\n\n${n || c ? `It's ${n || "someone"}${c ? ` from ${c}` : ""}. ` : ""}Can we talk?\n\n`), href = `mailto:${EMAIL}?subject=${su}&body=${body}`;
  /* a computer without a mail app ignores mailto: in silence; phones always have one, so they skip this link */
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}&su=${su}&body=${body}`;
  const grab = async () => { if (!await copy(EMAIL)) return; setGot(true); setTimeout(() => setGot(false), 2400); }, submit = (e: FormEvent) => { e.preventDefault(); (document.activeElement as HTMLElement | null)?.blur(); if (flat) location.href = href; else go.current("fold"); };
  return <section ref={root} id="contact" className={`ti sheet${flat ? " flat" : ""}`} aria-labelledby="ti-h"><div ref={st} className="ti-stage">
    <canvas key={life} ref={bg} className="ti-city" aria-hidden="true" />
    {!flat && <canvas key={`p${life}`} ref={cv} aria-hidden="true" />}
    <form ref={page} className="ti-page" onSubmit={submit}>
      <p className="ti-top"><b data-ink>05</b><span data-ink>Contact</span><span className="ti-open"><span data-ink>Open to full-time roles in</span> <span data-ink>data engineering and AI &amp; product</span> <span data-ink>engineering from December 2026.</span></span></p>
      <h2 id="ti-h"><span className="ti-l"><span data-ink>This</span> <span data-ink>page is</span></span> <em data-ink>a letter.</em></h2>
      <div className="ti-row"><p className="ti-from"><label htmlFor="ti-n" data-ink>From</label><input id="ti-n" data-ink value={name} maxLength={18} placeholder="your name" autoComplete="given-name" spellCheck={false} onChange={e => setName(e.target.value)} /></p><p className="ti-from"><label htmlFor="ti-c" data-ink>at</label><input id="ti-c" data-ink value={team} maxLength={18} placeholder="your company" autoComplete="organization" spellCheck={false} onChange={e => { setTeam(e.target.value); team_.current = e.target.value.trim(); }} /></p><button type="submit" data-ink="box">{flat ? "Send it" : "Fold it"}</button></div>
    </form>
    {!flat && <button ref={grip} type="button" className="ti-grip" aria-label="Throw the plane" />}
    <footer ref={end} className="ti-end">
      <button ref={mail} type="button" className="ti-mail" onClick={grab} aria-label={`Copy ${EMAIL}`}>{EMAIL}</button>
      <p className="ti-ways"><span aria-live="polite">{got ? "Copied ✓" : TAP ? "Tap to copy" : "Click to copy"}</span><a className="ti-send" href={href}>Send your letter</a>{!TAP && <a href={gmail} target="_blank" rel="noopener noreferrer">Open in Gmail<i aria-hidden="true"> ↗︎</i></a>}<a href={RESUME} download>Résumé<i aria-hidden="true"> ↓</i></a>{LINKS.map(([l, h]) => <a key={l} href={h} target="_blank" rel="noopener noreferrer">{l}<i aria-hidden="true"> ↗︎</i></a>)}</p>
      <p className="ti-fine"><span>© 2026 Zaid Shaikh</span><span>Seattle {time}</span><span>Footballers and fans: Microsoft Rocketbox</span><button type="button" onClick={() => scrollTo({ top: 0, behavior: flat ? "auto" : "smooth" })}>Back to the top ↑</button></p>
    </footer>
  </div></section>;
};
