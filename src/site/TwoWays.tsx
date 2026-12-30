import { useEffect, useState, type ReactNode } from "react";
import { PROJECTS } from "./W1Data";
import raw from "./plateData";
import "./TwoWays.css";

/* WHY THIS WAY. A decision is a fork, so it is shown as one: the same card run both ways. Pick the road not taken and the
   whole card turns red and shows what it would have cost. Facts and figures come from W1Data; drawings marked "example" are. */
const data = raw as any;
type Way = { big: string; cap: string; draw: ReactNode };
const seq = (n: number) => Array.from({ length: n }, (_, i) => i);
const T = ({ x, y, c = "", children, end }: { x: number; y: number; c?: string; children: ReactNode; end?: "middle" | "end" }) => <text x={x} y={y} className={c} textAnchor={end}>{children}</text>;
const Box = ({ x, y, w, h, c = "k", d = 0 }: { x: number; y: number; w: number; h: number; c?: string; d?: number }) => <rect x={x} y={y} width={w} height={h} className={`${c} pop`} style={{ animationDelay: `${d}ms` }} />;
const Go = ({ d, c = "l", at = 0 }: { d: string; c?: string; at?: number }) => <path d={d} pathLength={1} className={`${c} go`} style={{ animationDelay: `${at}ms` }} />;

/* PNWER: one leg nobody would confirm */
const Ore = ({ guess }: { guess?: boolean }) => <>
  <Box x={20} y={95} w={110} h={110} /><T x={20} y={245}>Continental's ore</T>
  {guess ? <Go d="M130 150H770" c="l thick" /> : <g className="fade"><path d="M130 150H770" className="l thick dash" /></g>}
  {guess ? <Box x={770} y={95} w={110} h={110} d={600} /> : <><rect x={773} y={98} width={104} height={104} className="o dash pop" style={{ animationDelay: "500ms" }} /><T x={825} y={171} c="huge" end="middle">?</T></>}
  <T x={880} y={245} end="end">{guess ? "Horne smelter, as fact" : "Not disclosed"}</T>
  <T x={450} y={125} c="s" end="middle">{guess ? "One news report. The company never confirmed it" : "Dashed: unconfirmed, and it says so"}</T>
</>;
/* Medicare: what the page has to reach */
const Files = () => <>
  <rect x={20} y={40} width={270} height={200} className="o pop" /><path d="M20 72H290" className="l" /><T x={155} y={166} c="b" end="middle">Your browser</T>
  <Go d="M480 100H290" at={300} /><Box x={480} y={78} w={44} h={44} c="r" d={200} /><T x={545} y={96}>90 KB, first load</T><T x={545} y={120} c="s">Covers every panel</T>
  <g className="slices">{seq(16).map(i => <rect key={i} x={480 + i * 24} y={170} width={20} height={70} className={i === 5 || i === 11 ? "r pop" : "k dim pop"} style={{ animationDelay: `${300 + i * 25}ms` }} />)}</g>
  <Go d="M610 170V150H290" at={700} /><T x={480} y={272}>56 MB detail, read in slices</T>
</>;
const Server = () => <>
  <rect x={20} y={40} width={230} height={200} className="o pop" /><path d="M20 72H250" className="l" /><T x={135} y={166} c="b sm" end="middle">Your browser</T>
  <Go d="M250 150H350" at={200} /><Box x={350} y={90} w={190} h={120} d={300} /><T x={445} y={158} c="b inv" end="middle">API</T>
  <Go d="M540 150H595" at={500} /><g className="fade"><path d="M607 118L631 182M633 118L657 182" className="l thick" /></g><path d="M668 150H700" className="l" />
  <rect x={701} y={91} width={178} height={118} className="o dash pop" style={{ animationDelay: "700ms" }} /><T x={790} y={158} c="b" end="middle">Database</T><T x={632} y={245} end="middle">Azure subscription closed</T>
