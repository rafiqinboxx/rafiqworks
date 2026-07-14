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

/** THE PIN is three tunable scroll segments (all in vh). Total pin length is
    their sum; the phase boundaries are derived. Nudge any one live (HMR):
      - CHARACTER: the motion-weighted frame scrub (frames 0..167).
      - TEXT:      the line-by-line headline reveal (bigger = slower per line).
      - SETTLE:    a completion HOLD after the last line — the resolved
                   composition simply holds and the KEEP GOING cue fades in +
                   invites onward, so the end doesn't feel like scrolling into
                   a void. Bigger = longer "you're done, continue" beat. */
const HERO_CHAR_SCROLL_VH = 648;
const HERO_TEXT_SCROLL_VH = 220;
const HERO_SETTLE_SCROLL_VH = 120;
const HERO_PIN_SCROLL_VH = HERO_CHAR_SCROLL_VH + HERO_TEXT_SCROLL_VH + HERO_SETTLE_SCROLL_VH;
/** Progress boundary where the character scrub ends and the text+settle phase
    begins (derived from the vh segments above). */
const CHAR_END = HERO_CHAR_SCROLL_VH / HERO_PIN_SCROLL_VH;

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

/** Line-by-line headline reveal + the KEEP GOING cue, as windows over ONE
    combined text+settle progress (0..1 across [CHAR_END..1]). The three lines
    resolve inside the TEXT sub-portion (each its own beat, "I do both." last);
    the KEEP GOING cue fades in during the SETTLE sub-portion, so it appears on
    the fully-resolved composition as the completion signal. The windows are
    computed from the vh segments, so changing HERO_TEXT/SETTLE_SCROLL_VH
    re-spaces them automatically. TUNABLE: the 0.05..0.98 line coefficients. */
const _TEXT_FRAC = HERO_TEXT_SCROLL_VH / (HERO_TEXT_SCROLL_VH + HERO_SETTLE_SCROLL_VH);
const _seg = (a: number, b: number): [number, number] => [a, b];
const HERO_TEXT_WINDOWS = {
  l1: _seg(0.05 * _TEXT_FRAC, 0.3 * _TEXT_FRAC),
  l2: _seg(0.38 * _TEXT_FRAC, 0.63 * _TEXT_FRAC),
  l3: _seg(0.7 * _TEXT_FRAC, 0.98 * _TEXT_FRAC),
  hint: _seg(_TEXT_FRAC + 0.12 * (1 - _TEXT_FRAC), _TEXT_FRAC + 0.5 * (1 - _TEXT_FRAC)),
};
/** The clip's baked background, sampled inside the frames' feathered edges.
    The frames carry a baked alpha feather (48px left/right, 16px top), so the
    plate blends into this without a discrete boundary. */
const FLAT_BG_1080 = "#F0E9D8";

/** WARM GRADE LAYER — moved into HeroStage (const GRADE_STRENGTH there) so it
    renders inside every melded HeroStage, including the journey's HeroArrival,
    and is therefore present on the hero's very first painted frame (no
    late-appearing grade on entry). See HeroStage.tsx HERO_GRADE_BG. */

/** ONCE-PER-SESSION HERO COMPLETION — mirrors App.tsx's intro `introSeen`
    memory. When the pin LATCHES (the scrub + text sequence has resolved and the
    pin released), we mark the hero done for this tab session. A refresh then
    restores the SETTLED END STATE (final frame + full text, pin already
    released) instead of replaying the typing scrub from frame 0 — exactly as a
    refresh skips the already-seen intro. sessionStorage is per-tab and clears
    when the tab closes, so a genuinely new session plays the hero once. Wrapped
    in try/catch (storage can throw in private mode / disabled cookies). */
