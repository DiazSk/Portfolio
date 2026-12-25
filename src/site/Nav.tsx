import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type RefObject } from "react";
import { Still } from "./Darkroom";
import "./Nav.css";
const EMAIL = "zaid07sk@gmail.com";
/* em: rough width of the word in em at wdth 70, used only to size it to fit the gap */
/* each item jumps to its section on this page (id = to). Contact falls back to email if its section is missing */
const ITEMS: { n: string; w: string; em: number; s: string; to: string; fallback?: string }[] = [{
  n: "01",
  w: "Measured",
  em: 6.2,
  s: "120M+ records · 0 of 17,969 trades missed",
  to: "proof"
}, {
  n: "02",
  w: "Work",
  em: 4.1,
  s: "eight systems · seven repos public",
  to: "work"
}, {
  n: "03",
  w: "Beyond",
  em: 5.0,
  s: "AI · product · design engineering",
  to: "beyond"
}, {
  n: "04",
  w: "Off the clock",
  em: 8.8,
  s: "Mumbai → Seattle · football · games · music",
  to: "off-the-clock"
}, {
  n: "05",
  w: "Contact",
  em: 5.4,
  s: EMAIL,
  to: "contact",
  fallback: "mailto:" + EMAIL
}];
const OUT = 1320; /* 1000ms slide + 3 × 60ms stagger + slack */
const FADE = 520; /* the cover dissolving once the strips are home */

const pacific = new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", hour: "2-digit", minute: "2-digit", hour12: false });

