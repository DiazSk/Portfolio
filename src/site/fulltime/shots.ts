import { BR, type End, type Kick } from "./Flight";
/* The shots that hang over the pitch. This visitor's own are kept in their browser, so the game works with no server at all;
   api/shots.js keeps everybody's, and when it answers, theirs join in. */
export type Shot = { k: Kick; end: End; id?: number; them?: boolean };
export type Wall = { total: number; goals: number; shots: Shot[] };
/* own shots kept, and how many the picture can hold in all */
export const MAX = 200, ALL = 600;
const KEY = "full-time-shots", ENDS = ["goal", "saved", "post", "wall", "wide"], API = "/api/shots";
const nums = (a: unknown, n: number) => Array.isArray(a) && a.length === n && a.every(Number.isFinite);
const good = (s: Shot) => nums(s?.k?.p, 3) && nums(s.k.v, 3) && nums(s.k.w, 3) && Number.isFinite(s.k.seed) && ENDS.includes(s.end);
export const load = (): Shot[] => { try { const a = JSON.parse(localStorage.getItem(KEY) ?? "[]"); return Array.isArray(a) ? a.filter(good).slice(-MAX) : []; } catch { return []; } };
export const save = (s: Shot[]) => { try { localStorage.setItem(KEY, JSON.stringify(s.slice(-MAX))); } catch { /* storage is off or full: the shot still hangs until the page closes */ } };
const ask = async (init?: RequestInit) => { try { const r = await fetch(API, { ...init, signal: AbortSignal.timeout(9000) }); return r.ok ? await r.json() : null; } catch { return null; } };
/* everybody's, minus the ones this visitor already has. null: no guestbook today */
export const everyone = async (): Promise<Wall | null> => {
  const j = await ask(); if (!Number.isFinite(j?.total) || !Array.isArray(j.shots)) return null; const own = new Set(load().map(s => s.id));
  return { total: j.total, goals: Number(j.goals) || 0, shots: (j.shots as (number | string)[][]).map(([id, x, z, vx, vy, vz, wx, wy, wz, seed, end]) => ({ id, k: { p: [x, BR, z], v: [vx, vy, vz], w: [wx, wy, wz], seed }, end, them: true }) as Shot).filter(s => good(s) && !own.has(s.id)) };
};
export const share = (s: Shot): Promise<{ id: number; total: number } | null> => ask({ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kick: [s.k.p[0], s.k.p[2], ...s.k.v, ...s.k.w, s.k.seed], result: s.end }) });