</>;
/* truthtable: one provider who moved (an example), and where each year's money lands */
const Moved = ({ now }: { now?: boolean }) => <>
  {["2023", "2024"].map((y, i) => { const t = 24 + i * 118, lost = now && !i; return <g key={y}>
    <Box x={20} y={t} w={300} h={92} c={lost ? "w" : "k"} d={i * 160} /><T x={170} y={t + 57} c={`b ${lost ? "" : "inv"}`} end="middle">{y} money</T>
    {now ? <Go d={i ? "M320 188H560" : "M320 70H440V160H560"} c={i ? "l" : "l thick"} at={i * 160 + 200} /> : <Go d={`M320 ${t + 46}H560`} at={i * 160 + 200} />}
    {lost ? <><rect x={561} y={t + 1} width={318} height={90} className="o dash pop" /><T x={720} y={t + 57} c="b" end="middle">State A: gone</T></>
      : <><Box x={560} y={t} w={320} h={92} c={i ? "k" : "r"} d={i * 160 + 300} /><T x={720} y={t + 57} c={`b ${i ? "inv" : ""}`} end="middle">State {i ? "B" : "A"}{now ? "" : `, ${y}`}</T></>}</g>; })}
  <T x={20} y={276} c="s">Example: one provider who moved</T>
</>;
/* Taxi: what each dbt run has to read */
const Runs = ({ every }: { every?: boolean }) => <>
  {seq(9).map(i => { const h = every || !i ? 190 : 26; return <g key={i}><Box x={20 + i * 96} y={220 - h} w={82} h={h} c={every ? "k" : i ? "k" : "r"} d={i * 90} />{every && i > 0 && <T x={61 + i * 96} y={132} c="b sm inv" end="middle">again</T>}</g>; })}
  <path d="M20 221H870" className="l" /><T x={20} y={258}>{every ? "Every run scans the raw files" : "Glue cleans once"}</T><T x={870} y={258} end="end">{every ? "Run after run" : "Every later run reads clean data"}</T>
</>;
/* Funnel: Oct 28 to Nov 30, with and without the days whose carts were never logged. Nov 14–17 is out of both */
const Days = ({ all }: { all?: boolean }) => { const f = (data.funnel as [string, number, number][]).filter(q => q[0] >= "10-28"), w = 860 / f.length, k = 118 / 60000, X = (d: string) => 20 + f.findIndex(q => q[0] === d) * w; return <>
  {f.map(([d, c, p], i) => { const early = d <= "11-07"; if ((d >= "11-14" && d <= "11-17") || (early && !all)) return null; const x = 20 + i * w, up = Math.min(118, c * k); return <g key={d}><Box x={x} y={138 - up} w={w - 4} h={up} c={early ? "w" : "k"} d={i * 14} /><Box x={x} y={142} w={w - 4} h={p * k} c={early ? "w" : "k dim"} d={i * 14} /></g>; })}
  {!all && <rect x={19} y={14} width={w * 11 - 2} height={184} className="hole" />}<rect x={X("11-14") - 1} y={14} width={w * 4 - 2} height={184} className="hole" />
  <T x={20} y={246}>{all ? "To Nov 7: carts missing" : "To Nov 7: left out"}</T><T x={X("11-14")} y={246}>Nov 14–17: left out</T>
  <T x={20} y={276} c="s">Up: sessions with a cart. Down: with a purchase</T></>; };
/* Olist: one order, three items (an example) */
const Grain = ({ wide }: { wide?: boolean }) => <>
  {!wide && <><Box x={20} y={80} w={260} h={110} c="r" /><T x={150} y={145} c="b" end="middle">Order total</T></>}
  {seq(3).map(i => { const y = 20 + i * 82; return <g key={i}>
    {wide ? <><Box x={20} y={y} w={260} h={66} c="w" d={i * 160} /><T x={150} y={y + 43} c="b" end="middle">Order total</T><path d={`M280 ${y + 33}H560`} className="l" /></> : <Go d={`M280 135H420V${y + 33}H560`} at={i * 120} />}
    <Box x={560} y={y} w={320} h={66} d={i * 120 + 200} /><T x={720} y={y + 43} c="b inv" end="middle">Item {i + 1}</T></g>; })}
  <T x={20} y={276} c="s">Example: one order, three items</T>
</>;
/* Crypto: the same trade, twice */
const Once = () => <>
  {seq(9).map(i => { const dup = i === 3 || i === 6; return <g key={i}><rect x={20 + i * 96} y={30} width={82} height={74} className={dup ? "o dash pop" : "k pop"} style={{ animationDelay: `${i * 70}ms` }} /><T x={61 + i * 96} y={76} c={dup ? "b" : "b inv"} end="middle">{[1, 2, 3, 3, 4, 5, 5, 6, 7][i]}</T>{!dup && <Go d={`M${61 + i * 96} 104V178`} at={i * 70 + 200} />}{dup && <T x={61 + i * 96} y={132} c="s" end="middle">skipped</T>}</g>; })}
  <rect x={20} y={178} width={850} height={56} className="r pop" /><T x={445} y={215} c="b" end="middle">Seven trades stored, each once</T><T x={20} y={270} c="s">Example: trades 3 and 5 arrive twice</T>
