/*
 * One-time: get the Spotify refresh token for api/now-playing.js.
 *
 *   1. In the Spotify app's settings, add the redirect URI  http://127.0.0.1:8888/callback
 *   2. Put SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env.local
 *   3. node --env-file=.env.local scripts/spotify-token.mjs
 *   4. Open the link it prints, approve, and copy the refresh token it prints into
 *      SPOTIFY_REFRESH_TOKEN (in .env.local and the Vercel project).
 *
 * Runs only on your machine and only asks to read what you're playing.
 */
import { createServer } from "node:http";
import { randomBytes } from "node:crypto";

const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret } = process.env;
if (!id || !secret) {
  console.error("Set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env.local first.");
  process.exit(1);
}
const redirect = "http://127.0.0.1:8888/callback";
const state = randomBytes(12).toString("hex");

const server = createServer(async (req, res) => {
  const url = new URL(req.url, redirect);
  if (url.pathname !== "/callback") return res.writeHead(404).end();
  const code = url.searchParams.get("code");
  if (url.searchParams.get("state") !== state || !code) return res.writeHead(400).end("Denied or state mismatch. Run the script again.");
  const r = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: { Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: redirect }),
  });
  const j = await r.json();
  if (!j.refresh_token) {
    res.writeHead(500).end("Spotify gave no refresh token; see the terminal.");
    console.error(j);
  } else {
    res.end("Done. Go back to the terminal.");
    console.log(`\nSPOTIFY_REFRESH_TOKEN=${j.refresh_token}\n`);
  }
  server.close();
});

server.listen(8888, "127.0.0.1", () => {
  const auth = new URL("https://accounts.spotify.com/authorize");
  auth.search = new URLSearchParams({ client_id: id, response_type: "code", redirect_uri: redirect, scope: "user-read-currently-playing", state });
  console.log(`Open this link and approve:\n\n${auth}\n`);
});
