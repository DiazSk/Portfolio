---
name: Zaid Shaikh — Portfolio
description: One ink, one paper, one red; condensed poster type; a page told in five chapters, each with its own signature object.
colors:
  ink: "#0a0a09"
  paper: "#f3eadb"
  hot: "#ff4a2a"
  field-red-hot: "#c5170c"
  field-red: "#9b0f07"
  field-red-deep: "#5c0703"
  hairline-on-paper: "#0a0a0926"
  hairline-on-ink: "#f3eadb22"
typography:
  display:
    fontFamily: "Archivo, sans-serif"
    fontWeight: 900
    fontVariation: "\"wdth\" 62"
    textTransform: uppercase
    note: "every headline, giant numeral and chapter word; sizes are per section, never on the shared scale"
  text:
    fontFamily: "Archivo, sans-serif"
    fontWeight: "400–800"
    fontVariation: "\"wdth\" 100"
  accent:
    fontFamily: "Instrument Serif, serif"
    fontStyle: italic
    fontWeight: 400
    note: "the one italic word in a headline, intertitles, proof lines; usually in hot"
  mono:
    fontFamily: "Martian Mono, monospace"
    fontWeight: "500–600"
    textTransform: uppercase
    letterSpacing: "0.08em–0.16em"
    note: "labels, measurements, chapter bars, commit messages, captions"
scale:
  t-xs: "9.5px (11px on phones)"
  t-sm: "10.5px (12px on phones)"
  t-md: "13px"
  t-body: "clamp(15px, 1.2vw, 18px)"
  t-lede: "clamp(18px, 1.6vw, 26px)"
  t-h4: "clamp(22px, 2.2vw, 34px)"
  t-h3: "clamp(28px, 3.2vw, 52px)"
motion:
  u-out: "cubic-bezier(.16, 1, .3, 1)   — enter"
  u-io: "cubic-bezier(.77, 0, .18, 1)   — travel"
  u-in: "cubic-bezier(.7, 0, .84, 0)    — exit"
  u-d1: "0.28s — touch"
  u-d2: "0.6s — reveal"
rounded:
  none: "0"
---

# Design System: Zaid Shaikh — Portfolio

The site lives in `src/site/`. It was designed and verified on the MagicPath canvas ("Portfolio · Unified") and ported as-is; `src/site/Unified.css` holds the shared tokens and every phone correction.

## Overview

**North star: one system, five chapters, one signature object each.** The page reads as a sequence of chapters that share one palette, three faces, one type scale and one motion language, but each chapter owns an idea nothing else on the page uses. Energy comes from that contrast, not from louder effects.

| Order | Surface | Chapter | Signature object |
|---|---|---|---|
| Hero | darkroom red | — | The Darkroom, stops 1–2: the portrait develops in a tray under a red safelight; the camera falls through a lens of the sunglasses into "Every pipeline I build ships with the *number* that *decided* it" |
| 01 Measured | ink, paper, red walls | Measured | The Darkroom, stops 3–7: 120M+, 0, 41%, 2/5 in still grains of silver, each left through its own counter; then the lights come on and he is in full colour |
| 02 Work | paper | Work | The line: a camera follows it past nine cards, one a screen, each led by its result at poster size and a plate drawn from its own data, then pulls back to all nine, three by three beside the title |
| (Work, cont.) | paper | Work · the kit | The coin: 21 logo stickers file themselves into six layers on one screen; pick a build or a tool and the number answers |
| 03 Beyond | ink, then red, paper and black skies | Beyond the pipeline | Out the other end: a ride down a real pipe, past the five data builds cut through its walls, into a desert where each role is a number the size of a building: 87, 2, 63 and the visitor's own frame rate |
| 04 Off the clock | paper, ink, red panels | Off the clock | A sideways ride: a globe flown from Seattle to Mumbai, the marble gym poster, game posters, one word through three screens, a turntable live from Spotify (ListenBrainz for the last played and the week) |
| (Off the clock, cont.) | ink | Off the clock · one free kick | Full Time: a last-minute free kick against Zaid, in 3D; the shot's path is the visitor's mark |
| 05 Contact | paper, then the red field | Contact | Throw it: "This page is a letter". The page folds into a paper plane, a red paper city pops up with the visitor's company on a roof, the plane flies down the avenue and lands in front of the Seattle skyline, on the email address |

## Colors

