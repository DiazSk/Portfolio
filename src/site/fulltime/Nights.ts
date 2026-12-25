import { solve, type Kick } from "./Flight";
/* Ten free kicks that happened. Dates, minutes, scores and distances come from match reports. Nobody published the pace, the spin or the exact spot,
   so those are a reconstruction: chosen until the ball flies the way the reports describe it. */
export type Night = { who: string; year: string; date: string; min: string; far: string; how: string; x: number; z: number; tx: number; ty: number; v: number; curl: number; dip: number; seed: number };
export const NIGHTS: Night[] = [
  { who: "Sporting", year: "2007", date: "27 November 2007", min: "Stoppage time", far: "25 metres", how: "Level at 1–1 in added time. Top corner. It won the match.", x: 4.4, z: 24.6, tx: 3.0, ty: 2.02, v: 30, curl: 50, dip: 16, seed: 4 },
  { who: "Portsmouth", year: "2008", date: "30 January 2008", min: "League", far: "25 yards", how: "Hardly any spin at all. Top right corner.", x: -2.4, z: 22.7, tx: 3.0, ty: 2.0, v: 31, curl: 0, dip: 0, seed: 12 },
  { who: "Arsenal", year: "2009", date: "5 May 2009", min: "11th minute", far: "40 yards", how: "A Champions League semi-final, from out on the right.", x: 9.4, z: 35.3, tx: 3.0, ty: 1.0, v: 35, curl: 0, dip: 26, seed: 14 },
  { who: "Marseille", year: "2009", date: "8 December 2009", min: "5th minute", far: "30 to 35 yards", how: "From the left. It swerved, and the keeper only got a touch.", x: -9.2, z: 28.4, tx: 2.8, ty: 1.9, v: 33, curl: 27, dip: 16, seed: 21 },
  { who: "Denmark", year: "2011", date: "11 October 2011", min: "90+2", far: "Distance not reported", how: "Two down with time gone. High into the top corner.", x: -3.6, z: 26.5, tx: 3.0, ty: 2.02, v: 31, curl: 0, dip: 0, seed: 25 },
  { who: "Atlético", year: "2012", date: "11 April 2012", min: "25th minute", far: "30 to 40 yards", how: "It swerved, then it dropped into the bottom corner.", x: 2.2, z: 32.6, tx: -3.0, ty: 0.55, v: 33.5, curl: -20, dip: 16, seed: 14 },
  { who: "Europe XI", year: "2007", date: "13 March 2007", min: "35th minute", far: "30 yards", how: "A charity match. He hit it as if it was a final.", x: 3.2, z: 27.2, tx: -2.9, ty: 1.7, v: 32.5, curl: 0, dip: 2, seed: 72 },
  { who: "Celta", year: "2017", date: "25 January 2017", min: "62nd minute", far: "About 20 yards", how: "Through the wall and inside the far post.", x: -4.2, z: 18.4, tx: 2.95, ty: 0.7, v: 29, curl: 18, dip: 8, seed: 2 },
  { who: "Spain", year: "2018", date: "15 June 2018", min: "88th minute", far: "About 20 yards", how: "Round the wall, top corner. 3–3, and his hat-trick.", x: 2.2, z: 19.6, tx: 3.0, ty: 1.95, v: 26.5, curl: 52, dip: 38, seed: 5 },
  { who: "Abha", year: "2023", date: "18 March 2023", min: "78th minute", far: "25 to 35 yards", how: "Thirty-eight years old, and still doing it.", x: 1.8, z: 30.6, tx: 2.95, ty: 1.45, v: 34, curl: 0, dip: 30, seed: 18 },
];
export const kickOf = (n: Night): Kick => solve(n.x, n.z, n.tx, n.ty, n.v, n.curl, n.dip, n.seed);
