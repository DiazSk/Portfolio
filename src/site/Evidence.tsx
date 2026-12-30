import { memo, type ReactNode } from "react";
import raw from "./plateData";
const data = raw as any;
import "./Evidence.css";

/* EVIDENCE. Every poster in Work is drawn from its own project's data instead of a stock photograph: one form each, in the
   page's ink, paper and red. plateData.ts was aggregated from the projects' own files; the counts typed here are the ones W1Data.ts
   already quotes. Marks grow with the poster's --f (its nearness to the camera), so a poster draws itself as it arrives. */
type Plate = { tone: "paper" | "hot" | "ink"; say: string; from: string; tall?: boolean; draw: () => ReactNode };
const nf = new Intl.NumberFormat("en-US");

/* Medicare · the concentration curve: how much of the drug money the lowest-paid x of drug-billing providers hold */
const Lorenz = () => {
  const X = (x: number) => 40 + x * 520, Y = (y: number) => 440 - y * 400;
  const line = data.lorenz.map(([x, y]: number[]) => `${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join("L");
  return <>
    {/* the gap between an even split and what happened */}
    <path className="ink" d={`M40 440L${line}L560 40Z`} />
    <path className="rule" d="M40 440H560V40" />
    <path className="hot-s draw" pathLength={1} d={`M40 440L${line}L560 40`} />
    {/* the last 1% of providers, from half the money to all of it */}
    <rect className="hot late" x={X(0.99)} y={Y(1)} width={X(1) - X(0.99) + 12} height={Y(1 - data.kpi.top1) - Y(1)} />
  </>;
};

/* truthtable · two answer sheets, the same 120 items in the same order: Qwen3 8B's first run on the tables alone, then with the
   notes (answers/qwen3-8b-16k_c0 and _c2.jsonl). Some marks go the other way, and those stay in too */
const SHEETS = ["110111000011000011001111111000010011111011000001010000001100011111001111101101111011011110001111110111001111001111101111",
  "111011110011000010001111111100101111111111001111100111110100111111111111001111011111001111001111111111111011111111111111"];
const Sheets = () => {
  const marks = (v: string) => SHEETS.map((s, k) => Array.from(s, (c, i) => c === v ? `M${24 + k * 296 + (i % 10) * 26} ${22 + Math.floor(i / 10) * 36.5}h18v26h-18z` : "").join("")).join("");
  return <>
    <path className="paper" d={marks("1")} />
    <path className="hot late" d={marks("0")} />
  </>;
};

/* NYC Taxi · the hourly mart's grain: hour of day by day of week (24 × 7); Sunday and Saturday are the SQL's weekend */
const Week = () => {
  const cell = (d: number, h: number) => `M${30 + d * 50} ${12 + h * 19}h44v15h-44z`;
  const cells = (days: number[]) => days.flatMap(d => Array.from({ length: 24 }, (_, h) => cell(d, h))).join("");
  return <>
    <path className="paper" d={cells([1, 2, 3, 4, 5])} />
    <path className="hot late" d={cells([0, 6])} />
  </>;
};

/* Funnel · 61 days: sessions with a cart above the line, with a purchase below it. In red, what the source logged wrong:
   carts until Nov 7, then both on Nov 14–17 */
const Gap = () => {
  const w = 540 / data.funnel.length, k = 232 / 256000;
  const bar = (i: number, v: number, up: boolean) => `M${(30 + i * w).toFixed(1)} ${up ? 296 : 304}h${(w - 2).toFixed(1)}v${((up ? -1 : 1) * Math.max(0.5, v * k)).toFixed(1)}h${(2 - w).toFixed(1)}z`;
  const bad = (d: string, up: boolean) => (up && d <= "11-07") || (d >= "11-14" && d <= "11-17");
  const path = (up: boolean, on: boolean) => data.funnel.map(([d, c, p]: [string, number, number], i: number) => bad(d, up) === on ? bar(i, (up ? c : p) as number, up) : "").join("");
  return <g className="grow-y" style={{ transformOrigin: "0 300px" }}>
    <path className="paper" d={path(true, false)} />
    <path className="paper dim" d={path(false, false)} />
    <path className="hot" d={path(true, true) + path(false, true)} />
  </g>;
};

/* Olist · the geolocation table, one mark per grid square: Brazil, drawn by its own orders */
const Brazil = () => {
  const s = 4.15, at = (lv: string, r: number) => data.olist.grid.map((row: string, y: number) => Array.from(row, (c, x) => c === lv ? `M${(76 + x * s - r).toFixed(1)} ${(26 + y * s - r).toFixed(1)}h${2 * r}v${2 * r}h${-2 * r}z` : "").join("")).join("");
  return <>
    <path className="ink dim2" d={at("1", 1)} />
    <path className="ink" d={at("2", 1.6)} />
    <path className="hot late" d={at("3", 2.6)} />
  </>;
};

/* Crypto · one unbroken line, one tick per trade: the 26,063 of the December failure test, none missing after repair */
const Trades = () => {
  const TURNS = 44, R0 = 8, R1 = 186, n = TURNS * 72;
  let len = 0, px = 0, py = 0, d = "";
  for (let i = 0; i <= n; i++) {
    const a = i / n * TURNS * Math.PI * 2, r = R0 + (R1 - R0) * i / n;
    const x = 200 + Math.cos(a) * r, y = 226 + Math.sin(a) * r;
    if (i) len += Math.hypot(x - px, y - py);
    d += `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
    px = x;
    py = y;
  }
  const tick = len / 26063;
  return <path className="ink-s" d={d} strokeWidth="2.7" strokeDasharray={`${(tick * 0.62).toFixed(4)} ${(tick * 0.38).toFixed(4)}`} />;
};