</>;
const Locks = () => <>
  {seq(5).map(i => <g key={i}><rect x={20 + i * 174} y={30} width={154} height={74} className="o pop" style={{ animationDelay: `${i * 200}ms` }} /><rect x={56 + i * 174} y={42} width={82} height={50} className="k pop" style={{ animationDelay: `${i * 200 + 80}ms` }} /><T x={97 + i * 174} y={76} c="b inv" end="middle">{i + 1}</T><Go d={`M${97 + i * 174} 104V178`} at={i * 200 + 150} /><T x={20 + i * 174} y={136} c="s hm">begin</T><T x={174 + i * 174} y={136} c="s hm" end="end">commit</T></g>)}
  <rect x={20} y={178} width={850} height={56} className="k pop" /><T x={445} y={215} c="b inv" end="middle">The same rows, with a commit around each</T><T x={20} y={270} c="s">Example: every write waits for its own commit</T>
</>;
/* Chatflow: when the sender hears "saved" */
const Saved = ({ early }: { early?: boolean }) => <>
  <Box x={20} y={early ? 30 : 84} w={210} h={88} /><T x={125} y={early ? 84 : 138} c="b inv" end="middle">Message</T>
  {early ? <>
    <Go d="M230 74H350" at={150} /><Box x={350} y={30} w={230} h={88} d={250} /><T x={465} y={84} c="b inv" end="middle">Redis</T>
    <Go d="M580 74H670" c="l thick" at={450} /><Box x={670} y={30} w={210} h={88} c="r" d={650} /><T x={775} y={84} c="b inv" end="middle">Saved</T>
    <g className="fade"><path d="M465 118V168" className="l dash" /></g><rect x={351} y={169} width={228} height={76} className="o dash pop" style={{ animationDelay: "900ms" }} /><T x={465} y={217} c="b" end="middle">Copy</T>
    <T x={610} y={214} c="s">Copied after the reply</T>
  </> : <>
    {seq(3).map(i => { const y = 12 + i * 82, late = i === 2; return <g key={i}>
      {late ? <g className="fade"><path d={`M230 128H290V${y + 33}H350`} className="l dash" /></g> : <Go d={`M230 128H290V${y + 33}H350`} at={i * 120 + 150} />}
      {late ? <rect x={351} y={y + 1} width={228} height={64} className="o dash pop" /> : <Box x={350} y={y} w={230} h={66} d={i * 120 + 300} />}<T x={465} y={y + 43} c={`b ${late ? "" : "inv"}`} end="middle">Broker {i + 1}</T>
      {!late && <Go d={`M580 ${y + 33}H625V86H670`} at={i * 120 + 600} />}</g>; })}
    <Box x={670} y={42} w={210} h={88} c="r" d={850} /><T x={775} y={96} c="b" end="middle">Saved</T><T x={610} y={214} c="s">The third can be down</T>
  </>}
  <T x={20} y={276} c="s">{early ? "Redis Streams, by default" : "Kafka: the reply waits for at least two copies"}</T>
</>;
/* TripMate: names must resolve to a record that was fetched */
const Ids = ({ ask }: { ask?: boolean }) => <>
  {seq(4).map(i => { const y = 14 + i * 56, bad = i === 2; return <g key={i}>
    <Box x={20} y={y} w={300} h={44} c={ask ? "k" : bad ? "r" : "k"} d={i * 90} /><T x={170} y={y + 30} c={`b sm ${bad && !ask ? "" : "inv"}`} end="middle">{ask ? "A place name" : bad ? "Unknown id" : "Evidence id"}</T>
    {bad ? <g className="fade"><path d={`M320 ${y + 22}H440`} className="l dash" /><path d={`M446 ${y + 8}L474 ${y + 36}M474 ${y + 8}L446 ${y + 36}`} className="l thick" /></g> : <Go d={`M320 ${y + 22}H580`} at={i * 90 + 150} />}
    {bad ? <><rect x={581} y={y + 1} width={298} height={42} className="o dash" /><T x={730} y={y + 30} c="b sm" end="middle">Never fetched</T></> : <><Box x={580} y={y} w={300} h={44} c="k dim" d={i * 90 + 300} /><T x={730} y={y + 30} c="b sm" end="middle">Fetched record</T></>}</g>; })}
  <T x={20} y={266}>{ask ? "Printed anyway. It reads just like the others" : "One miss, and the page prints none of it"}</T>
</>;

