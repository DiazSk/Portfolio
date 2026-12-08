/* node --test api/now-playing.test.mjs */
import test from "node:test";
import assert from "node:assert/strict";
import { shape } from "./now-playing.js";

const track = {
  is_playing: true,
  currently_playing_type: "track",
  item: {
    name: "AURA",
    artists: [{ name: "Ogryzek" }, { name: "Guest" }],
    album: { images: [{ url: "big", width: 640 }, { url: "mid", width: 300 }, { url: "small", width: 64 }] },
    external_urls: { spotify: "https://open.spotify.com/track/x" },
  },
};

test("a playing track gives title, joined artists, the smallest cover ≥ 250 px and its link", () => {
  assert.deepEqual(shape(track), { playing: true, title: "AURA", artist: "Ogryzek, Guest", cover: "mid", url: "https://open.spotify.com/track/x" });
});

test("paused, an ad, an episode or no answer is not playing", () => {
  assert.deepEqual(shape({ ...track, is_playing: false }), { playing: false });
  assert.deepEqual(shape({ ...track, currently_playing_type: "ad" }), { playing: false });
  assert.deepEqual(shape({ ...track, currently_playing_type: "episode" }), { playing: false });
  assert.deepEqual(shape(null), { playing: false });
});

test("the handler trades the refresh token, then answers what is playing; with no keys it says not playing", async () => {
  const { default: handler } = await import("./now-playing.js");
  const res = () => { const o = { headers: {} }; o.setHeader = (k, v) => (o.headers[k] = v); o.status = (c) => ((o.code = c), o); o.json = (b) => (o.body = b); return o; };
  const real = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url) => {
    calls.push(String(url));
    return String(url).includes("accounts.spotify.com")
      ? { ok: true, status: 200, json: async () => ({ access_token: "a", expires_in: 3600 }) }
      : { ok: true, status: 200, json: async () => track };
  };
  try {
    const off = res();
    await handler({}, off);
    assert.deepEqual(off.body, { playing: false });
    Object.assign(process.env, { SPOTIFY_CLIENT_ID: "i", SPOTIFY_CLIENT_SECRET: "s", SPOTIFY_REFRESH_TOKEN: "r" });
    const on = res();
    await handler({}, on);
    assert.equal(on.body.title, "AURA");
    assert.match(on.headers["Cache-Control"], /s-maxage=20/);
    assert.ok(calls.some((c) => c.includes("currently-playing")));
  } finally {
    globalThis.fetch = real;
  }
});