- **One ink, one paper, one red.** `ink` and `paper` are the only surfaces; `hot` is the only accent. Nothing else enters, including in images' frames, posters and badges.
- **The red field is Contact's alone.** Contact is a city cut from red, black and cream paper, going dark as the plane nears Seattle; never leave it as an empty flat red. The page opens in a darkroom lit red instead, so the two bookends still rhyme.
- **Surfaces alternate so chapters read.** Two neighbours never share a surface without something between them.
- **Section numbers are hot.** Every chapter label is `NN Name` with the number in `hot`, matching the menu exactly.

## Typography

- **Three faces, three jobs.** Archivo for everything structural, Instrument Serif italic for the one human word, Martian Mono for anything measured or labelled. No fourth face.
- **Two Archivo widths only.** `wdth 62` for display, `wdth 100` for text.
- **Self-hosted.** The three faces live in `src/fonts/` (latin and latin-ext, with Google Fonts' unicode ranges) and are declared in `src/index.css`. No page waits on a font origin.
- **Display sizes belong to their section.** The shared scale (`--t-*`) covers small and mid text only; giant numerals and chapter words are tuned per section and never snapped to it.
- **Compressed type needs air.** Uppercase `wdth 62` at display size swallows spaces and outlines cross: set `word-spacing` ≈ `.12–.2em` on multi-word display lines, and open tracking (≥ `.01em`) on outlined numerals.
- **Fractions set like 2/5.** The slash is a small serif italic with even optical space either side; balance it by eye, not by equal margins.

## Layout

- **Chapters are numbered 01–05 in page order and the menu matches.** Adding a chapter renumbers everything after it, including the menu strips and section labels.
- **Phones (≤760px) get their own corrections in one place** (`Unified.css`): pinned scroll stages unpin where the pin only created empty space, giant words are sized to fit 375px, the menu becomes an icon-only hamburger, and every tap target is at least 44px.
- **Two-column tables share one grid.** Rows that line up across a table use a shared grid or subgrid, so a longer cell never shifts a row.

## Motion

- **One scroll, one stop, in the darkroom.** Its seven stops are pinned; any flick, swipe or arrow key moves exactly one, always in 1.35 s, and seven bars show where you are (`src/site/darkroom/Steps.ts`). It keeps its own wheel events and hands the page back to Lenis after the last stop. No other section may take over the wheel.
- **Nothing drifts.** No floating dust, specks or flying particles anywhere; the grains in the numbers stay still.
- **One scroll engine.** `src/site/Scroll.ts` owns the page: a Lenis-style wheel glide on fine pointers, native scrolling elsewhere. Sections only *read* scroll position. A section that eases its own scrub (Work, the kit, Off the clock) skips that easing while `glide.smooth` is true, or the two stack up and lag.
- **Scroll-driven values are measured live**, every frame, with `getBoundingClientRect`; offsets are never cached. Loops are gated off-screen.
- **Never put a CSS transition on a scroll-driven value.** It lags behind the scroll (and freezes in throttled previews).
- **Three curves, two durations.** Enter `u-out`, travel `u-io`, exit `u-in`; `u-d1` for touch feedback, `u-d2` for reveals. Long authored moves (the menu slide, the odometer) keep their length but use the same curves.
- **Menu navigation never scroll-travels.** The page jumps under the closing Slice, and the cover dissolves onto the section already in place. For Measured the darkroom camera flies to the first number by itself.
- **Reduced motion is honoured everywhere**: scroll reveals resolve to their end state and pins release.

## Components

- **Smoothness.** `src/site/gpu.ts` is how every 3D scene gets ready: build in pieces with `breathe()`, wait for shaders with `compiled()`, upload one thing per frame with `queue()`, and give a slow machine fewer pixels with `steady()`. Nothing may hold the page for more than one frame at normal speed. The first draw of any scene stops the graphics card, so `rest()` makes it happen out of sight while nobody is scrolling. The sound card is woken with a silent clip before it is opened. The tab icon is a small PNG, because an SVG with blur filters stops the page each time it is drawn.
- **The Darkroom.** `src/site/Darkroom.tsx` holds the words, `darkroom/Shot.ts` the camera and numbers (raw WebGL2, no library), `darkroom/Steps.ts` the scrolling. The portrait stays the only focus: name and role are one small line in the corner. No WebGL or reduced motion shows the same words and numbers standing still; a lost graphics context restarts on a fresh canvas. The numbers are drawn after the portrait appears, one at a time, so the first load stays light.
- **Nav · The Slice.** The menu splits the darkroom portrait into one strip per chapter; a hovered strip turns back into its negative. On phones the strips slide 58% (a portrait sliver stays in every row). The bar stays up through the darkroom, without its clock.
- **Work card.** Result first, then name, then the decision. The Chose / Over block is itself the button to "Why this way", which runs the decision both ways: "The other way" turns the card red and shows what it would have cost. Links that leave the site sit in one bar along the foot, live before code. Illustrative drawings are labelled "Example".
- **Full Time.** Everything lives in `src/site/fulltime/` and nothing of it is fetched until a visitor is two and a half screens away (`FullTimeGate.tsx`). Bodies, cloth, ball flight and sound are worked out in code; the photographs of people come from Microsoft Rocketbox (MIT, credited in the section's bar and the footer). Nobody in it is a likeness of a real player, and there are no crests, sponsors or logos. Shots are kept in the visitor's own browser (`shots.ts`), so the tally is only ever theirs; no example shots or invented counts. No WebGL draws it flat; reduced motion skips the run-up. A finger scrolls the page except while aiming.
- **Beyond · Out the other end.** `src/site/Beyond.tsx` holds the words and the camera, `beyond/Desert.ts` the world (one WebGL2 shader and two finishing passes, no library), `beyond/Dominoes.ts` the chain. Neither is fetched until a visitor is four screens away. Each number proves itself under its own sky: 88 dominoes, simulated, of which 87 fall and the red one is struck, rocks and stays up; the 2 stands in water beside a paper boat; 63 sheets stack into the 63; the last is the live frame rate, never a fixed figure. The sun can be dragged, or moved with the arrow keys, and never passes behind the words. Normal scroll, no wheel takeover. Kitchen's case opens in a dialog from its stop. No WebGL or reduced motion shows the same words and numbers standing still.
- **An exception has to look meant.** When one thing breaks the pattern (the domino that stays up), the motion and a line of text both say why; otherwise it reads as a bug.
- **One theme per section.** Football belongs to Full Time, the darkroom to the opening, the desert to Beyond. No two sections share a world.
- **Share card.** `public/og.jpg` (1200×630) is the earlier hero, paused: the red field with the Wanderer screened gold behind the cut-out portrait (faded off the text side), the freeze-frame viewfinder round his head, the name in display Archivo, the hero line in Instrument Serif italic, and Martian Mono for the availability line and the address. Nothing important sits in the bottom-left corner, where X lays its domain label over the image, and no text is under 17px, so the card still reads in a 264px iMessage preview.
- **404.** `404.html` is an ink page in the same three faces: a display headline, one italic line with the red on its second sentence, and mono links back to the page, the work, the résumé and the email.
- **Contact copy.** The address is the button, edge to edge. The words "Click to copy" sit under it and become "Copied ✓" in place, for mouse and touch alike.
- **Contact is never a gate.** Folding and throwing are optional: scrolling to the bottom sends the plane by itself and shows the address in about three seconds. The address, résumé and links are real HTML; the letter's two fields only fill in the visitor's own email draft and are sent nowhere.
- **Things come and go for a physical reason.** Cars enter and leave by an underpass, buildings stand up out of the page. Nothing fades or folds away in view.

## Do's and Don'ts

**Do**
- Claim a role or a number only where a project proves it; mark the rest "Learning".
- Keep tech logos in their original brand colours.
- Make selection click-only: hovering never changes what is selected.
- Ground any new section in a named moodboard reference, and check it does not repeat Work's content.

**Don't**
- Reintroduce the AI Resume Chat, the dark space theme, the 3D astronaut, animated flip words, or the retired vermilion/Bricolage "Signal Field" system.
- Reprise the Slice in Contact, or use the red field in a middle chapter.
- Use chapter breakers that read as literal chapter cards or that borrow a neighbour's vocabulary (the marquee and Swiss-poster breakers were both rejected).
- Use stock photography. Draw from the project's data, or use Zaid's own pictures.
- Add a fourth face, a second accent colour, rounded corners or drop shadows on UI.

## Phones

Checked in Safari on the iPhone 17 simulator (402 × 714 visible), and at 375 × 553.

- **Reading order in Measured:** number, what it counts, then the lesson. The caption sits right under its number.
- **Work:** the text takes the room it needs and the chart gets what is left, so nothing is cut off. The last stop is a list of the nine results, because the pulled-back board is too small to read.
- **Condensed type on a canvas uses `"Archivo X"`,** never `extra-condensed`: Safari ignores the stretch keyword there and draws it wide.
- **Arrows carry U+FE0E,** or iOS draws ↗ as a blue emoji.
- **Floors:** 44px for things you tap, 12px for text (the globe's two labels are the exception, at 11px).
- **On its side,** a phone is too short for full-screen scenes: one card says so, and "Stay sideways" dismisses it.
