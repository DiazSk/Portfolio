/*
 * The Full Time guestbook: every free kick a visitor takes, kept so the next one sees it in the air.
 *
 * Storage is Neon (Postgres), connected from the Vercel project's Storage tab, which sets DATABASE_URL. Nothing else to set up:
 * the table is made on first use. With no DATABASE_URL this answers 503 and the game carries on with the visitor's own shots.
 *
 *   GET  → { total, goals, shots: [[id, x, z, vx, vy, vz, wx, wy, wz, seed, result], …] }, newest first
 *   POST { kick: [x, z, vx, vy, vz, wx, wy, wz, seed], result } → { id, total }
 *
 * A shot is nine numbers inside the limits of a real kick and one of five words, so there is nothing rude to check.
 * No names and no addresses: the sender is a one-way hash that changes daily, used only for the limit and wiped after a day.
 */
import { createHash } from "node:crypto";
import { neon } from "@neondatabase/serverless";

const RESULTS = ["goal", "saved", "post", "wall", "wide"];
/*              x          z         vx         vy         vz         wx           wy           wz           seed */
const RANGE = [[-12, 12], [14, 42], [-30, 30], [-2, 25], [-45, -5], [-120, 120], [-120, 120], [-120, 120], [0, 1e6]];
const SHOWN = 400, PER_TEN_MINUTES = 30;

/* ponytail: the result is taken on trust. Forging one only flatters the score; fly the kick again here if that ever matters */
export const valid = (b) =>
  Array.isArray(b?.kick) && b.kick.length === RANGE.length && RESULTS.includes(b.result) &&
  b.kick.every((n, i) => Number.isFinite(n) && n >= RANGE[i][0] && n <= RANGE[i][1]) && Number.isInteger(b.kick[8]);

const TABLE = `create table if not exists free_kicks (
  id bigint generated always as identity primary key,
  kick double precision[] not null, result text not null, at timestamptz not null default now(), who text)`;

const READ = `select json_build_object('total', count(*), 'goals', count(*) filter (where result = 'goal'), 'shots', (
  select coalesce(json_agg(to_jsonb(array[s.id]) || to_jsonb(s.kick) || to_jsonb(s.result) order by s.id desc), '[]')
  from (select * from free_kicks order by id desc limit ${SHOWN}) s)) as r from free_kicks`;

const ADD = `with forget as (update free_kicks set who = null where who is not null and at < now() - interval '1 day'),
  added as (insert into free_kicks (kick, result, who) select $1::double precision[], $2::text, $3::text
    where (select count(*) from free_kicks where who = $3::text and at > now() - interval '10 minutes') < ${PER_TEN_MINUTES} returning id)
  select json_build_object('id', (select id from added), 'total', (select count(*) from free_kicks) + (select count(*) from added)) as r`;

const run = async (query, args = []) => {
  const sql = neon(process.env.DATABASE_URL);
  const go = async () => (await sql.query(query, args))[0].r;
  try {
    return await go();
  } catch (e) {
    if (e.code !== "42P01") throw e; /* no table yet: this is the first visit ever */
    await sql.query(TABLE);
    return go();
  }
};

const sender = (req) => {
  const ip = req.headers["x-real-ip"] ?? String(req.headers["x-forwarded-for"] ?? "").split(",")[0];
  return createHash("sha256").update(`${process.env.DATABASE_URL} ${new Date().toISOString().slice(0, 10)} ${ip}`).digest("hex").slice(0, 24);
};

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET" && req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!process.env.DATABASE_URL) return res.status(503).json({ error: "No database yet" });
  try {
    if (req.method === "GET") {
      const wall = await run(READ);
      /* the CDN answers for a while, so a busy day wakes the database a few times a minute at most */
      res.setHeader("Cache-Control", "public, s-maxage=20, stale-while-revalidate=300");
      return res.status(200).json(wall);
    }
    const b = req.body;
    if (!valid(b)) return res.status(400).json({ error: "That is not a free kick" });
    const r = await run(ADD, [b.kick.map((n) => Math.round(n * 1e4) / 1e4), b.result, sender(req)]);
    return r.id === null ? res.status(429).json({ error: "Take a breather" }) : res.status(201).json(r);
  } catch (e) {
    console.error("shots:", e);
    return res.status(500).json({ error: "Could not reach the guestbook" });
  }
}