const HERO_DONE_KEY = "heroDone";
function heroDone() {
  try {
    return sessionStorage.getItem(HERO_DONE_KEY) === "1";
  } catch {
    return false;
  }
}
function rememberHeroDone() {
  try {
    sessionStorage.setItem(HERO_DONE_KEY, "1");
  } catch {
    /* storage unavailable — in-memory latch still holds for this load */
  }
}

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
  // If the hero already completed this session, MOUNT already-latched: the pin
  // is pre-released and the composition starts on its settled end state (final
  // frame + full text), so a refresh restores the finished hero instead of
  // replaying the typing scrub. A fresh session starts unlatched and plays.
  const initiallyLatched = heroDone();
  const [latched, setLatched] = useState(initiallyLatched);

  const { scrollYProgress } = useScroll({ target: wrapRef, offset: ["start start", "end end"] });
  // The drive signal. Mirrors scrollYProgress until the latch fires, then
  // snaps to exactly 1 and freezes forever (one-way: never rewinds). An
  // explicit MotionValue (not useTransform) so the snap-to-1 emits a change
  // event and the end state actually paints. Pre-set to 1 when mounting latched.
  const progress = useMotionValue(initiallyLatched ? 1 : 0);
  const latchedRef = useRef(initiallyLatched);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (latchedRef.current) return;
    if (v >= 0.999) {
      latchedRef.current = true;
      progress.set(1);
      rememberHeroDone(); // persist completion so a refresh restores this state
      setLatched(true);
      return;
    }
    progress.set(v);
  });
  // Collapsing the wrapper removes HERO_PIN_SCROLL_VH of page height above the
  // reader; subtract it from the scroll position in the same layout pass. SKIP
  // this on a refresh-restore mount (already latched from the start): there is
  // no live collapse to compensate, and the browser's own scroll restoration
  // must not be disturbed.
  const skipScrollComp = useRef(initiallyLatched);
  useLayoutEffect(() => {
    if (!latched) return;
    if (skipScrollComp.current) {
      skipScrollComp.current = false;
      return;
    }
    window.scrollBy(0, -(HERO_PIN_SCROLL_VH / 100) * window.innerHeight);
  }, [latched]);

  // SEQUENTIAL PHASES from the one pin progress:
  //   [0 .. CHAR_END]  -> character scrub only (text hidden),
  //   [CHAR_END .. 1]  -> character holds frame 167; the headline resolves
  //                       line-by-line, then the composition holds (settle)
  //                       while KEEP GOING fades in. HERO_TEXT_WINDOWS place
  //                       the lines vs the cue within this combined range.
  // All clamped transforms of `progress`, so the latch's snap-to-1 drives
  // every one to its exact end state.
  // Character phase, linear 0..1, then remapped through the motion curve so
  // scroll is spent on motion, not on the near-static holds (no dead zone).
  const scrubPhaseLinear = useTransform(progress, [0, CHAR_END], [0, 1]);
  const scrubPhase = useTransform(scrubPhaseLinear, CURVE_IN, CURVE_OUT);
  const textPhase = useTransform(progress, [CHAR_END, 1], [0, 1]);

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
        // Raw pin progress drives the blend's velocity gate (scrubPhase's own
        // velocity is distorted by the motion curve, so a slow scroll near the
        // curve's steep start would wrongly blend). See HeroScrub velocitySource.
        scrubVelocitySource={progress}
        // Explicit in BOTH modes so the route context (which zeroes the
        // journey arrival's text) can never suppress this hero's own reveal.
        textProgress={reduce ? one : textPhase}
        textWindows={HERO_TEXT_WINDOWS}
        scrubReducedProgress={1}
        flatMeld
        // Loading placeholder = the clip's own frame so loading -> scrubbing
        // has zero pose jump: the END frame when settled (reduced motion OR a
        // refresh-restore latched mount), else the first (typing) frame. The
        // old V1 static asset never renders on desktop.
        scrubFallbackSrc={SCRUB_FRAMES_1080[reduce || latched ? SCRUB_FRAMES_1080.length - 1 : 0]}
      />
      {/* The warm grade layer now lives INSIDE HeroStage (gated on flatMeld) so
          it is present on the hero's very first painted frame — including the
          journey arrival — instead of appearing a beat after the pin mounts. */}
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
