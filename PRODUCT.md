# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

**Primary: technical hiring managers and engineers** evaluating Zaid Shaikh for Data Engineering roles (full-time from December 2026, on graduation). They arrive from a résumé, LinkedIn, or a GitHub link, already skeptical, and are looking for evidence of architectural judgment — not just tool familiarity. They will click through to source code.

**Secondary: non-technical recruiters and sourcers** doing a 5–10 second skim to confirm role fit, location, and availability before passing the profile on. They cannot evaluate architecture and need an outcome and a number they can repeat to someone else.

These two audiences actively distrust content optimized for the other, and both land on the same page. Every surface has to serve the skim and the scrutiny without making either dig through the other's material.

## Product Purpose

A personal portfolio site that converts a cold link into a real conversation about a Data Engineering role. The live ask is **full-time from December 2026**; the Summer/Fall 2026 internship window has closed and must not reappear in copy. Success is a recruiter or hiring manager reaching out, or a technical reader spending long enough to open a repo. It is not a résumé mirror and not a blog; the résumé data is the substrate, the site is the argument.

## Positioning

**Data Engineer first.** When Data Engineering and Backend SWE evaluation criteria conflict, the site resolves in favor of Data Engineering: pipelines, lakehouses, orchestration, and data modeling lead. Backend and distributed-systems work (Chatflow, Crypto Analyzer) stays on the site as supporting evidence of systems depth at scale — it is never the lead claim.

**Second track (2026-11-25): AI, product and design engineering.** Zaid also builds and designs products with Claude Code, Figma and MagicPath, and wants offers in those fields too, so it is a first-class chapter (03 Beyond the pipeline), not a passion. The rule is his: *the only proof is the projects.* A role is claimed only where a project proves it: AI / LLM engineering (TripMate), product engineering (Chatflow, TripMate), design engineering (this site, still in progress), and UI/UX and product design (Kitchen, still in progress, with its case on the page). Data Engineering still leads: the section opens inside the pipe, on the five data builds and the line "Data engineering is the job I'm going for first."

The differentiating claim is **decision quality, not tool inventory**. Hundreds of candidates list Airflow, Kafka, dbt, and Terraform. The defensible position is showing *why* an architecture was chosen — exactly-once semantics under network partition, dual-path storage (Redis hot path vs. TimescaleDB time-series), Medallion layering driven by 14 conflicting source schemas. The claim a neighboring candidate cannot copy: measured throughput and latency numbers attached to a reader-inspectable repo and a stated trade-off.

## Operating Context

- Read in a single sitting, usually once, often on a phone between other candidate tabs.
- Reached from a résumé PDF, a LinkedIn profile, or a GitHub profile link — the reader arrives with partial context and a specific question ("is this person real, and at what level?").
- Deployed on Vercel at `zaid-data.vercel.app` — confirmed by Zaid on 2026-09-18, closing the open domain question. The README previously carried `zaidshaikh.dev` under its own "update with your actual domain" placeholder note.
- The reader's next action is either opening a GitHub repo in a new tab or copying the email address.

## Capabilities and Constraints

**Current surfaces:** a single page in `src/site/`, ported 2026-11-25 from the MagicPath canvas design "Portfolio · Unified": The Darkroom (hero and 01 Measured in one shot of seven stops, with the Slice menu) → 02 Work (nine results first + the kit) → 03 Beyond the pipeline → 04 Off the clock (its last page is Full Time, the free kick) → 05 Contact. There is no About section; the story lives in Off the clock's first panel.

