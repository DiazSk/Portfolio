import { useEffect, useState } from "react";
import { LISTENBRAINZ } from "./OffPassions";
import "./OffPlayer.css";

/* a turntable (after Carter Ogunsola's radio) that shows what Zaid is listening to: live from Spotify, with ListenBrainz for the last played and the week.
   Display only: the record spins and the needle sits on it while he is playing something right now. */
type Radio = {
  live: boolean;
  ago: string;
  title: string;
  artist: string;
  cover: string;
  top: string;
  plays: number;
};
/* reads need no key; 204 (stats not built yet) and 404 read as empty */
/* the site's own server function: Spotify's "currently playing", the moment it changes (null when unreachable) */
const SPOTIFY = () => fetch("/api/now-playing").then(r => r.ok ? r.json() : null).catch(() => null) as Promise<{ playing: boolean; title?: string; artist?: string; cover?: string } | null>;
const LB = (path: string) => fetch(`https://api.listenbrainz.org/1/${path}`).then(r => r.ok && r.status !== 204 ? r.json() : null);
const ago = (uts: number) => {
  const m = Math.max(1, Math.round((Date.now() / 1000 - uts) / 60));
  return m < 60 ? `${m}M AGO` : m < 1440 ? `${Math.round(m / 60)}H AGO` : `${Math.round(m / 1440)}D AGO`;
};
type Listen = {
  listened_at?: number;
  track_metadata: {
    track_name: string;
    artist_name: string;
    mbid_mapping?: { caa_release_mbid?: string };
  };
};
const useRadio = () => {
  const [r, setR] = useState<Radio | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let dead = false;
    const pull = async () => {
      try {
        const u = encodeURIComponent(LISTENBRAINZ.user);
        const week = Math.floor(Date.now() / 1000) - 7 * 86400;
        /* ponytail: the week's count is capped at 1000 listens per request */
        const [sp, now, rec, top, wk] = await Promise.all([SPOTIFY(), LB(`user/${u}/playing-now`), LB(`user/${u}/listens?count=1`), LB(`stats/user/${u}/artists?range=week&count=1`), LB(`user/${u}/listens?count=1000&min_ts=${week}`)]);
        const live: Listen | undefined = now?.payload?.listens?.[0];
        const tr: Listen | undefined = live ?? rec?.payload?.listens?.[0];
        if (dead) return;
        if (!tr && !sp?.playing) {
          setFailed(true);
          return;
        }
        const m: Listen["track_metadata"] = tr?.track_metadata ?? { track_name: "", artist_name: "" }, cover = m.mbid_mapping?.caa_release_mbid;
        const on = sp?.playing ? sp : null; /* Spotify, when it says something is on, wins over ListenBrainz */
        setR({
          live: !!on || !!live,
          ago: on ? "NOW" : tr?.listened_at ? ago(tr.listened_at) : "NOW",
          title: on?.title ?? m.track_name,
          artist: on?.artist ?? m.artist_name,
          cover: on?.cover ?? (cover ? `https://coverartarchive.org/release/${cover}/front-250` : ""),
          top: top?.payload?.artists?.[0]?.artist_name ?? "",
          plays: Number(wk?.payload?.count ?? 0)
        });
        setFailed(false);
      } catch {
        if (!dead) setFailed(true);
      }
    };
    pull();
    const id = setInterval(pull, 20000); /* the server caches Spotify for 20 s */
    return () => {
      dead = true;
      clearInterval(id);
    };
  }, []);
  return {
    r,
    failed
  };
};
export const OffPlayer = () => {
  const {
    r,
    failed
  } = useRadio();
  const on = !!r?.live;
  return <div className="mp">
      <div className={`tt${on ? " on" : ""}`} role="img" aria-label={r ? `${on ? "Listening now" : `Last played ${r.ago.toLowerCase()}`}: ${r.title} by ${r.artist}` : "Turntable"}>
        <div className="tt-deck">
          {[0, 1, 2, 3].map(i => <i key={i} className={`tt-screw sc${i}`} aria-hidden="true" />)}
          <div className="tt-platter">
            <span className="tt-disc" style={r?.cover ? {
            backgroundImage: `url("${r.cover}")`
          } : undefined}>
              <span className="tt-grooves" />
              <span className="tt-label"><i /></span>
            </span>
            <span className="tt-sheen" aria-hidden="true" />
          </div>
          <div className="tt-arm" aria-hidden="true"><i className="tt-base" /><i className="tt-rod" /><i className="tt-head" /></div>
          <span className="tt-speed" aria-hidden="true">33⅓</span>
        </div>
        <div className="tt-info">
          <div className="tt-now">
            <p className="tt-row">
              <span>RADIO::<b>{on ? "ON-AIR" : "OFF-AIR"}</b></span>
              <span className="tt-live"><i />{r ? on ? "NOW" : r.ago : failed ? "—" : "TUNING"}</span>
            </p>
            <b className="tt-title">{r?.title ?? "Nothing on yet"}</b>
            <span className="tt-sub">{r ? r.artist : "Waiting for the next record"}</span>
          </div>
          <div className="tt-side">
            <p><span>ROTATION::</span><b>{r?.top || "—"}</b></p>
            <p><span>7 DAYS::</span><b>{r ? `${r.plays.toLocaleString()} PLAYS` : "—"}</b></p>
          </div>
        </div>
      </div>
      <aside className="mp-side">
        <small>On the deck</small>
        <b>{on ? "Listening now." : "Off air."}</b>
        <span>Live from my Spotify. When the record spins, I'm listening right now.</span>
      </aside>
    </div>;
};