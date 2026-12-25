import { lazy, Suspense, useEffect, useRef, useState } from "react";
/* The free kick is the heaviest thing on the page, so nothing of it is fetched until a visitor is two and a half screens away on the way down.
   The space is held from the start, so nothing below it moves when it arrives. */
const FullTime = lazy(() => import("./fulltime/FullTime").then(m => ({ default: m.FullTime })));
const Hold = () => <div style={{ height: "160svh", background: "#0a0a09" }} />;
export const FullTimeGate = () => {
  const box = useRef<HTMLDivElement>(null), [near, setNear] = useState(false);
  useEffect(() => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "-2px 0px 250% 0px" }); io.observe(box.current!); return () => io.disconnect(); }, []);
  return <div ref={box}>{near ? <Suspense fallback={<Hold />}><FullTime /></Suspense> : <Hold />}</div>;
};