const WAYS: [Way, Way][] = [
  [{ big: "Not|disclosed", cap: "The gap stays visible, so PNWER sees exactly where its members can fill in the rest.", draw: <Ore /> }, { big: "A good|guess", cap: "Legislators and industry read this dashboard. A plausible guess would be cited as fact.", draw: <Ore guess /> }],
  [{ big: "90 KB", cap: "covers every panel, from static files. There is no server behind the link to expire.", draw: <Files /> }, { big: "Link|expired", cap: "My Azure subscription closed mid-project. A dashboard with a server behind it goes down too.", draw: <Server /> }],
  [{ big: "A row|a year", cap: "2023 keeps 2023's facts. 18,326 providers moved state by 2024, and both addresses stay true.", draw: <Moved /> }, { big: "Past|erased", cap: "One current row per provider moves 2023's money to wherever they live in 2024.", draw: <Moved now /> }],
  [{ big: "Clean|once", cap: "Null and out-of-range trips are dropped at ingest, so every dbt model after reads the same clean trips.", draw: <Runs /> }, { big: "Filter|every run", cap: "Each dbt model re-reads the raw files and applies its own filters, so two models can disagree about which trips count.", draw: <Runs every /> }],
  [{ big: "+1.45 pts", cap: "cart reach in Black Friday week, on fully tracked days only. 95% CI +0.56 to +2.33.", draw: <Days /> }, { big: "+2.5 pts", cap: "My first published result. Its baseline included 11 days when most carts were never logged.", draw: <Days all /> }],
  [{ big: "Counted|once", cap: "Orders and items keep separate fact tables, so a total has one place to live. Sums stay right.", draw: <Grain /> }, { big: "Counted|3×", cap: "One wide table repeats the order on every item row, and every sum over it is wrong.", draw: <Grain wide /> }],
  [{ big: "Insert|or skip", cap: "The key already knows a repeat. Same end state as a transaction, at a fraction of the coordination.", draw: <Once /> }, { big: "Lock|it all", cap: "Exactly-once everywhere lands on the same rows and pays for coordination on every write.", draw: <Locks /> }],
  [{ big: "Copied,|then yes", cap: "At least two of three brokers hold the message before its sender hears \"saved\". None of 1,050,990 were lost.", draw: <Saved /> }, { big: "Yes,|then copied", cap: "Redis replies first. Its docs say a failover can still lose a confirmed write, even if you wait for copies.", draw: <Saved early /> }],
  [{ big: "Nothing|checked", cap: "One id the evidence doesn't hold replaces the whole answer. An honest blank beats an invented place.", draw: <Ids /> }, { big: "Sounds|right", cap: "Told to cite its sources, a model will still name a plausible restaurant nobody fetched.", draw: <Ids ask /> }],
];

export const TwoWays = ({ i, live, close }: { i: number; live: boolean; close: () => void }) => {
  const [other, setOther] = useState(false), q = PROJECTS[i], w = WAYS[i][other ? 1 : 0], d = q.decision;
  useEffect(() => { if (!live) { const t = setTimeout(() => setOther(false), 700); return () => clearTimeout(t); } }, [live]);
  const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
  return (
    <div className={`tw${other ? " bad" : ""}`}>
      <div className="tw-top"><span>{q.short}</span><button type="button" onClick={e => { e.stopPropagation(); close(); }}>Back to the result</button></div>
      <div className="tw-pick" role="group" aria-label="Run it either way">
        <button type="button" aria-pressed={!other} onClick={e => { e.stopPropagation(); setOther(false); }}><b className="nw-disp">My way</b><span>{cap(d.chose)}</span></button>
        <button type="button" aria-pressed={other} onClick={e => { e.stopPropagation(); setOther(true); }}><b className="nw-disp">The other way</b><span>{cap(d.over)}</span></button>
      </div>
      <div className="tw-run" key={`${i}${other}${live}`}>
        <div className="tw-say" aria-live="polite"><p className="nw-disp tw-big" style={{ fontSize: `min(${(33 / Math.max(3.6, Math.max(...w.big.split("|").map(x => x.length)) * 0.47)).toFixed(2)}cqw,${w.big.includes("|") ? 19 : 26}cqh)` }}>{w.big.split("|").map((x, k) => <span key={k}>{x} </span>)}</p><p className="tw-cap">{w.cap}</p></div>
        <svg viewBox="0 0 900 285" aria-hidden="true">{w.draw}</svg>
      </div>
      <p className="tw-why">{d.because}</p>
    </div>
  );
};