/* Chatflow · the 109 runs of load-testing/results/v2-cluster-ledger.jsonl, in order: each line is as tall as the messages it
   confirmed out of 10,000 (all of them unless listed), cut in red halfway, where the failure was injected. Five runs had none */
const CONFIRMED: Record<number, number> = { 1: 8294, 18: 5893, 21: 8326, 39: 5801, 40: 9343, 42: 8264, 59: 5860, 60: 9872, 62: 5981, 66: 5963, 70: 5796, 71: 9815, 74: 8307, 90: 8253, 107: 5867, 108: 9355 }, CALM = [0, 20, 41, 73, 89];
const Runs = () => {
  const all = Array.from({ length: 109 }, (_, i) => i), x = (i: number) => (29 + i * 5).toFixed(0);
  return <>
    <path className="paper grow-y" style={{ transformOrigin: "0 440px" }} d={all.map(i => { const h = (CONFIRMED[i] ?? 10000) * 0.041; return `M${x(i)} ${(440 - h).toFixed(1)}h3v${h.toFixed(1)}h-3z`; }).join("")} />
    <path className="hot late" d={all.filter(i => !CALM.includes(i)).map(i => `M${x(i)} 222h3v26h-3z`).join("")} />
  </>;
};

/* TripMate · one tick per second: 108 before, 41 after */
const Seconds = () => {
  const tick = (i: number, a: number, b: number) => {
    const t = (i / 108 - 0.25) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
    return `M${(300 + c * a).toFixed(1)} ${(236 + s * a).toFixed(1)}L${(300 + c * b).toFixed(1)} ${(236 + s * b).toFixed(1)}`;
  };
  const run = (a: number, b: number, from: number, to: number) => Array.from({ length: to - from }, (_, i) => tick(from + i, a, b)).join("");
  return <>
    <path className="ink-s" strokeWidth="3" d={run(172, 206, 41, 108)} />
    <path className="hot-s late" strokeWidth="7" d={run(96, 206, 0, 41)} />
  </>;
};

/* in PROJECTS order; PNWER, first, shows its own published dashboard */
const PLATES: (Plate | null)[] = [
  null,
  { tone: "paper", say: `The top 1% of ${nf.format(data.kpi.providers)} providers billing for drugs received ${Math.round(data.kpi.top1 * 100)}% of the drug payments`, from: "Lorenz curve · published records, 2024", draw: Lorenz },
  { tone: "ink", say: "One mark, one answer. Red is wrong: 48 before the notes, on the left, and 28 after", from: "Qwen3 8B · 120 items · one run", draw: Sheets },
  { tone: "ink", tall: true, say: "The hourly mart, one cell per hour of the week. Red is the weekend", from: "hourly_trip_patterns.sql", draw: Week },
  { tone: "ink", say: "61 days of sessions: with a cart above the line, with a purchase below. Red is faulty tracking", from: "sessions_daily.csv", draw: Gap },
  { tone: "paper", say: `Brazil, drawn by ${nf.format(data.olist.rows)} geolocation rows`, from: "olist_geolocation_dataset.csv", draw: Brazil },
  { tone: "hot", tall: true, say: "26,063 trades, one tick each. None missing after automatic repair", from: "failure test · 25 Dec 2026", draw: Trades },
  { tone: "ink", say: "One line, one run of 10,000 messages. Red is the failure. Where a line is short, the rest were never confirmed", from: "failure tests · 26 Dec 2026", draw: Runs },
  { tone: "paper", say: "One tick, one second: 108 before, 41 after", from: "median story latency", draw: Seconds },
];
export const hasPlate = (i: number) => !!PLATES[i];
export const isHot = (i: number) => PLATES[i]?.tone === "hot";
export const plateNote = (i: number) => PLATES[i] && `${PLATES[i]!.say} · ${PLATES[i]!.from}`;

export const EvidencePlate = memo(({ i }: { i: number }) => {
  const p = PLATES[i]!;
  return <span className={`ev ev-${p.tone}`}>
    <svg viewBox={p.tall ? "0 0 400 480" : "0 0 600 480"} aria-hidden="true">{p.draw()}</svg>
    <span className="ev-c" aria-hidden="true"><b>{p.say}</b><span>{p.from}</span></span>
  </span>;
});
