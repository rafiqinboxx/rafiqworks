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
  const scrubPhase = useTransform(progress, [0, HERO_PHASE_SPLIT], [0, 1]);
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
        scrubReducedProgress={1}
        flatMeld
        // Loading placeholder = the clip's own frame (first frame normally,
        // END frame under reduced motion) so loading -> scrubbing has zero
        // pose jump. The old V1 static asset never renders on desktop.
        scrubFallbackSrc={SCRUB_FRAMES_1080[reduce ? SCRUB_FRAMES_1080.length - 1 : 0]}
      />
      {/* FULL-STACK GRADE LAYER — V1's exact `paper-veil` treatment (the two
          soft radial tints the V1 hero paints under its content), lifted ON
          TOP of the whole stack (video canvas + flat bg + planes) as one plain
          semi-transparent gradient layer: no backdrop-filter/blur, nothing
          that can catch an internal edge. Oversized 10% beyond every stacked
          bound (the section's overflow-hidden clips it) so the layer's own
          edges can never land inside the composition. Sits below the z-10
          text plane, exactly where V1's text sits relative to the veil. */}
      <div aria-hidden className="paper-veil pointer-events-none absolute -inset-[10%]" />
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
