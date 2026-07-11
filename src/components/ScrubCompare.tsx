import {
  useScroll,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { useLayoutEffect, useRef, useState } from "react";
import Summit from "./Summit";
import HeroStage, { type ScrubSource } from "./HeroStage";
import { SCRUB_FRAMES_1080 } from "./HeroScrub";
// /full flow preview only — composes the EXISTING intro + sections, edits none.
import Journey from "../journey/Journey";
import WhoIAm from "./WhoIAm";
import SelectedWork from "./SelectedWork";
import Thesis from "./Thesis";
import HowIWork from "./HowIWork";
import KindWords from "./KindWords";
import WritingThinking from "./WritingThinking";
import Contact from "./Contact";

/* ==========================================================================
   EXPERIMENT ROUTES — DELETE BEFORE ANY MERGE.

   Dev-only pages for judging the two REAL clip renders inside the actual hero
   composition (text plane + scrub canvas, exactly as the main site renders
   them). Wired in App.tsx as /720, /1080 and /compare. They are additive: the
   main route "/" is untouched and still follows the USE_SCRUB / SCRUB_SOURCE
   flags in HeroStage.tsx (default = static hero).

   /720 and /1080 render the full hero forced to that frame source, plus scroll
   room below so the whole scrub range is reachable. /compare renders both side
   by side in one viewport; the two Summits sit in the same scroll flow, so the
   single page scroll drives both depth MotionValues identically = frame-synced
   scrubbing for free.
   ========================================================================== */

/** Corner badge so screenshots/tabs are unambiguous about which render shows. */
function Label({ text }: { text: string }) {
  return (
    <div className="pointer-events-none absolute left-4 top-4 z-20 rounded-full bg-ink px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] text-oatmeal">
      {text}
    </div>
  );
}

/** Spacer below the hero so the page can scroll through the full scrub range
    (the hero maps its own height of scroll to frames 0..N). */
function ScrollRoom() {
  return (
    <div className="flex h-[120vh] items-start justify-center bg-oatmeal pt-24">
      <p className="text-sm uppercase tracking-[0.2em] text-ink/40">
        Scroll room — scrub runs while the hero leaves the viewport
      </p>
    </div>
  );
}

export function ScrubPreview({ source }: { source: ScrubSource }) {
  return (
    <main className="bg-oatmeal">
      <div className="relative">
        <Label text={`Source: ${source}`} />
        <Summit forceScrub scrubSourceOverride={source} />
      </div>
      <ScrollRoom />
    </main>
  );
}

/* --------------------------------------------------------------------------
   /1080 v2 — PINNED HERO (EXPERIMENT — DELETE BEFORE ANY MERGE).

   Same pin pattern as the Selected Work card stack: a wrapper taller than the
   viewport, a sticky 100svh stage inside it, and useScroll over the wrapper.
   The pin's progress (0..1) drives BOTH the scrub frames (scrubProgress) and
   the headline reveals (textProgress) — fully scroll-controlled. When the
   scrub reaches the final frame the wrapper's extra height is exhausted and
   normal scrolling continues.

   ONE-WAY LATCH: at progress ~1 we latch — the wrapper collapses to a plain
   100svh section (no sticky range left, so the pin can never re-engage) and
   the frozen progress keeps text + canvas at the settled end state. The
   removed wrapper height is subtracted from the scroll position in the same
   layout pass, so the viewport doesn't jump.

   Flat-bg meld: the whole route paints FLAT_BG_1080 (sampled from the clip's
   baked background) and HeroStage gets flatMeld (no gradient blobs, no canvas
   mask/shadow), so the opaque video rectangle is invisible against the page.

   Reduced motion: no pin, no scrub — a static hero settled on the END frame.
   -------------------------------------------------------------------------- */

/** Total scroll distance the pin holds for, in vh. Tuned SHORT so the whole
    sequence (character + text) completes in ~4-6s of natural scrolling. */
const HERO_PIN_SCROLL_VH = 160;
/** Sequential reveal split: the first fraction of pin progress drives ONLY the
    character scrub (first frame -> settled); the remainder drives ONLY the
    headline reveal, with the character holding the end frame. */
const HERO_PHASE_SPLIT = 0.65;
/** The clip's baked background, sampled from the frame edges (frames 000/034/
    067, corners + edge strips all within ±2 levels). NOT site oatmeal #EDE6D9:
    the real baked value after the v3 (0.10/-0.17) color pass. */
const FLAT_BG_1080 = "#E9E3D2";

/** The pinned hero itself, embeddable (no <main>, no scroll room) so /full can
    drop it into the real site flow in place of Summit. */
export function PinnedHeroCore({ label }: { label?: string }) {
  const reduce = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [latched, setLatched] = useState(false);

  const { scrollYProgress } = useScroll({ target: wrapRef, offset: ["start start", "end end"] });
  // The drive signal. Mirrors scrollYProgress until the latch fires, then
  // snaps to exactly 1 and freezes forever (one-way: never rewinds). An
  // explicit MotionValue (not useTransform) so the snap-to-1 emits a change
  // event and the end state actually paints.
  const progress = useMotionValue(0);
  const latchedRef = useRef(false);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (latchedRef.current) return;
    if (v >= 0.999) {
      latchedRef.current = true;
      progress.set(1);
      setLatched(true);
      return;
    }
    progress.set(v);
  });
  // Collapsing the wrapper removes HERO_PIN_SCROLL_VH of page height above the
  // reader; subtract it from the scroll position in the same layout pass.
  useLayoutEffect(() => {
    if (latched) window.scrollBy(0, -(HERO_PIN_SCROLL_VH / 100) * window.innerHeight);
  }, [latched]);

  // SEQUENTIAL PHASES from the one pin progress:
  //   phase 1 [0 .. SPLIT]  -> character scrub only (text hidden),
  //   phase 2 [SPLIT .. 1]  -> character holds the end frame, headline resolves.
  // Both are clamped transforms of `progress`, so the latch's snap-to-1 drives
  // both to their exact end states.
  const scrubPhase = useTransform(progress, [0, HERO_PHASE_SPLIT], [0, 1]);
  const textPhase = useTransform(progress, [HERO_PHASE_SPLIT, 1], [0, 1]);

  const composed = useMotionValue(1); // portrait fully composed from the start
  const zero = useMotionValue(0); // no depth parallax while pinned

  const stage = (
    <>
      <HeroStage
        composeProgress={composed}
        depth={zero}
        breath={false}
        reduce={reduce}
        forceScrub
        scrubSourceOverride="1080"
        scrubProgress={scrubPhase}
        textProgress={reduce ? undefined : textPhase}
        scrubReducedProgress={1}
        flatMeld
        // Loading placeholder = the clip's own frame (first frame normally,
        // END frame under reduced motion) so loading -> scrubbing has zero
        // pose jump. Never the old V1 static asset on this route.
        scrubFallbackSrc={SCRUB_FRAMES_1080[reduce ? SCRUB_FRAMES_1080.length - 1 : 0]}
      />
      {/* UNIFYING ATMOSPHERE — V1's exact `paper-veil` treatment (the two soft
          radial tints the main hero paints under its content), lifted ON TOP of
          the video canvas + flat bg as one layer so the clip inherits the same
          grade as V1's illustration. Sits below the text plane (z-10), exactly
          where V1's text sits relative to the veil. */}
      <div aria-hidden className="paper-veil pointer-events-none absolute inset-0" />
    </>
  );

  if (reduce) {
    // Reduced motion: no pin, no scrub — static settled hero (end frame via
    // scrubReducedProgress; text shown instantly via composeProgress=1).
    return (
      <section
        className="relative flex min-h-[100svh] items-center overflow-hidden"
        style={{ backgroundColor: FLAT_BG_1080 }}
      >
        {label ? <Label text={label} /> : null}
        {stage}
      </section>
    );
  }

  return (
    <div
      ref={wrapRef}
      className="relative"
      style={{ height: latched ? "100svh" : `${100 + HERO_PIN_SCROLL_VH}svh` }}
    >
      <section
        className="sticky top-0 flex h-[100svh] items-center overflow-hidden"
        style={{ backgroundColor: FLAT_BG_1080 }}
      >
        {label ? <Label text={label} /> : null}
        {stage}
      </section>
    </div>
  );
}

