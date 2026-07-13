import {
  useScroll,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import Summit from "./Summit";
import HeroStage, { HeroExperimentContext, useNarrow } from "./HeroStage";
import { SCRUB_FRAMES_1080 } from "./HeroScrub";

/* ==========================================================================
   THE V2 HERO — the site's actual hero on the desktop main route.

   A scroll-pinned video scrub (the "Apple product page" technique) using the
   same pin pattern as the Selected Work card stack: a wrapper taller than the
   viewport, a sticky 100svh stage inside it, useScroll over the wrapper. The
   pin's progress drives the character scrub and then the headline reveal as
   two SEQUENTIAL phases, fully scroll-controlled. When the scrub reaches its
   final frame the wrapper's extra height is exhausted and normal scrolling
   continues into Who I Am.

   ONE-WAY LATCH: at progress ~1 the wrapper collapses to a plain 100svh
   section (no sticky range left, so the pin can never re-engage) and the
   frozen progress keeps canvas + text at the settled end state. The removed
   height is subtracted from the scroll position in the same layout pass, so
   the viewport doesn't jump. From then on the hero behaves like V1's static
   hero. (Returning to "/" from a case-study page remounts this unlatched;
   entering the pin region from below immediately latches it — the reader
   never scrubs backwards into an unresolved hero.)

   INTRO HANDOFF: App wraps the main route in <HeroV2Provider>, whose context
   reaches the HeroStage inside the journey's HeroArrival. The World-3
   dissolve therefore composes the v2 START state (typing frame, no headline,
   flat meld) and finish() unmounts into this pinned hero showing the
   identical frame — a pixel-matched seam.

   MOBILE LOCK (below 640px): the V1 static hero exactly as v1 shipped it —
   no scrub, no pin, no v2 frame assets requested. Enforced here (Summit
   branch) and in HeroStage (scrub + context forced off when narrow).

   Reduced motion: no pin, no scrub — a static hero settled on the END frame,
   text shown.
   ========================================================================== */

/** Total scroll distance the pin holds for, in vh — THE pace tuning knob.
    Raised 320 -> 450 -> 720 (+60%, weighted to the character phase). To nudge
    the pace live, change ONLY this number (higher = slower); HMR applies it. */
const HERO_PIN_SCROLL_VH = 720;
/** Sequential reveal split: [0..SPLIT] drives ONLY the character scrub,
    [SPLIT..1] holds the end frame and resolves the headline. 0.90 gives the
    character ~648vh of the pin (the +60% went here) and keeps the text phase
    crisp (~72vh, unchanged from before). */
const HERO_PHASE_SPLIT = 0.9;

/** MOTION-WEIGHTED FRAME MAPPING — kills the "scrolling but standing still"
    dead zone. The clip has low-motion stretches (the opening typing hold,
    ~frames 0-16, and the settling into the folded-arms end pose, ~frames
    134-167) that under a LINEAR map would eat as much scroll as the active
    beats. These keyframes remap the character phase's linear progress
    (CURVE_IN) to a frame fraction (CURVE_OUT) derived from the clip's MEASURED
    inter-frame-motion CDF (scripts note: mean luma diff across all 168 frames),
    so equal scroll ≈ equal MOTION: the first 10% of scroll passes frames 0-32,
    the last 10% passes frames 134-167, the middle 80% gets the real beats.
    TUNABLE: dial MOTION_WEIGHT (0 = linear/original, 1 = full motion-weighting)
    for the strength, or edit CURVE_OUT directly (must stay 0..1 and monotonic
    increasing). */
const MOTION_WEIGHT = 1;
const CURVE_IN = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1];
const CURVE_CDF = [0, 0.189, 0.306, 0.417, 0.47, 0.523, 0.614, 0.681, 0.719, 0.803, 1];
const CURVE_OUT = CURVE_IN.map((lin, i) => lin * (1 - MOTION_WEIGHT) + CURVE_CDF[i] * MOTION_WEIGHT);

/** Line-by-line headline reveal (fractions of the text phase). Separated with
    gaps so each line fully resolves before the next begins, "I do both." last,
    KEEP GOING at the very end. TUNABLE: widen/space these to taste. */
const HERO_TEXT_WINDOWS = {
  l1: [0.04, 0.26] as [number, number],
  l2: [0.34, 0.56] as [number, number],
  l3: [0.64, 0.9] as [number, number],
  hint: [0.93, 1] as [number, number],
};
/** The clip's baked background, sampled inside the frames' feathered edges.
    The frames carry a baked alpha feather (48px left/right, 16px top), so the
    plate blends into this without a discrete boundary. */
const FLAT_BG_1080 = "#F0E9D8";

