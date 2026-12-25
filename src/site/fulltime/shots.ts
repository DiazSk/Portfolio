import type { End, Kick } from "./Flight";
/* The shots this visitor has taken, kept in their own browser. Nobody else sees them: the public guestbook needs a database first,
   and this file is the only thing that has to change when there is one. */
export type Shot = { k: Kick; end: End };
export const MAX = 200;
const KEY = "full-time-shots", ENDS = ["goal", "saved", "post", "wall", "wide"];
const nums = (a: unknown, n: number) => Array.isArray(a) && a.length === n && a.every(Number.isFinite);
const good = (s: Shot) => nums(s?.k?.p, 3) && nums(s.k.v, 3) && nums(s.k.w, 3) && Number.isFinite(s.k.seed) && ENDS.includes(s.end);
export const load = (): Shot[] => { try { const a = JSON.parse(localStorage.getItem(KEY) ?? "[]"); return Array.isArray(a) ? a.filter(good).slice(-MAX) : []; } catch { return []; } };
export const save = (s: Shot[]) => { try { localStorage.setItem(KEY, JSON.stringify(s.slice(-MAX))); } catch { /* storage is off or full: the shot still hangs until the page closes */ } };
