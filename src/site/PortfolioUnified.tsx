import { useState } from "react";
import { Darkroom } from "./Darkroom";
import { Work } from "./Work";
import { Stack } from "./Stack";
import { OffTheClock } from "./OffTheClock";
import { FullTimeGate } from "./FullTimeGate";
import { Contact } from "./Contact";
import { Beyond } from "./Beyond";
import { useGlide } from "./Scroll";
import "./Unified.css";

/* PORTFOLIO · UNIFIED. The full page after the unification pass: one ink, one paper, one red (the red field is
   Contact's alone); Archivo (62 display / 100 text), Instrument Serif and Martian Mono only; one section numbering in page order
   that the menu matches (01 Measured, inside the darkroom that opens the page · 02 Work, with the Stack as its kit · 03 Beyond · 04 Off the clock, with the free kick as its last
   page · 05 Contact); one scroll engine
   owned by the page; about a third less scroll; and the email copies on a single click. */
export const PortfolioUnified = () => {
  useGlide();
  const [side, setSide] = useState(false); /* they would rather stay sideways */
  return <main className="uni">
      <Darkroom />
      <Work />
      <Stack />
      <Beyond />
      <OffTheClock />
      <FullTimeGate />
      <Contact />
      {/* a phone on its side is too short for scenes made to fill a screen: say so once, and let them carry on if they like. Shown by CSS alone */}
      {!side && <div className="u-turn"><p>Turn your phone <em>upright.</em></p><button type="button" onClick={() => setSide(true)}>Stay sideways</button></div>}
    </main>;
};