**Content source of truth:** the data files in `src/site/`: `W1Data.ts` (projects), `ProofKit.ts` and `ProofPositions.tsx` (the four Measured positions), `KitData.ts` (the 23 tools), `OffPassions.ts` (life off the clock, in Zaid's own words only), and `ROLES` and `KITCHEN` in `Beyond.tsx` (the second track). `src/constants/resumeData.js` was retired with the old sections; it remains in git history.

The measurement rows state each number against the baseline it beat, and every figure is lifted from the decision logs in resumeData: ~2,000 msg/s at 100-row batches vs ~10,000 at 5,000-row batches, the 90 KB payload that draws every panel vs the 56 MB of detail read in slices. **Retracted 2026-11-23:** "42x the design it replaced" and its "~500 msg/s write-through" baseline. A search of every Chatflow repo, branch and course document found no write-through run, so the baseline was never measured. The replacement is the batch-size experiment in the CS6650 A4 submission, copied into chatflow's ARCHITECTURE.md so it is public. Do not reinstate 42x. The batch-size experiment describes v1 and left the site on 2026-12-26 with it. One figure is derived rather than quoted: the experience section's "120M+ records", a deliberately conservative floor under the sum of the per-project counts (410.3M + 48.5M + 2.8M + 1.6M + 1M ≈ 464M since the Medicare and Funnel rebuilds of 2026-12-25; it was about 125M when the line was written).

**truthtable, added 2026-12-25:** the card leads with 60% to 77% (Qwen3 8B, one run). Its rows never go into the 120M+ sum: they are the CMS 2023 and 2024 files Medicare already counts. Don't write "proves", "human-verified" or "hand-labeled". Claude drafted the questions, answer key and failure labels, so if Claude Code's 97% ever appears, that disclosure sits next to it.

**Open decision: "120M+".** That derived floor is now rendered as a giant metric in 01 Measured and in the menu caption. Keep it, relabel it, or replace it with a measured per-project number: Zaid's call.

**Contact:** a letter the visitor can fill in (their name and company, optional), fold and throw; it lands on copy-email, a `mailto:` already started with what they typed, the same letter in Gmail (computers only, where a mail app may be missing), a résumé download, LinkedIn and GitHub. Nothing they type is stored or sent by the site. The résumé PDF is live at `/Zaid-Shaikh-Resume.pdf` (the public copy, without the phone number), with `/resume` as a short link. **A real contact form is a planned capability** and should re-wire to the existing Resend handler at `api/contact.js`.

The handler was rebuilt on 2026-09-19 and is dormant but correct: one notification email to Zaid, in the site's design system, with every field escaped before it reaches the HTML. **The auto-reply to the visitor was deleted, not restyled.** It was sent to whatever address the caller supplied, which made this public endpoint an open relay for mailing strangers from the site's domain; it repeated the "80GB" figure retracted on 2026-09-17; and it promised response times ("Job Opportunities: Within 24 hours") that nothing backs. Do not reintroduce an auto-reply without solving the relay first.

**Prerequisite before the form ships: rate limiting.** The endpoint sends mail on demand with no throttle. Serverless has no shared memory, so this needs a store (Upstash, Vercel KV) rather than an in-process counter. With the auto-reply gone the residual risk is inbox spam to Zaid rather than abuse aimed at third parties, which is why it is a prerequisite and not an emergency. **Second prerequisite: a verified sending domain.** The sender is Resend's sandbox address `onboarding@resend.dev`, which delivers *only* to the address the Resend account is registered under — and that is not `shaikh.zaid@northeastern.edu`. Tested with a live key on 2026-09-19: sending to the published address returns `403 — "You can only send testing emails to your own email address"`. So the handler cannot reach the address the site advertises until a domain is verified at `resend.com/domains` and `FROM` is changed to it. Until then `CONTACT_TO` (an env var, set in `.env.local` and Vercel, absent from this public repo) redirects delivery to an address that works. A Vercel `.vercel.app` subdomain cannot be verified — this needs a domain whose DNS Zaid controls.

**Retired permanently:** the AI Resume Chat. `api/chat.js` has been deleted (2026-09-16): it imported both a deleted `src/lib/buildSystemPrompt.js` and an `openai` package that was never in `package.json`, so it would have failed the Vercel function build. It is not coming back in any form, including a reframed "architecture explorer." Do not reintroduce a conversational AI surface to this site.

**Also retired (prior redesign):** the dark space theme, 3D astronaut, orbiting tech cards, and animated flip words. These are anti-references, not dormant features.

**Architecture schematics:** each project carries an `architecture` array in `src/constants/resumeData.js`, rendered by `src/components/ArchitectureDiagram.jsx` inside the expanded project card. Every stage was derived from that project's own description and highlights. **Six of the seven are pending Zaid's verification** — he agreed to check each before it ships. The Medicare Gap Analyzer's stages follow `docs/diagrams/architecture.svg` in its own repo. They are the site's only architecture visuals now that the unverified PNGs are gone.

**Social preview image (added 2026-12-22, confirmed by Zaid).** `public/og.jpg`, 1200×630, is the hero as a visitor lands on it (the red field with the Wanderer screened gold, the cut-out portrait inside the freeze-frame viewfinder) with his name, the hero line ("Data engineer who also builds AI products.") and "Seattle · full-time from December 2026"; no new claims. `index.html` declares it as `og:image` and `twitter:image`.

**Full Time guestbook (added 2026-12-25).** Every visitor's free kick is kept by `api/shots.js` in Neon (Postgres), and the newest 400 hang over the pitch in pale light, the visitor's own in red. Neon was chosen because its free database sleeps and wakes by itself; Upstash archives a quiet one and Supabase pauses it. Setup: Vercel project → Storage → Neon → Free → connect to the project, with no custom prefix, so `DATABASE_URL` is set; then redeploy. The table makes itself on first use. Until then the endpoint answers 503 and each visitor sees only their own shots. No names or addresses are kept: a one-way hash that changes daily limits a sender to 30 shots in ten minutes and is wiped after a day. The game names no real player.

**Open / undecided:** production domain; the 120M+ metric (above); connecting the free kick's database in Vercel (below); a photo of Zaid's own desk for Tech; hero cuts; whether `api/contact.js` stays now that the new Contact has no form.

**Architecture schematics** (the `ArchitectureDiagram` component and the `architecture` arrays) were retired with the old Projects section and are not rendered.

## Brand Commitments

- Name and identity: **Zaid Shaikh**, Seattle, WA. Wordmark is currently the plain text "Zaid."
- Voice: declarative and specific. States what was built and what it measured; no aspiration language, no superlatives, no "passionate about." First person, past tense, numbers over adjectives.
- Real links only: GitHub `DiazSk`, LinkedIn `zaidshaikhengineer`, email `zaid07sk@gmail.com` (the public address since 2026-12-20; it replaced `shaikh.zaid@northeastern.edu`).
- **Visual world (2026-11-25, supersedes the vermilion/Bricolage "Signal Field").** One ink `#0a0a09`, one paper `#f3eadb`, one red `#ff4a2a`; the red field only in Contact. Archivo (`wdth 62` display / `100` text), Instrument Serif italic for the one human word, Martian Mono for anything measured. Five numbered chapters, each with its own signature object. DESIGN.md is the full system.

## Evidence on Hand

**Confirmed and usable:**

- **A live, interactive dashboard** for the Medicare Reimbursement Gap Analyzer: <https://diazsk.github.io/medicare-reimbursement-gap-analyzer/>. DuckDB-WASM over summary tables built from the 9.78M records for 2024, so a reader runs SQL in their own browser (never write that it queries every row) — no backend, no sign-in, nothing that can expire. This is the strongest proof artifact on the site. Linked from the hero and from the project card.
- **A second live dashboard** for the E-commerce Funnel Lakehouse: <https://diazsk.github.io/ecommerce-funnel-lakehouse/>. Static, hand-built SVG charts, and its explorer can put the days with faulty tracking (carts until Nov 7, everything on Nov 14–17) *back in* — so a reader can watch the result change rather than taking the exclusion on trust. Linked from the project card only; the hero keeps one artifact.
- **Public GitHub repositories** for eight of the nine featured projects — browsable source and READMEs. The ninth, PNWER Critical Minerals, is client work with no repository; its proof is the published Tableau dashboard.
- Measured metrics cited in résumé data: 0 of 1,050,990 confirmed messages lost across 109 test runs, 104 of them with an injected failure (Chatflow v2), 8 of 8 injected failures recovered without help, with 0 of 26,063 trades missing after automatic repair (Crypto Analyzer, December failure test), and 0 duplicates / 0 missed across 17,969 trades (its September acceptance run), 48.5M CMS provider-service records, 2020–2024 (Medicare Gap Analyzer; yearly summaries, not claims, and only 2024 is loaded on Databricks), +1.45 pp cart reach in Black Friday week, 95% CI +0.56 to +2.33, from a pipeline of 410.3M events (Funnel Lakehouse; +2.5 pp was the first published figure and was wrong, so use it only when labelled that way, and never say Black Friday caused the lift), 2.8M records (NYC Taxi), 4.0 GPA.

*Updated 2026-09-27* from the reworked repos. **The "sub-100ms Kafka-to-browser" claim is retired** — the analyzer's own benchmarks measure p95 exchange-to-client lag at 119 to 156 ms for up to 200 clients (December), so the old figure is not supported and must not return. **Updated 2026-12-26:** the 12.8 ms / 1,640 req/s REST figure is retired too, replaced by the December run (1,559 req/s, p95 61 ms at 50 clients). Never write "zero loss" or "no trades lost" for the failure test: trades were missed during faults and refetched, so say "0 missing after automatic repair". The 26,063 and 17,969 runs are different claims; don't swap one number for the other. Only the Kafka alerts topic is exactly-once. The site is informative only, with no trading, and has no public deployment. The "146 dbt tests" figure belonged to Modern-E-commerce-Analytics-Platform, which was rebuilt and renamed to ecommerce-funnel-lakehouse; it is a different project now and the number no longer describes anything on the site.
- Credentials: MS CS Northeastern (Dec 2026, 4.0 GPA), Graduate TA for Machine Learning, BE Computer Engineering from St. Francis Institute of Technology, Mumbai (2020 — 2024). **The Oracle Cloud Infrastructure Data Science Professional certification was removed from the site on Zaid's instruction (2026-09-18)**, replaced in the credentials record by the bachelor's degree. The certification is still real; it is simply not shown.
- Research: an NLP project on cumulative meaning loss under iterative LLM paraphrasing across 36,827 records (repo: semantic-drift). **Updated 2026-12-08 on Zaid's instruction:** the paper was not published, so the work is presented only as an academic project. Never as a job or Experience entry, never "co-author", never a paper or venue claim.

**Chatflow, rebuilt 2026-12-26:** Java 21 on Kafka, Cassandra and Redis; the RabbitMQ and MySQL version is v1, kept only at a git tag. Source: `docs/results.md` in its repo. **Retired:** "21,091 msg/s sustained" (how fast v1's gateway accepted a burst; about 2,600 a second reached MySQL) and "11,021 req/s" (56.93% of those requests failed). Write "109 test runs, 104 with an injected failure", never "109 injected failures": five runs broke nothing. Always say *confirmed* messages, since some were refused with an error. v2 stores fewer messages a second than v1 and uses more memory, so never call it faster. A servers-only version (nine servers, three zones, no ECS or ElastiCache) ran on real AWS on 2026-12-28: 0 of 144,734 confirmed messages lost over 10 runs with faults (`docs/results.md#on-real-aws`). ECS and ElastiCache have only run on an emulator, so never claim either on real AWS, and never "in production". No group-assignment numbers or teammates.

**Not confirmed — do not treat as evidence:**

- The architecture PNGs formerly in `public/assets/projects/` were never confirmed as accurate and have been deleted (2026-09-16) along with the rest of the retired space-theme assets — 28MB, of which only the favicon was referenced. They remain in git history if ever needed. The live architecture schematics are now rendered from data, not images.
- **No screen recordings or GIFs exist.** Two systems now have a live surface: the Medicare Gap Analyzer and the E-commerce Funnel Lakehouse, both static dashboards on GitHub Pages with no backend to expire. Do not imply a live feed for the other four.

**Portrait:** the hero uses the cut-out at `public/assets/site/d186c623….webp` (1500×1350, transparent background), preloaded as the largest paint. The earlier `public/assets/portrait.webp` (900×1350, supplied 2026-09-18) is no longer referenced by the page.

**Must never be fabricated:** testimonials, references, employer names, customer logos, press mentions, user counts, revenue or cost-savings figures beyond those already in resumeData, or any claim of professional industry employment. All experience to date is academic, research, or self-directed project work.

**Retracted 2026-09-17**, on Zaid's instruction, after `azure-healthcare-platform/writing/resume-bullets.md` established verified figures for that project: the "80GB raw volume" and "35% Databricks compute cost reduction" claims, and the claim that a Microsoft Fabric + Power BI presentation layer was **built**. No `.pbix` was produced — Power BI Desktop is Windows-only and Zaid works on a Mac; the model was fully specified and a static dashboard shipped as the serving layer instead. Do not reinstate any of the three.

**Resolved 2026-09-19:** the "96.3% dbt test pass rate" is **not to appear on any surface.** Zaid chose the raw count instead — a pass rate invites "so what failed?", where a count does not. **Deleted outright on 2026-09-27.** Both figures are moot: the project was rebuilt and renamed, so neither the pass rate nor the 146-test count describes anything that exists. The experience bullet that carried them now cites the suites that do exist — 25 data checks and 358 automated tests on the Medicare lakehouse (13 and 108 before its 2026-12-25 rebuild), dbt unit and singular tests on the funnel lakehouse. Nothing in the repo holds `96.3` any more except this line.

## Product Principles

**The four positions are rendered on the site** as 01 Measured (`src/site/ProofPositions.tsx`), each with one measured number. If a principle changes here, change it there; every position must stay traceable to real work rather than becoming a slogan.

1. **Decisions over tools.** Any surface that lists technologies without the reasoning behind one of them is doing the same thing every other candidate's site does. Lead with the choice and the trade-off; the stack list is a footnote.
2. **Two layers, one page.** Every project presents a plain-English outcome plus one large metric at rest, and architectural depth on demand. As of 2026-09-18 the second layer arrives by the panel swapping faces rather than expanding: an expanded card measured 1192px against a 946px viewport and could not live inside the pinned horizontal track. Both layers are still one click apart and still on one page. Neither audience should have to read past content written for the other.
3. **Numbers are the loudest element.** The measured metrics are the strongest asset. They are never hidden behind an interaction, and nothing decorative outranks them visually.
4. **Data Engineering resolves ties.** When ordering, emphasis, or framing is ambiguous, the Data Engineering reading wins.
5. **Nothing implied that isn't real.** No fake live feeds, no invented social proof, no unverified diagrams. A skeptical engineer catching one inflated claim discards the entire site.

## Accessibility & Inclusion

No product-specific standard has been established. Baseline expectations apply: full keyboard operability, visible focus states, real semantic landmarks, and text contrast that holds on the off-white surface — the current palette runs light (`--color-ink-muted: #A3A3A3` on `#FAFAF9` is below 4.5:1 for body text and must not carry meaning at small sizes).