/** Wraps the main route so EVERY HeroStage under it — including the one inside
    the journey's HeroArrival — renders the v2 canvas (typing frame, flat meld,
    first-frame loading placeholder) with the ARRIVAL's text pinned to 0: on
    the main site the headline belongs to the pinned hero's phase 2, after the
    intro. Explicit props (the pinned hero's own) always win over this context,
    and HeroStage neutralizes it entirely on narrow viewports (mobile lock). */
export function HeroV2Provider({ children }: { children: ReactNode }) {
  const arrivalTextOff = useMotionValue(0);
  return (
    <HeroExperimentContext.Provider
      value={{
        forceScrub: true,
        scrubSourceOverride: "1080",
        flatMeld: true,
        scrubFallbackSrc: SCRUB_FRAMES_1080[0],
        textProgress: arrivalTextOff,
      }}
    >
      {children}
    </HeroExperimentContext.Provider>
  );
}

/** The site hero. Splits on viewport: narrow = the V1 static hero (mobile
    lock), otherwise the desktop pin. The desktop half is its own component so
    it MOUNTS FRESH when the branch flips — useScroll must bind while its
    target wrapper is actually in the DOM (a late-mounting wrapper leaves the
    scroll progress dead at 0). */
export default function PinnedHero() {
  const narrow = useNarrow();
  if (narrow) {
    // MOBILE LOCK: small viewports get the V1 static hero exactly as v1
    // shipped it. Summit is the V1 resting hero; the null provider blocks
    // the route's HeroV2Provider from reaching anything inside it.
    return (
      <HeroExperimentContext.Provider value={null}>
        <Summit />
      </HeroExperimentContext.Provider>
    );
  }
  return <PinnedHeroDesktop />;
}

function PinnedHeroDesktop() {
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
  // Character phase, linear 0..1, then remapped through the motion curve so
  // scroll is spent on motion, not on the near-static holds (no dead zone).
  const scrubPhaseLinear = useTransform(progress, [0, HERO_PHASE_SPLIT], [0, 1]);
  const scrubPhase = useTransform(scrubPhaseLinear, CURVE_IN, CURVE_OUT);
  const textPhase = useTransform(progress, [HERO_PHASE_SPLIT, 1], [0, 1]);

  const composed = useMotionValue(1); // portrait fully composed from the start
  const zero = useMotionValue(0); // no depth parallax while pinned
  const one = useMotionValue(1); // reduced motion: text shown, statically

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
        // Explicit in BOTH modes so the route context (which zeroes the
        // journey arrival's text) can never suppress this hero's own reveal.
        textProgress={reduce ? one : textPhase}
        textWindows={HERO_TEXT_WINDOWS}
        scrubReducedProgress={1}
        flatMeld
        // Loading placeholder = the clip's own frame (first frame normally,
        // END frame under reduced motion) so loading -> scrubbing has zero
        // pose jump. The old V1 static asset never renders on desktop.
        scrubFallbackSrc={SCRUB_FRAMES_1080[reduce ? SCRUB_FRAMES_1080.length - 1 : 0]}
      />
      {/* HERO GRADE LAYER — matched to the WORLD scenes' finish. The worlds
          (Journey.tsx WorldLayer) wear a warm oatmeal left-heavy scrim
          `from-oatmeal/95 via-oatmeal/45 to-transparent` over their painterly
          art. This samples that SAME treatment so the hero reads as the same
          visual family at the World-3 -> hero seam: a soft warm wash on the
          LEFT (the text zone) fading clear across the character. The clear
          point is pulled leftward vs the worlds (transparent by ~62% not the
          far right) because the hero's figure sits more CENTERED than the
          worlds' right-framed character — this keeps the FROZEN skin values
          clean (the wash never sits heavy on the face). Plain linear gradient,
          NO backdrop-filter/blur; horizontal so it has no internal edge, and
          over-extended top/bottom (inset-x-0 -inset-y-[8%], section clips it)
          so no hairline at any bound. Sits below the z-10 text plane, like the
          worlds' scrim sits below their narration. GRADE TUNABLE here. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -inset-y-[8%] bg-[linear-gradient(to_right,rgb(237_230_217/0.9),rgb(237_230_217/0.28)_36%,transparent_62%)]"
      />
    </>
  );

  if (reduce) {
    // Reduced motion: no pin, no scrub — static settled hero (end frame via
    // scrubReducedProgress; text shown via the constant-1 textProgress).
    return (
      <section
        className="relative flex min-h-[100svh] items-center overflow-hidden"
        style={{ backgroundColor: FLAT_BG_1080 }}
      >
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
        {stage}
      </section>
    </div>
  );
}
