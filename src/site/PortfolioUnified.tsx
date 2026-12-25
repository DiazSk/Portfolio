import { D1AuraEditFallenAngels } from "./D1AuraEditFallenAngels";
import { Statement } from "./S3Statement";
import { ProofPositions } from "./ProofPositions";
import { Work } from "./Work";
import { Stack } from "./Stack";
import { OffTheClock } from "./OffTheClock";
import { FullTimeGate } from "./FullTimeGate";
import { K1ContactTheFinalCut } from "./K1ContactTheFinalCut";
import { Intertitle } from "./Intertitle";
import { BeyondGit } from "./BeyondGit";
import { useGlide } from "./Scroll";
import "./Unified.css";

/* PORTFOLIO · UNIFIED. The full page after the unification pass: one ink, one paper, one red (the hero's red field only on
   the bookends); Archivo (62 display / 100 text), Instrument Serif and Martian Mono only; one section numbering in page order
   that the menu matches (01 Measured · 02 Work, with the Stack as its kit · 03 Beyond · 04 Off the clock, with the free kick as its last
   page · 05 Contact); one scroll engine
   owned by the page; about a third less scroll; and the email copies on a single click. */
export const PortfolioUnified = () => {
  useGlide();
  return <main className="s3-page uni">
      <D1AuraEditFallenAngels />
      <Statement />
      <Intertitle tone="paper" lines={["Claims are easy.", "Here's what was measured."]} />
      <ProofPositions />
      <Work />
      <Stack />
      <BeyondGit />
      <OffTheClock />
      <FullTimeGate />
      <K1ContactTheFinalCut />
    </main>;
};