export const Nav = ({ heroRef }: { heroRef: RefObject<HTMLElement | null> }) => {
  const [clock, setClock] = useState(() => pacific.format(new Date()));
  useEffect(() => { const id = window.setInterval(() => setClock(pacific.format(new Date())), 15000); return () => window.clearInterval(id); }, []);
  const [phase, setPhase] = useState<"closed" | "open" | "closing">("closed");
  const [on, setOn] = useState(false);
  const [ready, setReady] = useState(false);
  const [act, setAct] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [fade, setFade] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const ov = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  const clear = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isOpen = phase === "open";
  const open = () => {
    clear();
    setOn(false);
    setReady(false);
    setAct(null);
    setPhase("open");
  };
  const close = () => {
    clear();
    setOn(false);
    setReady(false);
    setAct(null);
    setPhase("closing");
    /* the strips close back into the portrait, then the whole cover dissolves to whatever is beneath it */
    const t = reduced() ? 260 : OUT - 160;
    later(() => setFade(true), t);
    later(() => {
      setPhase("closed");
      setFade(false);
      btn.current?.focus();
    }, t + FADE);
  };

  /* sub-pixel row offset: offsetTop rounds, which leaves a half-pixel seam between strips */
  const rowTop = (s: HTMLElement) => s.closest<HTMLElement>(".na-row")!.getBoundingClientRect().top - ov.current!.getBoundingClientRect().top;
  /* each strip carries its own copy of the portrait, offset so together they reassemble the picture */
  const fill = () => {
    const o = ov.current;
    if (!o) return;
    const pic = heroRef.current?.querySelector<HTMLElement>(".hm-stage .hm-still") ?? o; /* same size as the hero's, or the whole screen while it has none */
    o.querySelectorAll<HTMLElement>(".na-snap").forEach(s => {
      s.style.cssText = `width:${pic.clientWidth}px;height:${pic.clientHeight}px;top:${-rowTop(s).toFixed(2)}px`;
    });
  };
  /* the strips are windows onto one fixed picture: re-pin each copy to its row every frame, so rows can grow on hover without the picture drifting */
  useEffect(() => {
    if (phase === "closed") return;
    let r = 0;
    const pin = () => {
      r = requestAnimationFrame(pin);
      const snaps = ov.current?.querySelectorAll<HTMLElement>(".na-snap");
      if (!snaps) return;
      const tops = Array.from(snaps, s => -rowTop(s).toFixed(2) + "px");
      snaps.forEach((s, i) => {
        if (s.style.top !== tops[i]) s.style.top = tops[i];
      });
    };
    r = requestAnimationFrame(pin);
    return () => cancelAnimationFrame(r);
  }, [phase]);
  /* layout effect: the copies are sized before the overlay's first paint, so opening never flashes an empty frame */
  useLayoutEffect(() => {
    if (phase !== "open") return;
    fill();
    let a = 0,
      b = 0,
      dead = false;
    /* split only once every copied image is decoded, so no strip opens without its picture */
    const imgs = Array.from(ov.current?.querySelectorAll("img") ?? []);
    Promise.race([Promise.all(imgs.map(im => im.decode().catch(() => {}))), new Promise(res => window.setTimeout(res, 250))]).then(() => {
      if (dead) return;
      a = requestAnimationFrame(() => {
        b = requestAnimationFrame(() => setOn(true));
      });
    });
    later(() => setReady(true), reduced() ? 0 : 1250);
    ov.current?.querySelector<HTMLElement>(".na-link")?.focus({
      preventScroll: true
    });
    const still = (e: WheelEvent) => { e.preventDefault(); e.stopPropagation(); }; /* the page stays put behind the menu */
    ov.current?.addEventListener("wheel", still, { passive: false });
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      /* Tab cycles through the menu and its close button; the page behind it is covered */
      if (e.key === "Tab" && ov.current) {
        const stops = [...ov.current.querySelectorAll<HTMLElement>("a[href], button"), btn.current].filter((x): x is HTMLElement => !!x);
        const at = stops.indexOf(document.activeElement as HTMLElement);
        const out = e.shiftKey ? at <= 0 : at === stops.length - 1 || at < 0;
        if (out) {
          e.preventDefault();
          stops[e.shiftKey ? stops.length - 1 : 0].focus();
        }
      }
    };
    window.addEventListener("keydown", key);
    window.addEventListener("resize", fill);
    return () => {
      dead = true;
      cancelAnimationFrame(a);
      cancelAnimationFrame(b);
      window.removeEventListener("keydown", key);
      window.removeEventListener("resize", fill);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);
  useEffect(() => clear, []);
  /* close the slice, then land on the section once the strips are back; with no such section yet, use the fallback */
  const go = (e: MouseEvent, to: string, fallback?: string) => {
    e.preventDefault();
    const el = document.getElementById(to);
    if (!el && fallback) {
      window.location.href = fallback;
      return;
    }
    close();
    /* never drag the page through thirty screens of scroll-driven sections: jump while the closing slice still
       covers everything, so the cover dissolves onto the section already in place */
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: y, behavior: "instant" as ScrollBehavior });
      history.replaceState(null, "", `#${to}`);
      /* no push past the top anywhere: Measured's camera flies in by itself, and Beyond opens on its title */
    }
  };
  /* the bar follows the page: it stays through the darkroom, then slides away while you scroll down and comes
     back the moment you scroll up. Past the darkroom it sits on ink so it reads over the cream sections, and it tells the page (na-shown) so
     Work's telemetry strip can drop below it instead of hiding under it */
  const [hide, setHide] = useState(false);
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    let last = window.scrollY,
      raf = 0;
    const read = () => {
      raf = 0;
      const y = window.scrollY,
        h = heroRef.current?.offsetHeight ?? window.innerHeight;
      if (Math.abs(y - last) > 4) {
        setHide(y > last && y > h - window.innerHeight + 8);
        last = y;
      }
      setSolid(y > h - 80);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    window.addEventListener("scroll", onScroll, {
      passive: true
    });
    read();
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [heroRef]);
  const shown = phase !== "closed" || !hide;
  useEffect(() => {
    document.documentElement.classList.toggle("na-shown", shown && solid);
  }, [shown, solid]);
  useEffect(() => () => document.documentElement.classList.remove("na-shown"), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
    } catch {
      const t = document.createElement("textarea");
      t.value = EMAIL;
      document.body.appendChild(t);
      t.select();
      document.execCommand("copy");
      t.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };
  return <>
    {phase !== "closed" && <div ref={ov} role="dialog" aria-label="Menu" className={`na-ov${on ? " na-on" : ""}${ready ? " na-ready" : ""}${phase === "closing" ? " na-out" : ""}${fade ? " na-fade" : ""}`}>
      {ITEMS.map((it, i) => <div key={it.n} className="na-row" data-s={i % 2 ? "r" : "l"} data-hot={act === i ? "" : undefined} style={{
        "--i": i,
        "--em": it.em,
        flexGrow: act === i ? window.innerHeight < 800 ? 1.2 : 1.5 : 1 /* short screens: less, or the other rows clip their words */
      } as CSSProperties} onPointerEnter={e => {
        if (ready && e.pointerType === "mouse") setAct(i);
      }} onPointerLeave={e => {
        if (e.pointerType === "mouse") setAct(a => a === i ? null : a);
      }} onFocus={e => {
        if (ready && e.target.matches(":focus-visible")) setAct(i);
      }} onBlur={() => setAct(a => a === i ? null : a)}>
        <a className="na-link" href={`#${it.to}`} onClick={e => go(e, it.to, it.fallback)}>
          <span className="na-w">{it.n} {it.w}</span>
          <span className="na-s f-mono">{it.s}</span>
        </a>
        {it.to === "contact" && <button type="button" className="na-copy f-mono" onClick={copy}>
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="5" y="5" width="9" height="9" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M11 5V2H2v9h3" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
          <span aria-live="polite">{copied ? "Copied" : "Copy email"}</span>
        </button>}
        <div className="na-pic" aria-hidden="true"><div className="na-snap"><Still /></div></div>
      </div>)}
    </div>}
    <nav className={`na-bar${shown ? "" : " na-hide"}${solid ? " na-solid" : ""}`} aria-label="Primary">
      <span className="na-mark" role="img" aria-label="ZS">ZS</span>
      <div className="na-right">
        <span className="na-clock f-mono"><span className="na-sea">Seattle </span>{clock} PT</span>
        <button ref={btn} type="button" className="na-btn" aria-label={isOpen ? "Close menu" : "Menu"} aria-expanded={isOpen} onClick={isOpen ? close : open}>
          <svg viewBox="0 0 18 14" width="18" height="14" aria-hidden="true">
            {isOpen ? <path d="M2 1l14 12M16 1L2 13" stroke="currentColor" strokeWidth="2.4" fill="none" /> : <path d="M0 3h18M0 11h18" stroke="currentColor" strokeWidth="2.4" fill="none" />}
          </svg>
          <span className="na-lbl">{isOpen ? "Close" : "Menu"}</span>
        </button>
      </div>
    </nav>
  </>;
};