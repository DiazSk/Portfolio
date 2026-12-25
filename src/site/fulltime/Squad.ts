import { BODY, MOVE } from "./Body";
import type { Look, Pack } from "./Human";
/* Who is on the pitch. Faces, skin and cloth are photographs from the Microsoft Rocketbox library (MIT License, Copyright (c) 2020 Microsoft); the kit is repainted, with no badge and no sponsor.
   Nobody here is a likeness of a real player. Man 0 takes the kick, 1 to 5 stand in the wall, 6 keeps goal. */
export const PACK: Pack = { body: BODY, move: MOVE, kitN: "/assets/site/88d329ca96cc0636f3293db175f5ef812b9828f23d82d915e785e12f5227cdd4.webp", skins: ["/assets/site/9883834ddb1dc834b29a156cdd8e86a4d456e494329cb8344b185185f646fe89.webp", "/assets/site/229343ad4befe0b3ff9d2ded63d2914cd6b2214ced7f1866dc90649102f7b107.webp", "/assets/site/66480bef048b7e2052d8f71c3ba266e061a773f61f82634211da56be422246fe.webp", "/assets/site/50e66f71bc5e509926d6ff1a0c2c99160d943ef4c701daa40a9a5a44cf74f9e0.webp", "/assets/site/1765b81e4ce8f12e1fe12a8cee0d6f484a807035e947e9332cb8944571d3d47e.webp", "/assets/site/0881d5a3fbfdb93aa3cd9dadb2113fbb918ee60a79ebf99c91db1e8cdc4e9c4a.webp", "/assets/site/19af2a2f4ded6f08248110eb9a20b95d7c467b224c02f483880560a188d988af.webp"], bumps: ["/assets/site/cbfeb2aed9124ee6cc245cf276d63d0515e221cd46402edb5de4ed800c76bbe5.webp", "/assets/site/2a3e4196b4e0de608366eff4bc5873db2e610ab1c8e30672e66ac584f23ca7d8.webp", "/assets/site/782c25099622638ae59d04438eda342ddc8b2eac45527f2e3512f0c25eaef7f4.webp", "/assets/site/04bcc32e7b076c4661bfa168ed4c10b6f1d6782ed813a8add7026c5f07d9b8b8.webp", "/assets/site/42726b8e5b471a3371faaa261eeb1956dc693a048a2c357247dc174187c61912.webp", "/assets/site/d9802e9d3f466babedf16f3a4f6c7a0177db210fc59ab24b5d675ba2464c61b2.webp", "/assets/site/e44eaf5962adfccf571e0ee02f726a886c37199a470852ddb56e029dba395af4.webp"], cards: ["/assets/site/4e118ef1a95812a2cbc2d1ce4801cfdae0646ea7f2051e385cbada8518ba3b3f.webp", "/assets/site/0abc8e3af735d8677360015806cfa38dd3c7b285dd2b8bea448a3134167776a1.webp", "/assets/site/c2308c466082055e2c9681d939b89bdadb182a4b18f3c47adb6121df39a88a49.webp"] };
const RED = "/assets/site/645f26aa3eaf866c135cfc9454994b9a83c3b03358e75cb6b6f844be03926d9a.webp", PALE = "/assets/site/e934decd2a9476bba858b810d9bc8c1a0aed02d581aa2549c2f2a9b87049b5b0.webp", DARK = "/assets/site/c174c494b20aa95b7444302ad991404d9fa629ba78159890352dd513d17f1973.webp";
export const LOOKS: Look[] = [
  { kit: RED, tone: [1.011, 0.834, 0.636], no: 0 },
  { kit: PALE, tone: [1.188, 1.2, 1.162], no: 1 },
  { kit: PALE, tone: [1.011, 1.0, 0.667], no: 2 },
  { kit: PALE, tone: [0.114, 0.072, 0.039], no: 3 },
  { kit: PALE, tone: [0.703, 0.685, 0.563], no: 4 },
  { kit: PALE, tone: [0.426, 0.423, 0.327], no: 5 },
  { kit: DARK, tone: [0.259, 0.188, 0.086], no: 6, keeper: true },
];
export const EVERY = [PACK.kitN, ...PACK.skins, ...PACK.bumps, ...PACK.cards, RED, PALE, DARK];