export function PinnedHero1080() {
  return (
    <main style={{ backgroundColor: FLAT_BG_1080 }}>
      <PinnedHeroCore label="1080 v2 (pinned)" />
      <ScrollRoom />
    </main>
  );
}

/* --------------------------------------------------------------------------
   /full — FULL-FLOW PREVIEW (EXPERIMENT — DELETE BEFORE ANY MERGE).

   The complete site flow (robot intro + journey + worlds + all sections) with
   the v2 pinned hero COMPOSED in place of the static Summit, so the
   intro->hero seam can be judged end-to-end. Pure composition: the Journey
   component is mounted exactly as App.tsx mounts it and is NOT modified. The
   intro plays on every visit to /full (no session memory) so the seam can be
   re-tested with a plain reload.
   -------------------------------------------------------------------------- */
export function FullFlowPreview() {
  const [journeyDone, setJourneyDone] = useState(false);
  return (
    <>
      <main>
        <PinnedHeroCore />
        <WhoIAm />
        <SelectedWork />
        <Thesis />
        <HowIWork />
        <KindWords />
        <WritingThinking />
        <Contact />
      </main>
      {!journeyDone && <Journey onComplete={() => setJourneyDone(true)} />}
    </>
  );
}

export function ScrubCompareSideBySide() {
  return (
    <main className="bg-oatmeal">
      <div className="flex">
        <div className="relative w-1/2 overflow-hidden border-r border-ink/10">
          <Label text="720 Seedance" />
          <Summit forceScrub scrubSourceOverride="720" />
        </div>
        <div className="relative w-1/2 overflow-hidden">
          <Label text="1080 VAN (corrected)" />
          <Summit forceScrub scrubSourceOverride="1080" />
        </div>
      </div>
      <ScrollRoom />
    </main>
  );
}
