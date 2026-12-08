/*
 * What Zaid is playing on Spotify right now, for the Off the clock turntable.
 *
 * Spotify only says what is playing to the account's own token, so this runs on
 * the server: it trades the long-lived refresh token for a short access token and
 * asks Spotify's "currently playing". The three secrets live in the Vercel project
 * (and .env.local for `vercel dev`), never in the browser:
 *   SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, SPOTIFY_REFRESH_TOKEN
 * Get the refresh token once with `node --env-file=.env.local scripts/spotify-token.mjs`.
 * Spotify ends it 180 days after you approve the app; run the script again then.
 *
 * Answers { playing: false } when nothing is on (or anything fails), so the
 * turntable falls back to ListenBrainz's last played track.
 */
let token = { value: "", until: 0 };

const accessToken = async () => {
  if (token.value && Date.now() < token.until) return token.value;
  const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret, SPOTIFY_REFRESH_TOKEN: refresh } = process.env;
  if (!id || !secret || !refresh) throw new Error("Spotify env vars missing");
  const r = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: refresh }),
  });
  if (!r.ok) throw new Error(`token ${r.status}`);
  const j = await r.json();
  token = { value: j.access_token, until: Date.now() + (j.expires_in - 60) * 1000 };
  return token.value;
};

/* Spotify's answer → the turntable's shape. Only tracks count: ads, episodes and pauses are "not playing". */
export const shape = (j) => {
  const t = j?.item;
  if (!j?.is_playing || j.currently_playing_type !== "track" || !t) return { playing: false };
  const img = [...(t.album?.images ?? [])].sort((a, b) => (a.width ?? 0) - (b.width ?? 0)).find((i) => (i.width ?? 0) >= 250) ?? t.album?.images?.[0];
  return {
    playing: true,
    title: t.name,
    artist: (t.artists ?? []).map((a) => a.name).join(", "),
    cover: img?.url ?? "",
    url: t.external_urls?.spotify ?? "",
  };
};

export default async function handler(req, res) {
  /* the CDN answers repeat visitors for 20 s, so Spotify sees a few calls a minute at most */
  res.setHeader("Cache-Control", "public, s-maxage=20, stale-while-revalidate=10");
  try {
    const r = await fetch("https://api.spotify.com/v1/me/player/currently-playing", {
      headers: { Authorization: `Bearer ${await accessToken()}` },
    });
    if (r.status === 401) token = { value: "", until: 0 };
    res.status(200).json(r.status === 200 ? shape(await r.json()) : { playing: false });
  } catch {
    res.status(200).json({ playing: false });
  }
}
