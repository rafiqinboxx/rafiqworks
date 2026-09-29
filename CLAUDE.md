# Rafiq Portfolio — Project Memory (Claude Code reads this first, every session)

## STATUS — READ THIS FIRST (updated 2026-07-27)

This project is LIVE in production at https://rafiqworks.in.

This folder is the real site. It is not a sandbox and not a throwaway
copy, whatever earlier sections say. Changes made here reach production
through GitHub and Hostinger auto-deploy. Treat every change accordingly.

READING ORDER. This file is append-only. Nothing is deleted, and outdated
entries are marked SUPERSEDED rather than removed. Older sections
therefore contain statements that were true when written and are false
now. Where any section conflicts with a later one, THE LATER ONE WINS.

The authoritative current state is the block titled "BRAND + SEO +
ROUTING ROUNDS ... CURRENT STATE" and everything below it. Read that
block before acting on anything above it.

## BUILD + VERIFICATION ENVIRONMENT — READ BEFORE SHIPPING ANY src/ CHANGE

These four facts are each recorded inside the round that discovered them, but they are easy to
miss there, so they are consolidated here. Two of them have already cost real time.

1. THERE IS NO NODE RUNTIME IN THIS SANDBOX. No `node`, `npm` or `npx` anywhere, empty shell
   profiles. `npm run build` (= `tsc -b && vite build`) CANNOT be run locally. The only way to
   know whether a change compiles is to push and watch the live deploy. (Detail: line ~2536.)

2. ⚠️ `tsconfig.json` SETS `noUnusedLocals: true` AND `noUnusedParameters: true`, and the build
   runs `tsc -b` FIRST. A single unused variable therefore FAILS THE BUILD and blocks the deploy.
   This is why `keepGoingFadeShaped` carries a deliberate `void` reference rather than being left
   bare when its last consumer was removed. (Detail: line ~2922.)

3. ⚠️ AN UNCHANGED BUNDLE HASH WELL PAST THE NORMAL 40s-2min DEPLOY WINDOW MEANS THE BUILD
   FAILED. It does NOT mean deploy lag. Check `https://rafiqworks.in/` for the
   `assets/index-<hash>.js` filename: if it has not changed after ~3 minutes, stop polling and
   re-read the diff for a compile or syntax error. A JSX comment placed as the first child inside
   `{cond && ( ... )}` did exactly this and burned ~17 minutes of waiting. (Detail: line ~3022.)

4. A FAILED BUILD IS SAFE. Hostinger simply publishes nothing and the last good bundle keeps
   serving, so production does not break — the commit is merely undeployable. Fix forward with a
   follow-up commit; there is no need to revert in a panic. (Detail: line ~3019.)

VERIFICATION follows from 1: rendered proof comes from the live site in a real browser, not from
a local dev server. Note the in-app browser pane throttles rAF/timers between calls and its
screenshot compositor intermittently lags or blanks — TRUST DOM MEASUREMENTS OVER SCREENSHOTS,
and scroll in one call then read in the next.

## [SUPERSEDED] ⚠️ THIS FOLDER = 3D HERO EXPERIMENT SANDBOX (throwaway copy)
> SUPERSEDED 2026-07-27. See STATUS at the top of this file.
This folder ("3D Experiment") is a DUPLICATE of the finished v1 site, made ONLY to experiment
with a scroll-scrubbed video hero (the "Apple product page" frame-sequence technique). The real
site lives in a separate folder and is NOT affected by anything done here. In THIS copy only,
the normally-frozen hero/intro area may be touched for the hero experiment; everything else
stays off-limits as usual.

## ✅ HERO SURGERY DONE (2026-07-12) — v2 IS the main-route hero now
FROZEN-ZONE LIFT (this sandbox only): the "compose, never edit" rule was explicitly REVOKED for
the hero-mount code so the v2 pinned hero could REPLACE the static hero in the real flow. The
surgery is complete on the MAIN route ("/"): robot intro -> worlds -> World-3 dissolve hands off
directly into the v2 pinned hero (typing frame) -> pin -> full-density scrub -> text phase ->
one-way latch -> release into Who I Am. The old static `character-hero.png` no longer appears in
the desktop flow. What was edited:
- NEW `src/components/PinnedHero.tsx` — the production hero. Exports `PinnedHero` (default: the
  viewport-split hero — desktop pin `PinnedHeroDesktop`, or V1 `<Summit/>` below 640px) and
  `HeroV2Provider` (the context wrapper). Pin knob `HERO_PIN_SCROLL_VH = 450`, phase split
  `HERO_PHASE_SPLIT = 0.85` (added room biased to the character phase). This is the old
  `ScrubCompare.tsx` PinnedHeroCore logic, promoted to production and renamed.
  ⚠️ SUPERSEDED — BOTH CONSTANTS IN THAT LINE ARE NOW WRONG. `HERO_PHASE_SPLIT` NO LONGER
  EXISTS (deleted in R11; zero occurrences in src/). `HERO_PIN_SCROLL_VH` is no longer an
  authored knob either — since R11 it is DERIVED, the sum of three vh segments, and its value
  is 760 (not 450). A brief citing either of these is reading a stale line: verify against
  source. See the TWO-BEAT HEADLINE round at the end of this file.
- `src/App.tsx` — `MainScroll` renders `<PinnedHero/>` in place of `<Summit/>`; the whole main
  route is wrapped in `<HeroV2Provider>` so the journey's HeroArrival composes the v2 start
  state (typing frame, no headline) — that is what makes the World-3 dissolve hand off
  pixel-matched. The `Summit` import was dropped from App (PinnedHero owns the mobile `<Summit/>`).
- `src/components/HeroStage.tsx` — the `HeroExperimentContext` doc comment updated to "production
  mechanism". BUG FIX: `useNarrow()` now initializes SYNCHRONOUSLY from matchMedia (lazy
  useState initializer). Before, it started `false`, so on a phone the FIRST render mounted the
  desktop pin and HeroScrub fired the 168-frame preload before the effect corrected it — mobile
  was loading v2 assets. Now the first render is already correct: mobile requests ZERO v2 frames.
- DELETED `src/components/ScrubCompare.tsx` and the `/720 /1080 /compare /full` route branches in
  App.tsx (they were marked DELETE BEFORE MERGE; the main route IS v2 now). `USE_SCRUB` /
  `SCRUB_SOURCE` in HeroStage remain as internal fallbacks.
- PRESERVED: sequential phase reveal, one-way latch, pin release, reduced-motion (static END
  frame), once-per-session intro. MOBILE LOCK survives and is now airtight (0 v2 frames at 375px).
- VERIFIED (desktop 1280 + mobile 375, no console errors): handoff composes the typing frame
  and unmounts pixel-matched into the pin; mid-scrub frame index exact (frame 98 @ 50% of the
  450vh pin); latch collapses pageH 11529->7929 with scroll compensated (no jump), one-way (no
  rewind); Who I Am reachable after release; refresh mid-pin shows NO old-hero flash and restores
  the canvas character at the right frame (scroll restored to 2200). 375px = V1 static hero, no
  canvas, 0 v2 frames. SEAM ASSESSMENT (honest): the handoff is pixel-matched (arrival and pin
  both show 1080 frame 0, flat-melded); the only residual delta is the journey overlay bg
  #EDE6D9 vs the hero's FLAT_BG_1080 #F0E9D8 (~2-3 levels, hidden by the baked frame feather) —
  imperceptible in motion. NOTE the automated-browser screenshot compositor renders the sticky+
  canvas layer BLANK mid-pin (getImageData proves the character is drawn); latch/release
  screenshots composite normally. PACE: to nudge live, change ONLY the number in
  `const HERO_PIN_SCROLL_VH` at the top of `src/components/PinnedHero.tsx` (higher = slower
  scrub; HMR applies it live).
- PACE UPDATE (2026-07-12): `HERO_PIN_SCROLL_VH` 450 -> 720 (+60%), `HERO_PHASE_SPLIT`
  0.85 -> 0.90 so the whole +60% lands in the CHARACTER phase (~648vh) while the text phase
  stays crisp (~72vh, unchanged). Verified live: wrapper height = (100+720)svh, HMR-applied,
  no console errors. LIVE-TUNE: change ONLY `const HERO_PIN_SCROLL_VH = 720;` on line ~49 of
  `src/components/PinnedHero.tsx`; the dev server is left running so the value hot-reloads
  while scrolling (higher = slower). `HERO_PHASE_SPLIT` (line ~53) shifts the character/text
  balance if needed.
- v2 HERO R6 (2026-07-13, three refinements — dead-zone pacing, line-by-line text, grade
  matched to worlds; all in PinnedHero.tsx + HeroStage.tsx, worlds/Journey untouched):
  1. DEAD-ZONE FIX (non-linear frame mapping): the linear scroll->frame map wasted scroll on
     the clip's low-motion holds (opening typing ~frames 0-16, settling into folded-arms end
     ~frames 134-167), so scrolling felt like "standing still". FIX = remap the character
     phase through a MOTION CDF: measured mean-luma inter-frame diff across all 168 frames,
     built `CURVE_IN`/`CURVE_CDF` keyframes (PinnedHero.tsx ~line 63) so equal scroll ≈ equal
     MOTION. Result (verified live): first 10% of scroll passes frames 0-34, last 10% passes
     134-167, middle 80% gets the real beats; every 5-10% scroll step advances >=9 frames — NO
     flat stretch. SMOOTH_BLEND stays on. TUNABLE: `MOTION_WEIGHT` (0 = linear/original, 1 =
     full weighting) or edit `CURVE_OUT` (must stay 0..1 monotonic).
  2. LINE-BY-LINE TEXT: the 3 headline lines used to share overlapping reveal windows (looked
     simultaneous). Added an optional `textWindows` prop to HeroStage (default = the original
     overlapping cascade, so MOBILE V1 + journey arrival are UNCHANGED); the pinned hero passes
     SEPARATED windows `HERO_TEXT_WINDOWS` (PinnedHero.tsx ~line 79): l1 [0.04,0.26] ->
     l2 [0.34,0.56] -> l3 [0.64,0.9] -> hint [0.93,1], each fully resolving before the next,
     "I do both." last, KEEP GOING at the very end. Verified: at 15/45/77/99% of the text phase
     exactly one line reveals at a time.
  3. GRADE LAYER MATCHED TO WORLDS: replaced the hero's subtle `paper-veil` radial (tan+sage)
     with a warm oatmeal LEFT-heavy scrim sampling the worlds' exact treatment
     (`bg-[linear-gradient(to_right,rgb(237_230_217/0.9),rgb(237_230_217/0.28)_36%,transparent_62%)]`,
     PinnedHero.tsx ~line 190). The worlds wash the LEFT (text) and clear the RIGHT (character);
     the hero now does the same, so the World-3 -> hero seam reads as ONE family. Clear point
     pulled to ~62% (vs the worlds' far-right) because the hero figure sits more centered, which
     keeps the FROZEN skin values clean (grade is a top layer only, no frame re-tune). Plain
     linear gradient, NO backdrop-filter/blur, `inset-x-0 -inset-y-[8%]` (section clips it) so
     zero hairline. VERIFIED: 3 scroll positions (frame 0 handoff / frame 96 mid-scrub / frame
     167 latched+text) all seam-free, skin clean; side-by-side with the Spark world ("First, he
     connected with people.") confirms the same warm family. GRADE TUNABLE at that line.
  - ALL TUNABLE CONSTANTS (src/components/PinnedHero.tsx): `HERO_PIN_SCROLL_VH=720` (~L50, pace),
    `HERO_PHASE_SPLIT=0.9` (~L55, char/text balance), `MOTION_WEIGHT=1` + `CURVE_OUT` (~L63,
    motion curve), `HERO_TEXT_WINDOWS` (~L79, per-line text pacing), grade gradient (~L190).
    Mobile 375px re-verified = V1 static (0 v2 frames); no console errors; dev server left running.
- WORLD-SCENE FILTER DIAGNOSIS (2026-07-12, report-only, NO change applied): the three
  world scenes (world-spark/surge/build.png = "Close the Deal / Reached Millions / Makes
  Systems Work") use a LEFT-concentrated warm scrim in `WorldLayer` (Journey.tsx:782):
  `bg-gradient-to-r from-oatmeal/95 via-oatmeal/70 to-transparent sm:via-oatmeal/45` — strong
  oatmeal wash on the LEFT (text legibility), light on the RIGHT (character, framed ~78% via
  objectPosition). FINDING: this is **SAME AS v1, NOT a regression**. Proof: `git diff v1 HEAD`
  shows Journey.tsx, index.css (paper-veil), tailwind.config.js (oatmeal token) and every
  world-*.png / copy.ts as byte-IDENTICAL (absent from the diff). Our hero surgery only
  touched App/HeroScrub/HeroStage/PinnedHero/Summit — none in the world render path, and the
  hero's grade layer lives in MainScroll BEHIND the journey's z-[60] overlay, so it cannot
  bleed onto the worlds. The current "CLOSE THE DEAL" render (screenshot in session) still
  shows the left-heavy wash (suited figure left = washed, character/poster right = clearer);
  the mild warm cast on the character's skin is the ORIGINAL v1 look (skin sits at ~78% where
  the scrim is ~20-30% oatmeal), not something we introduced. PROPOSED FIX (if the user still
  wants brighter skin — this would be a NEW deviation from v1, not a repair): on the `sm:`/
  `lg:` breakpoints only (keep mobile legibility), pull the clear zone leftward, e.g. swap the
  desktop scrim to an explicit-stop gradient so oatmeal clears by ~60% width
  (`bg-[linear-gradient(to_right,rgb(237_230_217/.95),rgb(237_230_217/.45)_38%,transparent_62%)]`),
  or simply lower the mid stop to `sm:via-oatmeal/30`. NOT APPLIED — awaiting decision.
- v2 HERO R7 (2026-07-13, four review fixes — jitter, completion beat, slower text, visible
  grade; all in HeroScrub.tsx + PinnedHero.tsx + one HeroStage cue tweak, worlds/mobile
  untouched):
  1. SECOND-RUN JITTER — ROOT CAUSE FOUND + FIXED. Instrumented in-page: a cold
     `drawImage(HTMLImageElement)` spikes to ~51ms (synchronous decode + GPU upload when the
     decoded bitmap isn't resident); ImageBitmap draws <7ms. First play is smooth because the
     long intro warms every frame; the "second run" is a second visit where `introSeen` skips
     the intro, so the scrub starts on COLD frames -> start-jitter. (The old batched-decode
     warmup also had a premature 1500ms/batch timeout that let `ready` flip before all frames
     decoded.) FIX in HeroScrub.tsx: decode every frame ONCE via `createImageBitmap` into a
     resident ImageBitmap, cache them MODULE-LEVEL (`bitmapCache`, keyed by URL) so a re-mount
     (SPA nav) reuses them, and gate `ready` on ALL frames decoded (no premature timeout).
     drawImage(ImageBitmap) never re-decodes on the main thread. VERIFIED: SPA re-mount ready
     in 26ms (was full re-decode); reload scrub advances 18->86->132 warm; no cold hitches.
     `imagesRef` is now `ImageBitmap[]`; canvas sized from `.width/.height`. MEMORY: 168 native
     (1046x1080) frames ≈ 760MB decoded — `DECODE_MAX_H` (HeroScrub.tsx, =1080) caps the
     decode height; lower it if memory is tight (softer).
  2. COMPLETION SIGNAL — the pin is now THREE tunable vh segments (PinnedHero.tsx L55-57):
     `HERO_CHAR_SCROLL_VH=648` + `HERO_TEXT_SCROLL_VH=220` + `HERO_SETTLE_SCROLL_VH=120`
     (total `HERO_PIN_SCROLL_VH`=988, `CHAR_END` derived). The SETTLE segment holds the fully
     resolved composition after the last line, and the KEEP GOING cue fades in during it (cue
     also emphasized in HeroStage: font-semibold, text-ink/70, text-lg bouncing arrow — all
     `lg:` only, mobile hidden). No more scroll-into-void; the end reads as "done, continue."
  3. SLOWER TEXT — text phase 72vh -> 220vh (3x). Lines reveal one at a time (verified L1@0.72
     / L2@0.78 / L3 "I do both"@0.84-0.90 of pin progress), "I do both." last. `HERO_TEXT_WINDOWS`
     (PinnedHero.tsx ~L88) are computed from the vh segments (via `_TEXT_FRAC`) so changing the
     text/settle lengths re-spaces the beats automatically (PinnedHero.tsx L89); lines sit in
     the TEXT sub-portion, the hint in the SETTLE sub-portion.
  4. GRADE LAYER — NOW VISIBLE (before/after face-crop proven). WHY IT WAS INVISIBLE: the prior
     layer washed oatmeal `rgb(237 230 217)` (≈ the #F0E9D8 bg, so it vanished on the left) and
     went `transparent` by 62% — exactly where the CENTERED figure sits — so the character got
     no tint. FIX (PinnedHero.tsx L110-114, `GRADE_STRENGTH` + `HERO_GRADE_BG`): grade with brand
     tan #C9A88A `rgb(201 168 138)` (clearly ≠ the oatmeal bg) over the WHOLE composition — a
     soft radial vignette (lighter center, warm edges) + a mild flat wash = the worlds' warm
     painterly finish. Plain gradients, NO blur. Started deliberately STRONG/visible
     (GRADE_STRENGTH=1); before(off)/after(on) screenshots show an unmistakable warm-tan shift
     on bg + skin + shirt. DIAL DOWN via `GRADE_STRENGTH` if too warm.
  - ALL TUNABLE CONSTANTS (PinnedHero.tsx unless noted): `HERO_CHAR_SCROLL_VH` / `HERO_TEXT_SCROLL_VH`
    / `HERO_SETTLE_SCROLL_VH` (L55-57, the three pin segments), `MOTION_WEIGHT` (L75) + `CURVE_CDF`
    (L77) / `CURVE_OUT` (L78, motion curve), `HERO_TEXT_WINDOWS` coefficients (L89, per-line pacing),
    `GRADE_STRENGTH` (L110, grade intensity), `DECODE_MAX_H` (HeroScrub.tsx L79, frame memory/quality).
    Mobile
    375px re-verified V1 static (0 v2 frames); fresh-load console clean (HMR-only React warnings
    during live edits); `tsc -b && vite build` clean. Dev server left running.
- v2 HERO R8 (2026-07-13, two grade fixes — on-entry presence + reduced strength):
  1. GRADE PRESENT ON ENTRY (no late grade) — ROOT CAUSE + FIX. The grade `<div>` used to
     live ONLY in `PinnedHeroDesktop` (PinnedHero.tsx), so the journey's HeroArrival — which
     renders its OWN `<HeroStage>` via the HeroV2Provider context — composed the World-3
     dissolve UNGRADED, and the grade only popped in a beat later when the journey unmounted
     into the pinned hero (the "first ~1 scroll shows ungraded, then grade appears" symptom).
     FIX: the grade layer MOVED into `HeroStage.tsx`, rendered `{meld && (...)}` (i.e. only on
     the v2 flat-meld hero, never mobile V1 / resting static). Because the arrival's HeroStage
     also gets `meld=true` from the context, the grade is now present on the hero's VERY FIRST
     painted frame — arrival AND pinned hero, first load AND re-entry — using the exact same
     code path. Placed between the portrait mid-plane and the z-10 text plane (tints the
     character, not the words); `absolute inset-x-0 -inset-y-[8%]`, clipped by the sticky
     section AND the arrival's own `overflow-hidden`, so no hairline. VERIFIED in-page: during
     the intro (arrival mounted, canvas present) a grade div with the reduced-strength alpha
     signature is already in the DOM; and at the pinned hero scrollY 0 the canvas paints frame
     0 WITH the grade.
  2. GRADE STRENGTH REDUCED — `GRADE_STRENGTH` 1 -> 0.5 (now at HeroStage.tsx ~L85, MOVED from
     PinnedHero.tsx L110). WHY: the worlds can carry a heavy wash because there the TEXT anchors
     and the illustration is context; in the HERO the character is a CO-anchor with the text and
     must not recede/whitewash. 0.5 keeps the worlds' warm FINISH/family but halves the INTENSITY
     (computed alphas now 0.024 / 0.17 / 0.1 / 0.06 vs the old 0.05 / 0.34 / 0.2 / 0.12). VERIFIED:
     desktop screenshot shows the character present + warm (natural skin, sage shirt intact), not
     washed. LIVE-TUNABLE: nudge `GRADE_STRENGTH` (HeroStage.tsx) up/down; HMR applies it. Skin
     FRAME values untouched (grade is a top layer only).
  - `HERO_GRADE_BG` / `_gw` / `GRADE_STRENGTH` now live in HeroStage.tsx (~L85-102); PinnedHero.tsx
    keeps only a pointer comment. Mobile 375px re-verified V1 static (626px pane: no canvas,
    character-hero.png, NO grade div); no console errors; `tsc -b && vite build` clean. Dev server
    left running for live nudges.
  - CURRENT TUNABLE CONSTANTS after R8: PinnedHero.tsx — `HERO_CHAR_SCROLL_VH=648` /
    `HERO_TEXT_SCROLL_VH=220` / `HERO_SETTLE_SCROLL_VH=120` (L55-57), `MOTION_WEIGHT=1` (L75) +
    `CURVE_CDF`/`CURVE_OUT` (L77-78), `HERO_TEXT_WINDOWS` coefficients (L89). HeroStage.tsx —
    `GRADE_STRENGTH=0.5` (~L85, grade intensity, MOVED here). HeroScrub.tsx — `DECODE_MAX_H=1080`
    (L79).
- v2 HERO R9 (2026-07-14, two final bugs — slow-scroll blend ghost + hero holds completed
  state on refresh):
  1. SLOW-SCROLL GHOST — CAUSE + FIX (velocity-aware blend). `SMOOTH_BLEND` cross-fades frame N
     with N+1 at the fractional scroll position; when a reader PARKS or CREEPS between two
     frames, the half-mixed pair reads as a doubled/blurry double-exposure (worst on the hands).
     Fast scroll hides it; slow/parked exposes it. FIX = the blend is now VELOCITY-AWARE
     (HeroScrub.tsx): it cross-fades only while |scroll velocity| >= `BLEND_MIN_VELOCITY` and
     SNAPS to the nearest single (crisp) frame below that, PLUS a `SETTLE_MS` timer that forces a
     crisp snap shortly after motion stops (an abrupt stop mid-blend fires no further change
     event for the velocity check to catch). KEY DETAIL: the gate keys off the RAW scroll
     progress, not `scrubProgress` — the motion curve (`CURVE_OUT`) makes scrubProgress velocity
     spike where the curve is steep, so a slow scroll near the typing start would wrongly blend;
     the pinned hero passes the raw pin `progress` via HeroStage's new `scrubVelocitySource`
     prop (→ HeroScrub `velocitySource`, defaults to `progress`). VERIFIED by rAF-paced scroll
     sampling `canvas.dataset.frac`: slow ~240px/s → maxFrac 0 (always crisp); medium/fast →
     blends WHILE MOVING (motion-masked) but `frac` snaps to 0 the instant scrolling stops, at
     every speed. No ghost at any speed; still smooth. TUNABLE: `BLEND_MIN_VELOCITY=0.08`
     (HeroScrub.tsx ~L76, up = snap sooner/crisper, down = blend more/smoother), `SETTLE_MS=80`
     (~L81). `canvas.dataset.frac` (0 = crisp, >0 = blend) added as a verification hook.
  2. HERO HOLDS COMPLETED STATE ON REFRESH — mirrors the intro's `introSeen` sessionStorage.
     New `heroDone` key (PinnedHero.tsx, helpers `heroDone()`/`rememberHeroDone()` ~L113): set
     when the pin LATCHES (sequence resolved, pin released). `PinnedHeroDesktop` now initializes
     `latched`/`latchedRef` and `progress` FROM `heroDone()` — a refresh in a session where the
     hero already finished MOUNTS already-latched (pin pre-released, `progress=1`), so it
     restores the SETTLED END STATE (final frame 167 + full text) instead of replaying the
     typing scrub from frame 0. Two supporting fixes: (a) the scroll-compensation
     `useLayoutEffect` is SKIPPED on a refresh-restore mount (`skipScrollComp` ref) — there is no
     live collapse to compensate and the browser's own scroll restoration must not be disturbed;
     (b) `scrubFallbackSrc` uses the END frame when `latched` (not just under reduced motion), so
     even during the post-reload decode window the placeholder is the settled frame, never a
     frame-0 flash. If the hero has NOT completed this session it plays normally from frame 0.
     VERIFIED: complete hero → `heroDone=1`, pageH collapses 15833→7929; refresh → canvasFrame
     167, frac 0, pageH 7929, full text, no typing/intro replay; fresh session (storage cleared)
     → canvasFrame 0, pageH 15833, plays once. Reduced-motion path unchanged (always settled).
  - Mobile 375px re-verified V1 static (narrow: no canvas, character-hero.png, no grade div,
    none of the scrub/latch logic runs); no console errors on any load (desktop or mobile);
    `tsc -b && vite build` clean. Dev server left running.
  - CURRENT TUNABLE CONSTANTS after R9: PinnedHero.tsx — `HERO_CHAR_SCROLL_VH=648` /
    `HERO_TEXT_SCROLL_VH=220` / `HERO_SETTLE_SCROLL_VH=120` (L55-57), `MOTION_WEIGHT=1` (L75) +
    `CURVE_CDF`/`CURVE_OUT` (L77-78), `HERO_TEXT_WINDOWS` coefficients (L89). HeroStage.tsx —
    `GRADE_STRENGTH=0.5` (~L85, grade intensity). HeroScrub.tsx — `BLEND_MIN_VELOCITY=0.08`
    (~L76, blend/snap velocity floor), `SETTLE_MS=80` (~L81, post-stop crisp-snap delay),
    `DECODE_MAX_H=1080` (~L94). Session keys: `introSeen` (App.tsx) + `heroDone` (PinnedHero.tsx).
- v2 HERO R10 (2026-07-15, entry dead-zone + hand-jitter investigation):
  1. ENTRY DEAD-ZONE — CAUSE (measured, not guessed): the R6 motion curve had only 11
     keyframes, and Framer interpolates LINEARLY between keyframes, so the first segment
     (scroll 0-10% -> frames 0-32) spread scroll EVENLY across frames 0-16 = the near-static
     typing hold. Measured on the live build: the first two 120px wheel ticks landed on frames
     7 and 15 with visible-change 2.2/tick vs 4.7-9.5/tick everywhere after — i.e. ~2 scrolls
     of "nothing moves" right after the World-3 handoff. FIX: the curve is now built at PER-
     FRAME resolution from freshly measured inter-frame motion of all 168 frames (mean abs
     luma diff, 1/8 scale, alpha-weighted — the `FRAME_MOTION` array, PinnedHero.tsx L88),
     with a NOISE FLOOR (`MOTION_FLOOR=0.6`: typing/settle micro-motion barely counts, so true
     holds compress hard) and a GAMMA (`MOTION_GAMMA=1.3`: big beats get proportionally more
     room). Typing hold: 32.8vh -> 7.7vh of scroll (under one wheel tick). VERIFIED after: the
     first tick reaches frame 22 with visible-change 7.25, and every tick measures 6.1-9.7 —
     no flat stretch anywhere. `CURVE_IN`/`CURVE_OUT` are now derived (168 keyframes); the old
     hand-written `CURVE_CDF` is gone. `MOTION_WEIGHT` keeps its meaning (0 = linear).
  2. HAND JITTER — HONEST FINDINGS (three hypotheses checked):
     (a) Motion blur in source frames: RULED OUT — peak-motion frames (e.g. 81, hand pressing
     the lid) are crisp illustration-style renders, no blur to look bad frozen.
     (b) Hands moving fast across few frames: TRUE — and the source also has a PULSED motion
     cadence (near-repeat frames then a jump, e.g. diffs 1.5 -> 3.8 -> 1.7 -> 4.6 through the
     close; typical of frame-rate-converted AI video), so uniform scrub pacing bunched the
     motion. The per-frame curve from item 1 fixes both: scroll is allotted per ACTUAL frame
     motion, and the peak frames get ~2.5x the scroll room they had (17.8vh/frame at frame 81
     vs ~7.2 under the coarse curve) — the fastest hand motion now plays slower.
     (c) Velocity-gate snapping: TRUE — at slow scroll (below BLEND_MIN_VELOCITY) R9 drew
     successive INTEGER frames as instantaneous cuts; where adjacent frames differ a lot the
     cuts read as jitter. FIX = CHASE EASING (`CHASE_TAU=70`ms, HeroScrub.tsx L93): the drawn
     position now EASES toward the target (dt-corrected exponential), so every former hard cut
     is a ~100ms mini cross-fade drawn through the blend, converging EXACTLY on the target so
     rest is still one crisp frame (R9's no-ghost contract holds; parked frac -> 0 within
     ~0.5s, verified). Measured at slow scroll through the close: drawn steps mean 0.108 frame
     (was instant 1.0-frame cuts) — ~10x finer motion. NOTE this supersedes R9's "slow scroll
     always crisp WHILE MOVING": slow scroll now shows brief eased dissolves (that IS the
     smoothing); rest/parked is still always crisp.
     HONEST LIMIT: what remains is inherent to frame-scrubbing. The clip has 168 real poses;
     a scrub crossed slower than real playback cannot synthesize intermediate poses — it can
     only cross-fade, so very slow scrubbing of the fastest beats reads as a soft dissolve
     between poses rather than true continuous motion. Video playback hides this behind fixed
     30fps timing; a reader-paced scrub cannot. This is the best achievable without generating
     interpolated in-between frames (a heavier asset-regen job, NOT done); at normal reading
     scroll speeds the segment now reads smooth.
  - Mobile 375px re-verified V1 static (no canvas, character-hero.png); latch + refresh-restore
    regression passed (frame 167, frac 0, pageH 7929, full text); no console errors;
    `tsc -b && vite build` clean. Dev server left running.
  - CURRENT TUNABLE CONSTANTS after R10: PinnedHero.tsx — `HERO_CHAR_SCROLL_VH=648` /
    `HERO_TEXT_SCROLL_VH=220` / `HERO_SETTLE_SCROLL_VH=120` (L55-57); motion curve block L60-97:
    `MOTION_WEIGHT=1` (L82), `MOTION_FLOOR=0.6` (L83, up = compress holds harder),
    `MOTION_MIN=0.1` (L84), `MOTION_GAMMA=1.3` (L85, up = more room for big beats),
    `FRAME_MOTION` measured data (L88); `HERO_TEXT_WINDOWS` coefficients (L108). HeroStage.tsx —
    `GRADE_STRENGTH=0.5` (~L85). HeroScrub.tsx — `BLEND_MIN_VELOCITY=0.08` (L76), `SETTLE_MS=80`
    (L81), `CHASE_TAU=70` (L93, up = softer/laggier, down = snappier/steppier, 0-ish = R9 cuts),
    `DECODE_MAX_H=1080` (L106). Session keys: `introSeen` (App.tsx) + `heroDone` (PinnedHero.tsx).
- v2 HERO R11 (2026-07-16) — CLEAN SCRUB REBUILD. WHY: R3-R10 had layered FOUR interacting
  smoothing systems (fractional blend, velocity-gated snapping, chase easing, per-frame motion
  curve); each patched the previous complaint, together they fought (jitter/hanging/pixelation
  reports) and the result was worse than the early builds. Rebuilt from clean fundamentals
  instead of patching further. The old mechanisms (BLEND_MIN_VELOCITY / SETTLE_MS / CHASE_TAU /
  MOTION_* / FRAME_MOTION / CURVE_*) are DELETED, as is HeroStage's scrubVelocitySource prop.
  1. NEW TRIM — TYPING CUT ENTIRELY: the sequence now STARTS AT THE LAPTOP CLOSE (he arrives
     already holding the laptop, hand on the lid = "working" established instantly; close ->
     lower -> turn -> fold arms -> settle). New set `public/assets/hero-frames-1080-close/` =
     frames 30..167 of the prior graded extraction renumbered 000..137 — BYTE-IDENTICAL copies
     (cp, no re-encode: crop, skin pass v5, alpha feather all guaranteed unchanged) = source-
     native 30fps frames 102..239. 138 frames, WebP q82, 6.1MB. The old 168-frame
     `hero-frames-1080/` folder stays on disk for rollback but nothing references it.
  2. SCRUB REBUILT, ONE SMOOTHING MECHANISM (HeroScrub.tsx rewritten): fundamentals = full
     decode to module-cached resident ImageBitmaps gating `ready` (asset residency, not
     smoothing — cold drawImage ≈ 51ms, kept from R7), LINEAR scroll->frame map (NO motion
     curve — the trimmed clip is real motion nearly wall to wall), rAF-coalesced paint,
     repaint only on change (1/16-frame quantized). STAGE 1 (SCRUB_BLEND=false, integer frames
     only) evaluated honestly: mapping exact, every tick visible motion, but slow scroll
     (~240px/s over 31.5px/frame) = ~8fps whole-frame cuts — visibly steppy, same complaint
     documented against the original 12fps set. So ONE mechanism added: `SCRUB_BLEND=true` =
     fractional cross-fade (draw floor(pos) full + next frame at alpha frac) with its at-rest
     completion rule `REST_SNAP_MS=150` (on scroll pause, resolve to the nearest whole frame so
     a parked reader never holds a half-blend). No velocity gates, no chase, no curve. VERIFIED:
     scroll->frame mapping exact (scrollY 1592 -> pos 50.5 -> frame 51), rest ALWAYS crisp
     (frac=0 after every stop, repeatedly), latch/refresh/skip all land frame 137 frac 0, no
     hangs, no pixelation in screenshots, console clean. HONEST LIMIT (automation): the
     in-app browser pane suspends rAF/timers between interactions, so continuous slow-gesture
     smoothness couldn't be machine-sampled this round — it rests on the mechanism (painted
     output changes continuously with scroll position: sub-frame scroll = proportional alpha)
     plus the same draw path measured live in earlier rounds; needs a human eyeball pass.
  3. PACING: `HERO_PIN_SCROLL_VH` = 540 (char) + 220 (text) + 120 (settle) = 880svh total,
     ~3.9vh per frame (same per-frame room as R10's 648/168). LIVE-TUNE `HERO_CHAR_SCROLL_VH`
     (PinnedHero.tsx L58; higher = slower character motion).
  4. SKIP INTRO LANDS SETTLED: Journey gained an optional `onSkip` prop (fired by the Skip
     button only, BEFORE finish(); natural completion never fires it — sanctioned minimal
     frozen-file touch). App sets `heroSettled` on it -> `<PinnedHero settleNow>` ->
     PinnedHeroDesktop latches imperatively (progress=1, rememberHeroDone, skipScrollComp set,
     no scroll compensation — scroll is 0 under the journey). VERIFIED: click Skip -> settled
     hero (arms crossed, full text, KEEP GOING, pageH 7929, heroDone=1), refresh stays settled.
  5. PORTED UNCHANGED: refresh latch (`heroDone`), settle beat + KEEP GOING emphasis, grade
     layer at GRADE_STRENGTH=0.5 (HeroStage), sequential char->text phases with line-by-line
     HERO_TEXT_WINDOWS ("I do both." last), one-way latch + scroll compensation, mobile = V1
     static (re-verified at 375px: no canvas, character-hero.png, 0 v2 frame requests).
  - VERIFIED END-TO-END: fresh session plays once from frame 0 (close-begin pose, pageH 14969);
    complete -> latch (frame 137, pageH 7929); refresh -> settled restore; skip -> settled;
    mobile V1; console clean on every load; `tsc -b && vite build` clean. Dev server running.
  - CURRENT TUNABLE CONSTANTS after R11: PinnedHero.tsx — `HERO_CHAR_SCROLL_VH=540` /
    `HERO_TEXT_SCROLL_VH=220` / `HERO_SETTLE_SCROLL_VH=120` (L58-60, the three pin segments),
    `HERO_TEXT_WINDOWS` coefficients (L75). HeroStage.tsx — `GRADE_STRENGTH=0.5` (~L85).
    HeroScrub.tsx — `SCRUB_BLEND=true` (L64, flip false to A/B raw integer stepping),
    `REST_SNAP_MS=150` (L70, at-rest crisp resolve delay), `DECODE_MAX_H=1080` (L78, frame
    memory cap). Session keys: `introSeen` (App.tsx) + `heroDone` (PinnedHero.tsx). Journey.tsx
    has the `onSkip` prop (skip-settle hook).
- v2 HERO R12 (2026-07-17) — TARGETED OPTICAL-FLOW INTERPOLATION + renderer simplified to
  ZERO smoothing hacks. WHY: five rounds of rendering-side smoothing never killed two symptoms
  — a stuck feel for ~1-2s right after the World-3 handoff, and a hazy/blurry hand at the
  fastest motion. Root cause (confirmed): the SOURCE has a pulsed cadence (near-repeat frames
  then jumps — frame-rate-converted AI video), so there are too few TRUE poses at the fast
  beats; cross-fading between distant poses = the haze. Fix it at the ASSET level, not with
  more rendering tricks.
  1. PROOF-FIRST TEST (required stop): ran ffmpeg optical-flow interpolation
     (minterpolate=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1) on the worst-haze segment at 3x and
     inspected the SYNTHESIZED in-between frames at full fidelity. CLEAN — hands/fingers crisp,
     no warp/melt/ghost, even at the single fastest transition. Also validated the arm-cross
     (self-occlusion, the classic failure case): also clean (and it's slow motion anyway).
     Reported + got approval before building.
  2. TARGETED INTERPOLATION (scripts/build-flow-frames.cjs): measured per-frame motion across
     the 138 close frames; interpolate ONLY the two fast segments to 3x — close frames 40..62
     (laptop lower/close) and 78..92 (arm raise/cross) — and KEEP the slow/held segments at
     their existing real density (interpolating them adds payload without fixing anything). The
     interpolated frames are built FROM the graded close frames (flattened over FLAT_BG_1080,
     RGB optical-flow interpolated, then the EXACT static alpha feather re-applied — the feather
     is byte-identical on every frame, verified), so grade + feather are byte-preserved and
     there is NO seam with the untouched real frames (endpoint luma delta 1.23, smaller than a
     normal frame step; alpha delta 0). New set `public/assets/hero-frames-1080-flow/` = 204
     frames (40 + 64 + 15 + 40 + 45), WebP q82, 8.7MB (was 138 / 6.1MB; well under the 12MB
     cap — the targeted approach beat the 2x-uniform fallback). Old `hero-frames-1080-close/`
     kept on disk for rollback.
     KEY BONUS of variable density under the LINEAR map: the fast segments now hold 3x the
     frames, so they consume ~3x the scroll — the fast beats play SLOWER + smoother, and the
     slow holds get proportionally little scroll. Real motion, no runtime curve.
  3. RENDERER SIMPLIFIED — all smoothing hacks OFF. R11 had already deleted chase/velocity-gate;
     R12 turns the fractional blend OFF too (`SCRUB_BLEND=false`). The renderer is now the
     simplest correct thing: linear scroll->frame, resident bitmaps, rAF paint, INTEGER frames.
     Verified the interpolated frames ALONE are smooth with no hack: mapping monotonic (1 frame
     per ~21px, maxJump=1, no skips/stalls in both slow and fast regions), motion from the first
     tick, no haze (no cross-fade exists). `SCRUB_BLEND` kept only as an A/B escape hatch (true
     re-enables the cross-fade that caused the haze — NOT needed). Did NOT re-add any mechanism:
     none was provably needed.
  4. ENTRY FREEZE — GONE. Re-measured entering with momentum: every 120px tick from the FIRST
     produces visible motion (vis 4.2-9.6, no zeros; frame advances 0->6->11->17...). The old
     freeze was the R6-R10 motion curve wasting scroll on the typing hold; typing was cut in
     R11 and the curve is gone, so nothing eats the entry scroll now.
  - HONEST VERDICT: haze — the mechanism that caused it (cross-fade between distant poses) is
    GONE two ways (real in-between poses + blend off), so there is no haze by construction.
    Entry freeze — gone (measured, motion from tick 1). Fast-beat jitter — the fast segments are
    now finely sampled real poses that also get more scroll, so they read as controlled motion.
    LIMITATION I can't fully machine-test: the in-app automation pane throttles rAF/timers
    between interactions, so a truly CONTINUOUS slow human gesture couldn't be sampled; the
    smoothness rests on the mechanism (dense real poses + monotonic linear map, both measured)
    and needs a human slow-scroll eyeball to confirm subjectively. Not claiming more than the
    measurements support.
  - Ported unchanged: refresh latch, settle beat + KEEP GOING, grade layer (0.5), line-by-line
    text ("I do both." last), one-way latch, skip-intro-lands-settled, mobile = V1 static.
    VERIFIED: latch/refresh/skip/fresh all land the new end frame 203 (arms crossed, full text,
    pageH 7929); fresh plays from frame 0 (pageH 14969); mobile 375px = V1 static (no canvas,
    character-hero.png, 0 flow frames); console clean on every load; `tsc -b && vite build` clean.
  - CURRENT TUNABLE CONSTANTS after R12: PinnedHero.tsx — `HERO_CHAR_SCROLL_VH=540` /
    `HERO_TEXT_SCROLL_VH=220` / `HERO_SETTLE_SCROLL_VH=120` (L58-60), `HERO_TEXT_WINDOWS` (L75).
    HeroStage.tsx — `GRADE_STRENGTH=0.5` (~L85). HeroScrub.tsx — `SCRUB_BLEND=false` (~L76, OFF;
    true = A/B re-enable cross-fade), `REST_SNAP_MS=150` (~L80, dormant while blend off),
    `DECODE_MAX_H=1080` (~L88), `SCRUB_FRAMES_1080` = the 204-frame flow set (~L59). Interpolation
    rebuild: `node scripts/build-flow-frames.cjs` (FAST segments array at top). Session keys +
    Journey `onSkip` unchanged.
- v2 HERO R13 (2026-07-18) — first-entry freeze root-caused + fixed, source glitch frames
  removed, reversible-until-latched made explicit:
  1. FIRST-ENTRY FREEZE — ROOT CAUSE (instrumented, not the frames): the journey's wheel
     handler `preventDefault()`s EVERYTHING while mounted, and `finish()` was gated on the
     SPRING `t` (stiffness 120/damping 30/mass .5 — overdamped, slow pole ~230ms) crossing
     `HERO_COMPOSE.RELEASE=0.97` of the settle window — a "settle beat" PAST compose-complete
     (0.9). So after the hero already LOOKED composed, the spring crawled the final 0.07 while
     every wheel tick was silently swallowed (the 1-2s "freeze" on FIRST forward entry; re-entry
     is instant because the journey no longer exists). All the eager-init suspects were checked
     and were ALREADY eager: the pinned hero mounts behind the journey overlay at App mount,
     both HeroScrub instances decode all frames during the intro (shared module bitmapCache),
     and the pinned canvas is sized + painted at frame 0 before the handoff (verified in-page
     mid-intro: 2 canvases, both frame 0, width 1046). FIX (Journey.tsx `HERO_COMPOSE`, ~L1152):
     `RELEASE` 0.97 -> 0.90 = compose[1] — the lock releases the INSTANT the hero is visibly
     composed; zero post-visual swallow. VERIFIED with a full real journey run (cold open ->
     Q1 -> gag -> Q2 -> tunnels -> worlds -> arrival) driven by a paced synthetic-wheel
     momentum stream with per-event logging: finish() fired MID-stream (introSeen written
     between two ticks); exactly ONE wheel tick after it was still swallowed (the unmount
     listener-removal race, imperceptible at real ~50 events/s cadence); the very next tick
     scrolled the page and the scrub engaged. First entry now matches re-entry.
  2. GLITCH FRAMES — IN THE SOURCE, not the interpolation: the source mp4 is frame-rate-
     converted AI video and its OWN converter produced sheared garbage frames (row-striped
     forearm/hand) at the fastest beat: close-057 (bad) + close-059 (mild). R12's optical flow
     ingested them as inputs and smeared the damage across the synthesized neighbors (the
     "hand half-cut" glitch in the laptop-lowering, old flow frames 89-93; re-running with
     mc_mode=obmc reproduced it => garbage-in). FIX in scripts/build-flow-frames.cjs: `BAD =
     new Set([57, 59])` — excluded from interpolation INPUT and never emitted raw; the flow
     bridges 56->58->60 with clean synthesized poses. Rebuilt set: 198 frames (was 204), WebP
     q82, 8.4MB; `SCRUB_FRAMES_1080` length updated. End frame index is now 197. VERIFIED:
     full-fidelity scan of the rebuilt zone = no shear/striping (3 frames of mild natural
     motion softness where the flow bridges the gap, reads as speed); in-browser slow
     back-and-forth through the zone steps monotonically 84..96 both directions; the formerly
     glitched scroll position renders clean. An outlier scan of all 138 close frames found no
     other damaged frames (settle-tail "outliers" are micro-sway noise, detour ~1 luma).
  3. REVERSIBLE-UNTIL-LATCHED — the explicit rule, verified end to end: BEFORE completion the
     scrub is fully reversible (progress mirrors scroll both ways; verified exact frame mapping
     scrolling forward AND backward: 700->32, 900->41, 2200->100, 0->0; no premature latch).
     ON completion (pin end reached) the one-way latch engages for the session (`heroDone`):
     scroll back up shows the SETTLED hero (verified: after latch, scrollY 0 still shows frame
     197 + full text — no rewind/un-folding), refresh restores settled, skip-intro lands
     settled. This was already the implemented behavior — R13 verified every state + transition
     and documents it as the contract. NOTE: entering the pin region from below (e.g. #work
     back-link then scrolling up) also latches — sanctioned: the reader never scrubs backwards
     into an unresolved hero.
  - Mobile 375px re-verified V1 static (no canvas, character-hero.png, 0 flow frames); no
    console errors on any load; `tsc -b && vite build` clean. Dev server left running.
  - CURRENT TUNABLE CONSTANTS after R13: PinnedHero.tsx — `HERO_CHAR_SCROLL_VH=540` /
    `HERO_TEXT_SCROLL_VH=220` / `HERO_SETTLE_SCROLL_VH=120` (L58-60), `HERO_TEXT_WINDOWS` (L75).
    HeroStage.tsx — `GRADE_STRENGTH=0.5` (~L85). HeroScrub.tsx — `SCRUB_BLEND=false` (~L76),
    `REST_SNAP_MS=150` (~L80, dormant), `DECODE_MAX_H=1080` (~L88), `SCRUB_FRAMES_1080` = the
    198-frame flow set (~L59). Journey.tsx — `HERO_COMPOSE.RELEASE=0.9` (~L1163, the handoff
    release point; raising it back re-introduces the first-entry swallow window). Interpolation
    rebuild: `node scripts/build-flow-frames.cjs` (FAST segments + BAD exclusions at top).
    Session keys: `introSeen` (App.tsx) + `heroDone` (PinnedHero.tsx); Journey `onSkip` hook.
- v2 HERO R14 (2026-07-18) — BIDIRECTIONAL SCRUB: reverse inside the hero + REVERSE HANDOFF
  back into World 3 (pre-completion only; the one-way latch is untouched):
  1. DIAGNOSIS FIRST: reverse INSIDE the pin already worked (verified with real wheel input:
     8 ticks down -> frame 37, 4 up -> frame 18; progress mirrors scrollYProgress both ways,
     and the text lines reverse with it — all Framer transforms are bidirectional). The
     genuinely missing piece was PAST frame 0: at page top, wheel-up hit a dead end (the
     journey no longer existed), which read as "backward scroll does nothing / stuck".
  2. REVERSE HANDOFF WIRING (three small pieces, mirror of the forward handoff):
     - Journey.tsx `resume` prop: mounts mid-journey — phase "handoff", target parked at
       `SEG.settle[0] + LEN.settle * (RELEASE - RESUME_BACKOFF)` (`RESUME_BACKOFF=0.04`,
       ~L1188 next to HERO_COMPOSE). The spring initializes AT the target, so the mount is
       static (no change event -> the release listener cannot insta-finish) and shows the
       COMPOSED arrival — pixel-matched with the pin's frame 0 (all compose transforms rest
       past ~0.6). Reversing recedes into World 3 / tunnels via the journey's own
       bidirectional drive (floor stays clamped at 1: the questions never replay); scrolling
       forward crosses RELEASE and finish() hands off into the pin again. Repeatable.
     - PinnedHero `onReverseOut` prop (-> PinnedHeroDesktop wheel listener): fires only when
       ALL of: deltaY < 0, scrollY <= 1, progress <= 0.002, NOT latched, NOT reduced motion.
       So it fires exactly when reverse has nowhere else to go, and never after completion.
     - App.tsx `resumeJourney` state: reverse-out sets it (journey remounts with `resume`),
       onComplete clears it; `showJourney = (!journeyDone || resumeJourney) && ...`; the
       callback is WITHHELD while the journey is mounted (cannot re-fire under the overlay).
  3. VERIFIED END-TO-END (desktop 1280): scrub to frame ~37 -> reverse rewinds frames exactly
     -> at top, wheel-up remounts the journey showing the composed arrival (Skip button back)
     -> 40 reverse ticks recede through World scenes into a tunnel -> 50 forward ticks
     re-release into the pin (journey unmounted, overflow restored, frame 0, heroDone still
     unset) -> scrub works again (frame 23 @ scrollY 500) -> complete -> latch (frame 197,
     pageH 7929) -> wheel-up at top does NOT remount the journey, settled hero holds ->
     refresh restores settled. NOTE: the in-app pane's synthetic scroll gesture emits no
     wheel events at scroll-top, so the trigger was verified with dispatched WheelEvents;
     real hardware fires wheel at page top regardless (that is the whole trigger surface).
  4. ACCEPTED ARTIFACT (deliberate decision, not an open bug): the residual hand-dissolve
     softness in ~3 flow frames of the laptop-lowering (where the flow bridges the excluded
     source-damaged frames 57/59) is ACCEPTED as-is — visible only under deliberate
     frame-by-frame inspection, reads as motion softness in normal scrolling. Do not chase it.
  - Mobile 375px re-verified V1 static (no canvas, character-hero.png, 0 flow frames; wheel-up
    does NOT mount the journey — no reverse-out on narrow); no console errors on any load;
    `tsc -b && vite build` clean. Dev server left running.
  - CURRENT TUNABLE CONSTANTS after R14: unchanged from R13 (PinnedHero L58-60 pin segments,
    HERO_TEXT_WINDOWS L75; HeroStage GRADE_STRENGTH=0.5; HeroScrub SCRUB_BLEND=false /
    REST_SNAP_MS / DECODE_MAX_H, 198-frame flow set; Journey HERO_COMPOSE.RELEASE=0.9) PLUS
    Journey `RESUME_BACKOFF=0.04` (~L1188, how far below RELEASE a resume mount parks).
    Session keys unchanged. New props: Journey `resume`, PinnedHero `onReverseOut`.
- v2 HERO R15 (2026-07-18) — ONE-WAY JOURNEY->HERO BOUNDARY; forward handoff swallow = 0.
  DECISION + RATIONALE: the worlds/tunnels are code-animated DOM layers, the hero is a canvas
  frame-scrub — two different animation systems. Crossing that boundary costs a system swap
  (pin engage/release, mount/unmount, scroll-control handover) in EITHER direction: it was the
  residual forward delay AND the R14 reverse-handoff jerk — same seam, two directions. R15
  stops trying to make a seamless two-way boundary between different systems: the journey
  flows FORWARD ONLY. The R14 reverse handoff is REMOVED (Journey `resume` prop +
  RESUME_BACKOFF, PinnedHero `onReverseOut`, App `resumeJourney` — all deleted).
  1. ONE-WAY BOUNDARY: once the pin engages, the worlds are unreachable for the session. The
     scrub stays fully reversible pre-completion DOWN TO frame 0, where it SOFT-STOPS (page
     top; further wheel-up simply does nothing). VERIFIED: forward to frame 55 -> reverse
     rewinds 55 -> 32 -> 0; 8 wheel-ups at top: scrollY stays 0, frame stays 0, NO journey
     remount, no accidental latch, no dead zone/jerk.
  2. FORWARD DELAY KILLED (the R13 floor, "one swallowed tick at the unmount race", is gone):
     since the journey is never re-entered, finish() now tears the scroll machinery down
     SYNCHRONOUSLY — it restores html/body overflow itself (not waiting for React unmount),
     and all input handlers (wheel/touch/key) stop preventDefault-ing the instant `doneRef` is
     set. So the very next event after release scrolls the page natively, even before the
     unmount commits. All other first-entry init was ALREADY eager (R13 audit: pinned hero
     mounts at App mount behind the overlay, both HeroScrub instances share the module
     bitmapCache and decode during the intro, canvas sized+painted at frame 0 pre-handoff).
     MEASURED (full real journey run, paced synthetic momentum stream, per-event log of
     phase/target/spring/defaultPrevented/overflow/scrollY): swallowedAfterRelease = 0 —
     release fired mid-stream and the FIRST event after it was already un-prevented with
     overflow unlocked; the next tick scrolled; the stream ran uninterrupted into the scrub
     (deep into the frames). HONEST FLOOR: ~580ms of scroll-inert time remained in that run
     between "user's input exhausted" (target clamped at end) and release — that is the
     World-3 dissolve -> hero COMPOSE ANIMATION itself playing out (a wheel-slamming user
     outruns the spring). It is the intentional arrival beat, not lazy init; at natural
     reading pace the spring is nearly caught up and this window shrinks toward zero.
  3. FULL RULESET (final): journey reversible to-and-fro (worlds/tunnels; questions never
     replay) UNTIL the release into the pin -> boundary is one-way -> scrub reversible down to
     a frame-0 soft stop until completed -> one-way latch on completion (settled hero, no
     rewind) -> refresh restores settled -> Skip Intro lands settled -> fresh session plays
     once. ALL re-verified this round (latch frame 197 / pageH 7929; refresh settled; skip
     settled; fresh plays with full pin).
  - Mobile 375px re-verified V1 static (no canvas, character-hero.png, 0 flow frames); no
    console errors on any load; `tsc -b && vite build` clean. Dev server left running.
  - CURRENT TUNABLE CONSTANTS after R15: PinnedHero.tsx L58-60 pin segments, HERO_TEXT_WINDOWS
    L75; HeroStage.tsx GRADE_STRENGTH=0.5; HeroScrub.tsx SCRUB_BLEND=false / REST_SNAP_MS /
    DECODE_MAX_H, 198-frame flow set; Journey.tsx HERO_COMPOSE.RELEASE=0.9 (the R14
    RESUME_BACKOFF is gone). Session keys: introSeen (App.tsx) + heroDone (PinnedHero.tsx).
    Props: Journey `onSkip` only; PinnedHero `settleNow` only. The accepted-artifact note from
    R14 STANDS: the residual hand-dissolve softness (~3 flow frames in the laptop-lowering,
    where the flow bridges the excluded source-damaged frames 57/59) is a deliberate
    acceptance, not an open bug — do not chase it.
- v2 HERO R16 (2026-07-19) — ENTRY SCROLL-CUE on the pre-motion hero. WHY: at the World-3
  handoff the hero's first frame (laptop-holding, left side blank) gave no signal that
  scrolling drives an animation — a first-time visitor could read it as the final state and
  move on; the cue also papers over the brief residual first-entry beat. WHAT: a "KEEP
  SCROLLING ↓" cue in the empty left area, styled EXACTLY like the post-completion "KEEP
  GOING" cue in HeroStage (text-xs font-semibold uppercase tracking-[0.24em] text-ink/70
  sm:text-sm, animate-bounce ↓, lg-only) and aligned to the text plane's left edge (max-w-7xl
  px-6 sm:px-10 container), vertically centered — where the headline later lands, long after
  the cue is gone. BEHAVIOR: lives in PinnedHeroDesktop's sticky section only (so: never on
  mobile — V1 static has no pin — and never under reduced motion). Outer wrapper fades IN
  softly (0.5s delay, 0.6s) so it doesn't pop at the handoff seam; inner span opacity is a
  transform of pin progress over [0, ENTRY_CUE_FADE=0.02] — fully gone within ~1 wheel tick
  (~17.6svh) of scrub motion. Latched mounts (refresh-restore / skip-intro) have progress 1,
  so it never shows there. Reversing back to frame 0 pre-completion brings it back (the
  reader is in the pre-motion state again — the prompt is still true). VERIFIED (desktop
  1280): pre-motion opacity 1 at the correct spot; scrollY 70 -> opacity 0.5 @ frame 3;
  scrollY 400 -> opacity 0 @ frame 18; back to top -> returns; complete -> latch: entry cue 0,
  bottom KEEP GOING present at opacity 1 (unchanged); refresh-settled: entry cue 0. Mobile
  375px: V1 static, cue NOT in the DOM at all. No console errors; tsc + build clean.
  TUNABLE: `ENTRY_CUE_FADE` (PinnedHero.tsx ~L72, fade band as fraction of pin progress);
  cue text/placement in the R16 block of PinnedHeroDesktop's return.
- v2 HERO R17 (2026-07-19) — FIRST-ENTRY FREEZE **ENUMERATED** (not guessed) + halved; entry
  cue decoupled from motion and enlarged.
  1. THE ENUMERATION (per-event trace of a real scroll-slammed journey: every wheel event
     logged with phase / target / spring / scrollYProgress / pin progress / canvas frame /
     scrollY / body-overflow / defaultPrevented). RESULT — **there is NO lazy initialization
     left to eager-init.** First-run vs "warm" difference list, with timings:
       - canvas element mounted + painted at frame 0 ....... warm from t=2ms (App mount)
       - HeroScrub full decode to resident ImageBitmaps .... warm before the handoff (the
         canvas only replaces the fallback <img> once ALL frames decoded, and the trace shows
         `frame=0` on the canvas throughout the whole journey)
       - useScroll bound to the pin wrapper ................ warm from t=2ms
       - pin wrapper height / sticky layout ................ warm (wrapper is full height from
         mount; `scrollYProgress` responded on the FIRST post-release event)
       - lazy imports / observer registration .............. none exist on this path
       - **release -> first scrub advance ................. 33ms (ONE sampler tick)**
     i.e. the instant control transfers, the scrub advances. Nothing initializes on first pin
     engagement. Prior rounds' "3->2->1 scroll" improvements were never init work at all.
  2. WHAT THE FREEZE ACTUALLY IS (measured): the user's input maxed `target` at t=2830ms, but
     the overdamped journey spring (stiffness 120 / damping 30 / mass .5, slow pole tau ~231ms
     — measured 239ms from the trace) needed **546ms** more to crawl up to the release point.
     All **17** wheel ticks in that window were `preventDefault`ed by the still-mounted
     journey. That is the entire freeze: the hero's ARRIVAL COMPOSE ANIMATION playing out
     while a fast scroller waits for it. It is not initialization, so no amount of eager-init
     could ever have removed it — which is why five rounds of frame/curve work never touched it.
  3. THE FIX (release earlier, provably pixel-identical): the spring drives the WORLDS too, so
     it cannot be retuned (worlds untouched). But the hero is VISUALLY FINISHED long before
     composeProgress 1: every HeroStage compose transform reaches its end value by
     composeProgress **0.6** (portOpacity by .5, portComposeY by .55, portScale/bgScale by .6;
     bg blobs hidden under flatMeld, arrival text pinned to 0 by the v2 context), and World 3
     has fully receded by `settle[0] + 0.45*LEN.settle` — BEFORE that. So `HERO_COMPOSE.RELEASE`
     0.9 -> **0.65** (settle-window fraction, = composeProgress ~0.66, past 0.6 with margin and
     past World 3's recede). MEASURED AFTER, same instrumented run: spring-settle window
     **546ms -> 251ms**, swallowed ticks **17 -> 8**, release->scrub still 30ms. ~54% cut, with
     ZERO visual change (all transforms already at end values at release).
     HONEST RESIDUAL FLOOR: ~251ms. That is the genuine arrival compose (composeProgress 0 ->
     ~0.66) that a scroll-slamming user outruns. Going below ~0.6 WOULD visibly truncate the
     arrival (portrait pops mid-rise), so this is the floor for this architecture. At natural
     reading pace the spring keeps up and the window trends to zero.
  4. ENTRY CUE DECOUPLED FROM MOTION + ENLARGED: the cue's outer wrapper had an entrance
     animation (`delay 0.5s`), so it faded in a beat AFTER the hero appeared — exactly the
     moment it was meant to cover. The wrapper animation is REMOVED: the cue is at full
     opacity the instant the pin is live (progress 0), and its opacity is now a function of
     scrub advance ONLY (`entryCueOpacity` over [0, ENTRY_CUE_FADE]) — never a timer.
     VERIFIED in the trace: `cue=1` on the release sample, `cue=0.01` on the very next sample
     (frame 6), `cue=0` by frame 13. ENLARGED on desktop: 14px -> **16px**, tracking .24em ->
     .28em, arrow 18px -> **24px**, gap-3 -> gap-4 (measured live: 16px / 4.48px / 24px vs the
     post-completion KEEP GOING cue's 14px) — same design tokens (semibold, uppercase, ink/70,
     bouncing arrow), just larger. NOTE (honest): during the residual 251ms the journey overlay
     is still on top, so the cue cannot be seen there — the reader is looking at the journey's
     own composing arrival, and the cue appears the instant control transfers.
  - Post-completion KEEP GOING unchanged (verified opacity 1 at latch, entry cue 0). Latch
    (frame 197 / pageH 7929), refresh-settled, skip-settled all re-verified. Mobile 375px = V1
    static: no canvas, character-hero.png, 0 flow frames, entry cue NOT in the DOM. No console
    errors; `tsc -b && vite build` clean. Dev server left running.
  - `window.__pinDebug` (DEV-only, PinnedHero.tsx) added alongside the existing
    `window.__journeyDebug`: exposes scrollYProgress / progress / wrapRect / latched for
    exactly this kind of per-event tracing. Keep it — it is how this round was solved.
  - CURRENT TUNABLE CONSTANTS after R17: unchanged from R15 PLUS Journey.tsx
    `HERO_COMPOSE.RELEASE=0.65` (~L1197, the handoff release point — raising it back toward 0.9
    re-introduces swallowed ticks; below ~0.6 truncates the arrival) and PinnedHero.tsx
    `ENTRY_CUE_FADE=0.02` (~L72) + the R17 cue block in PinnedHeroDesktop's return.
- v2 HERO R19 (2026-07-19) — THE REAL FREEZE KILLED: dead LEAD-IN + dead TAIL removed from the
  World-3->hero handoff (both ends, no spring physics change). This is the freeze the user
  actually FELT ("character rises, comes fully up, stands still, THEN scroll is still blocked
  ~1-2s") — distinct from what R13/R17 chased.
  1. ROOT CAUSE, RE-MEASURED CORRECTLY (the prior rounds' mistake): the felt freeze is NOT the
     spring crawling to release (that tail is only ~96-162ms). It is the SUM of two dead SCROLL-
     DISTANCE bands that produce no character motion — and distance is what a reader feels, not
     slammed-run elapsed time. Instrumented at natural cadence (rendered portrait transform via
     DOMMatrix off getComputedStyle, NOT a MotionValue/opacity trace; wheel probe reading the
     journey listener's own defaultPrevented): DEAD LEAD-IN ~202px (compose[0]=0.16 started the
     arrival 16% into the settle window, so 202px passed with the character still opacity 0 —
     World 3 fading, nothing arriving) + DEAD TAIL ~144px (RELEASE=0.65 sat 0.16 spring-units
     past the portrait reaching full opacity, so scroll stayed locked on a motionless character).
     346px of an 819px window = 42% dead => ~1.15s at 300px/s, ~1.73s at 200px/s — exactly the
     complaint. R13 (0.97->0.9) and R17 (0.9->0.65) only nudged the TAIL and measured SLAMMED
     runs (same dead distance crosses in ~1/6 the time), so their traces read green while the
     felt freeze survived. The LEAD-IN had never been examined in any round (compose[0] was
     treated as a frozen tuning constant).
  2. BOTH-ENDS FIX (Journey.tsx ~L1195-1235, additive constants, NO physics change — the
     useSpring stiffness:120/damping:30/mass:0.5 at ~L235 is untouched, so the worlds' recede is
     byte-identical):
     - `COMPOSE_START` 0.16 -> 0.02 (lead-in): the character begins arriving as World 3 starts
       receding. Kills the lead-in and overlaps the arrival with the recede = a clean CROSS-
       DISSOLVE (character + the "Build" office/desk scene share a warm palette + laptop motif,
       so they blend, not clash — verified by rendered screenshots at spring 9.34 / 9.55 / 9.83).
     - `HERO_RELEASE` 0.65 -> 0.495 (tail): the scroll-lock releases at PERCEPTUAL settle
       (spring ~9.84), not 0.16 units past it.
     KEY CALIBRATION NOTE (why RELEASE is 0.495, not the 0.545 first proposed): the two ends are
     NOT independent. Lowering COMPOSE_START widens the compose window, so every compose transform
     finishes EARLIER in spring-space and the perceptual-settle point moves DOWN with it (measured
     ~9.90 under the old window -> ~9.81 under the new). A fixed 0.545 (the naive "opacity-complete
     under the OLD geometry" value) therefore left a 122px tail; RELEASE must track the new settle
     point. 0.495 releases at spring ~9.84 = perceptual settle + a ~20px safety margin so the
     portrait never pops mid-rise (the sub-pixel rise / ~1% scale micro-settle continues sub-
     threshold to ~9.92 but is imperceptible under EASE, and the pin's canvas frame 0 is pixel-
     matched, so the scroll takes over on a visually settled character).
  3. MEASURED BEFORE/AFTER at natural cadence (rendered-transform instrumentation):
       DEAD LEAD-IN: 202px -> ~40-60px (and no longer dead — the character now fades in over the
                     recede, so there IS motion throughout it).
       DEAD TAIL:    144px -> ~31px (target hit).
       FELT FREEZE (character visually settled but scroll locked = the TAIL only): ~1.15s @ 300px/s
                    -> ~0.1s @ 300px/s / ~0.15s @ 200px/s.
       Total dead distance 346px -> ~91px (74% cut); the only truly static-and-locked band is now
       the 31px tail.
  4. HUMAN-VISIBLE PROOF (rendered screenshots, journey layer composites normally unlike the pin's
     sticky canvas): spring 9.34 = character fading in with the office scene still visible (cross-
     dissolve); 9.55 = character dominant, World 3 a faint wash; 9.83 (release point) = World 3
     gone, character fully composed + clean, pixel-matched to pin flow frame 0. The overlap reads
     as a clean dissolve, not busy.
  5. ALL DOWNSTREAM STATES RE-VERIFIED UNCHANGED: forward handoff lands pin frame 0 / progress 0 /
     not latched (pixel-matched); scrub advances 0->190->197 and latches (heroDone=1, page
     collapses, "I do both" headline present = reveal unchanged, still only at sequence end);
     refresh-restore = settled frame 197 + full text, no replay; skip-intro = settled arms-crossed
     END frame + full headline + KEEP GOING; 375px mobile = V1 static (no canvas, 0 v2/flow frames,
     character-hero.png, entry cue NOT in DOM). `tsc -b && vite build` clean. Dev server left running.
  - CURRENT TUNABLE CONSTANTS after R19 (Journey.tsx, LIVE-TUNABLE via HMR — nudge while scrolling
    the handoff): `COMPOSE_START=0.02` (~L1229, arrival start / World-3 overlap; lower = character
    arrives even earlier) and `HERO_RELEASE=0.495` (~L1230, scroll-lock release point; lower = frees
    sooner but must stay >= perceptual settle ~0.47 or the portrait pops mid-rise). `HERO_COMPOSE`
    now reads `compose:[COMPOSE_START,0.9]` / `RELEASE:HERO_RELEASE`. compose[1]=0.9 unchanged. All
    other R15-R17 constants unchanged (PinnedHero pin segments L58-60, HERO_TEXT_WINDOWS,
    ENTRY_CUE_FADE; HeroStage GRADE_STRENGTH; HeroScrub SCRUB_BLEND/198-frame flow set).
- v2 HERO R20 (2026-07-19) — ENTRY CUE WELDED TO LAPTOP MOTION (scrub-anchored, no timer).
  PROBLEM: the "KEEP SCROLLING" cue faded over a FIXED progress band (`ENTRY_CUE_FADE=0.02`,
  ~176px of pin) starting at pin progress 0 — a scroll band, not a motion beat — so at any real
  scroll speed it flashed and vanished in tens of ms before it could be read, and nothing tied
  its lifetime to a visible event (it could even fade during a static instant). FIX: the cue's
  opacity is now a PURE FUNCTION OF THE SCRUB FRAME INDEX (scrubPhase * 197, the 198-frame flow
  set), locked to two beats of the laptop-close motion so it appears/disappears at the same
  visible poses regardless of scroll speed.
  1. THE ANCHORS (identified by inspecting the actual flow frames — the set has variable density
     from R12/R13 interpolation, so beats are NOT index-arithmetic; read the images):
     - ANCHOR A = frame 0 (scrubPhase 0): the pin's first frame — the fully-arrived hero with
       fingers on the OPEN laptop lid, about to push it closed (the rise/dissolve happened in the
       journey layer above; at pin frame 0 the character has fully appeared). Cue fully visible (1)
       the instant the reader arrives.
     - HOLD = frame 6 (~50 deg lid): opacity held at 1 through here, so the cue stays full through
       the early close motion instead of fading immediately.
     - ANCHOR B = frame 10 (scrubPhase 10/197 ≈ 0.051; lid ~38 deg = roughly HALF closed): cue
       fully faded (0). Clearly before the lid finishes (~frame 25) and well before the laptop
       lowers. From HOLD->B the cue eases 1->0 (cubicBezier(0.4,0,1,1) per segment, smooth, no
       cut). Past B it stays 0 for the rest (lid finish / lower / turn / arm-fold / headline).
     Lid-close map (measured from the frames): f0 ~95 deg (open) / f5 ~55 / f8 ~45 / f12 ~35 /
     f20 ~20 / ~f25 shut.
  2. MEASURED OPACITY (live, welded exactly): f0-4 = 1.0, f6 = 0.93, f8 = 0.60, f10 = 0.0,
     f12+ = 0.0. Smooth fade, no abrupt cut. On a latched mount (refresh-restore / skip-intro)
     scrubPhase is 1 so the cue is 0; reversing toward frame 0 pre-completion brings it back.
  3. HONEST SPAN / READABILITY (stated so it's not oversold): at ~27px/frame (900px viewport) the
     cue spans frame 0->10 ≈ 279px of scroll, full-opacity portion (0->6) ≈ 165px. That is welded
     to the visible lid-close beat (can't fade during a static instant, unlike the old band) but
     it is still a SHORT beat: ~186ms at 1500px/s, ~465ms at 600px/s, ~930ms at 300px/s. This is
     inherent to the user's chosen anchor (half-closed lid is physically a small slice of the
     linear scrub) — it is ~1.75x the old band, not a large dwell. TO EXTEND: push
     `ENTRY_CUE_B_FRAME` out (e.g. ~20 = lid nearly shut, or ~40 = laptop lowering / the dense
     interpolated segment) for a longer readable window; the constants are live-tunable via HMR.
  4. HUMAN-VISIBLE PROOF (rendered screenshots — the pin canvas DID composite mid-pin this round,
     unlike the blank-canvas note from R13/R17; captured in session): (i) mid-dissolve (spring
     9.44) = cue hidden (it lives in the pin, occluded by the opaque z-[60] journey overlay; DOM
     opacity 1 but not on screen); (ii) frame 2 = "KEEP SCROLLING" full, fingers on lid; (iii)
     frame 7 (op 0.97) = cue up over the lid closing ~48 deg; (iv) frame 10 (op ~0.01) = lid half
     closed, cue gone; (v) frame 20 = lid nearly shut, cue absent.
  5. UNCHANGED (re-verified): R19 freeze fix (Journey.tsx untouched); spring/worlds; headline
     reveal (still only at sequence end, "I do both." present at latch); one-way latch (frame 197,
     heroDone=1, page collapses, cue op 0); refresh-restore (settled 197, cue 0); skip-intro
     (settled, cue 0); pixel-matched handoff (lands pin frame 0). 375px mobile = V1 static (no
     canvas, 0 v2 frames, cue NOT in DOM). `tsc -b && vite build` clean. Dev server left running.
- v2 HERO R21 (2026-07-20) — ENTRY CUE ANCHOR B RETUNED to lowering-start (holds through the
  max-close pose). R20 put B at frame 10 ("lid ~half closed") — too early and too brief: the cue
  faded DURING the close and, at fast scroll, its ~279px span still flashed away. CORRECTED MOTION
  READING (from inspecting the frames): the laptop NEVER fully shuts — the lid closes to a
  MAX-CLOSE angle (~11°) and PLATEAUS while the laptop is still held up at chest (frames ~25-33,
  the pose the user's screenshot pins), THEN the character LOWERS the whole laptop down and out of
  frame without shutting it further (lowering starts ~frame 35: f35 begins dropping, f38 clearly
  descending, f45 at waist). R20's "lid finishes ~25" was wrong; 25 is where the lid REACHES
  max-close, not where it finishes.
  NEW ANCHORS (PinnedHero.tsx): `ENTRY_CUE_A_FRAME=0` (unchanged — fingers on lid, cue full on
  arrival), `ENTRY_CUE_HOLD_FRAME=32` (full opacity held all the way through the lid close AND the
  max-close pose — the screenshot pose is fully covered), `ENTRY_CUE_B_FRAME=40` (fully faded;
  eases 1->0 across HOLD->B = through the max-close→lowering gap, gone as the lower gets underway).
  MEASURED OPACITY (live): frames 0-30 = 1.0 (full through the whole close + max-close), f32=0.97,
  f34=0.80, f36=0.54, f38=0.21, f40=0.0, f42+=0.0 — smooth, no cut.
  MEASURED SPAN (live, 25.2px/frame at 900px viewport): frame 0->40 ≈ 1008px (≈3.6x R20's 279px);
  full-opacity portion 0->32 ≈ 816px. READABLE-DURATION at natural cadence — full-opacity 816px:
  ~544ms @1500px/s, ~1360ms @600px/s, ~2720ms @300px/s; until fully gone 1008px: ~672ms @1500,
  ~1680ms @600, ~3360ms @300. So even a fast scroller sees the cue at full for >0.5s (vs R20's
  ~186ms), tied to the visible close+max-close motion.
  HUMAN-VISIBLE PROOF (rendered screenshots, journey driven to completion then real page-scroll —
  captured in session): (i) frame 0 = "KEEP SCROLLING" full, fingers on open lid; (ii) frame 30
  (MAX-CLOSE pose = the user's screenshot: lid ~11°, laptop held up at chest) = cue STILL fully
  visible; (iii) frame 40 (lowering underway, laptop descending) = cue faded to 0; (iv) frame 50
  (laptop lowering further) = cue absent. NOTE: the sticky+canvas layer intermittently renders
  BLANK in the automated compositor at deeper pin scroll (known R13/R17 artifact; getImageData
  confirms the character IS drawn) — the clean proof frames were captured via the natural
  completion + real-scroll path, where it composited.
  UNCHANGED (re-verified): R19 freeze fix + Journey.tsx untouched; spring/worlds; headline reveal
  (only at sequence end, "I do both." present at latch); one-way latch (frame 197, heroDone=1, page
  collapses, cue 0); refresh-restore (settled 197, cue 0); skip (settled, cue 0); pixel-matched
  handoff (lands pin frame 0). 375px mobile = V1 static (no canvas, 0 v2 frames, cue NOT in DOM).
  `tsc -b && vite build` clean. Dev server left running.
  - CURRENT TUNABLE CONSTANTS after R21 (PinnedHero.tsx, replacing the deleted `ENTRY_CUE_FADE`):
    `ENTRY_CUE_A_FRAME=0` (~L101, fully-visible frame), `ENTRY_CUE_HOLD_FRAME=32` (~L102, full-opacity
    held-through the max-close pose), `ENTRY_CUE_B_FRAME=40` (~L103, fully-faded frame — lower toward
    ~35 to have it gone exactly at lowering-start, raise for a longer dwell); the opacity transform is
    off `scrubPhase` at `[A,HOLD,B]/_FC -> [1,1,0]` with a per-segment ease. `cubicBezier` in the
    framer-motion import. All R15-R19 constants unchanged (pin segments, HERO_TEXT_WINDOWS; HeroStage
    GRADE_STRENGTH; HeroScrub SCRUB_BLEND/198-frame flow; Journey COMPOSE_START=0.02 / HERO_RELEASE=0.495).
- STATUS (2026-07-08): the scrub MECHANISM is BUILT and VERIFIED with placeholder frames.
  `src/components/HeroScrub.tsx` preloads an ordered frame array, draws to a `<canvas>` via
  requestAnimationFrame, maps hero scroll progress (Summit's `depth` MotionValue, 0 at top ->
  1 scrolled through) to frame index, shows the static hero image until all frames decode
  (and stays on it if any frame fails), and renders a single static frame 0 under
  prefers-reduced-motion (no scrub).
- GATED behind `USE_SCRUB` in `src/components/HeroStage.tsx` (top of file). DEFAULT `false`
  = the current static hero, byte-identical behaviour. Flip to `true` to preview the scrub.
  The canvas replaces ONLY the portrait `<motion.img>` inside the mid plane; all compose/
  parallax wrappers and the intro->hero seam are untouched (the journey's arrival drives
  `depth` as a constant 0, so the scrub sits on frame 0 during the intro).
- FRAMES, two switchable sets (pick via `SCRUB_SOURCE: "real" | "placeholder"` next to
  `USE_SCRUB` in HeroStage.tsx; both exported from HeroScrub.tsx):
  1. `public/assets/hero-frames/` — 30 opaque numbered test cards (640x800, hue-shift +
     frame number + orbiting dot + progress bar), by `scripts/gen-hero-frames.cjs`.
  2. `public/assets/hero-frames-real/` — 30 TRANSPARENT real-art look-test frames (720x900
     RGBA) built from the actual hero cutout `character-hero.png` by
     `scripts/gen-hero-frames-real.cjs` (pure-Node PNG decode->affine transform->encode,
     premultiplied-alpha bilinear so edges never fringe; frame 0 = identity, then a small
     horizontal drift + 4-degree rotation about bottom-center so scrubbing is visible while
     the figure stays grounded). NO external service, NO paid generation for either set.
- LOOK-TEST RESULT (2026-07-08, verified at 1280px desktop with the radial mask active):
  the real cutout scrubs through the canvas and MELDS INTO THE OATMEAL exactly like the
  static `<img>` — no visible box, no halo, at top (frame 0, pixel-equivalent to the static
  hero), mid (frame 15) and late (frame 20/27) scroll. MASK RECONCILIATION: none needed.
  The desktop radial mask was already designed for a transparent cutout (the static img
  wears the same mask); the earlier "boxed card" read came purely from the OPAQUE
  placeholder cards, which is inherent to that test set, not a mask bug. The only code
  change required for alpha was adding `ctx.clearRect` before each `drawImage` in
  HeroScrub.tsx so transparent frames never show the previous frame through.
  VERDICT: the visual pipeline is PROVEN for real (Higgsfield) frames — as long as the real
  frames are transparent-background cutouts in the current art style, the scrub is a drop-in.
  Real Higgsfield/video frames are STILL NOT generated; when they exist, drop them into
  `hero-frames-real/` (or a new folder) and update `SCRUB_FRAMES_REAL`/`FRAME_COUNT`.
- REAL CLIPS WIRED (2026-07-10): the two AI-generated hero clips are processed and wired in.
  Sources live in `assets-src/` (`hero-720p.mp4` = Seedance 2.0 Lite, 1280x720 24fps 8.08s;
  `hero-1080p.mp4` = VAN 2.7, 1918x1080 30fps 8.08s; `hero-endframe-reference.png` = color/
  pose ground truth). Both extracted at 12fps (uniform sampling -> SAME count both sets, so
  /compare stays frame-synced; 720 = every 2nd frame, 1080 = every 2.5th). Processing was
  local ffmpeg via the `ffmpeg-static` devDependency (no Homebrew ffmpeg on this machine;
  `ffprobe-static` shipped a broken arm64 binary and was removed). NO external services.
  - TRIM: start = frame 1 for BOTH (typing motion begins immediately; no dead lead-in
    exists). End = last extracted frame for BOTH (720: f-097, 1080: f-096): motion analysis
    shows the arm-fold completes ~f-081 (720) / ~f-087 (1080) and the remainder is a settled
    hold with living micro-sway (not frozen duplicates); face-strip comparison against the
    reference picked the FINAL frame as the cleanest neutral match in both sets. The 1080
    shows mild transient expression drift (slight squint) around f-088..f-091 — passed
    through quickly mid-scrub, and the resting end frame is clean. Nothing discarded.
  - CROP: both cropped to the same 0.86 portrait window around the figure (720: 619x720 at
    x=610; 1080: 929x1080 at x=922), chosen from the union content bbox across ALL frames
    (laptop swing included, nothing clips). A 16:9 canvas cannot sit in the hero's portrait
    slot; this is the sanctioned sizing tweak, HeroStage structure untouched.
  - COLOR (1080 whitewash): measured against the reference, the wash is concentrated in the
    SKIN (forearm highlight f19c60 vs ref b7713f) while hair/shirt/bg matched. Fix = one
    constant skin-selective pass on every frame: ffmpeg
    `huesaturation=hue=0:saturation=0.3:intensity=-0.5:colors=r+y` (orange band only) —
    lands the arms in the reference terracotta family, shirt/hair untouched, deterministic
    per-pixel so NO flicker. Side effect: the low-chroma warm baked bg darkens ~7 levels
    (e6e0d0). The 720 set was verified accurate (forearm af683d ~= ref b7713f) — untouched.
  - PAYLOAD (WebP q82): `public/assets/hero-frames-720/` = 97 frames, 2.4MB total;
    `public/assets/hero-frames-1080/` = 96 frames, 3.9MB total.
  - WIRING: `SCRUB_SOURCE: "720" | "1080" | "real" | "placeholder"` next to `USE_SCRUB` in
    HeroStage.tsx (currently "720"); frame sets exported from HeroScrub.tsx. `USE_SCRUB`
    stays DEFAULT FALSE = static hero on the main route. HeroScrub's preloader was made
    event-based with batched decode() warmup (~100 concurrent decode() calls left promises
    pending forever in Chrome; load events + 8-per-batch decode with a timeout guard fixed
    it). Scroll-mapping logic unchanged.
  - EXPERIMENT ROUTES — DELETE BEFORE ANY MERGE: `/720`, `/1080` (full hero composition
    forced to that source + scroll room) and `/compare` (both side by side, frame-synced
    from the one page scroll). `src/components/ScrubCompare.tsx` + three early-returns in
    App.tsx, all comment-marked. Summit/HeroStage accept optional `scrubSourceOverride` /
    `forceScrub` props used ONLY by these routes; the main route passes nothing.
  - BACKGROUND-MELD FINDING (both clip sets, verified 1280px + 375px): the clips have BAKED
    opaque backgrounds (720 bg e4dbcf, corrected-1080 bg e6e0d0 — both ~7-9 levels darker
    than oatmeal #EDE6D9, with their own soft vignette). DESKTOP: the radial mask kills any
    hard edge; the canvas interior still reads as a subtly cooler zone behind the figure —
    acceptable for judging, not final-quality. MOBILE (375px, no mask by design): the canvas
    reads as a BOXED PANEL with a visible top edge against the page. PROPOSED MINIMAL FIX
    (not applied, needs OK): chroma-key the flat baked bg to transparency during frame
    processing — the bg is flat and far from skin/shirt/hair colors, and the proven
    transparent-cutout pipeline (2026-07-08 look-test) then melds perfectly on both
    breakpoints. Lighter alternative: extend the radial mask to mobile for clip sources
    (one-line conditional) — hides edges but keeps the cooler interior.
  - VERIFIED: both sources scrub 0 -> last frame and back at desktop 1280px and 375px, frame
    index exactly proportional to scroll; hero TEXT plane byte-identical (headline + KEEP
    GOING untouched, front plane above canvas); no console errors; `tsc -b && vite build`
    clean; reduced-motion path unchanged (frame 0 static, plus Summit zeroes `depth`).
- V2 HERO ON /1080 (2026-07-10, second pass — implements the first review's five fixes).
  The 720 set is RETIRED from consideration (assets + /720 route left in place, no further
  work). /1080 now renders `PinnedHero1080` in `src/components/ScrubCompare.tsx` (still
  EXPERIMENT — DELETE BEFORE ANY MERGE), not the old ScrubPreview:
  1. SKIN dialed back to HALF strength: `huesaturation=hue=0:saturation=0.15:
     intensity=-0.25:colors=r+y` (was 0.3/-0.5, read too tanned). Lands between the
     whitewashed original and v1's tan, close to the reference's light-brown. Judged via a
     4-way strip (ref | before | v1 | v2) on settle frame f-090.
  2. RE-TRIMMED: starts at source frame f-029 (natural mid-typing; the laptop close begins
     at f-041, so ~1s of typing remains), still ends at f-096 -> 68 frames @ 12fps ≈ 5.7s
     of source. Set regenerated: `public/assets/hero-frames-1080/` = 68 WebP, 2.9MB.
  3. FLAT BG MELD: the route (and its hero section) paint flat `#E8E2D1` — MEASURED from
     the v2 frames' edges (frames 000/034/067, corners + edge strips within ±2 levels);
     NOT site oatmeal #EDE6D9. HeroStage gained opt-in `flatMeld` (hides the ambient
     gradient blobs, drops the canvas radial mask AND drop-shadow — both would draw the
     opaque rectangle as a box). No box edge at any scroll position, verified.
  4. SCROLL-PIN + ONE-WAY LATCH: Selected Work's pattern (tall wrapper + sticky 100svh +
     useScroll over the wrapper). `HERO_PIN_SCROLL_VH = 220` (the single tuning knob) in
     ScrubCompare.tsx. Pin progress drives scrub frames (`scrubProgress`) AND headline
     reveals (`textProgress`, same 0.28-0.8 windows; KEEP GOING at 0.9-1) — fully
     scroll-controlled. Progress is an explicit MotionValue snapped to exactly 1 at latch
     (a useTransform clamp does NOT emit on state flip; the final frame wouldn't paint).
     On latch the wrapper collapses to 100svh and the removed height is subtracted from
     scrollY in the same layout pass (no jump); the pin can never re-engage, scrolling up
     leaves him settled on frame 67 (verified both directions). Reduced motion: no pin,
     no scrub, static settled hero via HeroScrub's new `reducedProgress` prop (=1 -> end
     frame; default 0 keeps the main route's frame-0 behaviour).
  5. MOBILE (375px, verified): the 0.86 portrait crop actually composes well — headline
     stacked above, figure grounded full-width, flat bg melds, no overflow, pin + latch
     functional. RECOMMENDATION: still ship desktop-scrub + mobile-STATIC (settled end
     frame) — the 220vh scroll hijack on touch plus URL-bar viewport churn is the risk,
     not the crop. Decision deferred to review.
  - New OPT-IN props (main route passes none; its behaviour byte-identical, verified:
    static img, 3 gradient blobs, radial mask, paper-veil, no pin): HeroStage
    `scrubProgress` / `textProgress` / `flatMeld` / `scrubReducedProgress`; HeroScrub
    `reducedProgress`. USE_SCRUB still DEFAULT FALSE.
- V2 POLISH (2026-07-11, third pass — four fixes + the /full seam exam):
  1. LOAD FLASH FIXED: HeroStage gained opt-in `scrubFallbackSrc`; the /1080 route passes
     the clip's OWN first frame (`hero-frames-1080/frame-000.webp`) as the loading
     placeholder (end frame under reduced motion), so loading -> scrubbing has zero pose
     jump. Main route still falls back to the V1 static hero (default unchanged).
  2. SKIN one more notch down: `huesaturation=hue=0:saturation=0.1:intensity=-0.17:
     colors=r+y` (from 0.15/-0.25). Set regenerated (68 WebP, 2.9MB). The baked bg
     lightened accordingly: FLAT_BG_1080 remeasured -> `#E9E3D2` (was #E8E2D1).
  3. UNIFYING ATMOSPHERE: V1's exact `paper-veil` treatment (the two radial tints in
     index.css, tan 0.28 top-right + sage 0.22 bottom-left) is rendered as ONE overlay
     layer on top of the canvas + flat bg (below the z-10 text plane, matching V1's
     text-above-veil order). The video now inherits V1's grade; V1 uses it as a section
     background, which an opaque canvas would hide — hence the overlay lift.
  4. SEQUENTIAL REVEAL: `HERO_PHASE_SPLIT = 0.65` and `HERO_PIN_SCROLL_VH = 160` (was 220)
     in ScrubCompare.tsx. Phase 1 [0..0.65] drives ONLY the scrub (text hidden); phase 2
     [0.65..1] holds the end frame and drives the whole headline as one quick cascade
     (HeroStage's existing stagger windows compressed into the phase = coherent block, not
     line-by-line crawl; KEEP GOING lands at the very end). Both phases are clamped
     transforms of the latch-snapped progress, so the one-way latch still lands the exact
     end state. Verified: frames 26/51 with zero text at 25/50%, settled + text resolving
     at 75%, everything + hint at 100%; latch one-way in both directions.
  - /full ROUTE (EXPERIMENT — DELETE BEFORE ANY MERGE): the complete flow (Journey intro,
    mounted exactly as App mounts it, NOT modified) + all real sections, with
    `PinnedHeroCore` composed in place of Summit. Intro replays on every /full load (no
    session memory) for repeatable seam testing. SEAM FINDINGS (honest): MECHANICALLY
    CLEAN — the journey freezes page scroll for its whole life (scrollTo(0,0) + overflow
    hidden), so there is no scroll conflict with the pin, no double-scroll, no misfired
    latch (one latch misfire was reproduced ONLY under synthetic wheel-event storms from
    test tooling, never under normal input), no console errors. VISUALLY BROKEN as a
    narrative: the frozen arrival composes the V1 hero (arms-crossed + full headline),
    then unmounts to the v2 start state (typing frame, NO text, flat bg) — pose jump +
    text vanishing at the swap, and the text later re-reveals during phase 2. V1's seam
    contract (journey resolves INTO the resting hero) is inverted by v2's premise (hero
    starts unresolved). Options, all needing a decision: (a) edit the frozen arrival to
    end on the typing frame (frozen-code change), (b) mount /full's hero pre-latched
    (perfect seam, but no scrub after the intro), (c) skip the arrival segment on handoff
    (frozen-code change), (d) accept the jump. NOT patched around silently.
- V2 POLISH R2 (2026-07-11, fourth pass — four review fixes):
  1. SKIN one more small notch toward fair: `huesaturation=hue=0:saturation=0.05:
     intensity=-0.09:colors=r+y` (from 0.10/-0.17; same increment as the last step).
  2. SEAM LINE KILLED: the faint line was the CANVAS RECTANGLE'S EDGE — the clip's baked
     bg drifts ±2-3 levels across frames and its own vignette, so no single flat constant
     can match the boundary at every frame; the veil overlay tinted both sides equally but
     could not hide the underlying step. FIX = a BAKED ALPHA FEATHER on the frames
     themselves (ffmpeg geq alpha ramp: 48px left/right, 16px top; bottom stays hard =
     grounded on the section edge), with the crop WIDENED to pure-bg margins so the ramp
     never touches the figure (now x=872 w=1046, figure min margins: left 55px, right
     67px, top 30px vs 16px ramp). The plate now blends into ANY background with no
     discrete boundary — verified at frame 0 / mid / settled, desktop. Frames regenerated:
     68 WebP (RGBA), 2.9MB. FLAT_BG_1080 remeasured (interior, weaker correction) ->
     `#ECE5D4`, now near site oatmeal; with the feather the exact constant is much less
     critical.
  3. PIN SLOWED: `HERO_PIN_SCROLL_VH` 160 -> 320, `HERO_PHASE_SPLIT` 0.65 -> 0.8 — the
     added room goes to the character phase (256svh vs 104; text phase 64svh vs 56 stays
     crisp). ~6-8s of natural scrolling for the full sequence.
  4. /full REBUILT AS TRUE REPLACEMENT via `HeroExperimentContext` (exported from
     HeroStage.tsx, EXPERIMENT — DELETE BEFORE ANY MERGE): the provider wraps the whole
     /full route, so EVERY HeroStage under it — including the one inside the frozen
     journey's HeroArrival, which is not edited — renders the 1080 canvas (forceScrub +
     flatMeld + first-frame fallback) with arrival TEXT pinned to 0 via a constant-0
     textProgress. Merge order: explicit prop > context > module default; no provider on
     the main route = byte-identical behaviour (re-verified: static img, 3 blobs, mask,
     paper-veil, drop-shadow). PinnedHeroCore passes textProgress explicitly in BOTH
     modes (constant 1 under reduced motion) so the context can never suppress the pinned
     hero's own reveal. The OLD STATIC HERO APPEARS NOWHERE on /full (verified: 0
     character-hero <img>s at every stage).
  - /full SEAM RESULT (observed, screenshots in session): the world-3 dissolve now
    composes the v2 START state directly — the arrival shows the typing canvas at frame
    0, no headline, melded bg — and finish() unmounts into the pinned hero showing the
    IDENTICAL frame, so the swap is pixel-matched (remaining delta: journey overlay bg
    #EDE6D9 vs route bg #ECE5D4, ~1-2 levels, imperceptible; the feathered plate blends
    on both). Full flow verified end to end: intro -> arrival -> handoff -> pin (scrub +
    text) -> latch -> Who I Am and the rest scroll normally. No scroll conflict, no
    console errors.
- V2 R3 (2026-07-11, fifth pass — jitter, visible skin step, grade layer, mobile lock,
  /full true replacement confirmed):
  1. JITTER FIXED with FULL NATIVE FRAME DENSITY: the 1080 set is now every 30fps source
     frame of the trimmed range (f-072..f-239 native numbering = same content as before)
     -> 168 frames, ~1.9svh of pin per frame (was ~3.8 at 12fps). PLUS `SMOOTH_BLEND = true`
     in HeroScrub.tsx: the canvas cross-fades frame N -> N+1 by the fractional scroll
     position (quantized 1/16 frame, so it repaints every ~0.8px of scroll) — motion reads
     continuous at any scroll speed; flip the flag OFF to A/B raw stepping. PAYLOAD: 7.3MB
     WebP q82 (desktop-only asset now; if too heavy the tradeoffs are q75 ≈ 5.5MB or 24fps
     ≈ 5.8MB — kept q82/full for judging).
  2. SKIN v5 — A VISIBLE step toward the reference's fair tone. Finding: the FACE was
     darker than the reference from the start (the whitewash lived in the arm highlights),
     so all previous darkening notches moved the face AWAY from the ref. v5 is a
     LIGHTENING pass: `huesaturation=hue=0:saturation=-0.08:intensity=0.2:colors=r+y`
     (cheek d08251 -> d98a58 vs ref e3965f — clearly visible in the strip). Baked bg
     lifted accordingly: FLAT_BG_1080 -> `#F0E9D8`.
  3. GRADE LAYER full-bleed: the paper-veil overlay (V1's exact values, plain gradients,
     no backdrop-filter) is now `-inset-[10%]` — oversized past every stacked bound and
     clipped by the section, so the layer's own edges can never land inside the
     composition. Zero hairlines verified at frame 0 / mid / settled (the baked frame
     feather from R2 remains the structural fix for the canvas boundary itself).
  4. MOBILE LOCK (all experiment routes, permanent): below 640px every experiment route
     renders the V1 STATIC hero exactly as the main site does. Enforced twice: HeroStage
     forces `useScrub` off and neutralizes the experiment context when narrow, and
     PinnedHeroCore renders a plain `<Summit />` (wrapped in a null context provider) on
     narrow instead of the pin. The pin lives in its own `PinnedHeroDesktop` component so
     it MOUNTS FRESH when the viewport crosses the breakpoint — useScroll must bind while
     its wrapper is in the DOM (a late-mounting wrapper left scroll progress dead at 0;
     found and fixed this round). Verified at 375px: V1 static hero, no canvas, no pin.
  5. /full TRUE REPLACEMENT CONFIRMED (no frozen code touched, no stop-report needed):
     re-audited every old-hero vector — `character-hero.png` enters ONLY through
     HeroStage (static branch + fallback; `ASSETS.hero` in site.ts is dead config) and
     both are overridden by the /full context. Verified live at every stage of the flow
     (intro, worlds, transition, pin, latch, sections): 0 old-hero <img>s, the world-3
     dissolve composes the v2 typing start state directly, handoff is pixel-matched, pin
     + latch + rest-of-site all work. The R2 architecture was already the true
     replacement; this round re-proved it end to end at full density.
  - KNOWN console artifact: two React error entries pointing at PinnedHeroDesktop exist
    in long-lived dev sessions from the HMR hot-swap of the R3 refactor itself (hook list
    changed mid-HMR); fresh loads produce zero errors on all routes.
- `.claude/launch.json` here uses `autoPort` (no fixed 5173) so this sandbox's dev server
  never collides with the real site's.

## How to use this file
This is the source of truth for the project. Follow these rules and constraints in every session.
Update the "Section status" block whenever a section is finished. If anything here conflicts with a chat instruction, ask before proceeding.

## What this is
Premium, illustrated personal portfolio (Vite + React + TypeScript + Tailwind + Framer Motion).
Opens with a scroll-driven cinematic intro/journey, then resolves into a calm main site.
Guiding idea: "The intro is the experience; the main site is the proof."
STATUS: all 7 main-site sections are BUILT/DONE (see Section status). Remaining work is the
polish phase (see PENDING).

## FROZEN — never touch
The entire intro / entrance sequence is FINISHED, APPROVED, and OFF-LIMITS:
cold open, both questions (Q1 with the "Nobody lands here by mistake" gag; Q2),
all three wormhole tunnels (Spark/Surge/Build) with fragments + levitation,
and the scroll-composed hero arrival including its breath/levitation effect.
Do NOT refactor, restyle, or "improve" any intro/journey/tunnel/hero-composition code,
shared scroll controllers, or global animation utilities in ways that change intro behavior.
If a task seems to require touching frozen code, STOP and flag it first.

## Brand constraints (apply everywhere)
- Palette (warm; light by default): oatmeal #EDE6D9 (base) + a slightly deeper warm step
  oatmeal.deep #E5DAC6 (used for the alternating section bands), terracotta-tan #C9A88A,
  soft brown #8A6F5C, text-brown/ink #3A2E26. Primary ACCENT = sage #7C9A92. (The teal
  #5E8B86 accent experiment was reverted as the brand accent; teal still exists in the
  palette and is, as of now, still used in CODE for the light-section eyebrows — that teal
  usage is flagged to reconcile to sage in the polish phase, see PENDING.)
- The Contact closing section is the ONE sanctioned dark area (warm petrol teal #243B37);
  the rest of the site stays warm and light.
- Fonts: Spectral (display serif) + Hanken Grotesk (body). [Older notes said Cormorant
  Garamond / Inter; the actual build uses Spectral + Hanken Grotesk. Spectral + Hanken is
  current and correct.]
- NO em-dashes in any copy, anywhere.
- Never name the current employer; say "a healthcare company".
- GPU-friendly transforms only, 60fps, honor prefers-reduced-motion, test mobile at 375px.

## Main-site philosophy
Mostly calm and content-first. Exactly TWO sanctioned "wow" moments (Hero, Selected Work).
Filter for every animation: "does this build understanding/trust, or just look cool?"
Cut anything merely cool except the two sanctioned wows.
2.5D scroll choreography (parallax/reveals with flat illustrations), NOT full 3D.

## Build method
Section by section. Never mega-prompts (they cause drift).
Every session: build one section → commit → /clear → next section.
Commit after each working section so there's always a recovery point.
Every main-site prompt opens with a scope lock protecting the frozen intro.

## Section status (all 7 DONE)
1. Hero/Summit — DONE (WOW #1). Headline locked to 3-line wrap; portrait grounded on bottom edge.
2. Who I am — DONE. Calm, first-person voice-flip; character-about.png grounded on bottom edge, text opposite. Sits on the DEEPER warm tone (oatmeal.deep) via a full-bleed wrapper div in WhoIAm.tsx; its eyebrow keeps the intentional hero-mirror right-column offset (NOT on the shared left line).
3. Selected Work — DONE (WOW #2). Vertical card-stack with a light, self-contained pin: four wide landscape tiles (AI Usage Diagnostic, I-PAC Campaigns, Healthcare AI Blueprint, Clarity Circuit) slide-stack one over the next on scroll, equal per-card pacing, clean release; mobile/reduced-motion fall back to a plain vertical list. Each tile routes to its own stub case-study page (/work/ai-diagnostic, /work/ipac, /work/blueprint, /work/clarity). Background = base oatmeal. Placeholder copy + placeholder abstract images for now; real copy, images, and the case-study pages come in later sessions.
4. How I work — DONE. Calm, STATIC, typography-led (no illustration, no motion, no reveals/pin). Editorial offset column with three BARE single statements (no support text), each a hanging index number (01/02/03) + a confident display line, separated by thin sage hairline rules; all three sit in one compact screen with generous space; responsive to 375px. Lives in src/components/HowIWork.tsx; replaced the leftover "Known for" (Quirks) scaffolding slot in App.tsx (Quirks was not in the planned section list). Sits on the DEEPER warm tone; its eyebrow keeps the intentional editorial offset (NOT on the shared left line). Placeholder copy; real "research-driven execution" copy comes later.
5. Kind words — DONE. Calm social proof. THREE REAL quotes as a HORIZONTAL PEEK CAROUSEL (2026-07-21; replaced the 3-across grid, which read as dense/cluttered at three cards). ORDER IS NEWEST FIRST: Lakshana (Amura Health colleague) -> Srobona Choudhury -> Tamanna Sakhala. CARD STYLING IS UNCHANGED from the grid version (same fill, radius, shadow, padding, Spectral quote, sage quote glyph, name-only caption, `mt-auto pt-7` shared caption baseline) — only layout + navigation changed.
   - ENGINE: native CSS scroll-snap (`snap-x snap-mandatory` + `snap-start`), NOT a JS animation library. Native momentum/rubber-band on touch, nothing springy to tune, interruption handled by the browser, and scroll containers are keyboard-operable by default. JS adds only what CSS cannot: pointer-drag for mouse, the active-index readout for the dots, and click-a-peeked-card.
   - PEEK SIZES (deliberately NOT uniform): ~35% of the next card on `lg` (basis 75%), ~28% at `sm` (basis 80%), ~18% at 375px (basis 88%). The brief asked for 30-40% everywhere, but at 375px a 30% peek shrinks the text column to ~15 chars/line — the existing card type (Spectral at clamp min 1.35rem with p-8) already sits at ~25 chars, and the ui-ux-pro-max `line-length-control` rule wants 35-60 on mobile. Mobile peek was capped at ~18% to avoid making an existing violation materially worse. The track BLEEDS past the section gutters (`-mx-6 sm:-mx-10` + matching inner padding and `scroll-px`) so the peeked card runs off the page edge instead of stopping at a margin.
   - INTERACTION: touch swipe is 100% native (no `touch-action` override, so vertical page scroll and the OS back-swipe are never captured). Mouse/pen drag is a pointer handler that writes `scrollLeft`; snapping is switched OFF for the drag (`style.scrollSnapType='none'`) because mandatory snap fights imperative scroll writes, then restored `SNAP_RESTORE_MS=450` after the settle scroll so the browser cannot hard-jump on top of it. Clicking a peeked card pulls it into frame.
   - CLICK-SUPPRESSION GOTCHA (bug found and fixed in build, do not regress): the drag flag must NOT be read directly in the card's onClick. A `moved` flag set by a drag persists after release and silently swallows the NEXT genuine click on a peeked card. The fix is a separate consume-once `suppressClick` ref: set on pointerup only when the drag actually moved, cleared inside the click handler, AND cleared on every fresh pointerdown (including touch, so a stale mouse-drag flag can never eat a tap). Verified all three cases: genuine click advances, drag-then-click is swallowed, next genuine click works again.
   - ACCESSIBILITY (the gesture is never the only route): dots are real `<button>`s with 40x44px hit areas, `aria-label` naming the person, and `aria-current`; the track is focusable with ArrowLeft/ArrowRight/Home/End (all `preventDefault`ed so the page never scrolls instead) and a visible teal-deep focus ring with a 4px oatmeal-deep offset; every slide stays in the DOM and in reading order; slides carry `aria-roledescription="slide"` + "N of 3" inside a `role="group" aria-roledescription="carousel"`.
   - REDUCED MOTION: `useReducedMotion()` swaps `scrollTo` behavior from `smooth` to `auto`, and the dot transition carries `motion-reduce:transition-none` on top of the global `index.css` reduced-motion reset. NOTE: the JS branch is verified by code inspection only — the in-app browser pane cannot emulate the OS `prefers-reduced-motion` setting. The CSS layer was verified present in the compiled build output.
   - TUNABLES (KindWords.tsx): slide `basis-[88%] sm:basis-[80%] lg:basis-[75%]` (peek size), `DRAG_THRESHOLD=8` (px before a press counts as a drag), `SNAP_RESTORE_MS=450`. Treatment = subtle card (chosen over a no-box "Voices" alternative in a comparison pass): each quote in a restrained card with soft rounded corners (rounded-[1.75rem]), barely-there warm fill (bg-brown/5), faint lift, NO heavy border. Deliberately LIGHTER/smaller/quieter than the Selected Work image-cards so the two card styles never read alike. Upright display quotes; understated name-only caption (muted body font) inside each; soft sage opening-quote glyph (sage/25) top-right. No photos, no titles, no logos, no stars. Gentle Reveal fade/rise on entry, honors reduced-motion. Background = base oatmeal. Lives in src/components/KindWords.tsx; wired into App.tsx. Label keeps a "Placeholder copy" marker pending the site-wide copy pass, but the quotes themselves are real/verbatim. NOTE: this step originally normalized all section eyebrows to one treatment and (at the time) kept teal; the brand accent decision is now sage (see Brand constraints / PENDING reconciliation).
6. Writing & Thinking — DONE. The lightest section: a calm outbound off-ramp. COPY NOTE (2026-07-21): the What If descriptor was shortened from "What if famous brands made bolder moves?" to "What if brands made bolder moves?" so it sits on ONE line at 375px (verified: single line box, 22px = exactly one line-height). Three full-width text BANDS stacked vertically, separated by full-width sage hairline rules (no boxes/cards). Each band is the outbound link (new tab, rel=noopener) with a display name + muted body descriptor + outbound arrow (↗). Three items: Clarity Circuit (claritycircuit.com), What If (LinkedIn newsletter), LinkedIn (recent-activity feed). No X/Twitter link. Substance comes from generous vertical padding + the hairline rules, NOT oversized type; name tuned to clamp(1.7rem,3.2vw,2.5rem) so it stays confident but does not overflow on mobile at 375px. Standardized "WRITING & THINKING" + "Placeholder copy" eyebrow; descriptors are placeholder pending the copy pass. Sits on the DEEPER warm tone. Lives in src/components/WritingThinking.tsx. NOTE: logos NOT used here — a logo-tile variant was built and rejected (square logos didn't fit, and the tiles pushed mobile-scroll length too long); kept deliberately text-only. Deliberately distinct from How I Work.
7. Contact — DONE. The final beat and the ONLY fully-dark section: warm-dark petrol teal (#243B37, never cold) with oatmeal text (strong contrast). CENTER-aligned: one centered column (eyebrow "CONTACT" + "Placeholder copy" marker, display headline "Got a problem worth solving?" = intro Q2 callback, muted body sub-line, then the actions), all centered in a max-w-2xl mx-auto text-center column, balanced by generous space. Actions = prominent oatmeal email button (mailto) + quieter outlined LinkedIn (new tab, rel=noopener noreferrer), centered together. Email + LinkedIn ONLY. NO contact form, NO CV/resume button (deliberate). NO robot: the bot-farewell cameo was REMOVED because it read as if the visitor was contacting the robot/an assistant rather than Rafiq. (bot-farewell.png + bot-farewell-original.png + scripts/key-bot-farewell.cjs remain in the repo but are now UNUSED; ASSETS.botFarewell in site.ts is unused.) Contact eyebrow uses text-sage (not teal) because teal is illegible on the dark petrol bg. Only a gentle Reveal fade/rise on entry; no pinning; honors reduced-motion. Lives in src/components/Contact.tsx (its own file; replaced the old light placeholder Contact in Sections.tsx, now an unused export). Footer still comes from Sections.tsx. Eyebrow + sub-line copy are placeholder pending the site-wide copy pass.

## Consistency standards (site-wide, applied in the consistency pass)
- Section eyebrows: one treatment everywhere: text-sm font-semibold uppercase tracking-[0.24em]. Color in CODE is currently text-teal on light sections and text-sage on Contact (teal is illegible on the dark petrol bg). NOTE: brand accent decision is now sage; the light-section eyebrow teal is flagged to reconcile to sage in the polish phase (see PENDING).
- Eyebrow left margin: aligned to one vertical line (max-w-6xl with px-6 sm:px-10 on the OUTER element, max-w-6xl mx-auto inner, no px on the inner) for Selected Work, Kind Words, Writing, Contact. Who I Am (hero-mirror right column) and How I Work (editorial offset column) deliberately keep their offsets per explicit user choice; they are intentional, documented exceptions to the vertical line.
- Section vertical padding (normal content sections): py-28 sm:py-36 lg:py-40 (How I Work, Kind Words, Writing, Contact). Who I Am (grounded portrait, lg:py-0 + min-h) and Selected Work (pinned/sticky) are structural exceptions.
- Eyebrow-to-content distance: eyebrow->headline = mt-6 (or mb-6); eyebrow->content-block = mt-12 sm:mt-14.
- Alternating background tones (natural section dividers): TWO warm tones only, base oatmeal #EDE6D9 and a subtle deeper warm step (token oatmeal.deep = #E5DAC6 in tailwind.config.js; single source of truth, tweak that one value). Pattern, no two adjacent alike (re-cascaded after the Thesis beat was inserted as a full section): Hero (untouched gradient) / Who I Am DEEPER / Selected Work base / Thesis DEEPER / How I Work base / Kind Words DEEPER / Writing base / Contact (untouched dark petrol). Hero and Contact sit OUTSIDE the alternation. Who I Am has no bg of its own (centered section over body oatmeal), so its deeper band is a full-bleed wrapper div added inside WhoIAm.tsx (background fill only; section layout + portrait grounding unchanged).

## LEGACY OVERLAY ROUTES REDIRECTED (2026-07-20, Session 1e) — overlay system fully retired
The three legacy in-page overlay routes are gone; every `/work/*` URL now serves a real
standalone case-study page. NO assets were deleted this round (see the pending audit below).
- `/work/diagnostic` -> `/work/ai-diagnostic` and `/work/campaigns` -> `/work/ipac`, via
  `LEGACY_ROUTE_REDIRECTS` (App.tsx ~L41) + `<Navigate to={...} replace />` just below the
  `/about` redirect. `replace` (not push) so Back does not bounce between old and new URLs —
  VERIFIED: Back from a redirected page lands on the previous REAL page, never the legacy URL.
- `/work/blueprint`'s legacy overlay was REMOVED, not redirected: that path was already
  intercepted by the `CASE_STUDY_PATHS` early return, so the overlay case was unreachable dead
  code. The path keeps serving `BlueprintCaseStudy` exactly as before — no redirect needed.
- CONSEQUENTLY the whole overlay mechanism is retired: `overlayFor()`, the `overlay` variable,
  the `{overlay}` render slot, and the `Diagnostic`/`Blueprint`/`Campaigns` imports are all
  deleted from App.tsx. `useScrollLock` is now called with a literal `false` (nothing ever
  overlays the page, so the body is never locked; the call stays so the hook's teardown runs).
  Bundle dropped 371.70 kB -> 364.53 kB.
- ⚠️ NOW-UNUSED COMPONENT FILES (left on disk deliberately, NOT deleted — needs a decision):
  `src/overlays/Diagnostic.tsx`, `Blueprint.tsx`, `Campaigns.tsx` and their shared
  `OverlayShell.tsx` + `bits.tsx`. Nothing imports them any more. They are dead weight in the
  repo but cost nothing in the bundle (tree-shaken — hence the size drop). Delete in a future
  round if wanted.
- VERIFIED: `/work/diagnostic` -> `/work/ai-diagnostic` (Card 01 renders, URL corrected);
  `/work/campaigns` -> `/work/ipac` (Card 03 renders); `/work/blueprint` serves the real Card 02
  with the gate intact (PDF 200); `/work/clarity` + `/work/ai-diagnostic` + `/work/ipac` all 200;
  main site all 7 sections incl. Contact + mailto; hero scrub works (scrollY 3000 -> frame 127,
  drawn); 375px mobile V1 static (no canvas, 0 frame requests); favicon intact; 0 404s anywhere;
  `tsc -b && vite build` clean; console clean on a fresh dev server.

## FINAL CLEANUP DONE (2026-07-20, Session 1f) — 7 root duplicates + 5 dead overlays removed
Closes the audit below (that block is now HISTORICAL — the approved deletions happened here).
- DELETED, 7 BYTE-IDENTICAL root duplicates (hash-verified against their `public/assets/`
  copies, referenced by nothing): `world-spark.png`, `world-surge.png`, `world-build.png`,
  `frag-build-notebook.png`, `frag-surge-whatsapp.png`, `frag-build-dashboard.png`,
  `frag-build-flowchart.png` (the last two were identical to the `-v2` files in public). The
  SERVED copies in `public/assets/` are untouched and still 200 — verified by fetch.
- DELETED, the whole `src/overlays/` directory (5 files): `Diagnostic.tsx`, `Blueprint.tsx`,
  `Campaigns.tsx`, `OverlayShell.tsx`, `bits.tsx`. Zero importers (verified: every remaining
  "overlays" hit in `src/` is a COMMENT or unrelated CSS text). The overlay MECHANISM was
  already retired in 1e; this removes the orphaned components. Bundle unchanged at 364.53 kB
  (they were already tree-shaken); CSS dropped 32.30 -> 31.00 kB.
- KEPT AS SOURCE MASTERS (root, 12 files, ~17M): `Character.png`, `character-hero.png`, all six
  `bot-*.png`, `frag-spark-handshake.png`, `frag-spark-poster.png`, `frag-surge-feed.png`,
  `frag-surge-views.png`, `frag-spark-books 1.14.58 AM.png`, plus `Blueprint.pdf`. These are NOT
  duplicates: same pixel dimensions as their public counterparts but with NO ALPHA CHANNEL —
  they are the original FLAT (un-keyed) sources, and the `public/assets/` versions are the
  background-removed RGBA cutouts. Deleting them would discard the only pre-keying originals.
  They do not ship (only `public/` is copied to `dist/`), so they cost repo weight only.
- ⚠️ FAVICON — SUPERSEDED 2026-07-24 (character.png is NO LONGER the favicon; see the FAVICON
  round at the end of this file). TRUE AT THE TIME: `public/assets/character.png` was the favicon (`index.html:5`) and root
  `Character.png` is its flat source. NEVER delete either. `ASSETS.character` has 0 consumers,
  so any "0 consumers = orphan" scan will falsely flag it.
- VERIFIED end to end after deletion: intro/journey mounts with all bots + all 3 world images
  serving 200; hero scrub works (scrollY 3000 -> frame 127, drawn, 199 flow requests); all 4
  case studies 200 and rendering; legacy redirects still land (`/work/diagnostic`,
  `/work/campaigns`, `/about` all 200 via redirect); blueprint gate intact ("Almost there." +
  `you@email.com`, PDF 200 / 1,716,479 bytes); Contact + mailto present; favicon intact; 375px
  mobile V1 static (no canvas, 0 frame requests); 0 404s anywhere; `tsc -b && vite build` clean;
  console clean on a fresh dev server.

## ROOT-ASSET AUDIT (2026-07-20, Session 1e) — HISTORICAL, superseded by Session 1f above
The ~30M of tracked media at the repo root was audited by CONTENT HASH. KEY FINDING: they are
mostly NOT true duplicates. Same pixel dimensions as their `public/assets/` counterparts, but
the root files have NO ALPHA CHANNEL while the public ones DO — i.e. the root copies are the
ORIGINAL FLAT (un-keyed) sources and the public copies are the background-removed RGBA cutouts.
So "root = duplicate" is WRONG for most of them; deleting them discards the only pre-keying
originals. Byte-identical (safe) vs differing (originals) is itemised in the session report.
- Byte-identical true duplicates: `world-spark/surge/build.png`, `frag-build-notebook.png`,
  `frag-surge-whatsapp.png`, `Blueprint.pdf`, plus `frag-build-dashboard.png` +
  `frag-build-flowchart.png` (identical to the `-v2` files in public).
- Differing (flat originals, no alpha): `Character.png`, `character-hero.png`, all five
  `bot-*.png`, `frag-spark-handshake/poster.png`, `frag-surge-feed.png`, `frag-surge-views.png`,
  `frag-spark-books 1.14.58 AM.png`.
- ZERO root files are referenced by any code or script — every script reads from
  `public/assets/` (verified incl. `gen-hero-frames-real.cjs`, which reads
  `public/assets/character-hero.png`).
- PROTECTED regardless of hash: root `Character.png` (favicon SOURCE **at the time** — SUPERSEDED
  2026-07-24, nothing in the favicon path uses it now) and root `Blueprint.pdf`
  (matches the live gated PDF). Never in a delete list.
- STATUS: awaiting approval. Do not record deletions here until they actually happen.

## LEFTOVER SOURCE FILES REMOVED + /about REDIRECTS (2026-07-20, Session 1d)
1. THE "GIT SAID DELETED BUT I STILL SEE THEM" MYSTERY — SOLVED, and it was NOT a git bug.
   `git status` was clean and accurate the whole time. The files still visible in Finder were
   SEPARATE COPIES AT THE REPO ROOT — `character-about.png`, `character-guide.png`, `cv.pdf`,
   `Photo.png` (note the CAPITAL P) — tracked and committed months ago, sitting at the top level
   where Finder shows them first. Session 1c deleted the `public/assets/` copies only, because
   every audit scan targeted `public/assets/` and `src/`. Two files were also never deleted at
   all (deliberately, marked UNSURE in the audit): `public/assets/character-about.png` and
   `assets-src/hero-720p.mp4`. So: no staged-but-not-removed state, no path mismatch — just
   duplicates outside the audited folders. LESSON: the repo ROOT is an unaudited staging area;
   scan it explicitly, and remember macOS is case-insensitive (`Photo.png` vs `photo.png`).
2. REMOVED THIS ROUND (6 targets, both copies where two existed): `assets-src/hero-720p.mp4`
   (10M), root + `public/assets/character-about.png`, root `character-guide.png`, root
   `Photo.png`, root `cv.pdf`. `character-about-clean.png` / `character-guide.png` /
   `photo.png` / `cv.pdf` under `public/assets/` were already gone from 1c. Disk and git now
   agree (`git add -A`, working tree clean). `public/assets` 69M -> 63M; `dist` 69M -> 63M.
   NOTE: this retires `scripts/matte-about.py` + `scripts/clean-about-alpha.py` — their INPUT
   (`character-about.png`) and OUTPUT (`character-about-clean.png`) are both gone, and the Who
   I Am portrait they served was removed long ago. The scripts remain on disk but can no longer
   run; treat them as historical.
3. ⚠️ STILL ~30M OF ROOT-LEVEL DUPLICATES (reported, NOT touched — out of scope): the repo root
   still holds tracked copies of `character-hero.png`, `Character.png`, `Blueprint.pdf`, all
   `world-*.png`, all `bot-*.png`, and all `frag-*.png` — staging duplicates of files that also
   live in `public/assets/`. They do NOT ship (only `public/` is copied into `dist/`), so they
   cost repo weight only. They are what makes the folder look cluttered in Finder. Cleaning them
   is a separate decision. DO NOT confuse root `Character.png` with `public/assets/character.png`
   — the latter WAS the FAVICON (SUPERSEDED 2026-07-24: it no longer is).
4. `/about` NOW REDIRECTS to `/` (App.tsx, just above the case-study early return):
   `if (location.pathname === "/about") return <Navigate to="/" replace />;` with `Navigate`
   added to the react-router-dom import. Before this it FELL THROUGH and served the homepage
   under a stale `/about` URL. `replace` (not push) keeps it out of history so Back does not
   bounce between `/about` and `/`. VERIFIED: visiting `/about` lands on `/`, address bar reads
   `/`, history.length does not grow, 0 404s.
   ⚠️ SUPERSEDED 2026-07-27 AT THE SERVER LAYER. The reasoning here — a dead end is unfriendly
   on a single-page portfolio, so send the reader home — was considered and correct FOR A USER.
   It is wrong for a CRAWLER: a 200 serving the SPA shell plus a client-side redirect is a
   textbook soft 404. `/about` now hard-404s from the server and never reaches this branch. The
   `Navigate` line itself is STILL IN App.tsx and was deliberately left alone: unknown paths no
   longer reach the app at all, so it is unreachable and harmless. See the /about CLOSURE round
   at the end of this file.
5. OTHER DANGLING PATHS — REPORTED, NOT FIXED (needs a decision): `overlayFor` still maps
   `/work/diagnostic`, `/work/blueprint`, `/work/campaigns` to the legacy overlay components
   (which still exist, so these are NOT broken like /about was). BUT `/work/blueprint` is
   intercepted by the `CASE_STUDY_PATHS` early return, so its overlay is UNREACHABLE dead code,
   while `/work/diagnostic` and `/work/campaigns` still render real legacy overlays that
   duplicate the case-study pages at `/work/ai-diagnostic` and `/work/ipac`. Decide later
   whether to redirect those to their case studies or delete the legacy overlays.
6. NO FOOTER — BY DESIGN. The Contact section ("Let's talk about the hard part." + the mailto)
   is the closer. The only `<footer>` in the codebase died with `Sections.tsx` in 1c; a footer
   was explicitly decided against, so do not "restore" one.
- ⚠️ `character.png` WAS THE FAVICON (`index.html:5`) — SUPERSEDED 2026-07-24, it no longer is. Its `ASSETS.character` key
  has 0 consumers, so any "0 consumers = orphan" scan will falsely flag it.
- VERIFIED this round: 6 files gone from disk with git agreeing (no staged/unstaged mismatch);
  favicon + `character-hero.png` + `hero-frames-1080-flow/` (198 frames) all intact; `/about`
  redirects; hero scrub works (scrollY 3000 -> frame 127, drawn); journey/worlds mount with all
  5 bots + 3 world images; all 7 main sections render incl. Contact + mailto; blueprint gate
  intact (PDF 200 / 1,716,479 bytes); 375px mobile V1 static (no canvas, 0 frame requests);
  `tsc -b && vite build` clean; console clean on a FRESH dev server.

## /about OVERLAY REMOVED (2026-07-20, Session 1c) — route + component + assets
The standalone `/about` overlay page was REMOVED entirely: it duplicated the in-scroll Who-I-Am
section and sat outside the scroll experience, breaking the brand flow. The in-scroll Who I Am
(`src/components/WhoIAm.tsx`) is untouched and remains the real "about".
- CODE REMOVED: `src/overlays/About.tsx` (deleted); the `case "/about"` arm of `overlayFor` and
  the `import About` line in `App.tsx`; `ASSETS.about`, `ASSETS.guide`, `LINKS.cv`, and the
  `"/about"` entry of `OVERLAY_PATHS` in `src/lib/site.ts`. `OverlayShell`/`bits` were KEPT —
  the other three overlays still use them.
- `src/components/Sections.tsx` ALSO DELETED — confirmed ZERO importers (all forms of
  import/require grepped). It held `WhoYouAre` / `Quirks` / `Thinking` / `Contact` / `Footer`,
  all superseded by real components. NOTE: it also contained the codebase's ONLY `<footer>`,
  which means the live site has rendered NO footer for some time — deleting the file changed
  nothing visually, but if a footer is ever wanted it must be BUILT, not restored. (This
  supersedes the older note that said "Footer still comes from Sections.tsx" — that was stale.)
- ASSETS DELETED (4): `photo.png` (1.9M) + `cv.pdf` (40K) — both were live ONLY on `/about`;
  `character-about-clean.png` (1.1M) — `ASSETS.about` had 0 consumers; `character-guide.png`
  (1.3M) — its only consumer was the dead `Sections.tsx`.
- ⚠️ `character.png` WAS THE FAVICON — `index.html:5` (SUPERSEDED 2026-07-24)
  (`<link rel="icon" type="image/png" href="/assets/character.png" />`). It renders on EVERY page
  and ships in `dist/`. DO NOT DELETE IT in any future cleanup round. Its `ASSETS.character` key
  has 0 consumers, so a "0 consumers = orphan" scan WILL falsely flag it — the favicon reference
  lives in `index.html`, not in `src/`.
- KEPT THIS ROUND (audited UNSURE, deliberately untouched): `character-about.png` (input to
  `scripts/clean-about-alpha.py` / `matte-about.py`) and `assets-src/hero-720p.mp4` (outside
  `public/`, so it does NOT ship — deleting it saves repo weight only).
- `/about` NOW: `overlayFor` returns null for it, so the app falls through and renders the MAIN
  SITE at that URL (no overlay, no missing images, no 404s, no broken page). Nothing links to
  `/about`, so it is only reachable by an old direct link. If a hard 404 is ever preferred, that
  is a separate routing decision.
  ⚠️ SUPERSEDED 2026-07-27: the hard 404 anticipated in that last sentence is exactly what
  shipped. `/about` now 404s from the server. See the /about CLOSURE round at the end of this file.
- VERIFIED: `/about` clean (0 404s, overlay gone, main site renders); Who-I-Am intact; favicon
  intact; blueprint gate intact (button -> "Almost there." form, PDF 200/1,716,479 bytes); hero
  scrub works (scrollY 3000 -> frame 127, drawn, 0 404s); 375px mobile V1 static
  (`character-hero.png`, no canvas, 0 frame requests); `tsc -b && vite build` clean; console
  clean on a FRESH dev server. NOTE: deleting files under a running Vite dev server produces
  stale HMR errors ("Failed to reload /src/overlays/About.tsx") — restart the server before
  judging the console.

## ASSET CLEANUP — retired hero frame sets REMOVED (2026-07-20, Session 1b)
Four retired experiment frame sets were DELETED from `public/assets/`. Media only; no code,
component, route, or config change in that round.
- DELETED (325 files, ~22.8M): `hero-frames-1080/` (168, the pre-trim R3-R10 set),
  `hero-frames-720/` (97, the retired Seedance render), `hero-frames-real/` (30, the synthetic
  drift/rotation look-test), `hero-frames/` (30, the numbered placeholder cards).
- THE LIVE SET IS `public/assets/hero-frames-1080-flow/` (198 frames, 8.4M) — UNTOUCHED. Both
  scrub paths resolve to it: `PinnedHero.tsx` passes `scrubSourceOverride="1080"` explicitly and
  `HeroV2Provider` sets the same via context. Verified by live network capture: 198 requests to
  `-flow/`, ZERO to any other frame folder.
- RETAINED AS REBUILD INPUTS (do NOT delete casually): `hero-frames-1080-close/` (138 frames,
  6.1M) is the INPUT `scripts/build-flow-frames.cjs` reads to regenerate the live flow set —
  deleting it means the hero can never be re-interpolated without re-extracting from the mp4s.
  `assets-src/` (15M: hero-720p.mp4, hero-1080p.mp4, hero-endframe-reference.png) is the root of
  the whole pipeline and sits OUTSIDE `public/`, so it does NOT ship — it costs repo weight only,
  zero upload weight.
- SIZES: `public/assets` 91M -> 69M; `dist` 92M -> 69M (-23M off the Hostinger upload).
- ⚠️ KNOWN DEAD CONSTANTS (deliberately left, scope was media-only — clean up in a future code
  round): `HeroScrub.tsx` still exports `SCRUB_FRAMES_720` / `SCRUB_FRAMES_REAL` /
  `SCRUB_FRAMES_PLACEHOLDER`, which now build URLs into DELETED folders, and `HeroStage.tsx`
  still has `const SCRUB_SOURCE = "720"`. These are HARMLESS: they are plain string arrays that
  are never fetched (the only consumer is `SCRUB_FRAME_SETS[...]`, reachable solely when
  `USE_SCRUB` is true, and it is hardcoded `false`; every real path overrides to "1080").
  Build is clean and there are no 404s. BUT do not "restore" the 720 default thinking it is
  live — flipping `USE_SCRUB` to true with `SCRUB_SOURCE = "720"` would now 404 every frame.
- VERIFIED after deletion: `tsc -b && vite build` clean; hero scrubs monotonically
  (scrollY 0->frame 0, 1200->51, 3000->127, 5000->197) with every frame drawn and frames 195 vs
  197 rendering distinct pixel data; zero 404s; zero requests to the deleted folders;
  `/assets/blueprint.pdf` still serves (200, application/pdf, 1,716,479 bytes); 375px mobile
  still V1 static (`character-hero.png`, no canvas, 0 frame requests).
- NOTE on the decode gate (useful for future verification): `HeroScrub` flips `ready` ONLY after
  ALL frames decode — any single failure returns early and leaves the static fallback up. So a
  painting canvas is itself proof that every frame in the set loaded. Also: Chrome's resource-
  timing buffer caps at 250 entries, so a 198-frame set can under-report in
  `performance.getEntriesByType('resource')` — raise it with `setResourceTimingBufferSize` before
  the load, or the last frames will look "missing" when they are not.

## TASK A — Blueprint email gate (2026-07-20) — CLOSES the long-pending "Blueprint email-gate" item
The Card 02 PDF download is no longer a direct link: it is gated behind a name + email capture
that POSTs to Web3Forms (no backend). Additive UI only; nothing else on the page changed.
- WHERE: NEW `src/components/BlueprintGate.tsx` owns the whole gate (button -> inline form ->
  success + download). `src/components/BlueprintCaseStudy.tsx` changed in exactly two places:
  the `import BlueprintGate`, and the old `<a href={`${IMG}/blueprint.pdf`} download>` block in
  the "What's in the full document" Beat replaced by `<BlueprintGate />`. All other Card 02
  copy, images, spacing, and structure are byte-identical.
- FLOW: initial button keeps the ORIGINAL label + styling ("Download the full blueprint (PDF)"
  + ↓, teal pill) -> click reveals an INLINE form (no route change, no overlay) on an
  oatmeal-deep card -> submit -> success copy "Thanks. Your download is starting." + the PDF
  download fires programmatically, with a manual "click here" fallback link. Error state keeps
  the form usable and retryable (never a dead end).
- FINAL GATE COPY (revised 2026-07-20, copy-only pass — logic/flow/validation/POST/download all
  untouched). Heading: "Almost there." Subtext: "Fill in your details and the download starts."
  Name placeholder: "Your name". Email placeholder: "you@email.com". Button: "Get the blueprint →".
  WHY these words: the previous heading "Where should I send it?" implied the PDF gets EMAILED,
  but the flow is an immediate download — misleading, so it was cut. The previous email
  placeholder "you@company.com" implied a corporate address and quietly excluded students,
  independents, and individuals; "you@email.com" welcomes any address. If this copy is ever
  revisited, keep both properties: do NOT imply the file is sent by email, and do NOT imply a
  work/company address is required.
- VALIDATION: submit is disabled until name is non-empty AND email matches
  `/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/`. The inline hint ("That email doesn't look complete yet.")
  only appears after the field is touched AND non-empty, so it never nags an untouched form.
  `noValidate` on the form so OUR hint shows, not the browser bubble.
- WEB3FORMS: POST JSON to `https://api.web3forms.com/submit` with EXACTLY five keys —
  `access_key` (16bd7836-8585-462c-a6c6-134b8d03ff60, public by design), `subject` (fixed:
  "New Blueprint download — rafiqworks.in"), `name`, `email`, `botcheck`. NO `message` field,
  NO hCaptcha.
- HONEYPOT GOTCHA (bug caught in build, do not regress): `botcheck` is a hidden checkbox, and an
  UNCHECKED checkbox still reports `.value === "on"`. Reading `.value` would have sent
  `botcheck:"on"` on EVERY submission and Web3Forms would have silently dropped every real
  capture. The code reads `.checked` and sends `"on"` / `""`. If this ever gets refactored,
  keep reading `.checked`.
- PDF: reuses the exact file the old button served, `public/assets/blueprint.pdf` (note the
  LOWERCASE filename on disk), served at `/assets/blueprint.pdf`, downloaded as `Blueprint.pdf`.
  Verified identical: 1,716,479 bytes, `application/pdf`.
- VERIFIED (2026-07-20): real client-side POST returned HTTP 200 `{"success":true,"message":
  "Form submitted successfully!"}` with the payload confirmed (five keys, `botcheck:""`, no
  `message`). All five states rendered at desktop 1280 AND 375px (button / form / invalid-email
  + disabled submit / "Sending..." / success). No layout jump on the loading swap (submit button
  pinned at 216px via `min-w-[13.5rem]`). No horizontal overflow at 375px. Console clean.
  `tsc -b && vite build` clean. NOTE: Web3Forms' free tier REJECTS server-side POSTs (curl gets
  403 "Use our API in client side"), so the gate must stay a browser-side fetch and any future
  test POST has to be driven through the page, not the shell.
  STILL TO CONFIRM (Rafiq, manual): that the test submission actually landed in the Gmail inbox.

## DEAD FRAME CONSTANTS REMOVED + PRE-DEPLOY QA (2026-07-21)
PART 1 (code change, committed): the constants that built URLs into the frame folders deleted in
the 2026-07-20 cleanup are GONE. Removed from `HeroScrub.tsx`: `SCRUB_FRAMES_PLACEHOLDER`,
`SCRUB_FRAMES_REAL`, `SCRUB_FRAMES_720` (and the now-unused `FRAME_COUNT`). In `HeroStage.tsx` the
`ScrubSource` type is narrowed from `"720"|"1080"|"real"|"placeholder"` to just `"1080"`,
`SCRUB_SOURCE` repointed `"720"` -> `"1080"`, and `SCRUB_FRAME_SETS` is a one-entry map. WHY the
type narrowing matters: it makes the 404 trap UNEXPRESSIBLE — previously flipping `USE_SCRUB` to
true would have requested 97 frames from a folder that no longer exists. `SCRUB_FRAMES_1080` (the
198-frame flow set) is the only frame constant left. `USE_SCRUB` stays `false`; `scrubSourceOverride`
is kept (PinnedHero + HeroV2Provider still pass `"1080"` explicitly) though it is now redundant with
the default. VERIFIED: `tsc -b` clean, build clean, live network capture shows frames requested from
`hero-frames-1080-flow` ONLY (199 requests, 0 to any other folder), scrub renders (scrollY 3000 ->
frame 122, drawn), mobile 375px still 0 frame requests.
PRE-DEPLOY QA (report-only, nothing else changed). Design skills applied: `frontend-design` (hierarchy,
restraint, templated-look check) + `ui-ux-pro-max` (`--domain ux`: contrast, touch targets, line
length, overflow). FINDINGS ARE RECORDED IN THE SESSION REPORT, awaiting decisions. Headlines:
- ⚠️ `dist/` ships `hero-frames-1080-close/` (6.1M, 138 frames) which the browser NEVER requests —
  it is only the rebuild INPUT for `scripts/build-flow-frames.cjs`. It lives under `public/` so Vite
  copies it. Moving it OUT of `public/` cuts ~6M of upload with zero runtime effect. BIGGEST easy win.
- ⚠️ First desktop load pulls ~36.4MB of media: 28.25MB of it is 17 intro PNGs (several 1.5-2.3MB
  each), only 8.19MB is the 198-frame scrub. The FRAME SET IS NOT THE MAIN COST — the intro PNGs are.
- ⚠️ Contrast below WCAG AA 4.5:1 (measured with proper alpha compositing): testimonial attribution
  2.45:1, eyebrows on the oatmeal-deep band 4.22:1 (they pass at 4.71:1 on base oatmeal), Contact
  sage eyebrow on petrol 3.93:1.
- ⚠️ Any unknown URL (e.g. `/work/nonexistent`) renders the FULL HOMEPAGE under that URL — no 404,
  no redirect. SEO/duplicate-content risk on deploy.
- ⚠️ Framer-motion console warning "container has a non-static position" traced to `WhoIAm.tsx` —
  its `useScroll({target: ref})` section is `position: static`. One class (`relative`) fixes it.
- ⚠️ Dead exports in `src/lib/site.ts`: `WORK` (0 consumers), `OVERLAY_PATHS` (0 consumers, mechanism
  retired), `LINKS.blueprintPdf` (0), `ASSETS.photo` -> `/assets/photo.png` which NO LONGER EXISTS on
  disk (dev serves it as an SPA-fallback HTML 200; production would 404 if anything ever used it).
  `ASSETS.character/hero/thinking/worldSpark/worldSurge/worldBuild/botFarewell` also have 0 consumers
  BUT their FILES are live (character.png was the favicon via index.html — SUPERSEDED 2026-07-24; worlds/hero are referenced by
  literal string paths) — do NOT treat "0 consumers" as "delete the file".
- ⚠️ Unreferenced asset FILES: `bot-farewell.png` (1.4M) + `character-thinking.png` (1.6M) reachable
  only through dead keys, plus `bot-farewell-original.png` (1.1M) and `bot-surprised.png` (1.1M) with
  zero references anywhere. ~5.2M.
- ⚠️ Touch targets under 44px: intro Skip button is 136x34, carousel dots are 40x44 (44 tall, 40 wide).
- CLEAN: 0 console ERRORS on a fresh dev server (only React-Router v7 future-flag notices + the one
  framer warning); 0 broken images (the 4 that read "incomplete" are `loading="lazy"`, not broken);
  0 images missing an `alt` attribute (13 carry `alt=""`, correct for decorative); no horizontal
  overflow at 375px or 1280px; heading outline h1->h2->h3 with no skips; eyebrow left edges match the
  documented intent (64px shared line for work/kind-words/writing; who + how-i-work keep their
  sanctioned offsets; thesis + contact centered); all routes 200 incl. legacy redirects; gate opens
  and validates at 375px; PDF serves as application/pdf (1,716,479 bytes).
- NOTE for future QA: this pane's screenshot compositor intermittently renders partial/blank bands
  (the Who-I-Am oatmeal-deep wrapper appeared to stop mid-page in a screenshot but measures a full
  1280px with the correct background). TRUST DOM MEASUREMENTS OVER SCREENSHOTS here.

## SIX PRE-DEPLOY FIXES (2026-07-21) — perf + a11y + routing
1. INTRO/SECTION PNGs -> WebP q82. 37 referenced PNGs converted with ffmpeg-static
   (`-c:v libwebp -quality 82 -compression_level 6`) and the originals deleted from
   `public/assets/`; every reference updated (Journey.tsx, copy.ts, site.ts, HeroStage.tsx,
   the four case-study components, index.html). FILES: 39.3MB -> 2.5MB (-93.5%). MEASURED FIRST
   LOAD: total media 36.44MB -> 9.4MB; NON-FRAME media 28.25MB -> 1.22MB (-95.7%). The frame set
   is untouched at 8.18MB/196 requests and is now ~87% of remaining media weight (expected, it is
   load-bearing). NOT converted, deliberately: `character.png` (then the favicon, path must not change — SUPERSEDED 2026-07-24)
   and the four dead assets (`bot-farewell`, `bot-farewell-original`, `bot-surprised`,
   `character-thinking` — 5.2MB still shipping, pending the delete decision).
   QUALITY GATE (do this before trusting any future conversion): a naive RGB PSNR on an
   alpha image reads ~20.9dB and looks catastrophic — that is an ARTIFACT of undefined RGB in
   fully-transparent pixels, NOT visible loss. Composite both over the page bg FIRST, then
   compare: the real visible PSNR at q82 is 44.9dB (q90 = 46.6dB for 31% more bytes), i.e.
   visually lossless. Alpha + dimensions verified preserved (rgba -> yuva420p, same WxH).
2. `hero-frames-1080-close/` (138 frames, 6.1M) MOVED `public/assets/` -> `assets-src/`. It is
   only the rebuild INPUT for `scripts/build-flow-frames.cjs` (its `SRC` const updated) and the
   browser never requested it, but living under `public/` meant Vite copied it into `dist/`.
   Now unshipped. dist: 63M -> 20M.
3. UNKNOWN-URL CATCH-ALL. `App.tsx` gained `if (location.pathname !== "/") return <Navigate to="/"
   replace />;` as the LAST check (after /about, the legacy map, and CASE_STUDY_PATHS). Before, any
   unmatched URL fell through and served the FULL HOMEPAGE at HTTP 200 under the junk path
   (duplicate content for crawlers). VERIFIED all 8 route cases: 4 case studies render, 2 legacy
   redirects land correctly, /about -> /, /junk/path -> /.
4. FRAMER "non-static position" WARNING — fixed on `html`, in `index.css`. ⚠️ IMPORTANT LESSON:
   the obvious fix (mark the useScroll TARGET `relative`, i.e. WhoIAm's section) is WRONG. It does
   not silence the warning AND it BROKE the Who-I-Am reveal — the statement stayed at opacity 0 at
   every scroll position (caught by measuring the reveal across 6 scroll offsets before/after;
   with `static` it ramps 0 -> 0.92 -> 1). Reading the framer source settled it: the warning tests
   the SCROLL CONTAINER, which defaults to `document.documentElement` (scroll/track.mjs), not body
   and not the target. `html { position: relative }` clears it. Body was tried first and did NOT
   work. NOTE: the corrected measurement shifts WHEN the reveal fires slightly (that is the point
   of the fix); it still ramps 0 -> 1 within the section's entry.
5. TESTIMONIAL ATTRIBUTION CONTRAST. `text-brown/80` -> `text-ink/75` in KindWords.tsx:
   2.45:1 -> 4.77:1 (AA pass) on the card fill. It still reads secondary via SIZE (14px vs the
   28px quote), WEIGHT (400) and FAMILY (sans vs display) instead of by being washed out.
6. SKIP BUTTON TAP TARGET. Journey.tsx: added `inline-flex min-h-[44px] items-center`, `px-4 py-2`
   -> `px-5 py-2.5`. 136x34 -> 144x44. Type size, colour, radius, border and position unchanged.
VERIFIED both breakpoints: desktop 21/21 images WebP + 0 broken + 0 404s/HTML-fallbacks across 122
asset URLs; mobile 375px 23/23 WebP, 0 broken, 0 frame requests (V1 static hero intact), no
horizontal overflow; all 7 case-study images load at full resolution; console has 0 errors and the
non-static warning is gone (confirmed past a logged reload boundary — this pane's console log is
CUMULATIVE across reloads, so always mark a boundary before judging). `tsc -b && vite build` clean;
dist 63M -> 20M; JS 368.13 kB / 118.24 kB gzip.

## 4 DEAD PNGs DELETED (2026-07-21) — closes the last pre-deploy cleanup
DELETED (5.2M, zero live consumers confirmed by live grep of `src/` + `index.html` + `scripts/`,
not from memory): `bot-farewell.png` (1.4M), `bot-farewell-original.png` (1.1M),
`bot-surprised.png` (1.1M), `character-thinking.png` (1.6M). `bot-surprised` had ZERO references
anywhere; the other three appeared only in dead `ASSETS` keys and in the one-off historical
`scripts/key-bot-farewell.cjs`.
- `src/lib/site.ts` cleaned: removed `thinking`, `botFarewell` and the long-dangling `photo`
  (whose file vanished in the 2026-07-20 cleanup). `LINKS` untouched.
- ⚠️ KEPT DELIBERATELY, and the reason is written into site.ts so no future scan re-flags them:
  `ASSETS.character` and `ASSETS.hero` also have 0 consumers, but their FILES ARE LIVE —
  `character.png` was the favicon (referenced from `index.html`, never from `src/`) — SUPERSEDED 2026-07-24 — and
  `character-hero.webp` is the mobile V1 hero (referenced by the `HERO_SRC` literal in
  HeroStage.tsx). "0 consumers" is NOT evidence a file is unused.
- ⚠️ `scripts/key-bot-farewell.cjs` is now UNRUNNABLE (its SRC + BACKUP files are gone). Left on
  disk as history, same status as `matte-about.py` / `clean-about-alpha.py`. Do not try to run it.
- `public/assets` 20368K -> 15072K. `character.png` (then the favicon) is the ONLY PNG left in
  `public/assets/`; everything else is WebP or JPG.
- FINAL dist: **15M** (was 63M before this pre-deploy round: 63M -> 20M via WebP + unshipping the
  close-frames, then 20M -> 15M here). JS 368.13 kB / 118.24 kB gzip, CSS 33.27 kB / 7.20 kB gzip.
- VERIFIED both breakpoints: desktop all 5 journey BOT-map bots render at full 1254px, 0 broken
  images, 0 bad/missing across 117 asset URLs, favicon 200 image/png, hero scrub intact (frame 122
  @ scrollY 3000, drawn, 199 requests all to hero-frames-1080-flow); mobile 375px 23 images 0
  broken, 0 frame requests, no horizontal overflow, V1 static hero loads
  (`character-hero.webp?v=2`, naturalWidth 1122, no canvas); console 0 errors; `tsc -b && vite
  build` clean.

## PUSHED TO GITHUB (2026-07-23) — private repo, deploy target Hostinger
- Remote: `origin` = `https://github.com/rafiqinboxx/rafiqworks.git` (PRIVATE). Branch `main`
  tracks `origin/main`. Plain push of existing history — nothing rewritten/squashed.
- Pre-push cleanup: `tsconfig.node.tsbuildinfo` (build cache) and `.claude/settings.local.json`
  (machine-specific permission grants) UNTRACKED via `git rm --cached` and added to `.gitignore`;
  both remain on disk. `assets-src/` (hero-frame rebuild inputs) and the root source masters are
  DELIBERATELY tracked and pushed — they are the only way to regenerate the flow frames.
- HOSTINGER DEPLOY SETTINGS: Node.js Web App from this repo; build command `npm run build`
  (= `tsc -b && vite build`), output dir `dist` (~15M). Verified reproducible from tracked files
  only (clean-room `npm ci` + build in a scratch clone, byte-identical bundle hashes, Node 20).

## MOBILE FIXES ROUND (2026-07-23) — 5 real-device fixes, ALL <640px only; desktop verified identical
Site is LIVE (rafiqworks.in, GitHub->Hostinger auto-deploy on push to main). iPhone testing found
5 issues; all fixed MOBILE-ONLY in Journey.tsx (sanctioned frozen-file touch). Design skills applied:
frontend-design (cue = quiet text, deliberately NOT a pill so it never reads as a control) +
ui-ux-pro-max (44px touch floor, cue visibility).
1. SKIP-INTRO OVERLAP (real-device bug): on mobile the arrival composes the V1 hero whose HEADLINE
   is at the TOP — same corner as the Skip pill, which lived until unmount => overlap for the whole
   settle segment. FIX: `skipFadeMobile` (Journey.tsx, next to scrollCueOpacity) fades the pill
   over settle fraction [0.08, 0.30] with pointer-events killed below 0.5 — gone well before the
   headline is legible, long before RELEASE (0.495). Applied via `style={narrowViewport ? ... :
   undefined}` so DESKTOP GETS NO STYLE AT ALL (verified: opacity 1 + pe auto mid-arrival at 1280).
2. GHOST WORLD TEXT (real-device bug): one swipe = one spring flight on touch (no follow-up wheel
   ticks), so the spring can rest (restDelta ~0.01 travel units) or be parked a hair inside a
   narration fade window; on the 0.2L slope that renders the line at a faint few-% opacity that
   sits over the next tunnel. FIX in WorldLayer: `lineOpacity` now snaps raw values < 0.12 to 0
   when narrow. Desktop returns the raw value (verified: parked value renders 0.063 at 1280 =
   original math; same parked point renders 0 at 375).
3. WORLD TEXT ONE-LINE (real-device bug): max-w-md (448px) never binds on a phone, so wrap width
   was the viewport and "Then, he reached millions." (26ch) rendered as ONE edge-to-edge line at
   390pt while the other two worlds wrapped. FIX: narration <p> is `max-w-[9.5em] sm:max-w-md` —
   em-based so identical at EVERY phone width. Verified 375 AND 430: all three lines exactly 2
   left-aligned lines (measure 273.6px, x=24); desktop still 448px.
4. SCROLL CUE too faint: mobile cold-open cue ink/55 12px medium -> ink/85 13px semibold
   tracking-[0.24em], arrow lg->xl. Still plain text (not a pill — must not look tappable).
   Desktop's in-flow cue untouched (13px/600/ink-65 verified).
5. SKIP SMALLER ON MOBILE: px-4 py-2 text-[11px] => visual pill 128x35 (was 144x44), with a
   before: overlay (-inset-x-2 -inset-y-2) keeping the true hit area 51px tall — verified
   elementFromPoint 6px above AND below the pill still hits the button. Desktop restored exactly
   via sm: overrides (144x44, padding 10px 20px, font 12px, min-h 44, before hidden — verified).
- Regression suite after: mobile skip click pre-arrival still finishes the intro; desktop hero
  scrub frame 122 @ scrollY 3000 drawn; console 0 errors; `tsc -b && vite build` clean.
- PART B — MOBILE TOUCH GAIN SHIPPED (2026-07-23, Option A approved + implemented). The diagnosis:
  the journey was touch-driven 1:1 (`drive(lastTouch - y)`, SENS=900px/unit tuned for wheels,
  native momentum killed by preventDefault, none synthesized) => ~9.84 units ≈ 8,900px of literal
  finger travel ≈ 18-25 swipes. FIX: `TOUCH_GAIN = 2.5` (Journey.tsx ~L77, right under SENS,
  LIVE-TUNABLE via HMR — change ONLY this number, never SENS which desktop wheel shares).
  Applied in onTouchMove as `drive((lastTouch - y) * (narrowMq.matches ? TOUCH_GAIN : 1))` — a
  LIVE matchMedia (max-width: 639px), so rotation mid-intro picks the right gain and touch on
  >=640px viewports (iPad landscape) stays 1:1. NEW COST: ~3,560 finger-px ≈ 9 swipes measured
  end-to-end (1 swipe completes the cold open; 8 x 450px swipes cross all worlds/tunnels/arrival).
  VERIFIED at 375 AND 430 (gain exactly 2.5x: 100 finger-px -> 0.2778 units), plus the full
  mobile contract under gained swipes: Q1 hard-lock holds (target frozen during questions),
  reverse clamps at the target-1 floor (questions never replay), mid-journey reverse symmetric
  (6.0 -> 3.5 over two reverse swipes), release gate fires and the journey unmounts into the
  hero (introSeen set). DESKTOP PROVEN UNTOUCHED at 1280: one 120px wheel tick -> exactly 0.1333
  (=120/SENS) and a desktop-width touch -> ungained 0.1111 (=100/SENS). Part A fixes re-verified
  after the change (ghost snap 0, world lines 2, skip opacity 0 at arrival). Option B (touchend
  momentum synthesis) considered and DEFERRED — new physics near the release gate / question
  hard-lock / reverse boundaries; revisit only if 2.5 still feels dead on a real flick.

## MOBILE ROUND 2 (2026-07-23) — gain 3.25 + prominent bottom cues SHIPPED; 3 diagnoses AWAITING APPROVAL
Real-iPhone retest showed 3 of the prior round's "verified" fixes still broken — synthetic
verification had passed while the device still failed. Part B (shipped, mobile-only unless noted):
1. `TOUCH_GAIN` 2.5 -> 3.25 (Journey.tsx ~L77). Measured live at 375 AND 430: 100 finger-px ->
   exactly 0.3611 travel units (gain 3.25); desktop-width touch stays gain 1. NEW SWIPE COST:
   full journey (0 -> release at t=9.84) = 9.84*900/3.25 ≈ 2,725 finger-px ≈ 6-7 natural swipes
   (was ~3,542px ≈ 9). Smoothness note (recorded in the constant's comment): gain buys fewer
   stop-start cycles; the residual stop-dead-on-lift feel is the missing touchend momentum —
   that lever is Option B (momentum synthesis), still DEFERRED by decision.
2. BOTTOM SCROLL CUES made unmistakable on mobile (BOTH bottom cues — the cold-open "Scroll"
   AND the worlds-phase "Keep going", which is the bottom indicator for most of the intro and
   was the thin one at 12px medium ink/55). Mobile now: full ink, 14px BOLD, tracking 0.28em,
   arrow = drawn SVG chevron 28px at 2.5px stroke (a text glyph can never render heavier than
   its font; an SVG stroke can), same bounce, reduced-motion honored, still plain text — NOT a
   pill (not tappable). Desktop byte-identical via sm: overrides (verified: in-flow cue
   13px/600/ink-65; Keep going 12px/500/ink-55 with the ↓ glyph, chevron display:none).
   VERIFIED 375 + 430 (styles + screenshots) and desktop 1280.
3. FIRST-PAINT DESKTOP PROOF (new verification method — steady-state screenshots had missed
   the #5 flash): buffered `PerformanceObserver('layout-shift')` entries read post-load
   attribute every post-first-paint geometry change to its element. This round's 1280 load:
   ZERO layout-shift entries (skip 143.7x44 from frame one, mobile cue display:none, gain 1).
   `tsc -b && vite build` clean; console clean.
PART A — ALL THREE RESOLVED (2026-07-23, approved and shipped; diagnoses below kept for the
mechanism record — each fix verified against the exact parked states from the diagnosis):
- #3 GHOST TEXT ON REVERSE — FIXED (Journey.tsx, narrow only). Diagnosis: the prior <0.12 snap
  patched only ONE of THREE text layers, and only the bottom sliver of its range. On touch,
  one swipe = one spring flight that can PARK at any t; parked positions rendered (a) world
  narration at 12-99% on its fade slopes, (b) the Q2 handoff card line via phase1Opacity (no
  snap, 0.46 at t=1.15), (c) the "Keep going" cue via keepGoingFade (no snap, 0.82 at t=1.35).
  FIX (a threshold alone was NOT enough — 0.46/0.82 sit above any sane threshold, caught in
  verification): shared `GHOST_SNAP=0.3` + `snapGhost()` (top of Journey.tsx) on all three,
  AND the narrow fade BANDS complete much earlier so the cited parks fall to raw 0:
  card exit [1,1.12] (desktop [1,1.28]); cue exit [1.15,1.3] (desktop [1.3,1.55]); narration
  in [0.35L,0.47L] / out [0.72L,0.82L] (desktop [0.22L,0.42L]/[0.72L,0.92L]) — the out band
  now ends BEFORE any world recede begins (0.88L standard, b for the recede-into world), and
  lineY tracks the narrow in-band. VERIFIED at 375: t=1.15 Q2 line 0, t=1.35 cue 0, t=5.9
  narration 0, t=6.44 narration 0, while designed states hold (narration full mid-world at
  t=6.1; card returns at the t=1 reverse floor; cue reads 0.8 in its show window at t=1.18).
  Desktop at the same parks renders the ORIGINAL raw values (0.47 / 0.809 / 0.587). The faster
  exits are imperceptible in motion: one swipe at gain 3.25 ≈ 1.6 units crosses old and new
  bands alike in a single spring flight.
- #4 WORLD 3 BEHIND HERO AT MOBILE HANDOFF — FIXED (option a, HeroArrival in Journey.tsx).
  Diagnosis: same code path as desktop, but on narrow HeroStage renders the V1 static hero —
  a TRANSPARENT CUTOUT with no backing plate — while R19's COMPOSE_START=0.02 deliberately
  overlaps the arrival with World-3's recede; desktop hides the overlap behind the OPAQUE
  palette-matched v2 canvas plate, mobile had nothing, and a parked spring FROZE the double
  exposure (reproduced pixel-for-pixel vs the device screenshot at settle 0.19, world-build
  at opacity 0.581 under the cutout). FIX: narrow-gated `<motion.div>` plate (`bg-oatmeal
  paper-veil`, so covered state = the arrival's resting background) rendered inside the
  arrival container UNDER HeroStage, opacity = composeProgress over [0,0.15] — World 3 fully
  covered by compose 0.15, before the portrait is substantially in (portOpacity completes at
  0.5). Phone sequence is now: world washes to plain background -> character resolves -> text.
  Compose/RELEASE timing untouched (option b rejected); reverse symmetric (plate fades back
  out into World 3); desktop renders NO plate (verified 0 plate divs at 1280). VERIFIED: same
  parked state (t=9.43) now shows the character on plain oatmeal, plate opacity 1, screenshot
  in session.
- #5 DESKTOP SKIP FLASH — FIXED (option a). Diagnosis: NOT the narrow guard — a FOUT. Google
  Fonts display=swap paints the label in system-ui (~6px wider than Hanken), the auto-width
  pill shrank ~6px at the swap (~1s on a cold network; caught by a buffered layout-shift
  trace; pre-existing, newly noticed). FIX: fixed-width pill — `w-32` (mobile, = measured
  127.98px steady) / `sm:w-[9rem]` (desktop, = measured 143.73px steady) + `justify-center
  whitespace-nowrap`; the fallback's extra ~3px/side spills into the px padding, never past
  the pill edge. VERIFIED: steady size unchanged both breakpoints (128x34.5 / 144x44); box
  bit-identical under a forced font-family swap (the deterministic FOUT simulation) on both;
  1280 fresh load = ZERO buffered layout-shift entries.
- ROUND-2 REGRESSION SUITE (all passed): full mobile journey at 375 via gained synthetic
  swipes — cold swipe -> q1 hard-lock at exactly 1, Q1/Q2 answered, forward 1.625 units/swipe
  (gain 3.25 intact), reverse symmetric (5.87 -> 2.63 over two swipes, floor holds), release
  -> journey unmounts, introSeen=1, hero visible, overflow restored. Gain 3.25 + prominent
  cues re-verified at 375 AND 430. Desktop: wheel tick exactly 0.1333 (SENS untouched), cues
  original (in-flow 13px/600; Keep going 12px/500/ink-55 glyph), zero layout shifts at first
  paint, console clean, `tsc -b && vite build` clean. TESTING GOTCHA for future rounds: after
  `location.reload()` in the pane, WAIT and re-check `__journeyDebug.phase()==='cold'` before
  driving — a script racing the reload drives the OLD document and produces phantom results;
  and text-opacity probes must scope to the z-[60] overlay or they match the main site's
  hidden Summit/HeroStage cues behind it.

## MOBILE ROUND 3 (2026-07-23) — round-2 ghost-band rewrite REVERTED (regression on device);
## 4 new diagnoses AWAITING APPROVAL
Real-iPhone test of 4d062b4: #4 plate OK, #5 pill OK, cues OK, gain OK — but ghost text got
WORSE: TWO worlds' narrations superimposed, travelling with reverse-scroll (screenshot).
PART A SHIPPED — REVERT of the round-2 fade-band rewrite, keeping the GHOST_SNAP threshold:
- RESTORED to original choreography: narration bands [0.22L,0.42L,0.72L,0.92L] + lineY
  [0.22L,0.42L]; card exit [1,1.28] (phase1Opacity); "Keep going" exit [1.3,1.55]
  (keepGoingFade). KEPT: GHOST_SNAP=0.3 on all three layers — but now ALWAYS as a SINGLE
  MotionValue chain with the narrow flag read inside the transform callback (the proven
  pre-round-2 architecture). The round-2 `narrow ? snappedMV : rawMV` RENDER-TIME INSTANCE
  SWAPS are gone everywhere. ⚠️ ARCHITECTURE RULE going forward: never bind a motion style to
  a ternary of two MotionValues that switches on the narrow flag — narrow flips false->true
  one render after mount (async matchMedia init), and on the real iPhone the rebind left one
  world's narration bound stale/live while its sibling ran, i.e. two narrations at once. The
  pane could NOT reproduce it (144-175 rAF frames sampled across reverse flights on both
  input paths, 0 frames with two narrations >0.02 — opacity here is a pure function of one t),
  which is itself the evidence: the simultaneity requires the device-side stale-binding
  failure mode, and the revert removes that mechanism by construction.
- VERIFIED after revert (375 + 430): 0 simultaneous-narration frames on reverse; snap active
  (parked raw 0.10 @ t=3.85 and 0.15 @ t=6.44 render 0); the ORIGINAL single-ghost class
  returns as expected (parked 0.60 @ t=3.75, 0.62 @ t=5.9 — mid-slope parks above the
  threshold still show partial text; the real fix is Part B item 2 below). #4 plate (opacity 1
  at settle park, world covered), #5 pill (128x34.5, box invariant under font swap),
  TOUCH_GAIN 3.25 (40 finger-px -> 0.1444 units), cues, all intact. Desktop: wheel tick
  0.1333, raw fade values everywhere. `tsc -b && vite build` clean; fresh-load console clean
  (the 4 Journey error entries in the pane's cumulative log are the mid-edit HMR TDZ crash —
  fixed before commit; always mark a console boundary before judging).
- TDZ GOTCHA (hit during this round): `useTransform(mv, v => narrowViewport && ...)` computes
  its initial value IMMEDIATELY — the transform must be declared AFTER `narrowViewport`.
PART B/C — ALL RESOLVED IN ROUND 4 (2026-07-23, approved + shipped; see the ROUND 4 block
below). Diagnoses kept for the mechanism record:
1. DESKTOP PACING (user: "feels faster/smoother"): objectively UNCHANGED. Wheel tick 0.1333
   (=120/SENS) measured identical pre/post; targeted diff audit of 063c1df..HEAD shows ZERO
   functional changes to SENS / LEN / SEG / spring / COMPOSE_START / HERO_RELEASE (comment
   lines only); journey length still 9.84 units ≈ 74 wheel ticks. The Part A revert therefore
   undoes nothing pacing-related. Perceived speed = the freeze/flash fixes (R19 handoff, FOUT
   pill) + stronger cues reading as flow. To deliberately speed desktop up: add a
   `WHEEL_GAIN` constant next to TOUCH_GAIN (multiply e.deltaY for wheel input only) — NEVER
   touch SENS (shared by touch pacing via the same divisor).
2. GHOST TEXT ROOT CAUSE (band-tweaking has now failed twice — stop): scroll-driven opacity +
   a spring that PARKS at arbitrary t structurally guarantees frozen partial fades. Options:
   (a) higher snap threshold (0.5+): trivial, but any threshold leaves a parkable partial band
   and makes fades choppier — incomplete, low risk. (b) touchend settle-nudge (if lift parks
   target inside a fade band, nudge to the nearest band edge): deterministic, no continuous
   physics, but moves the WORLD too (whole t nudges — visible drift after lift), must respect
   the q-locks/floor/release gate — medium risk. (c) mutually-exclusive narration mounting:
   fixes only simultaneity (already fixed by revert), not partial fades — wrong tool.
   (d) RECOMMENDED — decouple narration opacity from scroll on narrow: visibility = boolean of
   t (inside band or not), opacity = short TIMED tween (~250ms, framer animate) toward that
   boolean. A parked spring then always renders text fully visible or fully absent — partial
   states exist only during the brief tween, never at rest. Desktop keeps scrub-linked fades;
   reduced-motion uses instant swap. Risk: low-medium (changes mobile fade FEEL; no timer
   drives t itself, so the scroll-driven architecture stands). Apply the same treatment to the
   card line + "Keep going" cue.
3. FIRST-CARD DEAD BEAT (mobile): drive()'s cold branch flips to q1 only at `next >= 0.999`,
   but the cold text is fully faded by t=0.4 (coldOpacity [0,0.4]) — t∈(0.4,1) is a BLANK
   CARD dead zone. At gain 3.25 the visible cold text spans only the first ~111 finger-px of
   the ~277px cold segment; a hesitant first swipe (~110-270px) strands the reader in the
   blank zone until swipe 2 crosses 0.999 ("scroll 1 blanks, scroll 2 brings Q1"). Q1's
   CardContent then enters with its own 0.5s timed animation (fine once mounted). PROPOSED
   FIX (mobile only): in the cold branch, flip at `next >= 0.4` when narrowMq.matches —
   exactly where the cold text finishes fading, so the FIRST swipe of any realistic length
   lands Q1 directly; target still set to 1 at the flip (spring/cold math unchanged); desktop
   keeps 0.999. Risk: low, one conditional.
4. ROBOT FLASH ON DESKTOP LOAD: the viewport-fit scale — `const [fit, setFit] = useState(1)`
   measured in a plain useEffect (Journey.tsx ~L325-340) and applied as `style={{scale: fit}}`
   (~L623). useEffect runs AFTER first paint, so short viewports paint the robot+card at
   scale 1 then snap down (reproduced at 1280x620: fit≈0.75, robot 300px -> 225.5px; at
   1280x800 fit=1 so no flash — the user's window is shorter than the composition + 96px
   headroom). ⚠️ METHOD FINDING: buffered layout-shift audits CANNOT catch this class —
   `scale` is a CSS transform and transforms are exempt from layout-shift tracking (measured:
   0 LS entries while the 25% shrink reproduced). First-paint transform state needs an rAF/
   layout-effect check instead. PROPOSED FIX: switch the fit measure (and the sibling
   shiftBudget measure, same pattern, robot x-position) from useEffect to useLayoutEffect —
   runs after DOM layout but BEFORE paint, so the first painted frame is already scaled.
   Risk: low (one extra synchronous render pass at mount).

## MOBILE ROUND 4 (2026-07-23) — the 3 round-3 diagnoses SHIPPED + PUSHED
All three implemented as approved and verified end to end. ⚠️ THE MOTIONVALUE ARCHITECTURE
RULE STANDS PERMANENTLY: never bind a motion style to a render-time `narrow ? mvA : mvB`
MotionValue instance swap (narrow flips false->true one render after mount via the async
matchMedia init; a stale binding froze one world's narration live on a real iPhone = two
narrations superimposed). Single chain per element, flag read INSIDE the transform callback.
1. GHOST TEXT — BOOLEAN-TWEEN DECOUPLE (the proper fix; threshold/band-tweaks failed twice).
   `MOBILE_TEXT_VISIBLE = 0.5` (Journey.tsx top, replaces GHOST_SNAP). On narrow, each of the
   three parkable text layers (world narration, Q2 handoff card line, "Keep going" cue) renders
   opacity as a ~250ms timed tween toward a BOOLEAN of t ("would the desktop scrub-fade be
   >= 0.5?"), so a parked spring shows text FULLY visible or FULLY absent — partials exist only
   during the brief tween, never at rest. Instant under prefers-reduced-motion. SHAPE per
   layer: outer element keeps the scroll-linked chain but passes 1 on narrow (flag inside the
   callback); inner element carries `animate={{opacity: narrow ? (visible?1:0) : 1}}`; the
   visibility booleans are ref-guarded state flipped by `.on("change")` on the raw fades
   (2-3 setStates per journey). Desktop: outer = original raw scrub fade, inner = constant 1.
   Narration's tween wraps the line in an inner <motion.span className="block"> inside the
   existing <motion.p>; the card's tween rides the existing compRef composition div (animate
   opacity + style scale/y, no property conflict); the cue gained one nested div (style-MV and
   animate cannot share one element's opacity). VERIFIED 375 + 430: every previously-failing
   park now renders EXACTLY 0 or 1 at rest (t=3.75 -> 1 was 0.60; t=5.90 -> 1 was 0.62;
   t=3.85/6.44 -> 0; card t=1.10 -> 1 / t=1.20 -> 0; cue t=1.35 -> 1 / t=1.48 -> 0); 12-park
   rest audit all 0-or-1 (one 0.379 reading was a pane-throttle transient — 3/3 re-runs = 1.0);
   241 reverse frames, 0 simultaneous narrations. DESKTOP 1280: same parks render the ORIGINAL
   raw partials (0.617 / 0.637 / 0.444 / 0.8) — scrub-linked fades byte-equivalent.
2. FIRST-CARD DEAD BEAT — cold->q1 flip at `next >= 0.4` when `narrowMq.matches` (exactly
   where coldOpacity [0,0.4] finishes), desktop keeps 0.999; target still set to 1 at the
   flip. `narrowMq` moved to the top of the input effect (shared with TOUCH_GAIN). VERIFIED:
   ONE 150 finger-px swipe (inside the old dead zone) lands phase q1 with the Q1 choices
   rendered, 375 + 430; desktop 4 wheel ticks -> target 0.533, phase still cold.
3. ROBOT FLASH — `fit` AND `shiftBudget` measures switched useEffect -> useLayoutEffect
   (measured before paint; first painted frame already scaled/positioned). VERIFIED at
   1280x620 (the short-window repro): scale 0.7518 from the earliest observable frame, stable
   across 10 consecutive rAF samples, robot 225.5px, no large-then-shrink; 1280x800 unaffected
   (scale 1, robot 300px, 0 LS entries). Verified via rAF sampling per the round-3 method
   finding (transforms are EXEMPT from layout-shift tracking — an LS audit cannot see this
   class of flash).
- FULL REGRESSION (375): one-swipe -> Q1 -> Q2 -> handoff; forward 1.625 units/swipe (gain
  3.25); reverse symmetric 5.87 -> 2.63; completion -> journey unmounts, introSeen=1, hero
  visible, overflow restored. Prior fixes intact: #4 plate opacity 1 at settle park, #5 pill
  128x34.5 font-swap-invariant, cues prominent, World-2 narration 2 lines, wheel tick 0.1333 /
  ~74 ticks. `tsc -b && vite build` clean (370.10 kB / 118.83 kB gzip); fresh-load console
  clean (all cumulative error entries carry mid-edit HMR timestamps).

## MOBILE ROUND 5 (2026-07-24) — GHOST TEXT ROOT-CAUSED AND FIXED: opacity is a pure
## function of t again on every breakpoint (round 4's boolean-tween decouple REVERTED)
⚠️ THE INVARIANT, KEEP IT: every parkable text layer's opacity must be a PURE FUNCTION OF t
through the MotionValue chain. FAIL MODE (now true by construction): if rAF stalls at any
point, the user sees the narration for the CURRENT t and nothing else — no timer, no tween,
no React state can hold a layer visible after its band has passed.
- WHY ROUND 4 FAILED (measured, not theorised): it pinned the narration <p> to opacity 1 on
  narrow (the bypass) and moved hiding onto a React boolean + a 250ms framer tween on an inner
  <span>. That tween is rAF-DRIVEN, so a stalled rAF froze the span at its last value with NO
  scroll-linked gate underneath = fail-OPEN. Proven in RENDERED PIXELS at 375px: at t=3.5 the
  Q2 card line and the "Keep going" cue both sat visible while their scroll math said 0, with
  the probe showing RAF-STALL. On device the same stall on REVERSE left each narration you
  reversed past stuck on screen, accumulating (the user's screenshot).
- LATCH THEORY (the session's leading suspect): REFUTED. With rAF running, the boolean gate
  clears correctly in BOTH directions — measured `gate=F` for world 0 at t=6.1 after a forward
  pass, and all gates F at t=4.6 after reversing out of world 2. The gate was never the stuck
  part; the rAF-written span opacity was.
- THE FIX (Journey.tsx): the round-4 bypass + boolean gate + tween are DELETED for all three
  layers — world narration (`lineOpacity`), the Q2 card line (`phase1OpacityShaped`) and the
  "Keep going" cue (`keepGoingFadeShaped`). Each is now ONE chain: desktop takes the raw scrub
  fade unchanged; narrow takes the SAME fade through a steeper response curve `sharpenNarrow`
  (smoothstep between `NARROW_CURVE_EDGE=0.3` and 0.7). Gone: `MOBILE_TEXT_VISIBLE`,
  `lineVisible`/`lineVisRef`, `cardVisible`/`keepGoingVisible`, both `.on("change")`
  subscriptions, the inner <span>/<div> tween wrappers. The only `.on("change")` left in the
  file is the pre-existing scroll-lock release (unrelated).
- WHY A CURVE, NOT A BARE REVERT: the original ghost complaint is real — one swipe is one
  spring flight that can PARK anywhere, and the desktop fade spends 0.2L at partial opacity.
  The curve keeps the SAME band math/keyframes/anchors and only shapes the OUTPUT, shrinking
  the parkable partial window 0.2L -> 0.08L (~22 finger-px at TOUCH_GAIN 3.25) while still
  reading as a fade. Expressed as a transform of the raw fade (itself a pure function of t) —
  never as a bypass. TUNABLE: `NARROW_CURVE_EDGE` (higher = snappier, 0 = desktop curve).
- ⚠️ ARCHITECTURE RULE STILL STANDS: never bind a motion style to a render-time
  `narrow ? mvA : mvB` MotionValue instance swap. Single chain per element, narrow read INSIDE
  the transform callback. Note the first paint uses narrow=false for one frame = the DESKTOP
  curve, which is still a correct function of t (fail-safe; every raw is 0 at t=0).
- VERIFIED, RENDERED PROOF (screenshots in session, ghost counter visible in every one):
  reverse from world 2 into world 1's band (t=6.1 -> 4.6 -> 3.5) ghostFrames=0 at every stop;
  reverse from world 3 all the way back (8.7 -> 6.9 -> 4.6 -> 1.5) ghostFrames=0, NO
  accumulation; forward clean at 375 AND 430; 661 probe frames across the whole session with
  **0 ghost frames** and max |eff-expected| 0.159 (the legitimate curve delta). RAF-STALL was
  showing in several of those screenshots WHILE opacity still tracked t exactly — that is the
  fail-mode fix demonstrated, not simulated. DESKTOP 1280 unchanged: same parks render the
  ORIGINAL raw partials (t=3.75 -> 0.60, card t=1.15 -> 0.464), wheel tick 0.1333, skip pill
  144x44, composition transform matrix(1,0,0,1,0,-10), ZERO first-paint layout shifts.
- UNTOUCHED (diff-audited against origin/main, zero matching lines): SENS, spring
  stiffness/damping/mass, COMPOSE_START, HERO_RELEASE, the release gate, TOUCH_GAIN, and the
  narration band keyframes (0.22/0.42/0.72/0.92 L). `tsc -b && vite build` clean; fresh-load
  console clean.
- ⚠️ STILL OPEN, DEFERRED BY INSTRUCTION: `useNarrowViewport` first-paint (useState(false) +
  useEffect matchMedia, so the first render is always "desktop"). It no longer affects text
  opacity (fail-safe as noted above) but should be fixed in its own round.
- ⚠️ THE GHOST PROBE IS STILL IN THE TREE ON PURPOSE (`src/journey/ghostProbe.ts` + 2 marked
  lines in Journey.tsx). It is the verification instrument for the device pass. DELETE BOTH
  once the fix is confirmed on a real iPhone.

## MOBILE ROUND 6 (2026-07-24) — first-paint narrow flag, intro KEEP-GOING cue removed on
## mobile, "SCROLL DOWN" copy. Device-confirmed inputs from f946740: reverse ghost FIXED,
## first-card dead beat FIXED; these three were the remainder.
1. `useNarrowViewport` FIRST-PAINT (Journey.tsx ~L1047). Was `useState(false)` + a useEffect
   that corrected AFTER first paint, so on a phone the first rendered frame ran the DESKTOP
   branch of every narrow-gated transform for one frame. FIX: lazy initializer reads matchMedia
   SYNCHRONOUSLY during the first render — `useState(() => typeof window !== "undefined" &&
   window.matchMedia("(max-width: 639px)").matches)` — so `narrow` is correct on paint one,
   mobile AND desktop. The effect stays only for live rotation/resize. Same pattern as the Skip
   pill FOUT fix. VERIFIED: new initializer returns TRUE at 375 / FALSE at 1280 on render 1
   (old was hardcoded false); a from-ms=0 rendered capture at 375 shows only the welcome card
   visible (narration eff=0, cold card eff=1) with ZERO narration-flash frames, and the probe's
   own first frame (ms≈15, mount) shows narration all 0. HONEST LIMIT: the pane can't hook
   React's literal first commit, and narration opacity is 0 at cold-t on BOTH curve branches
   (bands start at t≈3.17), so I could not independently reproduce a *text* flash in-pane — the
   fix is the correct, requested belt-and-suspenders (no narrow-gated element can render a
   desktop-branch frame on mobile now); device is the final confirmation.
2. INTRO "KEEP GOING" CUE — now DESKTOP-ONLY (Journey.tsx ~L860). This is the cue BELOW the
   intro card (the `{phase === "handoff" && ...}` block rendering the word "Keep going" + a
   chevron), NOT the hero cue. What governed its visibility: mounted while React `phase ===
   "handoff"`; opacity = `keepGoingFadeShaped` = the f946740 sharpen chain (pure function of t,
   `keepGoingFade` over [1.3,1.55]) — so it was NOT fail-open, it was just RENDERING on mobile,
   leaking in right under the Q2 handoff card ("...Keep scrolling.") the instant handoff began =
   two "keep scrolling" prompts stacked. It signals "questions done, keep scrolling into the
   site" — a desktop affordance; on mobile the swipe gesture is established by then. FIX: gate
   the block on `phase === "handoff" && !narrowViewport` — NOT RENDERED on mobile (removed from
   the tree, not opacity 0). Single narrow flag read in JSX, no MotionValue instance swap.
   VERIFIED: at 375 AND 430 in the handoff state (both handoff keys), `document` has 0 spans
   reading "Keep going" (proven absence, not opacity); screenshot of the EXACT user-device state
   ("Good. He's solved plenty. Keep scrolling." card) now shows no cue below it. Desktop
   UNCHANGED: cue present, eff=1, original quiet treatment 12px/500/ink-55.
3. INTRO CUE COPY — mobile cold-open cue "Scroll" -> "Scroll down" (Journey.tsx ~L842, the
   `sm:hidden` bottom cue). A phone swipe is bidirectional and the chevron alone didn't
   disambiguate; first-load users hesitated. Fits one line at 375/430 (verified). The DESKTOP
   in-flow cue (`sm:flex`, ~L804) keeps the shorter "Scroll" (a wheel has an unambiguous default
   direction) — verified unchanged, count 1. OTHER directional strings on mobile: the "Keep
   going" cue (removed on mobile, item 2); the hero cues ("KEEP SCROLLING" in PinnedHero, "KEEP
   GOING" in HeroStage) are the HERO, not the intro, out of scope and unchanged.
- NON-REGRESSION (f946740, the whole reason band-tweaking is banned): reverse from world 2 into
  world 1's band and full reverse from world 3 -> ghostFrames 0 across 10,856 sampled frames;
  reverse into world 1 renders ONLY "First, he connected with people." (single narration, no
  accumulation). Desktop first paint: 0 layout-shift entries, wheel tick 0.1333, mobile cue
  display:none. `tsc -b && vite build` clean (374.61 kB); fresh-load console clean.
- UNTOUCHED (diff-audited vs HEAD f946740): SENS, spring, COMPOSE_START, HERO_RELEASE, release
  gate, band math (0.22/0.42/0.72/0.92 L), TOUCH_GAIN, sharpenNarrow/NARROW_CURVE_EDGE and the
  narration opacity chain — this round's diff is Journey.tsx only, +35/-10, none matching those.
- ⚠️ THE GHOST PROBE IS STILL IN THE TREE (`src/journey/ghostProbe.ts` + the marked import and
  useEffect in Journey.tsx). DELETE all three once these three items are confirmed on the real
  iPhone. The temporary `data-ghost-vis` attribute from the diagnostic round is already gone.

## MOBILE ROUND 7 (2026-07-24) — GHOST IS A COMPOSITOR ARTIFACT, NOT A DOM NODE
## (diagnosis; no fix yet — awaiting device confirmation via the extended probe)
Device (Chrome iOS / CriOS 150, bundle index-UYpuh1aG.js = d216e83, narrowMq true) shows TWO
overlapping world narrations on REVERSE while the probe reports every narration <p> at eff=0,
d=ok, rafStalled FALSE. So the visible text is NOT the elements the probe measures.
- CODE: exactly ONE renderer of world narration copy — WorldLayer's `<motion.p>` at
  Journey.tsx:1044, 3 instances (Journey.tsx:658-660). NO AnimatePresence (only mention is a
  comment in main.tsx), NO portal, NO duplication, NO other component prints WORLDS[].line. The
  other `{line}` (Journey.tsx:732-744) is COLD_OPEN_LINES (welcome card, different strings).
- RUNTIME DOM (measured in-pane at t=2.778, query-by-text across ALL tags, leaf nodes):
  exactly ONE node per narration string (nodeCount 1 each), all three `<p>` at opacity 0,
  transform translateY(24px), willChange auto, visibility visible, ALL STACKED at the identical
  rect [24,398,274,65] (each WorldLayer is absolute inset-0, so the 3 narration <p> overlap
  pixel-for-pixel). No second DOM node exists.
- CONCLUSION: the DOM is correct (all 0). The device pixels disagree with the DOM => a WebKit/
  Chrome-iOS COMPOSITOR STALE-LAYER artifact. Each narration <p> is a transformed (translateY)
  + opacity-animated element stacked on its siblings, next to a `will-change-transform`
  <motion.img>; iOS retains the last-painted tiles of one/more of these layers when opacity
  drops to 0, so old text persists as a ghost. Explains EVERY symptom: probe/DOM read 0
  (correct); rafStalled false (not a JS/spring freeze); "opacity inconsistent, fades on forward,
  returns on reverse/after crossing a world" (tiles refresh only when the compositor is forced
  to repaint that region); device/Chrome-iOS only — the pane (Chromium desktop) composites
  differently and has NEVER reproduced it (this is why 5 narration-chain rounds all passed the
  pane). The d216e83 "regression" attribution is a red herring: the narration chain is
  byte-identical f946740->d216e83 and measures 0; the compositor ghost is orthogonal and
  non-deterministic.
- PROBE EXTENDED (6437424, still diagnostic, still must be removed later): scanNarrationText()
  in ghostProbe.ts queries EVERY leaf element by text content (not the known <p> selector),
  reporting op/eff/translateY/willChange/visibility/rect/DOM-path per node. Overlay gained a
  `txt=<count> txtVis=<rendered> anom=<n>` line; dump gained `textScan{maxScanCount,
  maxScanVisible,anomalyFrames}` + `latestScan` + `textAnomalies`. DECISION RULE for the device
  COPY: if the ghost is visible while `txtVis=0` and `txt=3`, the text is NO DOM node =
  compositor confirmed; if `txtVis>0` or `txt>3`, there IS a DOM second-source (path in
  textAnomalies). Verified in-pane: txt=3 txtVis=0 anom=0, latestScan = the 3 stacked <p> at 0.
- LIKELY FIX DIRECTION (NOT applied, for the next round once device confirms compositor): force
  the narration layer to drop its backing store at opacity 0 — e.g. set `visibility:hidden` (or
  `content-visibility`) when opacity rounds to 0, or remove the promoting transform when parked,
  or toggle a repaint. Mobile-only, must not touch the f946740 opacity chain / band math.
- Build clean (bundle index-Q8ofcgR5.js after this commit); console clean; probe pushed for the
  device pass.

## MOBILE ROUND 8 (2026-07-24) — COMPOSITOR-GHOST FIX: visibility:hidden at opacity 0
Round 7 proved the reverse-ghost is a device compositor stale-layer artifact (reproduces in
Safari AND Chrome iOS on one iPhone, clean on another, survives restart, DOM measures 0
throughout, never in-pane). One-attempt fix, ship regardless.
- FIX (Journey.tsx WorldLayer): a new derived `lineVisibility = useTransform(lineOpacity, o =>
  narrow && o < 0.01 ? "hidden" : "visible")`, applied as `style={{..., visibility:
  lineVisibility}}` on the narration <motion.p>. When the rendered opacity reaches ~0 on narrow,
  the element goes visibility:hidden, forcing WebKit to stop painting it and drop the promoted
  layer's backing store (the stale tiles = the ghost). READS the already-computed lineOpacity —
  adds NO fade logic, does NOT touch the f946740 chain / band math / sharpenNarrow / SENS /
  spring / release gate (diff-audited vs origin/main: only a comment line matches those).
  Single chain, narrow read INSIDE the callback (no MotionValue instance swap). Hiding below
  0.01 is imperceptible, so a legitimate fade never pops.
- WILL IT WORK — HONEST: this targets the exact mechanism and is the standard iOS opacity-ghost
  remedy; visibility:hidden normally forces the backing-store drop. LIMIT: it's a
  compositor-level artifact, so success depends on WebKit actually de-compositing on
  visibility:hidden — if the sibling `will-change-transform`/the <p>'s own translate keeps the
  layer promoted, the tile may persist and a stronger step (drop the transform/ will-change when
  hidden) would be needed. This was the least-invasive variant per instruction; if it doesn't
  clear on device, we SHIP AS-IS and remove the probe (no further rounds — user directive).
- VERIFIED IN-PANE (the pane can't show the artifact, but proves the DOM/visibility contract):
  375 + 430 — narration fades correctly forward and reverse; in-band opacity>0 => visibility
  visible (t=3.25 world1 opacity 0.156 visible; t=5.9 world2 opacity 0.957 visible), ghost-zone
  opacity 0 => visibility hidden (t=2.778 and t=5.374, the exact device-ghost states: all three
  hidden). DESKTOP 1280 provably unchanged: visibility="visible" for all narrations at every t
  incl. opacity 0 (= CSS default, no-op), 0 first-paint layout shifts, wheel tick 0.1333, world
  narration renders normally (screenshot). `tsc -b && vite build` clean (bundle index-xNc6IY3x.js);
  console clean.
- PROBE REMOVED (2026-07-24, final): `src/journey/ghostProbe.ts` deleted; the import and the
  `useEffect(startGhostProbe...)` in Journey.tsx removed. Verified: zero `ghostProbe`/`__ghost`/
  `data-ghost` references remain in src/; no diagnostic overlay on mobile or desktop; live site
  clean; `tsc -b && vite build` clean.

## RESIDUAL GHOST — FINAL VERDICT (2026-07-24): device-specific iOS compositor artifact
- WHAT IT IS: a reverse-scroll ghost where a past world's narration lingers on screen after its
  band has passed. Root-caused (round 7) as a WebKit/iOS GPU compositor STALE-LAYER artifact,
  NOT an application code bug: the narration <p> is a transformed (translateY) + opacity-animated
  element stacked pixel-for-pixel on its two identical siblings; iOS retains the last-painted
  tiles of the promoted layer when opacity reaches 0.
- EVIDENCE IT IS DEVICE-LEVEL, NOT CODE: reproduced on ONE test iPhone in BOTH Safari AND Chrome
  iOS (CriOS); CLEAN on two other phones (a friend's device + the second test device); survives
  a full device restart; the DOM measured correct throughout (the probe read every narration
  node at opacity 0 / effective 0, exactly 3 nodes, rafStalled FALSE, at the very moments the
  screen showed overlapping text — i.e. the visible pixels never corresponded to any DOM node);
  never reproduced in the automated pane (Chromium desktop composites differently). This is also
  why five prior narration-chain rounds all passed in-pane while the device disagreed — they were
  fixing a DOM/opacity bug that was already correct.
- MITIGATION IN PLACE (round 8, shipped): WorldLayer narration <motion.p> carries
  `visibility: lineVisibility` where `lineVisibility = useTransform(lineOpacity, o => narrow &&
  o < 0.01 ? "hidden" : "visible")` — on a phone the element flips to visibility:hidden the
  instant its rendered opacity hits ~0, which is the standard remedy to force WebKit to drop the
  stale layer's backing store. Reads the already-computed lineOpacity; does not touch the
  f946740 opacity chain / band math / sharpenNarrow / SENS / spring / release gate. Desktop is a
  no-op (visibility stays "visible" = CSS default; provably unchanged: 0 first-paint layout
  shifts, wheel tick 0.1333).
- DID IT RESOLVE ON THE AFFECTED DEVICE: NOT CONFIRMED. The mitigation targets the exact
  mechanism and verified correct in-pane (ghost-zone => visibility:hidden at 375/430), but the
  pane cannot render the artifact, so only the affected iPhone can confirm. Per decision, this
  was the single one-attempt fix and the issue is SHIPPED AS-IS regardless of outcome — no
  further rounds. If it still shows on that one device, it is an accepted device-specific
  cosmetic artifact (two of three test devices are already clean). If a future round is ever
  sanctioned, the next-stronger lever is to also drop the promoting transform/`will-change` on
  the narration <p> (and/or its sibling img) when hidden, not more opacity-chain changes.

## PENDING (polish phase)
1. Colour scheme: RESOLVED — KEEP original oatmeal #EDE6D9 + sage #7C9A92. Explored alternatives
   in a temporary /palette-compare page (navy-ink on off-white, navy alternating bands, and a
   paper + structural deep-teal band derived from the character illustration). All rejected: the
   alternatives were not decisively better and changing would compromise for change's sake. Do NOT
   reopen the palette question without new external reason. (The eyebrow teal->sage reconciliation
   still stands as a separate light-section eyebrow cleanup, independent of this decision.)
2. Selected Work case-study pages (one per later session): Healthcare AI Blueprint (run a
   confidentiality check before publishing anything from it), I-PAC subpages built from the
   source PDFs (tile -> overview -> per-state: Tamil Nadu / West Bengal / Meghalaya), and
   Clarity Circuit real content. Real copy + real work images replace placeholders.
3. Replace ALL placeholder copy with real words site-wide (every section still shows a
   "Placeholder copy" marker; the "Who I am" line still opens with the literal label
   "project manager" — replace per the Positioning rules while keeping the "turns unclear
   problems into systems that ship" energy). Quotes in Kind Words are already real.
4. Intro pacing fix: make the intro feel shorter via a clearer/earlier SKIP affordance and/or
   a shorter intro. EXPLICITLY DECIDED AGAINST adding more illustrations to fix pacing.
   ⚠️ SUPERSEDED 2026-07-27 — SCROLL SPEED IS CLOSED, NOT PENDING. Resolved as INPUT VARIANCE,
   not a site defect: how much lands per gesture depends on how hard the visitor pushes the
   trackpad, and any timing change helps one group while harming the other. The decision is to
   leave the timing alone PERMANENTLY. This is not parked and not awaiting more data. It was
   addressed with COPY instead (the Q2 handoff card now names the shape of what is ahead). See
   the HANDOFF COPY round at the end of this file. Do not reopen it as a tuning task.
5. OUT OF SCOPE / v2 only: full-3D hero character (the site is intentionally 2.5D, not full 3D).
- Also revisit: whether Who I Am should be text-only (the face may appear too often in the
  first stretch: hero + Who I am).

## Key assets
- character-hero.png — hero portrait (frozen hero). Slight warm tint vs character-about; deferred polish item, do not chase further in code.
- character-about.png — locked About portrait, waist-up, true-cool color. (Has baked near-oatmeal background; faintly more visible on the deeper Who I Am band — de-checkerboard is a deferred asset chore, not chased in this pass.)
- character-about-clean.png — cleaned transparent cutout of the About portrait (fixed arm-torso negative space + top-of-head rim); now the production Who I Am portrait. Original character-about.png retained for rollback only.
- bot-farewell.png — robot farewell pose; was used in Contact, now REMOVED. The robot/mascot is used ONLY in the intro now (not in Contact, not in Who I am). bot-farewell.png, bot-farewell-original.png, and scripts/key-bot-farewell.cjs remain in the repo but are currently unused.
- Mascot/world/fragment assets all belong to the frozen intro.

## Voice / positioning
First person on the main site. Research-driven execution. ~8 years: persuasion → scale → AI.
~70% AI adoption/governance, with room for broader program/project management.
NOT a narrow AI-only specialist, NOT a dev portfolio, NOT an influencer page.
Serious operator tone (for AI governance / PM roles). Never reads as desperate-for-hire.

## Contact details (for the main site)
Email rafiq.inboxx@gmail.com. LinkedIn linkedin.com/in/syedrafiqahmed. Clarity Circuit claritycircuit.com. No X/Twitter on the site.

## Positioning (applies to ALL main-site copy)
The site is about the person — name, work, judgment, vision — NOT a job title or designation.
Do NOT use job titles or role labels anywhere in main-site copy (no "Project Manager",
"Program Manager", "Campaign Manager", "AI specialist", etc.). Frame every piece of work as:
a messy/undefined problem → the move made → the result. Let range across domains speak for itself;
do not pre-sort the reader into a bracket. Show vision through the caliber and coherence of the work,
never by claiming it. Mystery through restraint (show strong work fully, narrate sparingly),
never through thinness. Note: the live "Who I am" placeholder opens with "project manager" —
replace that label at the real-copy pass while keeping the "turns unclear problems into systems that ship" energy.

## Selected Work (Section 3) — locked structure
Four tiles only, label-free, each framed as problem -> move -> result (no job titles):
1. AI Usage Diagnostic — governance proof.
2. Healthcare AI Blueprint — depth proof.
3. I-PAC Campaigns — nation-scale proof. ONE tile only. Opens to a curated world (overview page + best campaigns across Tamil Nadu / West Bengal / Meghalaya), built in later sessions from source PDFs. Contain I-PAC's depth behind this one tile; never spread it across the main grid (its weight would crowd out the AI work).
4. Clarity Circuit — independent end-to-end build proof. Frame as "built and ranked a product end to end, alone," NOT as a blog/content site.
Depth model: each tile opens its own dedicated case-study page (separate route, shareable URL), not an in-page overlay. I-PAC is the one place we go three levels deep (tile -> overview -> per-state pages); everything else is two levels.
Reserved for elsewhere (NOT Selected Work tiles):
- Notion Press (team-building + Rs 1 crore revenue) -> Who I am / How I work narrative.
- "What If?" newsletter (speculative thinking) -> Writing/Thinking section.
Build order: build the Level 1 grid (four tiles) first this session; case-study pages come one per later session.

## SESSION LOG — 2026-07-01: Card 01 case-study page built + reusable case-study pattern

### Card 01 (AI Usage Diagnostic) — DONE
- Standalone case-study page: `src/components/DiagnosticCaseStudy.tsx`. Route `/work/ai-diagnostic`, wired in `src/App.tsx` inside the `CASE_STUDY_PATHS.includes(location.pathname)` block: `if (location.pathname === "/work/ai-diagnostic") return <DiagnosticCaseStudy />; return <CaseStudyStub />;`. The card and its `route` in `SelectedWork.tsx` are unchanged.
- Copy is FINAL (verbatim, first person). Do NOT modify unless explicitly asked. UPDATE (2026-07-08): the prose was deliberately REPLACED with a finalized, humanized version (new source of truth; supersedes the prior "final" copy). It was a pure text-in-place swap inside `DiagnosticCaseStudy.tsx` — layout/JSX structure, `<Beat>`/`<Figure>`/`<Reveal>` wrappers, all four image refs + placement + sizing (incl. the `narrow` prop on questionnaire-intro), and every className/type token were left byte-for-byte unchanged; only the text between tags changed (some beats now split into more `<p>`s, still bare `<p>` in the same container). Captions are unchanged. Verified at 375px + desktop, no overflow, no console errors, all four images load.
- Four images load from `/assets/` — files live in `public/assets/` (same folder as every other site image; component const `IMG = "/assets"`): `questionnaire-intro.png`, `org-snapshot.png`, `team-snapshot.png`, `roadmap.png`. (These were moved here from the repo root during this session; `questionnaire-intro` had a stray double `.png` extension that was fixed.)
- Layout is a standalone page (NOT an in-page overlay): `<main className="min-h-screen bg-oatmeal">`, `window.scrollTo(0,0)` on mount; top back link → opening (eyebrow + headline + sub) → alternating prose beats and framed images with captions → close block (no eyebrow) → bottom back link.

### Reusable case-study page pattern — MATCH THIS for cards 02-04
Rendered standalone via an `App.tsx` early-return for the card's `/work/*` path (add a branch like card 01's). Only existing tokens — no raw hex, no `tailwind.config` changes. Wrap blocks in the shared `<Reveal>` (default inView mode) for entrance.
- Page shell: `<main className="min-h-screen bg-oatmeal">`; every block is centered `mx-auto w-full ... px-6 sm:px-10`.
- Prose column width: `max-w-3xl`.
- Back links (top + bottom), styled exactly like `CaseStudyStub`'s: `group inline-flex items-center gap-2 text-sm font-medium uppercase tracking-[0.16em] text-teal transition-colors hover:text-ink`, with a leading `←` that nudges on hover. Top label "Back" (top wrapper `pt-14 sm:pt-20`); bottom label "Back to work".
- Opening: eyebrow "Some of my work / NN" + `<h1 className="mt-6 font-display text-section font-bold leading-[1.1] text-balance text-ink">` + sub `<p className="mt-6 max-w-2xl text-pretty text-xl leading-relaxed text-ink/70">`.
- Section eyebrow labels (current FINAL style): `text-sm font-bold uppercase tracking-[0.24em] text-teal`. NOTE the weight is `font-bold` here — deliberately heavier than the main-site sections' `font-semibold` eyebrows — so labels read as clear section markers on a long page.
- Within-section spacing (leave as-is): each section's body is `<div className="mt-4 space-y-5 text-lg leading-relaxed text-ink/80">` — eyebrow→first paragraph = `mt-4`; paragraph→paragraph = `space-y-5`.
- Between-section rhythm: each section (and the close block, and the bottom back-link wrapper) carries top margin `mt-7 sm:mt-8` (28px mobile / 32px desktop) — this is the gap from one section's end to the next eyebrow. Deliberately tightened.
- Framed images (artifacts): each in a `<Reveal>` at `mt-8 sm:mt-10` from its beat, width `max-w-3xl`. Frame = `<div className="overflow-hidden rounded-2xl border border-ink/10 bg-oatmeal-deep p-3 shadow-lift sm:p-4">` (oatmeal-deep mat, soft `border-ink/10`, `rounded-2xl`, `shadow-lift`). Image = `block h-auto w-full rounded-xl`, `loading="lazy"`, `alt=""`. Caption = `<figcaption className="mt-4 text-center text-sm italic text-ink/55">`. NO duotone / no filter — images render clean.
  - Exception for a near-square image sitting among wide (~1.8:1) slides: pass it `narrow`, which swaps the figure to `max-w-md` (instead of `max-w-3xl`) so its rendered height roughly matches the wide slides and it does not dominate. Aspect ratio untouched (still `w-full h-auto`, no crop). Card 01 uses this for `questionnaire-intro.png` only.
- Close: final paragraphs with NO eyebrow (same `space-y-5 text-lg leading-relaxed text-ink/80` block), then the bottom back link.

### Remaining case-study pages — NOT yet built
`/work/blueprint`, `/work/ipac`, `/work/clarity` still render the placeholder `CaseStudyStub` (`src/components/CaseStudyStub.tsx`; its `TITLES` map defines `CASE_STUDY_PATHS`). Build each as its own page per the pattern above and add an `App.tsx` branch like card 01. Per the locked Selected Work structure, I-PAC (`/work/ipac`) is the one that eventually goes three levels deep (overview + per-state pages, from the source PDFs); the others are single case-study pages. Run the confidentiality check before publishing anything from the Healthcare AI Blueprint.

### Other load-bearing notes for a fresh session
- Card → route mapping lives in `SelectedWork.tsx` `WORKS[].route`. ⚠️ RENAMED 2026-07-26 to `/work/ai-diagnostic`, `/work/healthcare-ai-blueprint`, `/work/ipac-campaigns`, `/work/clarity-circuit` (old short slugs survive as aliases). Changing them again means updating `CASE_STUDY_PATHS`, `LEGACY_ROUTE_REDIRECTS` AND `public/.htaccess` together — see the ROUTING round at the end of this file.
- The stale `overlayFor` switch in `App.tsx` still lists old `/work/diagnostic` etc. overlay routes; those are NOT the card routes and are unrelated to the case-study pages — leave them alone.
- Preview screenshots of the MAIN scroll are blocked by the frozen intro overlay at `/`; case-study pages render standalone (no journey), so they screenshot fine at their `/work/*` URL.

## SESSION LOG — 2026-07-02: Cards 02 + 03 built; cross-page case-study refinements

### Card 02 (AI Blueprint) — DONE
- Standalone page `src/components/BlueprintCaseStudy.tsx`, route `/work/blueprint`, wired in `App.tsx` (`if (location.pathname === "/work/blueprint") return <BlueprintCaseStudy />;`). Copy is FINAL/verbatim (first person). `/work/ipac` and `/work/clarity` branches sit alongside it. UPDATE (2026-07-08): the prose was deliberately REPLACED with a finalized, humanized version (new source of truth; supersedes the prior "final" copy). Pure text-in-place swap — layout/JSX structure, `<Beat>`/`<Figure>`/`<Reveal>` wrappers, all four image refs + placement + sizing (incl. the `narrow` max-w-[38rem] on blueprint-readiness), the PDF download button (href/download/label/styling all untouched), and every className/type token left byte-for-byte identical; only text between tags changed (several beats now split into more bare `<p>`s in the same container). Captions unchanged. The two mid-sentence "—" marks in the source copy were rendered as spaced hyphens " - " to keep the no-em-dash rule; quotes/apostrophes use the file's existing `&ldquo;`/`&rdquo;`/`&rsquo;` entities. Verified at 375px + desktop, no overflow, no console errors, all four images load, PDF button intact. FOLLOW-UP (2026-07-08): two tiny copy trims to fix line-wrap orphans (a single trailing word stranding on its own line) — dropped "adopt and" from the core-idea opener ("a single tool you roll out.") and "me" from the close opener ("when they asked where to start with AI."). Text-only, meaning unchanged; no structural/sizing/styling edits. Both now fit one line at desktop; verified no overflow at 375px, no console errors.
- Four framed images load from `/assets/` (const `IMG = "/assets"`): `blueprint-orchestration.png` (wide), `blueprint-readiness.png` (near-square), `blueprint-approval-matrix.png` (wide), `blueprint-deployment.png` (wide). All in `public/assets/`.
- PDF download button in the "What's in the full document" section: a solid-teal pill `<a href="/assets/Blueprint.pdf" download="Blueprint.pdf" className="group inline-flex items-center justify-center gap-2 rounded-full bg-teal px-8 py-4 text-base font-semibold text-oatmeal shadow-lift transition-transform duration-300 hover:-translate-y-0.5">` (label "Download the full blueprint (PDF)"). Direct download, NO form/gate. `Blueprint.pdf` lives in `public/assets/`. NOTE: the Vite DEV server serves generic binary extensions (`.pdf`, `.bin`) as the SPA fallback (text/html) — a dev-only quirk; the production build copies `public/assets/Blueprint.pdf` verbatim and a static host serves it as `application/pdf` (verified). The download works in prod.
- PLANNED but NOT built: a soft email-registration gate before the PDF download (capture an email, then release the file). Currently it is a plain direct download. Build this later; do not assume it exists.
- Post-build refinements applied: the near-square readiness image is height-tamed by capping its frame width via a `narrow` prop → `max-w-[38rem]` (~608px, a middle size; the other three stay `max-w-3xl`), aspect untouched, no crop. Both "54 pages" references were removed (prose now "The document is the depth: foundations, tools, ..."; button label is "(PDF)" only). Back-link behaviour = the cross-page skip-intro fix below. Section spacing matches card 01 exactly.

### Card 03 (I-PAC Campaigns) — DONE
- Standalone page `src/components/IpacCaseStudy.tsx`, route `/work/ipac`, wired in `App.tsx`. Copy is FINAL/verbatim (first person). This is the ONE nation-scale tile. The earlier locked idea of going three levels deep (tile -> overview -> per-state pages) was DROPPED by choice: I-PAC is intentionally built as ONE consolidated case-study page (five campaign sections on a single page). This is the finished, deliberate structure, not an unfinished stub — there is no pending overview/per-state work.
- Five campaign sections, each a `Beat` + images: Community (Tamil Nadu), Makkalin Kural (Tamil Nadu), WE Card (Meghalaya), Didir Doot (West Bengal), Trinamoole Nabo Jowar (West Bengal), then a "What it actually taught me" close (this close DOES carry a heading, unlike cards 01/02 whose close has none).
- Nine images in `public/assets/` (two source files were `.jpeg`, normalized to `.jpg`): `ipac-community-leading/-team`, `ipac-makkalinkural-interview/-proof`, `ipac-wecard-creative/-proof`, `ipac-didirdoot-install/-tasks`, `ipac-trinamool-proof`. Four sections have a pair, one (Trinamool) has a single.
- Image layout: paired images STACK VERTICALLY (not side by side) — `FigurePair` just renders two single `<Figure>`s, so every image (paired or single) shares the same prose-column width `max-w-3xl` and lines up on both edges. Height follows each image's own aspect ratio; no forced height, no crop.
- Tall/portrait screenshots are height-capped (see cross-page rule). The three capped here: `ipac-makkalinkural-proof` (FB post, ~0.93), `ipac-wecard-proof` (YouTube square, 1.0), `ipac-didirdoot-install` (Play Store, ~1.21) — each carries `tall: true`. The landscape photos are untouched.
- Two long headings were shortened so they sit better: "...WE Card, Meghalaya" → "I made a flagship programme land: WE Card"; "...Trinamoole Nabo Jowar, West Bengal" → "And then I led at full scale: Trinamoole Nabo Jowar". The other three I-PAC headings are unchanged.

### Cross-page refinements applied to ALL case-study pages (01, 02, 03)
1. Back-link returns to the main site WITHOUT replaying the intro. `BackLink` now uses `to="/#work" state={{ skipIntro: true }}` (top label "Back", bottom "Back to work"); link styling unchanged (`group inline-flex items-center gap-2 text-sm font-medium uppercase tracking-[0.16em] text-teal transition-colors hover:text-ink`). In `App.tsx`: the intro is gated only by in-memory `journeyDone` + `pathname === "/"` (no persistence). It now reads `const skipIntro = (location.state as { skipIntro?: boolean } | null)?.skipIntro === true;` and `showJourney = !journeyDone && !skipIntro && location.pathname === "/";` (the `!skipIntro` prevents even a one-frame flash). An effect sets `journeyDone` for the session and scrolls to `#work` (`document.getElementById("work")?.scrollIntoView({ block: "start" })`), re-running the scroll at 120/350/700ms to correct for hero/about image reflow, and bailing on the first `wheel`/`touchstart` so it never fights the reader. `<section id="work">` lives in `SelectedWork.tsx`. Normal "/" visits (no nav-state) still play the intro.
2. Section headings STRENGTHENED. The `Beat` eyebrow changed from the small teal label to a proper display sub-heading: `font-display text-2xl font-bold leading-tight text-pretty text-ink sm:text-3xl` (24px mobile / 30px desktop, Spectral, ink #3A2E26, sentence case, wraps cleanly with no clipping at any width). Applied identically in all three files. IMPORTANT: only the `Beat` heading changed — the opening kicker "Some of my work / NN" KEEPS the small label style `text-sm font-bold uppercase tracking-[0.24em] text-teal`. So the hierarchy is kicker (small teal) → h1 (`text-section`) → section heading (display) → body.
3. Tall images height-capped. Rule: portrait/square screenshots that would tower at full column width get a `tall` flag → image class `mx-auto block h-auto max-h-96 w-auto max-w-full rounded-xl` (cap 384px ≈ a landscape image's rendered height), frame becomes `inline-block max-w-full`, figure gets `text-center`, so the frame hugs the shrunk image and centres in the column. Aspect preserved, no crop. Currently only I-PAC uses this; the helper pattern is reusable for card 04.

### Four-card status
- 01 AI Diagnostic — DONE (`/work/ai-diagnostic`, `DiagnosticCaseStudy.tsx`).
- 02 AI Blueprint — DONE (`/work/blueprint`, `BlueprintCaseStudy.tsx`). (Email-gate before PDF still PLANNED.)
- 03 I-PAC Campaigns — DONE (`/work/ipac`, `IpacCaseStudy.tsx`). (Single consolidated page by design; no pending per-state work.)
- 04 Clarity Circuit — NOT built. `/work/clarity` still renders `CaseStudyStub` (from `src/components/CaseStudyStub.tsx`; its `TITLES` map defines `CASE_STUDY_PATHS`). Frame as "built and ranked a product end to end, alone." Add an `App.tsx` branch when built.

### Reusable case-study page pattern — CURRENT (match this for card 04)
- Shell: `<main className="min-h-screen bg-oatmeal">`, `window.scrollTo(0,0)` on mount. Every block is centred `mx-auto w-full max-w-3xl px-6 sm:px-10`.
- Back links top + bottom, styled/behaving as in cross-page refinement 1 (`to="/#work" state={{ skipIntro: true }}`). Top wrapper `pt-14 sm:pt-20`, label "Back"; bottom label "Back to work".
- Opening: kicker `<p className="text-sm font-bold uppercase tracking-[0.24em] text-teal">Some of my work / NN</p>` + `<h1 className="mt-6 font-display text-section font-bold leading-[1.1] text-balance text-ink">` + sub `<p className="mt-6 max-w-2xl text-pretty text-xl leading-relaxed text-ink/70">`.
- Section `Beat`: `<Reveal className="mx-auto mt-7 w-full max-w-3xl px-6 sm:mt-8 sm:px-10">` → strengthened heading `<p className="font-display text-2xl font-bold leading-tight text-pretty text-ink sm:text-3xl">` → body `<div className="mt-4 space-y-5 text-lg leading-relaxed text-ink/80">`.
- Between-section rhythm: each `Beat`/close/bottom-link carries `mt-7 sm:mt-8`. Images carry `mt-8 sm:mt-10`.
- Framed image (`Frame`): figure → `<div className="overflow-hidden rounded-2xl border border-ink/10 bg-oatmeal-deep p-3 shadow-lift sm:p-4">` → `<img className="block h-auto w-full rounded-xl" loading="lazy" alt="" draggable={false} />` → `<figcaption className="mt-4 text-center text-sm italic text-ink/55">`. NO duotone/filter. For a near-square-among-wide single image, cap frame WIDTH with a `narrow` prop → `max-w-[38rem]` (card 02). For a portrait/square screenshot that would tower, cap HEIGHT with a `tall` prop → `max-h-96 w-auto` + `inline-block` frame + centred (card 03). Both preserve aspect, never crop.
- Close: final paragraph(s). Cards 01/02 close with NO heading; card 03's close has a heading — either is fine.
- Wrap entrance blocks in the shared `<Reveal>`. Use only existing tokens (the one exception in use is the arbitrary `max-w-[38rem]` and `max-h-96`, both standard Tailwind utilities, no config change).

### Other load-bearing details
- All case-study images (and the Blueprint PDF) load from `/assets/`, i.e. `public/assets/`, the same folder as every other site image. New assets go there.
- Routes are fixed in `SelectedWork.tsx` `WORKS[].route`; do not change them. The stale `overlayFor` switch in `App.tsx` (old `/work/diagnostic` etc.) is unrelated to these pages — leave it.
- Preview quirks observed: `preview_screenshot`/`preview_eval` can reset scroll between calls and the pinned SelectedWork section (uses `perspective:1400px`) does not always capture cleanly in screenshots — trust DOM measurements. Case-study pages screenshot fine at their `/work/*` URL.

## SESSION LOG — 2026-07-05: All 4 cards done, polish pass, intro/hero/Who-I-Am work

### Installed skills (USE THESE) 
Two design skills are installed globally (`~/.claude/skills/`): **frontend-design** (aesthetic direction, type, composition, restraint) and **ui-ux-pro-max** (UI/UX + accessibility rule database; `python3 ~/.claude/skills/ui-ux-pro-max/scripts/search.py ... --domain <ux|color|typography|...>`). They are NOT auto-applied. Prompts that involve design/UI/UX should EXPLICITLY say to load and use them (e.g. "use the frontend-design skill"); otherwise they get skipped. frontend-design suits bespoke/artistic composition; ui-ux-pro-max suits conventional UI/a11y checks.

### Selected Work — all four case-study cards COMPLETE
- 01 AI Diagnostic (`/work/ai-diagnostic`, `DiagnosticCaseStudy.tsx`) — done.
- 02 AI Blueprint (`/work/blueprint`, `BlueprintCaseStudy.tsx`) — done. Ungated PDF download (`/assets/Blueprint.pdf`, solid-teal pill, `download`). NOTE: a soft email-registration gate before the PDF is PLANNED, NOT built (see PENDING).
- 03 I-PAC Campaigns (`/work/ipac`, `IpacCaseStudy.tsx`) — done. ONE consolidated page by design (five campaigns); no per-state subpages pending. Paired images STACK vertically at the shared `max-w-3xl` width; tall/portrait screenshots height-capped (`tall` prop → `max-h-96`).
- 04 Clarity Circuit (`/work/clarity`, `ClarityCaseStudy.tsx`) — DONE (built this stretch). Route wired in `App.tsx`. Seven images in `public/assets/` (`clarity-*`). Two sections place an image mid-flow, so heading-less continuation paragraphs use a shared `<Prose>` block (same treatment as the close). The three screenshot images use the I-PAC `tall` height-cap. Frame: "built and ranked a product end to end, alone." Copy edited post-build (peak-reach + handoff paragraphs; LinkedIn image height trimmed). NO email sign-up on the page.
- `CaseStudyStub` is now unused for real routes (all four have real pages); its `TITLES` map still defines `CASE_STUDY_PATHS`, so keep it.

### Site-wide POLISH PASS — DONE (accessibility + palette consistency)
- SEMANTIC HEADINGS: every main-site section title is now a real `<h2>` (Who I Am, Selected Work label, How I Work, Thinking in Public, Kind Words, Thesis, Contact headline), Selected Work card titles are `<h3>`, hero is the `<h1>`. Clean h1 → h2 → h3 outline, no skips. Case-study section `Beat` headings are the strengthened display sub-heading `font-display text-2xl font-bold leading-tight text-pretty text-ink sm:text-3xl`.
- MUTED-TEXT LEGIBILITY: quiet secondary/support text (How I Work support lines, Thinking descriptors, Selected Work card meta) bumped to 16px on mobile and darkened to ~`ink/70` (was ~55–65%). Still subordinate, now legible.
- CONTACT FOCUS RINGS: the two Contact CTAs (email pill, LinkedIn) got the site's `focus-visible:ring-2 ring-oatmeal ring-offset-2 ring-offset-[#243B37]` treatment, visible on the dark petrol.
- WHO I AM PORTRAIT ASPECT-RATIO: was reserved (`aspect-[4/5] lg:aspect-auto`) to stop mobile load-shift — but the portrait has since been REMOVED entirely (see below), so this is moot now.
- TEAL-DEEP eyebrows + greeting: NEW token `teal.deep = #516A64` in `tailwind.config.js` (a ~1/3-toward-ink deepening of `teal #5E8B86`), used ONLY for small uppercase eyebrow/label text so labels clear the 4.5:1 contrast floor (plain teal was ~3.1:1). Applied to eyebrow labels on all light main-site sections (How I Work, Thinking, Selected Work label + card kicker/proof/"view", Kind Words) AND the Who I Am "Hi, I'm Rafiq." greeting. The lighter `teal` DEFAULT is kept for large elements + solid button fills. Contact's "Reach out" eyebrow stays `sage` (teal illegible on dark petrol). Case-study page kickers/back-links still use plain `text-teal` (out of that pass's scope) — a known minor inconsistency, not yet reconciled.
- KIND WORDS eyebrow → teal-deep; THESIS title + KIND WORDS eyebrow promoted to `<h2>` (completed the heading outline).
- This SUPERSEDES the older "teal→sage eyebrow reconciliation" pending item: decision is teal-DEEP (darker teal), NOT sage. Sage would be even lower contrast; do not switch eyebrows to sage.

### Intro / journey (FROZEN animation untouched; only gating + skip-button colour changed)
- ONCE PER SESSION: the intro now plays once per browser session. `App.tsx` initialises `journeyDone` from `sessionStorage` (`introSeen` key) via module helpers `introSeen()` / `rememberIntroSeen()`, and writes the key wherever `setJourneyDone(true)` already happens (Journey `onComplete` + the `skipIntro` back-link effect). First visit in a session plays it; refresh / back-nav / re-open in the SAME session skips straight to the main site; a new session (tab closed + reopened) plays it again. Manual skip + case-study back-links unchanged. ALL in `App.tsx`; the frozen Journey component was not touched.
- SKIP BUTTON: cosmetic className-only change (a consciously-approved exception to the frozen-file rule). Now a solid ink-brown pill: `rounded-full border border-oatmeal/30 bg-ink px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] text-oatmeal ... hover:bg-brown`, still top-right (`right-5 top-5 sm:right-8 sm:top-8 z-[70]`), label "Skip intro →", `onClick={finish}` unchanged. On-palette (site's ink+oatmeal), visible on both the light cold-open and dark tunnels (oatmeal label is background-independent; hairline holds the edge). Earlier a teal-deep fill was tried and rejected as a "foreign accent."

### Mobile HERO recomposed (desktop hero UNCHANGED)
- Change is ENTIRELY inside `HeroStage.tsx` (shared by the resting Summit and the journey's `HeroArrival`), so the intro→hero seam holds automatically. Desktop untouched (all `sm:`/`lg:` classes preserved; mask still applied on desktop).
- Mobile hero portrait (`character-hero.png`, arms-crossed, already a clean bottom-groundable cutout) is now a crisp FULL-WIDTH figure grounded on the section's bottom edge: the radial CSS mask is dropped on mobile only (`...(narrow ? null : { WebkitMaskImage/maskImage })`), the figure is centred + full-width on a bottom strip via FLEX (the old `-translate-x-1/2` was clobbered by Framer's compose transform, which is why it used to render small/bottom-right), and the headline is pushed to the top (`self-start pt-[9vh] sm:self-center sm:pt-0`) so it leads above the figure. Height `h-[54vh]` keeps the headline clear across phone heights; "KEEP GOING" cue intact. No image edits.

### WHO I AM — portrait REMOVED, section is now TEXT-ONLY (composition still an OPEN decision)
- The Who I Am portrait (`character-about-clean.png`, hands-in-pockets) was REMOVED on both breakpoints because it duplicated the hero figure (same person/style/shirt; on mobile they stacked almost back-to-back). Image file kept on disk; just no longer rendered. `WhoIAm.tsx` no longer imports `ASSETS` or renders any `<img>`.
- Copy is FINAL/unchanged: greeting "Hi, I'm Rafiq." + statement "I find the pattern before the playbook." + body + closing "I am at my best when one hard problem needs all of it." Two firm requirements for any version: (a) the NAME "Rafiq." must be genuinely PROMINENT (only place his name appears site-wide → it is the section's signature), (b) must read as composed with a clear reading flow and NO empty-corner feeling, and stay visually DISTINCT from the centered Thesis section (so: left-anchored, multi-part, never a centered aphorism).
- CURRENT COMMITTED version (commit `7bc37ab`): the "SET PAGE" — a single LEFT-ANCHORED editorial column at a book measure, one top-to-bottom reading path: teal-deep "Hi, I'm" lead-in → "Rafiq." huge + heavy (`font-display font-semibold`, ~72px desktop / 44px mobile) → statement → a short sage measure-rule (`w-2/3 max-w-md border-t border-sage/30`) → body (`max-w-2xl`, `text-lg text-ink/70`) → closing. The right of the section is a deliberate margin (whitespace as frame). Distinct from Thesis; holds desktop + 375px.
- OPEN, IN-PROGRESS DECISION: we are actively comparing this left-aligned "set page" against a refined "diagonal / corner" alternative (an earlier 2x2 name-led grid put the name top-left, statement top-right, body bottom-left, right-aligned closing bottom-right — it was judged scattered, but a REFINED diagonal version is on the table). NOT yet decided which to keep. Prior text-only attempts that FAILED and must NOT be repeated: centered big-type block (too like Thesis + empty); text in a narrow right column (large left void, looked like a missing image); vertical-rules-only (thin/under-composed); four fragments scattered to the four corners (no reading flow, empty middle/bottom). The recurring lesson: DO NOT "fill space by spreading text apart" — concentrate into a composed block with a clear reading path and let whitespace frame it. When revisiting, USE the frontend-design skill and, if genuinely unsolvable text-only, say an asset is needed rather than shipping a thin layout.

### PENDING (still open)
1. WHO I AM composition — RESOLVED/DONE (2026-07-06). Finalized as the single corner layout; the left-aligned "set page" and all name/who experiments + toggles are removed. See the 2026-07-06 session log below. Do NOT reopen.
2. Selected Work MOBILE card decluttering — the mobile case-study cards feel busy; a decluttering pass is planned, NOT yet done.
3. Full-site VISUAL PASS with the design skills (frontend-design + ui-ux-pro-max) — planned for LATER, once the section work settles.
4. Blueprint EMAIL-GATE before the PDF download — DONE 2026-07-20 (see the "TASK A" block above). This PENDING line was stale.
5. DEPLOYMENT to Hostinger — DONE. The site is LIVE at rafiqworks.in (GitHub -> Hostinger auto-deploy on push to main). The dev-only quirk still stands: the Vite DEV server serves `.pdf`/`.bin` as the SPA fallback (text/html); production serves them correctly.
6. Case-study kickers/back-links still use plain `text-teal` (not `teal-deep`) — minor contrast inconsistency vs the main-site eyebrows, not yet reconciled.
- Still standing from before: real-copy pass on any remaining placeholder markers; intro pacing (now helped by once-per-session + the clearer skip button); palette decision RESOLVED (keep oatmeal + sage/teal, do not reopen).

## SESSION LOG — 2026-07-06: Who I Am FINALIZED (single corner layout; all variants/toggles removed)

### Who I Am — DONE (composition decision closed)
- Who I Am is now a SINGLE, permanent CORNER layout in `src/components/WhoIAm.tsx` — no variants, no URL params, no toggles. This closes the long-open "Who I Am composition" decision (was PENDING #1).
- The layout (text-only, no portrait) is an ASYMMETRIC two-column editorial spread, DOM order = mobile order (name -> statement -> body -> closing):
  - LEFT column (the VOICE, Spectral): small uppercase teal-deep name kicker "Hi, I'm Rafiq." at top -> the DOMINANT statement "I find the pattern before the playbook." (`text-[clamp(2.1rem,4.4vw,3.6rem)]`, the single largest element) -> a BOLD sage dividing rule (`border-t-2 border-sage`) -> the closing "I am at my best when one hard problem needs all of it." anchored to the FLOOR of the column (lower-left).
  - RIGHT column (the ELABORATION, Hanken prose): the body paragraph, vertically centered, divided from the voice by a full-height vertical sage hairline (`lg:border-l lg:border-sage/30`). Two-column split only at `lg`+; collapses to the single left-aligned stack below that. `lg:min-h-[480px]` gives the vertical rule presence and pins the closing to the floor.
- Still on the DEEPER warm band (full-bleed `bg-oatmeal-deep` wrapper); still the local `useScroll` staggered text reveal (honors reduced motion); copy is FINAL/unchanged. The `<h2>` is the statement; the name kicker sits above it. Holds desktop + 375px (verified, no h-overflow).
- History of the decision (all now settled, do NOT reopen): the left-aligned single-column "set page" variant, a diagonal/corner variant, a `WhoIAmCorner.tsx` file, a `WHO_I_AM_VARIANT` constant + `?who=corner`/`?who=left` toggle in App.tsx, and a `?name=big` enlarged-name experiment were ALL built and then REMOVED. The kept version deliberately does NOT enlarge the name (the enlarged name competed with the statement and was discarded); the name stays a confident-but-subordinate kicker while the statement remains the single dominant element.
- App.tsx renders a plain `<WhoIAm />` (no variant wiring). `WhoIAmCorner.tsx` is deleted. No `?who`/`?name` params remain anywhere in `src/`.

### PENDING unchanged
Items 2-6 in the 2026-07-05 PENDING block still stand (Selected Work mobile card decluttering, full-site visual pass, Blueprint email-gate, Hostinger deployment, case-study `text-teal` -> `teal-deep` reconciliation). Who I Am is off the list.

## SESSION LOG — 2026-07-06: Selected Work MOBILE card decluttered (closes PENDING #2)

### Selected Work mobile card — DONE (breathing-room / focus pass)
- ONLY the mobile card (`CardFace` `variant="stacked"`, the vertical-list fallback used at `<lg` OR reduced-motion) was recomposed for focus over density. The DESKTOP `variant="wide"` card is byte-for-byte UNCHANGED (the kicker div + footer row are rendered by a `wide ? ... : ...` branch, so the wide branch is the original markup verbatim). The card-stack scroll animation + pin were NOT touched — no change to `PinnedCard`, `WorkStackPinned`, the per-card `windows` math, or any pacing constant.
- What changed on the mobile card (applied identically to all four tiles):
  - KICKER decluttered: "Some of my work / 0N" -> just the index "0N". The words "Some of my work" repeated the section `<h2>` on every card (5x on the page); dropped as redundant. Kept the numeral because the works are priority-ordered (real sequence), so it encodes progression.
  - PROOF line KEPT (not cut) but REPOSITIONED: it moves up onto the SAME meta strip as the index, right-aligned (`flex items-baseline justify-between`), still `text-xs ... uppercase tracking-[0.14em] text-teal-deep`. This keeps the persuasion stat ("149 surveyed", "1M+ app downloads", etc.) visible while REMOVING a whole stacked line from the card body, so it stops crowding the tail.
  - FOOTER simplified: because proof rode up to the strip, the mobile footer is now a single, uncrowded "View case study ->" CTA (was proof + CTA stacked). Spacing opened up slightly (`mb-5` under the strip, `mt-7` above the CTA).
  - Net mobile reading path: index/credential strip -> headline -> support -> CTA (was kicker -> headline -> support -> proof -> CTA, five back-to-back stops).
- Verified at 375px: no horizontal overflow; every meta strip is a single 16px line (even the longest proof, "BLUEPRINT TO IMPLEMENT AI", fits without wrapping); treatment consistent across all four cards; no console errors. Existing design system only (teal-deep, Spectral/Hanken, existing type scale) — no new colours/fonts/motion. This closes the "Selected Work MOBILE card decluttering" PENDING item.

## SESSION LOG — 2026-07-06: Hero "KEEP GOING" cue is DESKTOP-ONLY; hero re-composed on mobile/tablet

### Hero scroll cue + mobile/tablet re-composition — DONE
- The "KEEP GOING ↓" cue in `src/components/HeroStage.tsx` is now DESKTOP-ONLY (`lg`+). It was causing two problems below the desktop breakpoint: on tablet/in-between widths (~700-900px) it sat below the left headline and collided with the portrait's head; on mobile it floated in the middle wasting vertical space (redundant scroll cue). Fix = `hidden ... lg:inline-flex` on the cue span (was `inline-flex`), so it shows ONLY at `lg`+ where the tall hero still benefits from it. `lg` (1024px) is the "desktop" cutoff because the tablet collision lives in the `sm`–`lg` range.
- RE-COMPOSED mobile so removing the cue leaves NO empty gap. The mobile text plane was top-anchored (`self-start pt-[9vh]`), which left a void between the headline and the bottom-grounded portrait once the trailing cue was gone. Changed the front-plane container from `self-start px-6 pt-[9vh]` to `px-6 pb-[54vh]` (with `sm:self-center sm:pb-0` unchanged): the portrait occupies the bottom `h-[54vh]`, so reserving `pb-[54vh]` and letting the section's existing `items-center` center the padded block places the statement dead-centre in the zone ABOVE the portrait. Robust to headline height (no magic pixel offset). Verified at 375px: headline top-gap ≈12.2vh vs gap-to-portrait ≈12.7vh — balanced breathing room, reads intentional, not like a missing element.
- DESKTOP hero UNCHANGED: the `pb-[54vh]` is reset at `sm:` (`sm:pb-0`) and all `sm:`/`lg:` classes are byte-identical, so tablet (`sm`–`lg`) is the pre-existing composition MINUS the cue (head-collision resolved; headline still vertically centered, text/portrait interleave as before) and desktop (`lg`+) is fully unchanged with the cue still present.
- INTRO→HERO SEAM intact: only the shared `HeroStage` was touched (NOT the frozen `Journey`/`HeroArrival`). Both the journey's `HeroArrival` and the resting `Summit` render the same `HeroStage` inside a `flex items-center` full-height parent, so the mobile re-centering applies identically in both and the handoff stays pixel-matched. Verified at 375px (mobile), 800px (tablet), 1440px (desktop); no console errors. Existing design system only — no new tokens/motion/images.

## V1 LOCKED — 2026-07-08
- Annotated git tag `v1` marks the complete, finished portfolio as a permanent rollback point: the full main site (all 7 sections) + all 4 Selected Work case-study pages, with Card 01 and Card 02 copy finalized (humanized rewrites + the two Card 02 orphan-fix trims).
- `v1` points at commit `8948be8` (`docs: record two Card 02 orphan-fix copy trims`), the last finished-site commit. Local tag only, not pushed (no remote is configured).
- ORDERING: the tag deliberately PRECEDES this note. `v1` bookmarks the finished-site commit `8948be8`; this "V1 LOCKED" note was committed on top of it as documentation, so HEAD moves one commit past `v1`. The tag captures the exact finished site; it does not include this note (that is intentional and clean).
- To restore this exact state later: `git checkout v1` (read-only snapshot). Any future hero / 3D experimentation must NOT put `v1` at risk — experiments happen on a branch or a working copy, never by editing the `v1` state directly. `v1` stays a fixed, provable good state.

## ============================================================================
## BRAND + SEO + ROUTING ROUNDS (2026-07-24 -> 2026-07-26) — CURRENT STATE
## Everything above this line is a dated session log. Where it conflicts with
## this block, THIS BLOCK WINS. The site is LIVE at rafiqworks.in.
## ============================================================================

### ⚠️ CORRECTIONS APPLIED TO EARLIER SECTIONS (they said the opposite before)
1. `public/assets/character.png` IS NOT THE FAVICON any more. Earlier sections said it
   was, in 16 places, several marked "never delete". All were annotated SUPERSEDED. It is
   now an ORPHAN (1.1MB, 0 consumers, still shipping in dist/). See the favicon round below.
2. Case-study routes were RENAMED (2026-07-26). The old "do not change these routes" note
   was corrected. Historical session logs above still cite the old slugs as a record of what
   was true then — the canonical list is in the slug-rename section below.
3. PENDING "Blueprint email-gate NOT built" -> it was built on 2026-07-20.
4. PENDING "DEPLOYMENT to Hostinger — deferred" -> deployed and live.

### 0. SOURCE ASSETS LIVE IN `assets-src/` (tracked, never shipped)
`assets-src/` is the single home for NON-SHIPPING source inputs — the originals that derived,
shipped assets are generated FROM. It sits OUTSIDE `public/`, so Vite never copies it into
`dist/` (verified: dist stayed at 16M after adding two files here). Contents:
    favicon-reference.png      -> source for the whole favicon/icon set (see round 1)
    og-image-source.png        -> 1733x907 source for the social share image (see round 2)
    hero-endframe-reference.png-> colour/pose ground truth for the hero frame grade
    hero-1080p.mp4             -> the AI-generated hero clip the frame sets are extracted from
    hero-frames-1080-close/    -> 138 graded frames; the INPUT to scripts/build-flow-frames.cjs
⚠️ RULE: a source asset belongs here, never in `public/`. Putting one in `public/` ships it to
every visitor for no reason — that is exactly why `hero-frames-1080-close/` was moved out (it was
costing ~6MB of upload while the browser never requested it). Conversely, do NOT delete anything
here to save repo weight: these are the only originals, and several derived assets cannot be
regenerated without them.

### 1. FAVICON — R monogram (commits 850645e, e35317f)
- WHY: the site previously shipped no `/favicon.ico`, so every browser's automatic request
  for it 404'd, and the only icon was `public/assets/character.png` (the character art),
  which rendered as an unreadable square in tabs and link previews.
- THE MARK: an "R" monogram. It is generated from `favicon-reference.png` (repo ROOT), NOT
  from a rendered Spectral glyph — a typeset Spectral "R" did not match the intended mark,
  so the supplied reference artwork is the source of truth. Regenerating the set means
  re-deriving it from that reference, not re-rendering type.
- SOURCE FILE: `assets-src/favicon-reference.png` (TRACKED since 2026-07-26; it previously sat
  untracked in the repo root, i.e. one lost folder away from being gone forever). It is the ONLY
  source for the icon set — regenerating means re-deriving from it, not re-rendering type.
- THE SET, all in `public/` (served from the site root, NOT from /assets):
    favicon.ico (14.7K)  favicon.svg (42.9K)  favicon-16x16.png  favicon-32x32.png
    apple-touch-icon.png (180)  android-chrome-192x192.png  android-chrome-512x512.png
    site.webmanifest
- WIRED AT `index.html:5-10` (ico / svg / 32 / 16 / apple-touch / manifest). The manifest
  references only the two android-chrome PNGs; theme+background `#3A2E26`.
- HONEST NOTE: `favicon.svg` is an SVG WRAPPER AROUND A BASE64 PNG, not true vector art. It
  will not scale crisply past 512px. That is why it is 42.9K rather than a few hundred bytes.
- `ASSETS.character` in site.ts still points at the old character.png. It has 0 consumers and
  the comment there already records that it is no longer the favicon.

### 2. OPEN GRAPH / SOCIAL SHARE (commits d187d69, 48c520c, ab46db3)
- SOURCE: `assets-src/og-image-source.png`, 1733x907 (TRACKED since 2026-07-26; previously an
  untracked root file). ⚠️ DELIBERATELY RENAMED from `og-image.png` so it can never be confused
  with the SHIPPED render at `public/og-image.png` — that one is the finished 1200x630 cropped
  image with the text baked in, and it is what `og:image` serves. Do not copy the source into
  public/: it is uncropped, textless and twice the weight.
- CROP SPEC: trimmed exactly 5px off the LEFT, then resized to 1200x630 (1.905:1). No stretch.
  The man stays flush right; the robot stays readable; the open sky on the left is preserved.
- TEXT ON IMAGE: "Come." / "I'll show you." — TWO lines, break after "Come.".
  Font = Spectral Medium (weight 500 — matches the hero `font-display`), colour = ink #3A2E26,
  left margin 92px, size 78px, curly apostrophe. Rendered with PIL; the Spectral TTF is pulled
  from the Google Fonts CSS API with an old User-Agent (that endpoint serves TTF instead of WOFF2).
- ⚠️ TEXT POSITION MUST CLEAR THE MOUNTAIN RIDGELINE. Measured from the actual pixels: the pale
  open sky ends at about y=395. The block is drawn from top y=78, so line 2's descenders bottom
  out at y=307 — roughly 88px of clear air. An earlier version sat at draw-top 176 and the second
  line collided with the ridge. If the text is ever re-rendered, verify against RENDERED PIXELS,
  not coordinates.
- OUTPUT: `public/og-image.png`, 1200x630, ~830KB (under the ~1MB target).
- LOCKED COPY (all three are final, not placeholders):
    on-image line : "Come. I'll show you."
    og:title      : "Syed Rafiq Ahmed's Portfolio"   (STRAIGHT apostrophe U+0027, 28 chars)
    og:description: "Doing one thing well kept earning the next, harder problem. Eight years of
                     that, from sales floors to national campaigns to healthcare AI."
                     (single line, 138 chars including the terminal period)
- Tags at `index.html:19-39`: og:type/url/site_name/title/description/image + image:width 1200 +
  image:height 630, and twitter:card=summary_large_image + title/description/image. Image URLs are
  ABSOLUTE (https://rafiqworks.in/og-image.png) — social scrapers require that.

### 3. X/TWITTER iOS IN-APP BROWSER — the intro overlay gap (commit 6998432)
- SYMPTOM (real iPhone, X's in-app browser ONLY — never Safari/Chrome/WhatsApp): a strip at the
  bottom of the screen showed the HERO underneath the intro. Cause: the intro root is
  `fixed inset-0`, so its box is exactly the fixed-position containing block the engine reports,
  and X's WKWebView PAINTS a region TALLER than that box. The hero is a permanently mounted
  sibling in normal flow (`App.tsx` renders MainScroll and Journey together), so any uncovered
  strip reveals it.
- ⚠️ TWO APPROACHES FAILED. DO NOT RETRY EITHER:
  (a) BOX-SHADOW (5ee368c, shipped then removed): `shadow-[0_0_0_100vmax] shadow-oatmeal` flooded
      oatmeal outward from the intro root. It FAILED ON DEVICE. X clips painting at the containing
      block, so the shadow's ink overflow was clipped exactly like everything else. THIS RULES OUT
      THE WHOLE FAMILY — box-shadow, outline, ::before/::after overflow, anything that paints
      OUTSIDE an element's own box.
  (b) lvh MIN-HEIGHT ON THE INTRO ROOT: rejected by measurement, not opinion. Growing that box
      also grows every `absolute inset-0` CHILD: the card re-centres +48px at an 800px viewport,
      and the `bottom-8` scroll cues drop 96px below the fold. The intro composition breaks.
- THE FIX THAT SHIPPED — a CHILDLESS backdrop (Journey.tsx, first child of the returned fragment):
      <div aria-hidden className="intro-backdrop pointer-events-none fixed inset-x-0 top-0 z-[55] bg-oatmeal" />
  Because it has NO CHILDREN, growing its box shifts nothing. Its extra height is REAL BORDER-BOX
  BACKGROUND, not ink overflow, so it is not subject to the clip that killed the shadow.
  z-[55] sits ABOVE the hero (no z-index) and BELOW the intro root (z-[60]), so it only ever fills
  a gap and never occludes the intro.
- HEIGHT lives in `src/index.css` as `.intro-backdrop`:
      height: calc(100vh + 25vh);    /* fallback */
      height: calc(100lvh + 25vh);   /* wins wherever lvh parses */
  TWO DECLARATIONS, deliberately NOT @supports: a browser that cannot parse `lvh` drops the second
  and keeps the vh fallback, which is no worse than pre-fix. Deliberately OUTSIDE any `@layer` —
  custom classes inside `@layer utilities` are subject to Tailwind's purge and this must always ship.
- ⚠️ IT MOUNTS IN THE SAME FRAGMENT AS THE INTRO ROOT so it unmounts in EXACT LOCKSTEP with the
  intro. Verified after a full journey run: intro unmounted -> backdrop absent from the DOM. It must
  never outlive the handoff, or it would paint over the hero.
- CHILDLESS BY CONTRACT: never add content to this div. Content would need the same geometry review
  the intro root's own children required.
- Desktop is unaffected (the backdrop simply never has a gap to fill). 0 first-paint layout shifts.

### 4. ROUTING — scoped SPA fallback via .htaccess (commit 9543e15)
- THE BUG IT FIXED: all four case-study routes returned HARD 404 in production. Client-side
  navigation from the homepage worked, which is why it went unnoticed for so long; direct
  navigation, hard refresh, shared links and crawler requests all 404'd.
- MECHANISM: `public/.htaccess` (Vite copies it into `dist/` — verified, it does copy dotfiles).
- EVIDENCE HOSTINGER IS LITESPEED SERVING STATIC FILES, NOT A NODE PROCESS (this is why .htaccess
  is the right lever despite the hPanel "Node.js Web App" label):
    * ETag format `W/"9c1-...;gz"` — the `;gz` suffix is a LiteSpeed signature
    * no `x-powered-by` header on any response
    * static-file `last-modified` / `accept-ranges` semantics
    * `package.json` has NO `start` script — a real Node app on Hostinger requires one
- ⚠️⚠️ NEVER INTRODUCE A BLANKET CATCH-ALL REWRITE. "Rewrite everything to index.html" would fix
  the routes but convert every unknown path — including the legacy WordPress URLs still in Google's
  index — from a clean HARD 404 into a 200 serving the SPA shell, which `App.tsx` then client-side
  redirects to "/". Google reads that as a SOFT 404 across the entire legacy surface: strictly worse
  than doing nothing. The rewrite names its paths explicitly and everything else falls through.
- SHAPE OF THE FILE:
    1. `RewriteCond %{REQUEST_FILENAME} -f [OR]` / `-d` then `RewriteRule ^ - [L]` — anything that
       exists on disk is served as-is and never rewritten. This one guard protects ALL static assets:
       hashed JS/CSS, the 198 hero frames, images, blueprint.pdf, og-image.png, every favicon,
       site.webmanifest, and robots.txt / sitemap.xml automatically when they are added.
    2. one RewriteRule listing the four real slugs + the five aliases -> /index.html
    3. one RewriteRule for ^about$
    4. everything else: no rule, hard 404 from the server.
  "/" resolves via DirectoryIndex and needs no rule. `/.htaccess` itself returns 403 (verified).
- ⚠️ SYNC CONTRACT — the trap that will bite a future session: adding or renaming a route requires
  editing BOTH `CASE_STUDY_PATHS` (src/components/CaseStudyStub.tsx, derived from its TITLES map)
  AND `public/.htaccess`. Miss the .htaccess and the route works PERFECTLY in local dev (Vite serves
  an SPA fallback for everything) and 404s in production. That asymmetry is exactly how the original
  bug hid. The contract is written into the .htaccess comment block too.
- TRAILING-SLASH URLs 404 BY DESIGN (`/work/ipac-campaigns/` -> 404) — ⚠️ SUPERSEDED 2026-07-27:
  they now 301 to the slash-less canonical form. The prediction in this line was correct and is
  exactly what shipped: a 301, NOT a rewrite. See the CANONICALISATION round at the end of this file.
- VERIFIED LIVE: 4 real slugs + 5 aliases 200 with the SPA shell; `/this-does-not-exist`,
  `/category/something/`, `/2023/05/some-old-wordpress-post/`, `/wp-content/uploads/thing.jpg`,
  `/services/digital-marketing/`, `/index.php?p=123` all still hard-404; JS/CSS/PDF/og-image/favicon
  all serve intact with correct content-types.
- ⚠️ VERIFICATION GOTCHA: Hostinger has BOT PROTECTION that starts serving a "Checking your browser"
  interstitial (with `noindex,nofollow`, HTTP 200 or 403) once it decides a client is a bot. Rapid
  curl loops trigger it within a few dozen requests and it will make everything look broken. Verify
  through a REAL BROWSER using same-origin `fetch()` (it holds the clearance cookie and reports true
  status codes), not curl.

### 5. CASE-STUDY SLUG RENAME (commit efef6bd)
Done deliberately in the ~1 hour window after the routes first resolved and before anything could
index or be shared, so there was no SEO or link equity to preserve.
    /work/ai-diagnostic   -> UNCHANGED
    /work/blueprint       -> /work/healthcare-ai-blueprint
    /work/ipac            -> /work/ipac-campaigns
    /work/clarity         -> /work/clarity-circuit
FULL ALIAS MAP (`LEGACY_ROUTE_REDIRECTS`, src/App.tsx — all client-side `<Navigate replace>`):
    /work/diagnostic   -> /work/ai-diagnostic            (overlay-era)
    /work/campaigns    -> /work/ipac-campaigns           (overlay-era, retargeted)
    /work/blueprint    -> /work/healthcare-ai-blueprint  (short-slug era)
    /work/ipac         -> /work/ipac-campaigns           (short-slug era)
    /work/clarity      -> /work/clarity-circuit          (short-slug era)
All nine paths are in the .htaccess rewrite list. Files touched: CaseStudyStub.tsx (TITLES keys),
App.tsx (alias map + the four route branches), SelectedWork.tsx (WORKS[].route = the homepage card
links), .htaccess, plus four stale doc-comment lines in the case-study components.

### 6. NAME + METADATA (commits 47eb14c, 069bcac)
The problem, from the SEO audit: "Syed Rafiq Ahmed" appeared NOWHERE indexable — only in og:title
and twitter:title. For the one query that matters (someone Googling the name after getting the CV),
the on-page signal was near zero and LinkedIn outranks the site indefinitely.
- `<title>`: "Rafiq — Vision & Execution" -> "Syed Rafiq Ahmed's Portfolio" (straight apostrophe).
- meta description: now byte-identical to og:description (the "Doing one thing well..." line).
- JSON-LD `Person` schema added at `index.html:46-60` (head): @type Person, name, url, image (the OG image),
  jobTitle (see the correction below), the same description, and sameAs = [LinkedIn, x.com/Rafiiiq].
  Validated as JSON before commit and re-verified in the built dist/.
  ⚠️ jobTitle CORRECTED 2026-07-27: was "Project Manager", now "AI Adoption & Program Manager".
  See the JOBTITLE round at the end of this file.
- ⚠️ THE h1 WAS DELIBERATELY NOT CHANGED. It stays "Vision without execution is hallucination.
  I do both." — it is the thesis of the site. The name lives in the title/description/JSON-LD and
  in the Who I Am eyebrow instead. Do not "optimise" the h1.
- WHO I AM EYEBROW — CHANGE WAS KEPT (commit 069bcac, WhoIAm.tsx:91):
  "Hi, I'm Rafiq." -> "Hi, I'm Syed Rafiq Ahmed." (CSS uppercases it). Styling/position untouched.
  It was committed SEPARATELY from the metadata so it could be reverted alone if it read badly.
  MEASURED: one line at 375px (19px headroom), 430px (74px) and desktop (69px); box height
  unchanged at every width; zero layout shift. HONEST LIMIT: at 320px it wraps to two lines —
  graceful, no overflow, but two lines. 320px is below this project's stated 375px test standard.

### 7. KNOWN OUTSTANDING ITEMS (nothing below is done — a fresh session should see these)
- ⚠️ HOSTINGER BOT-PROTECTION INTERSTITIAL — ✅ RESOLVED 2026-07-27, no longer an unknown. A live
  Googlebot fetch via Search Console URL Inspection confirmed: crawl allowed, fetch successful,
  indexing allowed, NO interstitial. It does not fire for Googlebot. The interstitial remains a
  VERIFICATION gotcha for rapid curl loops (see the routing section) but is not an SEO risk.
- robots.txt / sitemap.xml — ✅ SHIPPED 2026-07-27, both live. www vs non-www — ✅ RESOLVED, www now
  301s to the apex. canonical tag: still ABSENT on every route, and that is now a DELIBERATE
  DECISION, not an omission — see the CANONICALISATION round at the end of this file before adding one.
- Google Search Console — ✅ SET UP 2026-07-27 as a Domain property on rafiqworks.in. Homepage is
  indexed; Google-selected canonical is the apex `https://rafiqworks.in/`; user-declared canonical
  None. All four case-study routes confirmed live and crawlable under Google's live test; indexing
  requested for all four.
- OLD WORDPRESS SUBDOMAIN at rafiqworks-in-617326.hostingersite.com — DELETED, now returns 403.
  ⚠️ BUT THE RECORD WAS WRONG, AND THE CORRECTION MATTERS (confirmed 2026-07-27 via Search
  Console): the original WordPress site lived on the **APEX DOMAIN**, not only on that subdomain.
  Google still holds legacy WordPress URLs on rafiqworks.in ITSELF. Two confirmed:
      https://rafiqworks.in/social-media-expert-in-action/
      https://rafiqworks.in/creative-strategy-for-digital-growth-in-west-bengal/
  They carry the old "Digital Marketing Consultant In Chennai" positioning, which conflicts with
  the current senior AI/program-management framing. THIS IS THE SURFACE THE NO-CATCH-ALL RULE
  PROTECTS, and it is why that rule must hold: a blanket rewrite would turn every one of these
  into a 200 serving the SPA shell — a soft 404 across the whole legacy footprint, on the apex,
  strictly worse than doing nothing. Deleting the subdomain did NOT retire this risk.
  VERIFIED 2026-07-27: both URLs terminate at a hard 404 (one 301 slash hop, then 404, no 200 at
  any point in either chain).
- PER-ROUTE METADATA — ✅ RESOLVED 2026-09-26, and the "accept homepage previews for case studies"
  decision is SUPERSEDED. Every case study now serves its own title, description, og:*, twitter:*
  and a self-referencing canonical, generated at BUILD time. See the PER-ROUTE PREVIEWS round at
  the end of this file. The paragraph below describes the old state and is kept as the record.
- PER-ROUTE METADATA: every route still serves the SAME title/description, and og:url is hardcoded
  to the homepage on all four case studies. There is NO head-management mechanism in the app (no
  react-helmet, no document.title writes). Note social scrapers (LinkedIn/WhatsApp/Slack) do not run
  JS, so they will show homepage metadata for case-study links until this is prerendered or SSG'd.
- CASE-STUDY SECTION HEADINGS ARE `<p>`, NOT `<h2>` (the `Beat` component, e.g.
  DiagnosticCaseStudy.tsx:40). Six per page. To a crawler each case study is one h1 followed by a
  flat ~5,300-character wall. Markup-only fix, zero visual change.
- 12 CASE-STUDY ARTIFACT IMAGES HAVE `alt=""` (4 per page, e.g. DiagnosticCaseStudy.tsx:68). These
  are dashboards, roadmaps and campaign proof — evidential content, not decoration. Accessibility
  miss as much as SEO.
- `public/assets/character.png` IS ORPHANED — 1.1MB, 0 consumers, still shipping in dist/. It stopped
  being the favicon on 2026-07-24. Retained per instruction, not deleted.
- `WORK` and `OVERLAY_PATHS` in `src/lib/site.ts` are DEAD CONFIG with stale paths (0 consumers each;
  OVERLAY_PATHS still lists /work/blueprint etc. from the retired overlay system). Left deliberately
  during the slug rename to keep that commit scoped to routing.
- TRAILING-SLASH URLs 404 BY DESIGN — ⚠️ SUPERSEDED 2026-07-27, they now 301. See below.
- Two DESKTOP-ONLY h1s exist while the intro is mounted (the journey's HeroArrival and the main hero
  both render HeroStage). Resolves to one after the intro unmounts. Minor.
- STRATEGIC READ (from the audit, worth keeping): SEO is a MINOR channel for this site. Recruiters
  use LinkedIn Recruiter / Naukri / Bayt, not Google. What SEO controls here is the VERIFICATION
  moment — someone Googles the name after the CV lands. That needs: the site ranks for the name, the
  link works, and the share preview looks right. Do NOT pursue head terms like "AI adoption consultant
  India" (owned by job boards), a blog, hreflang, or SSG for ranking's sake. The intro sequence, the
  scroll narrative and the canvas hero are NOT SEO liabilities: all content is in the DOM behind the
  intro, the h1 is real text, and mobile-first indexing means Googlebot never loads a single hero frame.

## ============================================================================
## CANONICALISATION ROUND (2026-07-27) — robots.txt, sitemap.xml, www -> apex,
## trailing-slash 301. Static files only: nothing in src/ was touched.
## Where this conflicts with anything above, THIS BLOCK WINS.
## ============================================================================
Three independently revertable commits: `ce3332a` (robots + sitemap), `1c873ab` (www -> apex),
`96a5cee` (trailing-slash 301). All pushed to origin/main and verified against the LIVE site.

### (a) THE APEX IS THE CANONICAL HOST — and why
`https://rafiqworks.in` (no www). Chosen NOT by preference but by evidence: Search Console reports
Google has ALREADY selected the apex as the Google-selected canonical for the homepage, with the
user-declared canonical still None. Redirecting www -> apex therefore AGREES with what is already
indexed instead of fighting it. Reversing this later would ask Google to re-canonicalise an indexed
property for no gain — do not flip it without a real external reason.
Before this round both hosts returned 200 with no redirect and no canonical tag, so nothing broke
the duplicate-content tie. `http` -> `https` was already handled upstream by the host and is NOT
duplicated in .htaccess (verified: `http://rafiqworks.in/work/ai-diagnostic/` resolves in 2 hops,
http->https then slash-strip, terminating at 200).

### (b) ⚠️ NO STATIC `<link rel="canonical">` — DO NOT ADD ONE. THIS IS A PROHIBITION.
This is the single most tempting "obvious missing SEO tag" on the site, and adding it statically
would be actively destructive. The app is a client-rendered SPA: ONE `index.html` is served for
`/` AND all four case-study routes AND all five aliases. A canonical tag hardcoded in that file
therefore points EVERY case study at whatever URL is written there — in practice the homepage —
which tells Google the four case studies are duplicates of the homepage and de-indexes them.
The absence of a canonical tag is correct until there is PER-ROUTE head management (react-helmet,
prerendering, or SSG). That is a separate round with a real mechanism behind it, not a one-line fix.
Note the sitemap now performs the canonical-declaration job that matters most: it names the five
canonical URLs explicitly, apex host, no trailing slashes, no aliases.

### (c) TRAILING SLASH — DECISION REVERSED, hard-404 -> 301
PREVIOUS BEHAVIOUR (documented above as "404 BY DESIGN"): `/work/ipac-campaigns/` -> hard 404.
Defensible but wasteful — that is a real page under a slightly wrong URL, and a 404 discarded both
the visitor and the link.
NOW: 301 to the slash-less canonical form.
⚠️ WHY A 301 AND NOT A REWRITE — the reasoning that makes this safe, keep it: a REWRITE would hand
the slashed path to the SPA, which does not implement it, so `App.tsx`'s client-side catch-all
would redirect to `/` and the server would have answered 200 with the SPA shell. That is precisely
the SOFT-404 pattern the whole scoped-fallback design exists to avoid. A 301 sends the crawler to
the real canonical URL instead and never serves a 200 for a path the app cannot render.
KNOWN AND ACCEPTED CONSEQUENCE: legacy WordPress URLs ending in `/` (most of them do) now take one
301 hop before their 404 — e.g. `/category/digital-marketing/` -> 301 -> `/category/digital-marketing`
-> 404. The TERMINAL status is still a hard 404 and never a 200, so the soft-404 prohibition holds.
This is a deliberate trade, not an oversight: it was accepted to keep the rule general rather than
enumerating slashed variants of only the known routes.
MECHANICS: rule 3 sits AFTER the `-f`/`-d` guard, so real directories never reach it and `/assets/`
keeps its slash. `/` is unmatched because the per-directory path is empty and `(.+?)` needs at least
one character. Verified: `/` returns 200 with redirects=0.

### (d) ⚠️ THE SYNC CONTRACT NOW HAS A THIRD FILE
Adding or renaming a route requires editing ALL THREE, or it breaks in production while working
perfectly in local dev (Vite serves an SPA fallback for everything, which is exactly how the
original 404 bug hid for so long):
  1. `CASE_STUDY_PATHS`  — src/components/CaseStudyStub.tsx (derived from its TITLES map)
  2. `public/.htaccess`  — the rule-4 rewrite list
  3. `public/sitemap.xml` — NEW. Only CANONICAL URLs belong here. Never list the five aliases
     (/work/blueprint, /work/ipac, /work/clarity, /work/diagnostic, /work/campaigns): they
     client-side redirect, and advertising a redirect as canonical is self-contradictory.
`LEGACY_ROUTE_REDIRECTS` (src/App.tsx) stays in sync with .htaccess for aliases only.

### FILES
`public/robots.txt` (67 bytes, allow-all + sitemap pointer) and `public/sitemap.xml` (5 URLs,
`lastmod` 2026-07-27) are REAL FILES under `public/`, so the `-f` guard serves them directly and
they are never handed to the SPA rewrite. `.htaccess` rule order is now: 1 host canonicalisation ->
2 `-f`/`-d` guard -> 3 trailing slash -> 4 named SPA paths -> 5 fall through to 404. The host rule
is deliberately FIRST, ahead of the guard, so www is corrected even for static assets and nothing
on the wrong host ever reaches the SPA rules.

### VERIFIED LIVE (curl with headers + real browser, 2026-07-27)
robots.txt 200 `text/plain` 67b, correct body. sitemap.xml 200 `application/xml`, parses as valid
XML, exactly 5 `<loc>`s. `www/` -> 301 -> apex. `www/work/ipac-campaigns` -> 301 with path preserved.
`/work/ipac-campaigns/` -> 301 -> slash-less. `www/work/clarity-circuit/` -> 2 hops (host then slash)
-> 200, no loop. All 4 canonical routes 200; all 5 aliases + `/about` 200. `/does-not-exist` and
`/wp-content/uploads/thing.jpg` still hard-404 directly; slashed legacy paths 301 then 404.
Static assets untouched: og-image.png 200 image/png, favicon.ico 200 image/x-icon, blueprint.pdf
200 application/pdf 1,716,479b. Homepage: desktop 1280 fresh load = 0 layout-shift entries, skip
pill 144x44, 0 canonical tags, intro backdrop present then absent after handoff, all 7 h2 sections
after skip, pageH 7946, 1 h1. Mobile 375 AND 430 = V1 static (0 canvases, 0 hero-frame requests),
pill 128x35, "SCROLL DOWN" cue present, no horizontal overflow. Console 0 errors at every
breakpoint. Real-browser end-to-end: requesting `/work/ipac-campaigns/` lands on the canonical URL
AND renders the actual case study (h1 + kicker "03" + 9 images), proving the 301 target resolves
through the SPA rather than merely returning a shell.

### ⚠️ TWO GOTCHAS WORTH KEEPING
1. HOSTINGER DEPLOY IS FAST BUT NOT ATOMIC ACROSS COMMITS. Commit 1's files were live ~40s after
   push, but commit 3 pushed ~1 min later was NOT yet deployed and its rule read as a plain 404 on
   the first check. That 404 looks exactly like a broken rewrite. Before debugging a rule that
   "does not work", re-test after a minute — deploy lag is the likelier explanation.
2. NO NODE RUNTIME EXISTS IN THIS SANDBOX (no `node`/`npm`/`npx` anywhere, empty shell profiles),
   so `tsc -b && vite build` COULD NOT BE RUN this round. It was not load-bearing here: the round
   touched only `public/` static files and zero TypeScript, so the build surface is unchanged, and
   the live site serving the new files at 200 is stronger proof they reach `dist/` than a local
   build would be. A future round that touches `src/` MUST find a working Node before claiming a
   clean build.

## ============================================================================
## /about CLOSURE (2026-07-27) — the last soft-404 exception is gone.
## Commit `ce0a519`. ONE file changed: public/.htaccess. Nothing in src/.
## ============================================================================

### (a) THE ORIGINAL DECISION (July 2026) — considered, not an oversight
When the `/about` overlay was deleted in Session 1c as redundant with the in-scroll Who I Am
section, a deliberate call was made about what its URL should then do: REDIRECT UNKNOWN URLS TO
HOME rather than 404. The reasoning was user-facing and sound on its own terms — a dead end is
unfriendly on a single-page portfolio, and sending a reader who followed a stale link to the
homepage is kinder than a 404 page. Implemented in Session 1d as
`if (location.pathname === "/about") return <Navigate to="/" replace />;` (App.tsx), later
generalised to an app-level catch-all for every unmatched path. Record it as a real decision.

### (b) WHAT SUPERSEDED IT, AND WHAT NOW GOVERNS
The .htaccess round (commit 9543e15) adopted the OPPOSITE rule at the SERVER layer: only paths
the app actually implements are rewritten to index.html, and everything else returns a hard 404.
The reason is that the friendly-redirect behaviour is right for a human and wrong for a crawler —
a 200 answer carrying the SPA shell, followed by a client-side bounce to "/", is a textbook SOFT
404, and applied across the legacy WordPress surface still in Google's index that is strictly
worse than doing nothing.
⚠️ THE SERVER RULE IS NOW THE GOVERNING ONE. Unknown paths never reach the app at all: the server
404s them before the bundle loads, so the app-level catch-all is unreachable for them. It is left
in place deliberately — it is harmless, it still covers in-app client-side navigation, and
removing it would be a src/ change with no behavioural gain.

### (c) /about WAS THE LAST EXCEPTION — NOW CLOSED
`/about` kept the old behaviour for one reason only: it was explicitly listed in the rule-4
named-path whitelist, so it was rewritten to index.html and answered 200 + client-side redirect.
Every other dead path had already fallen under the server rule. Removing that one line closes it.
A 301 to "/" was CONSIDERED AND REJECTED: nothing links to `/about`, it was never a marketed URL,
and it has no indexed equity to preserve, so a redirect would only launder a dead URL into a
permanent one. A hard 404 tells the truth.
VERIFIED LIVE: `/about` -> 404 direct, redirects=0, `content-type: text/html`, and the body is the
HOST's real 404 page — a browser check confirms no React root, no SPA shell, and the address bar
STAYS on `/about` (no client-side bounce). `/about/` -> one 301 hop to `/about` -> 404.
`https://www.rafiqworks.in/about` -> 301 to apex -> 404. No loops.

### (d) ⚠️ PROHIBITION — REMOVING A PAGE IS A TWO-FILE CHANGE
The sync contract is usually stated in the ADD direction (add a route to the app, add it to
.htaccess, or it 404s in production while working perfectly in local dev). The REMOVE direction is
easier to miss and is what produced this bug:
  ANY PAGE REMOVED FROM THE APP MUST BE REMOVED FROM THE .htaccess RULE-4 NAMED-PATH LIST IN THE
  SAME CHANGE. A path left whitelisted after its page is gone still rewrites to index.html, so the
  server answers 200 with the SPA shell and the client-side catch-all redirects to "/" — a soft
  404 that is invisible in local dev and invisible to a human clicking around, and only shows up
  as a crawler-facing defect. `/about` sat in exactly that state from July 2026 until 2026-07-27.
The full contract is now: `CASE_STUDY_PATHS` (src/components/CaseStudyStub.tsx) +
`public/.htaccess` rule 4 + `public/sitemap.xml` (canonical URLs only), in both directions.

### /about IN src/ — REPORTED, NOT CHANGED (scope was .htaccess only)
`/about` survives in exactly ONE place in `src/`: `src/App.tsx:160`, the branch
`if (location.pathname === "/about") return <Navigate to="/" replace />;` (with explanatory
comments at 155-159). It is NOT in `CASE_STUDY_PATHS`, NOT in `LEGACY_ROUTE_REDIRECTS`, NOT in
`OVERLAY_PATHS` or anywhere else in `src/lib/site.ts`, and NOT in `index.html`. That branch is now
DEAD CODE for external traffic — the server 404s `/about` before the bundle ever loads — and it
was deliberately left alone per scope lock. If it is ever cleaned up, note the comment block above
it explains the July decision and should go with it.

### RE-VERIFIED UNCHANGED THIS ROUND (live curl)
All 4 canonical case-study routes 200. All 5 legacy aliases (/work/blueprint, /work/ipac,
/work/clarity, /work/diagnostic, /work/campaigns) 200 — untouched by design, they resolve to real
equivalent content. Homepage 200 with redirects=0. `/does-not-exist` 404 with redirects=0.
robots.txt 200 text/plain 67b. sitemap.xml 200 application/xml 1033b. www -> apex 301 with path
preserved. No redirect loops on any chain.
DEPLOY LAG SEEN AGAIN, as documented in the previous round: the first check after push returned
the OLD 200 and the next returned 404. Re-test before concluding a rule is broken.

## ============================================================================
## CUSTOM 404 PAGE (2026-07-27) — commit `2de4648`.
## TWO files: public/404.html (new) + public/.htaccess (ErrorDocument).
## Nothing in src/. Status codes UNCHANGED — this round changed the BODY only.
## ============================================================================

### (a) WHAT EXISTS NOW, AND WHY IT IS STANDALONE
`public/404.html` is a complete, self-contained HTML document. Unknown paths previously returned
the host's stock error page ("This Page Does Not Exist") — unstyled, off-brand, and with no route
back to the site. Now they return the same hard 404 with a page that belongs to the site.
⚠️ IT HAS ZERO APP DEPENDENCIES BY DESIGN. No React bundle, no `/assets/` JS or CSS, no app code,
no build step: every style is INLINE in a `<style>` block. The reasoning is not purity, it is
function — this page has to work on exactly the occasions the app does not (a failed deploy, a
broken bundle, a path the router never sees). Wiring it to the React app would mean the error page
fails in the same conditions that produce errors.
KEEP IT THAT WAY. Do not "DRY it up" by importing a shared stylesheet or component.
Verified live: 0 `<script>` tags, no `#root`, 0 requests to `/assets/`.
The head mirrors index.html for the favicon set, viewport, theme-color and the Google Fonts
preconnect + stylesheet. Fonts carry real fallback stacks (`Spectral, Georgia, serif` /
`Hanken Grotesk, system-ui, sans-serif`) so the page still reads correctly if Google Fonts fails.
Design uses the standard tokens only: oatmeal `#EDE6D9` background, ink `#3A2E26` text, teal-deep
`#516A64` link, centred, generous whitespace, no borders/cards/shadows/icons.

### (b) ⚠️ PROHIBITION — ErrorDocument MUST USE THE LOCAL PATH FORM
    ErrorDocument 404 /404.html              <- CORRECT, served in place, status stays 404
    ErrorDocument 404 https://rafiqworks.in/404.html   <- ⚠️ NEVER. Breaks everything.
The full-URL form makes the server issue a **302 redirect** to that URL, which then answers **200**.
That destroys the hard 404 and converts every dead path — including the legacy WordPress surface
below — into a soft 404. It would silently undo the entire scoped-fallback design while looking
fine in a browser. The directive sits OUTSIDE the mod_rewrite block (it is a core directive) so it
has no interaction with the host canonicalisation, trailing-slash, `-f`/`-d` or named-path rules.
VERIFIED: no 302 appears anywhere in any chain tested this round.

### (c) noindex, sitemap.xml and robots.txt — THE THREE-WAY CONSTRAINT
`/404.html` is a REAL FILE, so requesting it directly returns **200** (confirmed). That 200 must
not be indexed, so the page carries `<meta name="robots" content="noindex">`.
⚠️ IT MUST STAY OUT OF `sitemap.xml` — a noindex page in a sitemap is a direct contradiction.
⚠️ AND IT MUST **NOT** BE ADDED TO A robots.txt `Disallow` — this is the counter-intuitive one. A
disallowed page cannot be crawled, so Google would never READ the noindex tag, and the URL could
end up indexed anyway on external signals. Disallow and noindex are mutually defeating here.
noindex alone is the correct and complete answer. Do not "tighten" this.

### (d) LOCKED COPY — do not rewrite casually
    Heading (Spectral):          This page doesn't exist.
    Line below (Hanken Grotesk): The rest of the site does.
    Link to "/" (Hanken, uppercase, tracking 0.14em, teal-deep): BACK TO THE START →
The two lines are a deliberate pair: state the fact, then redirect attention to what remains. No
apology copy, no humour, no superlatives, no em-dashes — consistent with the site's voice. The
link treatment matches the existing "VIEW CASE STUDY" CTA (14px, weight 500, uppercase,
`letter-spacing: 0.14em`, arrow nudges on hover). The heading uses a typographic apostrophe
(`&rsquo;`) per the site's convention, not a straight quote.

### (e) ⚠️ THE LEGACY WORDPRESS SURFACE IS ON THE APEX — record corrected
See the corrected entry in the outstanding-items list above. Summary: the old WordPress site lived
on **rafiqworks.in itself**, not only on the deleted `hostingersite.com` subdomain, and Google
still holds those URLs. This is precisely why the no-blanket-catch-all rule exists and must hold.

### VERIFIED LIVE (curl + real browser, 2026-07-27)
`/about` and `/does-not-exist`: 404, redirects=0, body contains "The rest of the site does".
Both confirmed legacy WordPress URLs: one 301 slash hop then 404, custom body, **no 200 and no 302
anywhere in either chain**. `/404.html` direct: 200 with the noindex meta present. All 4 canonical
routes 200; all 5 aliases 200; homepage 200 redirects=0; robots.txt 200 (67b); sitemap.xml 200
with exactly 5 `<loc>` and no "404" string; www -> apex 301 with path preserved; no loops.
RENDERED at 1280 / 430 / 375 against the live site: no horizontal overflow at any width
(scrollWidth === innerWidth), Spectral genuinely loaded (`document.fonts.check` true, not the
Georgia fallback), heading and link fully within the viewport, and clicking the link navigates to
`/` and boots the app. 375px heading is 28px on one line at x=24.
NOTE: the pane's screenshot compositor rendered the 1280 capture left-of-centre while the DOM
measured perfectly centred (h1 centre === innerWidth/2). Consistent with the standing rule for
this pane — TRUST DOM MEASUREMENTS OVER SCREENSHOTS. The 430 and 375 captures composited correctly.

## ============================================================================
## SCHEMA JOBTITLE (2026-07-27) — commit `c734059`. ONE value in index.html.
## ============================================================================
`"jobTitle": "Project Manager"` -> `"jobTitle": "AI Adoption & Program Manager"` in the
JSON-LD `Person` block (index.html:53). Nothing else in the block, and no other metadata,
was touched.

### WHY — the schema was contradicting a decision the site had already made
The name/metadata round deliberately kept a role label OUT of `og:title` (it is
"Syed Rafiq Ahmed's Portfolio", not a title), because the roles applied for span program
management, AI adoption and product across India and the UAE, and pinning the narrowest
one is unhelpful. The schema then pinned exactly that narrowest one. A structured-data
`jobTitle` is machine-read and is precisely the field a search engine would use to
characterise the person, so it was the one place the narrow label still had force. The new
value matches the CV summary line and the site's positioning.

### ⚠️ THE TITLE/SCHEMA ASYMMETRY IS INTENTIONAL. DO NOT "HARMONISE" IT.
State the actual arrangement precisely, because "make them consistent" is the wrong instinct
in both directions:
  `<title>`, `og:title` and `twitter:title` contain NO job title at all. All three read
  "Syed Rafiq Ahmed's Portfolio".
  The Person schema `jobTitle` contains a deliberately BROAD one, "AI Adoption & Program
  Manager", because schema.org expects that field to be populated and omitting it would
  simply forfeit the signal.
THE SHARED PRINCIPLE is not that the two carry the same string. It is that NEITHER pins the
person to a narrow single role. The human-facing titles achieve that by naming no role; the
machine-readable field achieves it by naming a broad one. Same goal, two mechanisms, and the
difference between them is deliberate.
So do NOT "fix" the mismatch in either direction: do not add a role label to og:title to
match the schema, and do not blank or narrow `jobTitle` to match the titles. The failure mode
either way is a site that quietly pins the reader to one track when the roles applied for
span program management, AI adoption and product across India and the UAE.

### ⚠️ THE AMPERSAND IS A LITERAL `&`, NOT `&amp;`
A `<script>` block's content is NOT parsed as HTML, so escaping would put the five literal
characters `&amp;` into the value. VERIFIED on the LIVE response: the JSON-LD extracted from
the served HTML parses as valid JSON and `jobTitle` reads exactly
`'AI Adoption & Program Manager'` — literal `&` present, `&amp;` absent.

### VERIFIED LIVE (2026-07-27)
Live JSON-LD parses; jobTitle correct with a literal ampersand; `sameAs` still both URLs
(LinkedIn + x.com/Rafiiiq). Unchanged in the served HTML: `<title>`, meta description,
og:title, og:description, twitter:title, twitter:description, og:url, og:image — the only
head lines that differ from the local file are Vite's injected bundle tags, as expected.
Homepage 200 redirects=0; /404.html, robots.txt, sitemap.xml 200; all four canonical
case-study routes 200. `git diff` was exactly one line (1 insertion, 1 deletion).
Deploy lag ran ~2 min this time (two stale polls before the new value appeared) — longer
than previous rounds, same non-issue.

## ============================================================================
## TWO-BEAT HEADLINE + DEAD-SCROLL TRIM (2026-07-27) — commits `066a98a`, `6ae986d`.
## ONE file: src/components/PinnedHero.tsx. Timing constants only. DESKTOP ONLY.
## ============================================================================

### (a) NEW VALUES + BEFORE/AFTER BEAT TABLE
    HERO_CHAR_SCROLL_VH   = 540   (UNCHANGED — the scrub was not in scope)
    HERO_TEXT_SCROLL_VH   = 220 -> 150
    HERO_SETTLE_SCROLL_VH = 120 -> 70
    HERO_PIN_SCROLL_VH    = 880 -> 760   (DERIVED sum, never authored)
    HERO_TEXT_WINDOWS     l1/l2 now share ONE window `_MERGED` [0.06, 0.40]
                          l3   [0.70,0.98] -> [0.54, 0.92]
                          hint end coefficient 0.5 -> 0.79

    beat                       BEFORE (of 880vh)      AFTER (of 760vh)
    l1  "Vision without..."    551.0 -> 606.0         549.0 -> 600.0   } ONE
    l2  "is hallucination."    623.6 -> 678.6         549.0 -> 600.0   } BEAT
    l3  "I do both."           694.0 -> 755.6         621.0 -> 678.0
    hint KEEP GOING            774.4 -> 820.0         698.4 -> 745.3
    headline complete          755.6vh (85.9%)        678.0vh (89.2%)
    dead tail after hint       60.0vh                 14.7vh
    total pin                  880vh                  760vh

⚠️ THE PERCENTAGE METRIC IS A TRAP — READ THE ABSOLUTE COLUMN. The brief targeted "headline
completes by ~70% of pin". That target is UNREACHABLE while HERO_CHAR_SCROLL_VH stays 540,
and not because the text phase is too long: the SCRUB ALONE is 540 of the final 760vh = 71.1%
of the pin. The headline cannot finish at 70% of the pin when the character scrub occupies the
first 71% of it. The percentage got WORSE (85.9% -> 89.2%) purely because the denominator
shrank by 120vh. What actually improved is what the reader feels: **the headline now completes
77.6vh earlier in absolute scroll, and the pin is 120vh shorter end to end.** If a future round
wants the percentage to move, the only lever is HERO_CHAR_SCROLL_VH, i.e. the scrub.

### (b) WHY
Two of three feedback respondents independently flagged time-to-content. The text phase sits at
the point of maximum attention depletion, immediately after the longest sequence on the site,
and the reader finished the sentence with ~124vh of pin still to scroll. The mid-sentence split
between "Vision without execution" and "is hallucination." was an artifact of the 3-line wrap,
not a rhetorical pause, so it cost a beat and bought nothing.

### (c) ⚠️ PROHIBITION — MERGING BEATS WITHOUT SHORTENING THE SEGMENT ACHIEVES NOTHING
This is the trap that makes the two changes ONE change, and why they shipped in one commit.
The text phase is FIXED LENGTH: the wrapper height is `${100 + HERO_PIN_SCROLL_VH}svh`
(PinnedHero.tsx) and the latch fires on `scrollYProgress >= 0.999` — SCROLL EXHAUSTION, never
on the last reveal landing. Nothing shortens the pin when a beat is removed. So merging l1/l2
while leaving HERO_TEXT_SCROLL_VH at 220 would have converted the freed beat into ~55vh of
additional DEAD SCROLL and delivered zero improvement. Never merge beats without cutting vh.

### (d) THE MARKUP WAS DELIBERATELY NOT TOUCHED
`HeroStage.tsx` is byte-identical. All three clip masks, all three motion spans and the LOCKED
3-LINE WRAP stay exactly as they were — the words still break after "execution". l1 and l2
simply carry IDENTICAL windows, so they rise in unison and read as one beat. This is a TIMING
change; nothing about the rendered text moved. Merging the two spans into one element was
considered and REJECTED: one `overflow-hidden` wrapper would clip two visual lines (changing
the mask reveal), and the break point would become whatever `text-balance` decides per
viewport, breaking the locked wrap.
THE PAUSE BEFORE "I do both." IS PRESERVED AND IS NOW WIDER: 21vh (600 -> 621) against the old
15.4vh. That turn in the sentence is deliberate. Do not close the gap.

### (e) MOBILE CONTAINMENT — STRUCTURAL, NOT INCIDENTAL
`textWindows` is an OPTIONAL prop and PinnedHero is its ONLY caller. Mobile V1 `Summit` and the
journey's `HeroArrival` pass nothing, so they fall through to HeroStage's own default TW object
(HeroStage.tsx ~L204), which was NOT touched. A desktop-pin timing change therefore cannot
reach mobile or the intro arrival by construction.

### VERIFIED LIVE (real browser against production, 2026-07-27)
Wrapper measures `height: 860svh` at BOTH 1280 and 1440 (= 100 + 760), confirming the derived
sum deployed. Beat sampling by scrolling the real pin and reading computed opacity:
  545vh  l1 0    l2 0    l3 0   (text not started)
  575vh  l1 0.51 l2 0.51 l3 0   <- IDENTICAL mid-rise = the merge, no stagger
  610vh  l1 1    l2 1    l3 0   <- the preserved pause, screenshot in session
  680vh  l1 1    l2 1    l3 1   <- headline complete
  746vh  all 1, hint 1          <- cue resolved, 14vh tail remains
1440 reproduces 575vh l1=l2=0.51 exactly. RELEASE + LATCH: scrolled to pinEnd+40 -> heroDone=1,
wrapper collapsed to 100svh, pageH 15220 -> 8380, and scrollY landed at EXACTLY 40 — the
scroll compensation subtracted precisely the new 760svh, which is the direct proof that nothing
hardcoded the old 880 (audited before the change: all three consumers reference the derived
constant symbolically). Who I Am reachable. REFRESH-RESTORE: mounts latched, 100svh, frame 197,
full text, entry cue 0, no replay. MOBILE UNCHANGED at 375 AND 430: 0 canvases, 0 hero-frame
requests, 0 svh pin wrappers, `character-hero.webp?v=2` static hero, all three lines at opacity
1, entry cue absent from the DOM, no horizontal overflow. Console 0 errors at every breakpoint.

### ⚠️ TESTING GOTCHA (cost real time this round, will recur)
The pane throttles rAF/timers between interactions, so a scroll and an opacity read in the SAME
tool call return the PREVIOUS sample's values — the readings lag one step and look like a bug
in the windows. Scroll in one call, read in the NEXT. Also `innerHeight` changed between calls
(720 -> 900) while the pane settled, which silently corrupted a vh->px mapping computed from a
cached value; derive the vh unit from the wrapper geometry inside every call, never cache it.

## ============================================================================
## Q2 HANDOFF COPY (2026-07-27) — commit `9af93b2`. TWO string literals in
## src/journey/copy.ts. No logic, no timing, no layout, no styling.
## ============================================================================

### (a) OLD -> NEW, BOTH BRANCHES
    Branch A ("Got a problem to solve.")
      OLD  Good. He's solved plenty. Keep scrolling.
      NEW  Good. He's solved plenty. Three worlds. Then him.
    Branch B ("Just looking around.")
      OLD  Fair. Plenty to see. Keep scrolling.
      NEW  Fair. Plenty to see. Three worlds. Then him.
Both at `src/journey/copy.ts` in `Q2.handoff`. Straight apostrophe (U+0027) in "He's".

### (b) WHY — SCROLL PACE IS INPUT VARIANCE, NOT A DEFECT
The site is scroll-driven, so how much content lands per gesture depends entirely on how hard
the visitor pushes the trackpad. Observed directly: a small-increment scroller found the pacing
good, a long-sweep scroller found it fast. Same build, same timing, opposite verdicts.
⚠️ THE TIMING IS NOT BEING TUNED FOR THIS, EVER. Any change helps one group and harms the
other. It also cannot be fixed by instruction, because it is MOTOR HABIT rather than a
decision: telling someone to scroll differently does not change how they push a trackpad.
What copy CAN do is name the SHAPE of what is ahead. A visitor who knows there are three worlds
and then the hero self-regulates without being told to. The count doubles as a finish line,
which also answers the separate feedback that the site felt long.

### (c) ⚠️ PROHIBITION — NEVER TELL THE VISITOR HOW TO SCROLL
Do NOT add copy instructing the visitor to scroll slowly, gently, carefully, or "take your
time". It signals that the experience is fragile and that the visitor is holding it wrong.
Explicitly considered and rejected. Name what is coming; never instruct the gesture.

### (d) ⚠️ DO NOT PUT "SCROLLING" BACK ON THIS CARD
The "Keep going" cue sits directly beneath this card on desktop. While the card said "Keep
scrolling", that was two stacked scroll prompts, which was treated as a bug and chased across
a previous round. Removing the word here retires the redundancy structurally. VERIFIED at 1280:
card reads "...Three worlds. Then him." with "KEEP GOING" below it, no repetition. The cue
itself was NOT touched and behaves exactly as before (desktop-only, mobile renders none).

### (e) SHARED, NOT BRANCHED BY VIEWPORT
`Q2.handoff[handoffKey]` is ONE string rendered once by `CardLine` (Journey.tsx:812). There is
no narrow/wide branch on it, unlike the intro cue ("Scroll" desktop / "Scroll down" mobile), so
a single edit per branch covers every breakpoint. `CardLine` is a single `<motion.p>` with
`text-balance text-center` and NO explicit line breaks: sentences flow as one string and wrap
naturally. So the new sentences were NOT forced onto their own lines; the existing structure is
preserved exactly.

### (f) THE CARD DID NOT GET TALLER — the documented risk did not materialise
There is history of a taller intro card pushing the bottom cues below the fold, so this was
measured before and after at the worst case.
    320px card height   BEFORE 300px   AFTER 300px   (UNCHANGED)
The card height is FIXED, so the extra sentence grew the PARAGRAPH inside it (2 lines -> 3
lines, 54px -> 81px) with room to spare. Card top 283 / bottom 583 identical before and after;
the mobile "Scroll down" cue stayed at top 630 of a 720 viewport, above the fold.
VERIFIED BOTH BRANCHES at 320 / 375 / 430 / 1280: card fits the viewport, no horizontal
overflow, bottom cue above the fold at every width. Line counts: 3 lines at 320, 2 lines at
375/430/1280 (wrapping cleanly at the sentence boundary, "Good. He's solved plenty. / Three
worlds. Then him."). Desktop card 576x340 identical for both branches, "Scroll" cue at 683 and
"Keep going" at 716, both above the fold.
BEHAVIOUR: walked both paths end to end in a real browser at 320 and 1280 — handoff into the
worlds still fires (all 3 world images mount, journey runs to completion, overlay unmounts,
`introSeen` set, body overflow restored, hero canvas mounts). Console 0 errors at every
breakpoint.

### ⚠️ PANE ARTIFACT SEEN AGAIN (do not mistake it for a bug)
At 375 Branch B the screenshot compositor rendered the card BLANK while the DOM measured the
text present at opacity 1, visibility visible, in viewport, with no ancestor below opacity 1.
Same standing rule as everywhere else in this file: TRUST DOM MEASUREMENTS OVER SCREENSHOTS in
this pane. The identical string composited correctly at 320, 430 and 1280.

## ============================================================================
## INTRO HANDOFF CUE REMOVED + CARD SCROLL LINE (2026-07-27)
## Commits `97f6e50` (cue) and `226177d` (copy). TWO files: Journey.tsx, copy.ts.
## ============================================================================

### (a) THE INTRO HANDOFF "Keep going" CUE IS GONE AT ALL BREAKPOINTS
It rendered below the Q2 handoff card, gated `phase === "handoff" && !narrowViewport`,
opacity `keepGoingFadeShaped`, absolutely positioned (`inset-x-0 bottom-8`).
⚠️ SUPERSEDES the round-6 decision that kept it as a "desktop affordance by design intent".
That rationale is retired by observed behaviour: it was made desktop-only in round 6, mobile ran
without it for weeks, and the handoff kept working correctly. It was never load-bearing.
Removed from the render tree entirely, not hidden. Nothing depended on it for layout (it was
absolutely positioned), verified by the card and cold-open cue geometry being unchanged.

### (b) NEW CARD COPY (both branches)
    A: "Good. He's solved plenty. Three worlds. Then him. Keep scrolling."
    B: "Fair. Plenty to see. Three worlds. Then him. Keep scrolling."
This RETIRES the prohibition written into copy.ts one round earlier that banned the word
"scrolling" on this card. That ban existed only because the cue rendered directly beneath it and
the two stacked. The cue is gone, so the reason is gone, and the comment was corrected rather
than left contradicting the code.

### (c) ⚠️ PROHIBITION — THE TWO COMMITS ARE COUPLED. DO NOT REVERT ONE ALONE.
Reverting `97f6e50` alone (cue back, card line still there) recreates the stacked
double-prompt that was chased as a bug across two rounds.
Reverting `226177d` alone (line gone, cue still removed) leaves the handoff screen with NO
scroll affordance at all — measured: the cold-open "Scroll" cue is at EFFECTIVE OPACITY 0 by the
handoff phase, so nothing else on that screen prompts the reader.
Revert both or neither.

### (d) ⚠️ keepGoingFade / keepGoingFadeShaped ARE NOW UNUSED — DELIBERATELY KEPT
`keepGoingFade` (Journey.tsx ~L592) and `keepGoingFadeShaped` (~L619) were the removed cue's
ONLY consumers. They are NOT deleted: they belong to the f946740 sharpen chain that also feeds
the world narration and the Q2 card line, and a future session must trace every consumer before
tidying them. Do not "clean up".
⚠️ ONE FORCED DEVIATION, AND THE REASON MATTERS: tsconfig sets `noUnusedLocals: true` and the
build is `tsc -b && vite build`, so leaving `keepGoingFadeShaped` bare would have FAILED THE
BUILD and stopped the site deploying. A single `void keepGoingFadeShaped;` statement sits under
the definition purely to satisfy the compiler. It has no runtime effect and the definition is
byte-identical. If the value is ever wired to a real consumer again, delete the `void` line.

### (e) FULL INVENTORY OF DIRECTIONAL CUE STRINGS (so these stop being confused)
    REMOVED  intro handoff "Keep going"  Journey.tsx, below the Q2 card. GONE at all widths.
                                          Signature was `text-sm font-bold tracking-[0.28em]`.
    KEEP     "Keep going"      HeroStage.tsx ~L352, the post-completion hint at the END of the
                               hero pin. Desktop-only (`lg:inline-flex`). Class signature
                               `mt-10 ... text-xs font-semibold`.
    KEEP     "Keep scrolling"  PinnedHero.tsx ~L424, the entry cue during the hero scrub.
                               Desktop-only. Class signature `text-base font-semibold`.
    KEEP     "Scroll"          Journey.tsx ~L825, desktop cold-open cue (`sm:flex`).
    KEEP     "Scroll down"     Journey.tsx ~L867, mobile cold-open cue (`sm:hidden`).
⚠️ COUNTING GOTCHA: HeroStage's cue appears TWICE in the DOM while the journey is mounted (the
main hero plus the journey's own HeroArrival HeroStage) and once after it unmounts. And a
leaf-only DOM matcher MISSES cues (2) and (3) entirely, because each wraps its text alongside an
arrow `<span>` child. Match on own text nodes plus the class signature, or you will get a false 0.

### VERIFIED LIVE (real browser, 2026-07-27)
Cue (1) absence proven by CLASS SIGNATURE, not opacity: 0 instances at 1280 and 1440, both
branches, in the handoff state. Cue (2) count 1 after the journey unmounts, effective opacity
0.988 firing at the pin end (screenshot in session), 0 at hero entry. Cue (3) count 1, effective
opacity 1 at hero entry. Cold-open "Scroll" renders on desktop (and is correctly at effective
opacity 0 by handoff), "Scroll down" on mobile only.
CARD at 320px: height 300px BEFORE and 300px AFTER — UNCHANGED, because the card height is fixed
and the extra sentence grew the paragraph inside it (3 lines -> 4 at 320). Fits the viewport at
320/375/430/1280, both branches, no horizontal overflow at any width, mobile cue above the fold.
GHOST REGRESSION (the f946740 surface): forward through the worlds then reverse, 9 samples each
at 375 AND 430 — ZERO frames with more than one visible narration; all three sit at effective
opacity 0 with `visibility: hidden`. Console 0 errors at every breakpoint.
DESKTOP "keep scrolling" INSTANCE COUNT, for information: a desktop visitor now meets the phrase
TWICE across a full pass — once on the handoff card, once as the hero entry cue. They are far
apart in the sequence (intro vs hero scrub) and never co-visible.

### ⚠️ REQUIREMENT NOT FULLY MET — "Keep scrolling." ON ITS OWN LINE
The brief asked for "Keep scrolling." to land as its own line. It does at 320px (line 4 of 4).
It does NOT at 375 (line 3 reads "him. Keep scrolling.") or at 430/1280 (TWO lines, with
"Keep scrolling." sharing line two).
THIS IS NOT FIXABLE BY EDITING THE STRING. `CardLine` (Journey.tsx ~L1399) is a single
`<motion.p class="text-balance text-center">` with no explicit breaks: `text-wrap: balance`
equalises LINE LENGTHS and ignores sentence boundaries, and a `\n` in the string collapses to a
space because the element has no `whitespace-pre-line`. Forcing the break would require changing
CardLine's className, which was outside the round's scope lock. Left as-is and reported rather
than silently violating scope. If it is ever wanted, the minimal fix is adding
`whitespace-pre-line` to CardLine plus a `\n` in both strings, which affects every card that
component renders.

## ============================================================================
## FORCED LINE BREAKS ON THE Q2 HANDOFF CARDS (2026-07-27)
## Commits `644398e` (mechanism, DID NOT BUILD), `0abe6d8` (syntax fix),
## `79cae8c` (non-breaking spaces). TWO files: Journey.tsx, copy.ts.
## ============================================================================

### (a) WHAT CHANGED
`text-wrap: balance` equalises LINE LENGTHS and ignores sentence boundaries, so it split
two-word phrases: "Three / worlds" on desktop, "Then / him" on mobile in both branches.
The copy now authors its own breaks and renders exactly:
    Good. He's solved plenty.        Fair. Plenty to see.
    Three worlds. Then him.          Three worlds. Then him.
    Keep scrolling.                  Keep scrolling.

### (b) THE MECHANISM IS OPT-IN — `preLine` ON CardLine
`CardLine` gained `preLine?: boolean` (default false). The opt-in branch SWAPS `text-balance`
for `whitespace-pre-line`; it does not add to it, because balance and authored breaks fight
each other. The default branch is byte-identical to what shipped before.
⚠️ FINDING THAT MATTERS FOR FUTURE ROUNDS: `CardLine` has EXACTLY ONE CONSUMER, the Q2 handoff
card (Journey.tsx ~L822). The other intro cards do NOT use it — the gag line is an inline `<p>`
(~L800), the Q1/Q2 prompts come from `CardContent`'s own `<p>` (~L1367), the world narration is
its own (~L1058), and the cold-open lines are one `<p>` per line. So changing CardLine could
never have regressed another card. The prop keeps that guarantee explicit rather than implicit.
VERIFIED unchanged after the change: cold open (`white-space: normal`, `text-wrap: wrap`), Q1
prompt (`balance`, "First, the obvious one." / "Why are you here?"), gag line (`balance`,
"Nobody lands" / "here by mistake."), Q2 prompt (`balance`).

### (c) ⚠️ TWO KINDS OF LOAD-BEARING WHITESPACE IN copy.ts
1. `\n` in the handoff strings are HARD LINE BREAKS, honoured only because CardLine gets
   `preLine`. Do not reflow the strings into one line.
2. ` ` (non-breaking space) binds "Three worlds." and "Then him.". At 320px the middle
   line does not fit and must wrap; without the NBSP the browser broke it as
   "Three worlds. Then / him." — splitting the exact phrase this whole change exists to protect.
   Binding each phrase leaves the sentence boundary as the only legal wrap point.
   They are written as ` ` ESCAPES, not literal NBSP characters, so they stay visible when
   reading or diffing. Do not "clean up" the escapes into plain spaces.
`whitespace-pre-line` was chosen over `<br>` so the copy layer stays plain strings AND a forced
line that is too wide still WRAPS instead of overflowing.

### (d) ⚠️ THE BUILD-BREAKING MISTAKE, RECORDED SO IT IS NOT REPEATED
`644398e` placed a JSX comment INSIDE the parentheses of a `&&` expression:
    {phase === "handoff" && (
      {/* comment */}          <-- parses as an OBJECT LITERAL, not a comment
      <CardLine ... />
    )}
In that position the braces are an object literal and the expression has two children where one
is required: a hard parse error. `tsc -b` failed, so `npm run build` failed, so Hostinger never
published. The live site kept serving the previous good bundle, so production never broke, but
the commit was undeployable and the bundle hash sat unchanged for ~17 minutes.
⚠️ A JSX COMMENT GOES ABOVE THE CONDITIONAL, never as the first child inside `&& ( ... )`.
⚠️ AND THE DIAGNOSTIC LESSON: an unchanged bundle hash well past the normal 40s-2min deploy
window means the BUILD FAILED. Do not keep waiting and calling it lag. With no local Node in
this sandbox the only signal is the deployed hash, so check it, and if it is static, re-read the
diff for a syntax error rather than polling longer.

### VERIFIED LIVE (real browser, 2026-07-27, bundle index-b8sRXPNW.js)
Rendered line breaks read back by walking per-character rects, both branches:
    1280 / 430 / 375  ->  exactly the three target lines, no phrase split.
    320               ->  wraps (expected, the line does not fit): Branch A renders
                          "Good. He's solved" / "plenty." / "Three worlds." / "Then him." /
                          "Keep scrolling." Both protected phrases INTACT.
`white-space: pre-line` and `text-wrap: wrap` confirmed on the card; `text-wrap: balance` still
on every other card. No line breaks between "Three"/"worlds" or "Then"/"him" at ANY tested width.
Card height 340px at 1280, 300px at 430/375/320. Card fits the viewport at every width,
`card.scrollHeight === card.clientHeight` (no clipping, overflow visible), no horizontal overflow
anywhere, mobile cue still above the fold. Console 0 errors.

## ============================================================================
## FIFTH CASE STUDY: MESSAGE FOUND (2026-09-26) — commits `8a30643` (assets),
## `fc9a70a` (page), `0b311e3` (production registration), `a7175f0` (card).
## ============================================================================

### (a) THE FIVE REGISTRATION POINTS — and the two that break SILENTLY
A case study is only live when ALL FIVE are edited. Miss one and the failure is
route-dependent, not obvious:
  1. `CASE_STUDY_PATHS`  — src/components/CaseStudyStub.tsx (derived from TITLES)
  2. `src/App.tsx`       — the import AND the pathname branch
  3. `public/.htaccess`  — the rule-4 named-path alternation   ⚠️ SILENT
  4. `public/sitemap.xml`— canonical URL + lastmod             ⚠️ SILENT
  5. `WORKS[]`           — src/components/SelectedWork.tsx (the homepage card)
⚠️ 3 AND 4 ARE THE DANGEROUS ONES. Vite's dev server serves an SPA fallback for
every path, so a page with 1, 2 and 5 done works PERFECTLY in local dev and
hard-404s in production. That asymmetry is exactly how the original case-study
404 bug hid for weeks. They were split into their own commit (`0b311e3`) so the
failure mode stays visible in the log. Confirmed live this round: the page 404'd
between commits 2 and 3 and only went 200 after 3 deployed.
NO legacy-redirect entry is needed for a NEW route: `LEGACY_ROUTE_REDIRECTS` is
only for retired slugs. Nothing was added to site.ts `WORK` / `OVERLAY_PATHS`,
which remain dead config.

### (b) THE CARD COUNT IS NOW 5, AND EVERYTHING DERIVES FROM WORKS.length
Adding the card was a ONE-ARRAY edit. `N = WORKS.length` feeds `PIN_VH`, the
per-card entry/recede windows and the 01-05 numbering, so nothing needed
re-tuning.
    PIN_VH     = LEAD_VH(12) + (N-1)*TRANSITION_VH(58) + END_HOLD_VH(48)
    N=4 -> PIN 234vh, SECTION 334vh      N=5 -> PIN 292vh, SECTION 392vh
⚠️ CORRECTION TO THE DIAGNOSTIC ROUND: it reported the pin growing "292vh to
350vh" and this round's brief inherited that, expecting a 450vh section. Both
are wrong. 292 is the AFTER value, not the before. MEASURED LIVE at 1280:
the wrapper is `height: 392vh` = 3528px at a 900px viewport. The growth is
exactly one extra transition, +58vh.
Card position 01 was chosen, so Message Found opens the stack and the previous
four renumbered to 02-05 automatically.

### (c) NEW ASSET LOCATIONS
    public/assets/message-found-demo.mp4      the demo, 45.8 MiB, faststart
    public/assets/message-found-poster.webp   1200x675 poster, ORIGINAL cool grey
    public/assets/work-message-found.webp     1200x1000 card cover, on warm tan
    assets-src/message-found-logo.png         REGENERATION SOURCE, never shipped
    assets-src/message-found-case-study.md    the verbatim copy source
The card cover keys the logo off its cool grey `#EDF1F3` and composites it on
`#C9B497`, the flat tan sampled from the blueprint card (81.8% of that image's
pixels), so the fifth cover sits in the same warm family as the other four.
⚠️ KEYING GOTCHA, worth keeping: the logo icon is FIVE alternating bars, three
of them light grey `#B6C4CB`. That grey sits only 81.5 units from the background
grey, i.e. normalised similarity 0.185. A first attempt at `colorkey` similarity
0.34 silently DELETED those three bars. Tightened to 0.10. If the cover is ever
regenerated, check all five bars survive, not just the wordmark.
HONEST NOTE: on tan those grey bars are low-contrast and read faintly at card
scale. That is faithful to the mark (its colours are unchanged) and the wordmark
carries the card, but the cover is flatter than the four photographic ones.

### (d) ⚠️ PROHIBITION — NEVER SHIP A VIDEO THAT IS NOT FASTSTART
The demo arrived with its `moov` atom at the END (offset 47,884,733 of
48,017,261). A browser cannot begin playback or seek until it has `moov`, so
despite working byte-range support the whole 45.8 MiB had to download first.
    ./node_modules/ffmpeg-static/ffmpeg -i IN.mp4 -c copy -movflags +faststart OUT.mp4
`-c copy` means NO re-encode: verified identical duration, identical streams and
a byte-identical `mdat` by sha256, with a size delta of exactly 0 bytes. After
the remux `moov` sits at offset 32, ahead of `mdat`.
That ffmpeg binary runs standalone, which matters because this sandbox has no
Node. Always verify atom order after, and always before deleting the original.

### (e) THE VIDEO COSTS NOTHING UNTIL PLAYED
Self-hosted `<video controls preload="none" playsInline>` with a poster, no
autoplay / mute / loop. PROVEN LIVE: 0 mp4 requests and 0 bytes before play
(`readyState` 0, `networkState` 1); only the 8 KB poster loads. On play the
server answers `206 Partial Content`. Seeking to 2:30 resolved in 304ms and
left buffered ranges with GAPS ([0-66.6], [142.9-148.5], [148.8-154.4] of a
190.5s file), which is the proof the whole file is never fetched.

### (f) TABLE AND LIST STYLING NOW EXISTS — MessageFoundCaseStudy.tsx IS THE REFERENCE
There was no table or list styling anywhere on the site, Preflight strips both,
and there is no typography plugin. Copy future pages from this file.
TABLES are framed in the SAME mat as the artifact images (rounded-2xl,
border-ink/10, bg-oatmeal-deep, shadow-lift), deliberately: on an evidence page
the tables ARE artifacts and should carry a screenshot's weight.
⚠️ OVERFLOW RULE: the mat carries `overflow-x-auto` and the table a
`min-w-[34rem]`, so a narrow screen scrolls the TABLE, never the PAGE. Verified
at 375: page `scrollWidth === innerWidth === 375` while the wrapper is 325px
around 568px of table. Never let the table size the page.
The caveat under each table is the `<figcaption>` but NOT in the image-caption
register: left-aligned and upright rather than centred italic, because a caption
labels and a caveat qualifies the claim. Keeping it in the figure guarantees it
never separates from its table.
LISTS restore `list-disc` with the marker tinted teal-deep; every item opens
with a bold lead-in, so the marker stays quiet.

### (g) THIS PAGE USES <h2>/<h3>; THE OTHER FOUR STILL USE <p>
Section headings here are real `<h2>` and section 3's four findings are `<h3>`.
The other four case studies still render section headings as `<p>`, which leaves
a crawler one h1 and a flat wall of text. That remains a separate round.
The classes are shared through one `HEADING` constant so the two levels cannot
drift. VERIFIED IDENTICAL to the sibling `<p>`: Spectral, 30px, weight 700,
rgb(58,46,38), line-height 36px at 1440 on both pages. h3 steps to 24px/32px.

### (h) SHARING /work/message-found SHOWS THE HOMEPAGE PREVIEW
⚠️ SUPERSEDED 2026-09-26. All five case studies now carry their own head and share image.
See the PER-ROUTE PREVIEWS round at the end of this file. Kept as the record of the old state.
There is still no per-route metadata anywhere: no react-helmet, no
document.title writes, and `og:url` is hardcoded to the homepage at
index.html:21. Social scrapers do not run JS, so a shared link to this page
shows "Syed Rafiq Ahmed's Portfolio" and the homepage OG image. Unchanged by
this round and not fixable client-side; it needs prerendering or SSG.

### COPY FIDELITY
Page copy is verbatim from `assets-src/message-found-case-study.md`. A rendered
-vs-source diff came back 97 blocks against 97 with ONE class of difference:
the copy file's seven top-level headings carry outline numbers ("1. My first AI
product"), which the page does not render. Those are the copy DOCUMENT's own
numbering, not page copy, and no sibling case study numbers its sections. The
FOUR sub-findings in section 3 ARE numbered on the page, as the copy file's
implementation notes explicitly require. If the seven should be numbered too,
it is a seven-word change.

### VERIFIED LIVE (2026-09-26)
Routes: /work/message-found 200 direct and on hard refresh; trailing slash 301
to the canonical form; all four existing case studies still 200;
/does-not-exist still hard-404 with the custom 404 body; sitemap 6 <loc>.
Page at 1440/1280/430/375: renders, headings match the siblings, tables
readable, lists show markers, NO page-level horizontal overflow at any width.
Homepage: 5 cards numbered 01-05 with Message Found first, section measured
392vh, all transitions and the release into Who I Am work, stacked mode at 1023
and 375 shows five cards in order with the logo uncropped at 16:10.
Intro/hero unaffected: 1280 backdrop present and skip pill 144x44; 375 pill
128x35, 0 canvases, 0 hero-frame requests. Console 0 errors everywhere.
Deploy lag ran ~2 min per commit; the bundle hash moved after each of the two
src/ commits (b8sRXPNW -> QpBlKZrj -> Cd-jphEO), confirming both builds passed.

## ============================================================================
## PER-ROUTE PREVIEWS + CARD-BASED SHARE IMAGES (2026-09-26)
## Commits `e881f27`, `128ea6a`, `87e08c9` (previews) and `fc16874`, `d3e272a`,
## `44e6572` (copy + images). Files: vite.config.ts, public/.htaccess,
## public/og/, MessageFoundCaseStudy.tsx, the copy source.
## ============================================================================

### (a) WHY THE PREVIEWS WERE WRONG
Every URL is served the same index.html, whose <head> carries the HOMEPAGE's
title, description, og:* and twitter:* tags. Social scrapers (WhatsApp,
LinkedIn, X, Slack) DO NOT EXECUTE JAVASCRIPT, so a shared case-study link
previewed as "Syed Rafiq Ahmed's Portfolio" with the homepage image no matter
which page it pointed at. No route had a canonical of its own either.

### (b) THE APPROACH — build-time head copies, NOT the rejected SSG
A Vite plugin (`perRouteHeads`, vite.config.ts) copies the FINAL built
index.html once per case study and swaps <head> tags only: title, description,
og:title/description/url/image (+width/height), twitter:title/description/image,
plus a self-referencing canonical. Body, scripts and stylesheets stay
byte-identical, hashed filenames included, so the SPA boots exactly as it does
from index.html. VERIFIED: `<body>` onward is byte-identical and every generated
file carries the same bundle tags.
⚠️ THIS IS NOT THE SSG THAT WAS REJECTED. Nothing is rendered or prerendered;
only the head varies. The rejection of SSG stands.
⚠️ NO NODE TYPES. The plugin uses Rollup's `emitFile` with the bundle's own
index.html rather than `fs`. vite.config.ts is INSIDE tsconfig's `include`, so
it is type-checked under `strict` + `noUnusedLocals`, and `@types/node` is only
an OPTIONAL DEV PEER of vite in the lockfile. Typing `node:fs` against it would
risk a clean install without it failing the build. Do not add fs here.

### (c) ⚠️ PROHIBITION — GENERATED FILES MUST BE FLAT IN /_routes/
Output is `dist/_routes/work-<slug>.html`, a folder no route uses.
NEVER write `dist/work/<slug>/index.html`: a real directory makes the server
append a trailing slash, the trailing-slash 301 strips it again, and that is a
REDIRECT LOOP.
NEVER create a `dist/work/` directory at all, or `/work` resolves as a directory
instead of hard-404ing. VERIFIED live: `/work` still 404s.

### (d) /_routes/ IS INTERNAL — 403 ON DIRECT REQUEST
`RewriteCond %{THE_REQUEST} \s/_routes/` then `RewriteRule ^ - [F]`, placed
BEFORE the -f/-d guard. THE_REQUEST holds the ORIGINAL request line and is NOT
rewritten, so a direct hit is forbidden while the internal rewrite from
/work/<slug> still resolves: on the second pass THE_REQUEST still reads
"GET /work/<slug>". VERIFIED: direct /_routes/*.html -> 403, routes -> 200.
Belt and braces: every generated file also carries a self-referencing canonical,
so even without this rule they could not become indexable duplicates.

### (e) ⚠️ THE SHARE IMAGE RULE
EVERY case study uses ITS OWN HOMEPAGE CARD COVER, reframed to 1200x630, at
`/og/<slug>.jpg`. One rule, five images, no exceptions.
  - JPEG, not WebP: not every scraper accepts WebP.
  - Under 300KB SERVED. ⚠️ CHECK THE SERVED SIZE, NOT THE LOCAL FILE — the CDN
    re-encodes images, so served bytes differ (e.g. ipac local 136.7KB ->
    served 145.9KB). Served sizes: 19.6 / 85.1 / 33.1 / 145.9 / 66.2 KB.
  - NO TEXT baked into the image. Social apps print og:title directly beneath
    it, so text in the image would double up.
  - HARD RULE when cropping: no face, headline, logo or key subject may touch an
    edge. Three findings worth keeping, each caught by checking not assuming:
      ai-diagnostic   crop y110. At y40 all three faces were clipped by the
                      bottom edge; past y190 the wall dashboard is mostly lost.
      clarity-circuit crop y28, NOT y0. Logo runs y36..144, hero headline ends
                      ~y650: 614px of content in a 630px window, so y28 leaves
                      both 8px clear. A top anchor at y0 cut the headline.
      healthcare-ai-blueprint  FRAMED WHOLE, not cropped — its text block is
                      610px tall, leaving 10px per edge in a 630px frame. Scaled
                      to 74% and padded to full width on its own tan, margins
                      90/88. ⚠️ Pad with the DECODED colour (#CCB598), not the
                      nominal one (#C9B497): that 4.6-unit gap showed as a
                      visible vertical seam until matched.

### (f) ⚠️ THE FULL SYNC CONTRACT — ADDING A CASE STUDY IS SEVEN EDITS
  1. TITLES            src/components/CaseStudyStub.tsx (CASE_STUDY_PATHS)
  2. the route branch  src/App.tsx (import + pathname branch)
  3. the routing       public/.htaccess rule 5
  4. sitemap.xml       public/sitemap.xml (canonical URLs only)
  5. WORKS[]           src/components/SelectedWork.tsx (the homepage card)
  6. ROUTE_PREVIEWS    vite.config.ts — ⚠️ MUST BE KEPT IN SYNC WITH WORKS[] BY
                       HAND. It is duplicated rather than imported because
                       WORKS[] lives in a .tsx pulling React, framer-motion and
                       the asset map, and importing it would drag the component
                       tree into the config's Node context.
  7. a share image     public/og/<slug>.jpg, per the rule in (e)
Miss 3 or 4 and it works PERFECTLY in local dev and hard-404s in production.
Miss 6 or 7 and the page ships with no preview of its own.

### (g) public/og/message-found.png IS RETAINED BUT UNREFERENCED
It was the first share image, a plain logo on cool grey, before the card-cover
rule existed. Message Found now uses `/og/message-found.jpg` like the other
four. The .png is kept (13KB) in case the plain-logo treatment is ever wanted
back. Nothing points at it; do not "clean up" on the assumption it is live.

### (h) ⚠️ SOCIAL APPS CACHE PREVIEWS PER URL
WhatsApp, LinkedIn and X cache the scraped preview against the exact URL, so
re-sharing the same link after a change shows the OLD card. Test with a query
string, e.g. `https://rafiqworks.in/work/message-found?v=2`. LinkedIn also has a
Post Inspector that force-refreshes. This is why a preview that "did not update"
is almost never a build problem.

### (i) COPY CHANGES THIS ROUND — the page must not identify the employer
Four lines in MessageFoundCaseStudy.tsx AND assets-src/message-found-case-study.md,
changed together so the two never drift.
  1. "I tested it on what I had. I collected every public review of our company I
     could find..." -> "I started with an easy case: one company's public
     reviews, positive and negative, sorted by platform and given to NotebookLM."
     ⚠️ WHY: "our company" told the reader whose reviews these were. The site's
     standing rule is never to name the current employer, and an implication
     counts. Keep this line employer-neutral.
  2. "cheap experiments" -> "small, fast experiments"
  3. "That makes a system cheaper to run and easier to trust." -> "That keeps
     running costs down and makes the system easier to trust."
  4. "the fastest, cheapest model isn't always the cheapest product" -> "the
     fastest, lowest-cost model isn't always the most economical product"
     WHY 2-4: one word carried three bullets in a six-item list, and item 4 used
     it twice in one sentence with two different meanings.
VERIFIED: zero occurrences of "cheap", "our company" or "what I had" in either
file, and all four new lines confirmed in the live bundle.

### (j) ⚠️ REVERT ORDER — THESE COMMITS ARE ORDER-DEPENDENT
  Per-route previews:  revert `87e08c9` BEFORE `128ea6a`. Commit 87e08c9 routes
  the case studies at generated files; without 128ea6a's plugin those files do
  not exist, so reverting the plugin first would point every case study at a
  404.
  Share images: revert `44e6572` (the wiring) BEFORE `d3e272a` (the files).
  Removing the images while the preview map still points at them would leave
  five broken og:image URLs.
Same principle both times: remove the REFERENCE before removing the TARGET.

### VERIFIED LIVE (2026-09-26)
All five routes 200, each serving its own title, description, og:image,
twitter:image (matching og:image) at 1200x630, and a self-referencing canonical.
All five legacy aliases 200, canonicalising to the REAL slug and inheriting its
image. Every image 200 image/jpeg, all under 300KB served. Homepage head
UNCHANGED: homepage title, og:url "/", og-image.png, and still NO canonical.
Routing untouched: /work 404, /does-not-exist 404 with the custom body,
/_routes/ direct 403, sitemap 6 <loc>.
BROWSER: Message Found renders fully at 1280 AND 375 (7 h2, 4 h3, 2 tables, 11
list items, video, no page-level horizontal overflow; the wide table internals
all sit inside their overflow-x-auto scrollers). Hard refresh holds the route
and the per-route title. The back link lands on /#work WITHOUT replaying the
intro. Card stack still 5 cards in order at 392vh. Intro/hero unaffected: 1280
backdrop present, skip pill 144x44, 2 canvases, ZERO first-paint layout shifts;
375 pill 128x35, 0 canvases, 0 hero-frame requests, SCROLL DOWN cue present.
Console 0 errors.
Deploy note: the images commit added FILES ONLY and correctly did not move the
bundle hash — the right signal there was the new files going 404 -> 200. The two
src/config commits both moved it (Cd-jphEO -> CnSEdcar -> new), confirming both
builds passed.

### DEPENDENCY ALERTS — REPORTED 2026-09-26, NOTHING CHANGED
Hostinger flagged 16 npm advisories. Audited, no package touched. The finding
that matters: ONLY react-router / react-router-dom (6.30.4) reach the production
bundle. browserslist, postcss, postcss-selector-parser, nanoid, esbuild and
baseline-browser-mapping are all BUILD-TIME ONLY and score 0 hits in the live
bundle; vite and esbuild advisories concern the DEV SERVER, which never runs in
production here.
⚠️ AND THE SITE HAS NO OPEN-REDIRECT SURFACE: all three navigations in App.tsx
go to the literal "/" or to `LEGACY_ROUTE_REDIRECTS[location.pathname]`, a
lookup in a hardcoded five-entry map. No useSearchParams, no
`window.location.href =`, no template-literal `to=`.
⚠️ AN ESBUILD FIX NEEDS VITE 7, NOT VITE 6. vite 5.4.21 requires `esbuild
^0.21.3`; the fix is esbuild 0.25.0; vite 6 requires only ^0.24.0, so vite 7
(^0.25.0) is the first release that allows it. A two-major jump.
SAFE TO AUTO-FIX (patch/minor, build-time, in range): postcss 8.5.15 -> 8.5.28,
browserslist 4.28.2 -> 4.29.1, baseline-browser-mapping 2.10.34 -> 2.11.26,
nanoid within 3.3.x (postcss pins ^3.3.12; latest 6.0.1 is out of range).
NEEDS A DELIBERATE ROUND (majors): esbuild (needs vite 7), vite 5 -> 6/7/8,
postcss-selector-parser 6 -> 7 (pinned by tailwindcss 3.x), react-router-dom
6 -> 7 (the only pair in the bundle).

## ============================================================================
## JOB SCOUT PRIVACY PAGE (2026-09-29) — commit `504ca95`. TWO files:
## public/job-scout-privacy.html (new) + public/.htaccess (new rule 6).
## Nothing in src/. No build involved.
## ============================================================================
`https://rafiqworks.in/job-scout-privacy` — the privacy and data-deletion notice for Job
Scout, a personal n8n automation that reads Gmail job alerts, stores job records in Google
Sheets, and answers WhatsApp requests with tracker summaries.

### (a) ⚠️ IT IS A STANDALONE STATIC PAGE, NOT AN APP ROUTE — AND MUST STAY THAT WAY
Built on the `/404.html` contract: one self-contained HTML file, every style inline, ZERO app
dependencies (verified live: `document.scripts.length === 0`, no `#root`, no `/assets/`
requests). The reason is functional, not stylistic — this is a reference document that third
parties, including app reviewers, must be able to open on exactly the occasions the SPA does
not boot. Do NOT "DRY it up" against the app's stylesheet and do NOT convert it into a React
route.
IT IS THEREFORE **NOT** SUBJECT TO THE SEVEN-POINT CASE-STUDY SYNC CONTRACT. Adding it to
`CASE_STUDY_PATHS`, `App.tsx`, `SelectedWork.tsx` or `ROUTE_PREVIEWS` would be wrong: it is
not a case study, has no homepage card, and generates its own head directly in the file.
⚠️ AND IT MUST NEVER BE ADDED TO THE RULE-5 SPA REWRITE LIST. Rule 5 hands paths to
index.html / the generated `_routes/` files. This page is served in place by its own rule 6.

### (b) WHY THE STATIC ROUTE WAS CHOSEN OVER A REACT ROUTE
There is no Node runtime in this sandbox, so `tsc -b && vite build` cannot be run locally and
any `src/` change is only validatable by pushing and watching the bundle hash. A `public/`
static file has no build surface at all: it is copied verbatim into `dist/`, so the change
either deploys or does not, with no compile risk to the live site. For a page whose whole job
is to be reliably reachable, that is the right trade.

### (c) THE ROUTING — rule 6 in public/.htaccess
    RewriteRule ^job-scout-privacy$ /job-scout-privacy.html [L]
A REWRITE, not a redirect, so the address bar keeps the clean URL (verified live).
It sits after the rule-3 `-f`/`-d` guard (the extensionless clean URL is not a file, so it
falls through to here) and after the rule-4 trailing-slash 301, so `/job-scout-privacy/`
301s to the slash-less form first and never reaches rule 6 — no redirect loop.
`/job-scout-privacy.html` is a real file, so it ALSO answers 200 directly. The file carries a
self-referencing `<link rel="canonical">` to the clean URL so the two addresses cannot compete
in the index. The page is deliberately INDEXABLE (no `noindex`) — unlike /404.html, it is a
real public document that should be findable.
NOT added to `sitemap.xml`: that file is deliberately scoped to the portfolio's canonical set
(homepage + the five case studies). The privacy page is reachable, canonical and crawlable
without being advertised there. Add it only if there is a reason to.

### (d) ⚠️ COPY RULE — NO INVENTED ASSURANCES. KEEP IT THAT WAY.
The page states ONLY what is factually known about the workflow. It deliberately contains NO
retention periods, NO security guarantees ("encrypted", "secure", "protected") and NO
compliance claims (GDPR/CCPA/DPDP). It also makes no "we never sell your data" style promise,
because that was not established either. If this page is ever expanded, anything added must be
a fact about how the automation actually runs, not a reassurance.
It names Google, n8n and Meta/WhatsApp as the processors and says their own policies apply, but
does NOT deep-link them — those URLs were not verified and a wrong policy link on a privacy
page is worse than none.
Deletion contact: `editedgestudios@gmail.com` (NOT the site's rafiq.inboxx@ address — Job Scout
is a separate project). The mailto carries a prefilled subject.

### (e) ⚠️ ONE DELIBERATE DEVIATION FROM THE NO-EM-DASH RULE
The brand constraint is "NO em-dashes in any copy, anywhere." The `<title>` reads
"Job Scout — Privacy and Data Deletion" WITH an em dash, because that exact string was
specified verbatim in the request. It is confined to the `<title>` element: the visible page
copy contains zero em dashes (the h1 is "Privacy and data deletion" under a "Job Scout"
eyebrow). Changing it is a one-character edit to line 8 if the brand rule should win.

### VERIFIED LIVE (2026-09-29)
Clean URL 200 with the address bar unchanged (rewrite, not redirect); fetched successfully by
an unauthenticated non-browser client with no cookies and no bot-check interstitial, which is
the proof it opens publicly without signing in. Trailing-slash form resolves via the rule-4 301
with no loop. Canonical, title, h1 and all five h2s correct; mailto correct; 0 scripts, no
React root. Real fonts loaded, not fallbacks (Spectral 700 for headings, Hanken 400/500/600 —
Spectral 400 is absent only because nothing on the page uses that weight). No horizontal
overflow at 375px or desktop, and no element crosses the right edge (the long email address
wraps via `overflow-wrap: anywhere`). Fresh reload console clean.
SITE PRESERVED: homepage 200 and rendering; `/work/clarity-circuit` 200 with its own per-route
title; `/work/message-found` 200 with its per-route title; `/this-path-does-not-exist` still a
hard 404. Bundle hash unchanged at `index-CnSEdcar.js`, as expected for a `public/`-only commit
— the deploy signal here was the new URL going 404 -> 200, not a hash change.
DEPLOY LAG ran ~2 min, consistent with previous rounds: the first probe after the push returned
the custom 404 body. Re-check before concluding a rule is broken.
