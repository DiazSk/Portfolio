# Zaid Shaikh — Portfolio

Portfolio site for Zaid Shaikh, a data engineer in Seattle who also builds AI products. Nine systems, eight of them in public repositories, each with the number that decided it.

**Live:** [zaid-data.vercel.app](https://zaid-data.vercel.app)

## About

MS Computer Science at Northeastern University (Khoury College, Seattle), graduating December 2026. The site exists to answer the question a reader arrives with ("is this person real, and at what level?") in a single sitting, usually on a phone.

Every measured number on the site is carried against the design it replaced, because a number on its own is a claim and a number against a baseline is evidence.

## Projects

| Project | Category | Measured |
|---|---|---|
| PNWER Critical Minerals Supply Chain Dashboard | Analytics Engineering | 34 cross-border routes, 74 transport legs, 24 of 32 producing mines |
| Medicare Reimbursement Gap Analyzer | Data Engineering | 48.5M records, 2020 to 2024; 25 data checks, 358 automated tests |
| truthtable: Testing AI Data Agents | Data Engineering + AI | 60% to 77% right for a local 8B model after 650 words of notes, one run; 1,960 graded answers published |
| NYC Taxi Data Lakehouse | Data Engineering | Glue PySpark ingest, Airflow schedule, dbt staging view + 3 tested marts |
| E-commerce Funnel Lakehouse | Analytics Engineering | +1.45 pp cart reach in Black Friday week, 95% CI +0.56 to +2.33; 410.3M events |
| E-Commerce Data Warehouse (Olist) | Analytics Engineering | ~1.59M rows from 14 sources; star schema with 2 fact tables and a bridge |
| Real-Time Cryptocurrency Market Analyzer | Systems Engineering | 8 of 8 injected failures recovered without help; 0 of 26,063 trades missing after automatic repair |
| Chatflow Messaging System | Backend SWE | 0 of 1,050,990 confirmed messages lost across 109 test runs, 104 with an injected failure |
| TripMate | Systems Engineering | 41 s median story latency, from 108 s; every model call traced |

Three of them can be used, not just read about:

- The Medicare analyzer has a [live dashboard](https://diazsk.github.io/medicare-reimbursement-gap-analyzer/): DuckDB compiled to WebAssembly over summary tables of the latest year (9.78M records), so anyone can run SQL in the browser with no backend and nothing that can expire.
- The funnel lakehouse has [its own dashboard](https://diazsk.github.io/ecommerce-funnel-lakehouse/), whose explorer can put the days with faulty tracking back in and show how the first published result went wrong.
- The PNWER work is published as the Pacific NorthWest Economic Region's [public dashboard](https://public.tableau.com/app/profile/steven.myers6253/viz/PNWER_Critical_Minerals_2026/Home). It is client work, so it has no public repository.

## How the site is built

- **React 19 + Vite 7.** One page, rendered client-side from `src/site/`.
- **Plain CSS per section** (`src/site/*.css`), with the shared tokens and every phone correction in `src/site/Unified.css`. Tailwind CSS 4 supplies only the reset.
- **One scroll engine:** [Lenis](https://github.com/darkroomengineering/lenis) in `src/site/Scroll.ts`, shaped by `glide-physics.js` so fast wheel flicks are held to a medium pace. Touch, keys and the scrollbar stay native.
- **Self-hosted fonts:** Archivo, Instrument Serif and Martian Mono (all SIL OFL), in `src/fonts/`.
- **Vercel** hosts it. `vercel.json` holds the `/resume` short link, long-lived caching for content-hashed files, and the security headers.

Two serverless functions live in `api/`:

- `api/now-playing.js` tells the Off the clock turntable what Zaid is playing on Spotify right now. ListenBrainz supplies the last played track and the week.
- `api/contact.js` sends a single notification email through Resend. **Nothing on the site calls it yet**: Contact is copy-email, `mailto:` and links. It is kept for a planned contact form, which first needs rate limiting and a verified sending domain (see PRODUCT.md).

## Quick start

Node 20.19+ (Vite 7's floor).

```bash
git clone https://github.com/DiazSk/Portfolio.git
cd Portfolio
npm install
npm run dev
```

## Scripts

```bash
npm run dev      # Vite dev server on localhost:5173
npm run build    # production build (the site and its 404 page)
npm run preview  # serve the production build
npm run lint     # ESLint across the repo's JavaScript, including api/
```

```bash
node --test src/site/glide-physics.test.mjs api/*.test.mjs   # scroll physics, contact handler, now-playing shape
```

- Front end only: `npm run dev`
- Front end plus API routes: `npx vercel dev`

## Environment variables

`.env.local`, for the serverless functions only. The front end needs none.

```bash
# api/now-playing.js
SPOTIFY_CLIENT_ID=...
SPOTIFY_CLIENT_SECRET=...
SPOTIFY_REFRESH_TOKEN=...   # once: node --env-file=.env.local scripts/spotify-token.mjs

# api/contact.js
RESEND_API_KEY=...
CONTACT_TO=where_contact_notifications_should_land
```

Without the Spotify variables the turntable falls back to ListenBrainz alone. `CONTACT_TO` is optional; it exists because Resend's sandbox sender delivers only to the address the Resend account is registered under.

## Structure

```
Portfolio/
├── api/
│   ├── now-playing.js        # Spotify "currently playing" for the turntable
│   ├── contact.js            # Resend notification handler (not called yet)
│   └── *.test.mjs            # node --test, no dependencies
├── src/
│   ├── site/                 # the whole page, one file pair per section
│   │   ├── PortfolioUnified.tsx   # section order
│   │   ├── W1Data.ts              # projects: the content source of truth
│   │   ├── KitData.ts             # the 23 tools and the builds they went into
│   │   ├── fulltime/              # the free kick: 3D, physics and sound, loaded only when a visitor gets near
│   │   ├── OffPassions.ts         # life off the clock, in Zaid's own words only
│   │   └── Unified.css            # shared tokens and phone corrections
│   ├── fonts/                # self-hosted woff2 files
│   └── index.css             # reset and @font-face
├── public/                   # images, the résumé PDF, og.jpg, robots.txt, sitemap.xml
├── scripts/spotify-token.mjs # one-time Spotify refresh token
├── 404.html                  # the page for any address that doesn't exist
├── DESIGN.md                 # the visual system
├── PRODUCT.md                # product truth: what may and may not be claimed
└── index.html                # meta, Open Graph and structured data
```

## Credits

The footballers and the crowd in the free kick are built from the [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) avatar library (MIT License, Copyright (c) 2020 Microsoft). Their movement comes from the Carnegie Mellon University motion capture database.

## Editing content

The data files in `src/site/` are the source of truth: `W1Data.ts` for projects, `ProofPositions.tsx` for the four Measured positions, `KitData.ts` for the tools, `ROWS` in `Beyond.tsx` for the second track and `OffPassions.ts` for life off the clock.

**Read [PRODUCT.md](PRODUCT.md) and [DESIGN.md](DESIGN.md) before changing anything user-facing.** PRODUCT.md records what may and may not be claimed on this site, including several figures that were retracted and must not return. DESIGN.md records the visual system and the reasoning behind each rule.

## License

[MIT](LICENSE).

## Contact

- **Email:** zaid07sk@gmail.com
- **LinkedIn:** [zaidshaikhengineer](https://www.linkedin.com/in/zaidshaikhengineer/)
- **GitHub:** [DiazSk](https://github.com/DiazSk)
