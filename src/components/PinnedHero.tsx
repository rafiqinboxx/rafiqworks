import {
  cubicBezier,
  motion,
  useScroll,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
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
      - CHARACTER: the frame scrub (LINEAR scroll->frame; the R11 set starts
                   at the laptop close, so the clip is real motion nearly wall
                   to wall and needs no per-frame re-pacing curve). Bigger =
                   slower, more controlled motion.
      - TEXT:      the line-by-line headline reveal (bigger = slower per line).
      - SETTLE:    a completion HOLD after the last line — the resolved
                   composition simply holds and the KEEP GOING cue fades in +
                   invites onward, so the end doesn't feel like scrolling into
                   a void. Bigger = longer "you're done, continue" beat. */
const HERO_CHAR_SCROLL_VH = 540;
/** 220 -> 150 (2026-07-27): the first two lines now reveal as ONE beat, so the
    segment no longer needs room for three. Shortening it is NOT optional
    cosmetics — the text phase is FIXED length and the latch releases on scroll
    exhaustion (scrollYProgress >= 0.999), never on the last reveal landing, so
    merging beats WITHOUT this cut would just convert the freed beat into dead
    scroll and improve nothing. */
const HERO_TEXT_SCROLL_VH = 150;
/** 120 -> 70 (2026-07-27): the KEEP GOING cue used to finish halfway through
    the settle segment, leaving 60vh where nothing at all animated — the reader
    had finished the sentence and was still scrolling. The segment is trimmed
    and the cue's own end coefficient pushed later (0.5 -> 0.79 below), cutting
    that tail to ~15vh. NOT to zero: the settle is a deliberate beat of
    stillness on the resolved composition before release, and without a tail
    the pin ends on the cue still fading in. */
const HERO_SETTLE_SCROLL_VH = 70;
const HERO_PIN_SCROLL_VH = HERO_CHAR_SCROLL_VH + HERO_TEXT_SCROLL_VH + HERO_SETTLE_SCROLL_VH;
/** Progress boundary where the character scrub ends and the text+settle phase
    begins (derived from the vh segments above). */
const CHAR_END = HERO_CHAR_SCROLL_VH / HERO_PIN_SCROLL_VH;

/** ENTRY SCROLL-CUE — WELDED TO LAPTOP MOTION (R20, replaces the old
    time/progress-band fade). The cue's opacity is a pure function of the SCRUB
    FRAME INDEX, not a timer or a fixed progress fraction, so it appears and
    disappears at two specific animation beats regardless of scroll speed:

      ANCHOR A  (ENTRY_CUE_A_FRAME=0):   fully visible. The pin's first frame is
        the fully-arrived character with fingers on the laptop lid, about to
        push it closed — the first frame of laptop motion (the rise/dissolve
        happened in the journey layer, so at pin frame 0 the hero has fully
        appeared). The cue is at opacity 1 the instant the reader arrives.
      HOLD      (ENTRY_CUE_HOLD_FRAME=32): opacity stays at 1 all the way through
        the lid close AND the MAX-CLOSE POSE — the laptop never fully shuts; the
        lid reaches its most-closed angle (~11°) around frames 25-33 while the
        laptop is still held up at chest (this is the pose the user's screenshot
        pins). The cue is full through that entire hold, not fading during the
        close.
      ANCHOR B  (ENTRY_CUE_B_FRAME=40):  fully faded (0). Just AFTER max-close the
        character LOWERS the whole laptop down and out of frame (lowering starts
        ~frame 35: f35 begins dropping, f38 clearly descending, f45 at waist).
        The cue eases smoothly 1 -> 0 across HOLD->B, so it is full at the
        max-close/screenshot pose and gone as the lower gets underway. Past B it
        stays 0 for the rest (lower, turn, arm-fold, headline).

    R20 -> R21 RETUNE: R20 put B at frame 10 (lid ~half closed). That was too
    early and too brief — the cue faded DURING the close and, at fast scroll, its
    ~279px span still flashed away. The lid does not "finish" at ~25 as R20's
    comment guessed; it plateaus at a max-close (~11°) held pose (~25-33) and
    then the laptop LOWERS. Welding B to lowering-start holds the cue full through
    the whole visible close + the max-close pose, then fades in the gap before
    the lower — a far longer, readable dwell.

    WHY THE ORIGINAL (pre-R20) FAILED: `ENTRY_CUE_FADE=0.02` faded over a fixed 2%
    of pin progress (~176px) from pin progress 0 — a fixed SCROLL band, not a
    motion beat, crossed in tens of ms at any real speed, tied to no visible
    event. Welding to the lid motion locks the cue to something the reader SEES.

    Measured span after R21 (~27px/frame at a 900px viewport): frame 0->40
    ≈ 1080px of scroll (≈3.9x R20's 279px); full-opacity portion (0->32)
    ≈ 865px. LIVE-TUNABLE: lower B toward ~35 to have the cue gone exactly at
    lowering-start, or raise HOLD to keep it fuller later; A/HOLD/B are frame
    indices into the 198-frame flow set. Fade shape = the [1,1,0] keyframes
    across [A,HOLD,B] with an ease on the HOLD->B segment. */
const ENTRY_CUE_A_FRAME = 0; // fully visible: fingers on lid, first close motion
const ENTRY_CUE_HOLD_FRAME = 32; // full opacity held through the max-close pose (lid ~11°, held up)
const ENTRY_CUE_B_FRAME = 40; // fully faded: laptop lowering underway (lowering starts ~frame 35)
const _FC = SCRUB_FRAMES_1080.length - 1; // last frame index (frame pos = scrubPhase * _FC)

/** Headline reveal + the KEEP GOING cue, as windows over ONE combined
    text+settle progress (0..1 across [CHAR_END..1]). The lines resolve inside
    the TEXT sub-portion, "I do both." last; the KEEP GOING cue fades in during
    the SETTLE sub-portion, so it appears on the fully-resolved composition as
    the completion signal. The windows are computed from the vh segments, so
    changing HERO_TEXT/SETTLE_SCROLL_VH re-spaces them automatically. A
    coefficient is simply its fraction of the TEXT segment: absolute position =
    HERO_CHAR_SCROLL_VH + coefficient * HERO_TEXT_SCROLL_VH.

    TWO BEATS, NOT THREE (2026-07-27). l1 and l2 carry IDENTICAL windows, so
    "Vision without execution" and "is hallucination." rise in unison and read
    as one beat. The mid-sentence split between them was an artifact of the
    3-line wrap, not a rhetorical pause, and two of three feedback respondents
    independently flagged time-to-content.
    ⚠️ THE MARKUP IS UNCHANGED: both clip masks and both motion spans stay, so
    the locked 3-line wrap still breaks after "execution". This is a TIMING
    change only — nothing about the rendered text moved.
    THE PAUSE BEFORE l3 IS DELIBERATE AND PRESERVED: the merged beat completes
    at 0.40 and "I do both." does not begin until 0.54, a 21vh gap (the old
    l2 -> l3 gap was 15.4vh, so the turn in the sentence is now MORE separated,
    not less). Do not close it. */
const _TEXT_FRAC = HERO_TEXT_SCROLL_VH / (HERO_TEXT_SCROLL_VH + HERO_SETTLE_SCROLL_VH);
const _seg = (a: number, b: number): [number, number] => [a, b];
const _MERGED = _seg(0.06 * _TEXT_FRAC, 0.4 * _TEXT_FRAC);
const HERO_TEXT_WINDOWS = {
  l1: _MERGED,
  l2: _MERGED,
  l3: _seg(0.54 * _TEXT_FRAC, 0.92 * _TEXT_FRAC),
  // 0.5 -> 0.79 end: the cue now resolves near the end of the (shortened)
  // settle segment, so the leftover tail is ~15vh instead of 60vh.
  hint: _seg(_TEXT_FRAC + 0.12 * (1 - _TEXT_FRAC), _TEXT_FRAC + 0.79 * (1 - _TEXT_FRAC)),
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
    scroll progress dead at 0).
    `settleNow`: imperative settle signal — App flips it when the reader SKIPS
    the intro, so skipping lands on the settled end state (arms crossed, full
    text, pin released) instead of depositing the reader at the top of an
    animation. Completing the intro naturally does NOT set it.
    ONE-WAY BOUNDARY (R15): pre-completion the scrub is fully reversible DOWN
    TO frame 0, where it soft-stops (page top — reversing further simply does
    nothing). There is no reverse handoff back into the journey: the worlds
    are code-animated DOM layers, the hero is a canvas scrub, and crossing
    that system boundary costs a visible seam in either direction, so the
    journey flows forward only (decision R15; the R14 reverse handoff was
    removed). */
export default function PinnedHero({ settleNow = false }: { settleNow?: boolean }) {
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
  return <PinnedHeroDesktop settleNow={settleNow} />;
}

function PinnedHeroDesktop({ settleNow }: { settleNow?: boolean }) {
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
  if (import.meta.env.DEV) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).__pinDebug = {
      scrollYProgress,
      progress,
      wrapRect: () => wrapRef.current?.getBoundingClientRect(),
      latched: () => latchedRef.current,
    };
  }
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

  // SKIP-INTRO SETTLE: the hero is already mounted (unlatched) behind the
  // journey overlay; when the reader skips, latch it imperatively so the
  // journey unmounts onto the finished hero. Scroll is at 0 under the journey
  // (it freezes page scroll), so there is no live collapse to compensate —
  // mark skipScrollComp exactly like a refresh-restore mount.
  useEffect(() => {
    if (!settleNow || latchedRef.current) return;
    latchedRef.current = true;
    skipScrollComp.current = true;
    progress.set(1);
    rememberHeroDone();
    setLatched(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settleNow]);

  // SEQUENTIAL PHASES from the one pin progress:
  //   [0 .. CHAR_END]  -> character scrub only (text hidden), LINEAR — the
  //                       R11 frame set is real motion nearly wall to wall,
  //                       so no re-pacing curve is needed.
  //   [CHAR_END .. 1]  -> character holds the end frame; the headline resolves
  //                       in TWO beats (the first sentence, then "I do both."),
  //                       then the composition holds (settle) while KEEP GOING
  //                       fades in. HERO_TEXT_WINDOWS place the beats vs the
  //                       cue within this combined range.
  // All clamped transforms of `progress`, so the latch's snap-to-1 drives
  // every one to its exact end state.
  const scrubPhase = useTransform(progress, [0, CHAR_END], [0, 1]);
  const textPhase = useTransform(progress, [CHAR_END, 1], [0, 1]);

  // ENTRY SCROLL-CUE (R16 -> R20): prompts the reader that scrolling drives the
  // animation, in the empty left area of the laptop-holding first frame.
  // WELDED TO LAPTOP MOTION (R20): opacity is a pure function of the scrub FRAME
  // INDEX (scrubPhase * _FC), full through the fingers-on-laptop start and the
  // early lid-close, then eased to 0 by the half-closed-lid beat — see the
  // ENTRY_CUE_*_FRAME constants. No timer, no fixed progress band: the cue is
  // locked to a visible motion beat so it can't flash-vanish during a static
  // instant. Because scrubPhase = 0 at pin frame 0, the cue is at opacity 1 the
  // instant the reader arrives (the rise/dissolve happened in the journey layer
  // above; the pin's frame 0 is the fully-arrived hero). On a latched mount
  // (refresh-restore / skip-intro) progress is 1, so scrubPhase is 1 and the cue
  // is 0. Reversing back toward frame 0 pre-completion brings it back — the
  // reader is at the pre-motion beat again, prompt still true.
  const entryCueOpacity = useTransform(
    scrubPhase,
    [ENTRY_CUE_A_FRAME / _FC, ENTRY_CUE_HOLD_FRAME / _FC, ENTRY_CUE_B_FRAME / _FC],
    [1, 1, 0],
    { ease: [cubicBezier(0.4, 0, 1, 1), cubicBezier(0.4, 0, 1, 1)] }
  );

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
        // Loading placeholder = the clip's own frame so loading -> scrubbing
        // has zero pose jump: the END frame when settled (reduced motion OR a
        // latched mount: refresh-restore / skip-intro), else the first frame
        // (the close-begin pose). The old V1 static asset never renders on
        // desktop.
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
        {/* ENTRY SCROLL-CUE (R16; decoupled + enlarged R17) — pre-motion only.
            Same design language as the post-completion "KEEP GOING" cue in
            HeroStage (semibold, uppercase, wide tracking, ink/70, bouncing
            arrow, lg-only) but LARGER on desktop so it reads across the empty
            left area. Aligned to the text plane's left edge, where the
            headline later lands — long after this cue is gone.
            NO entrance animation (R17): the cue is at full opacity the moment
            the pin is live, so it covers the entry instant rather than fading
            in a beat later. Opacity is driven ONLY by scrub advance
            (entryCueOpacity), never by a timer. Never shows latched
            (progress 1); absent under reduced motion and on mobile (this
            branch is the desktop pin only). */}
        <div aria-hidden className="pointer-events-none absolute inset-0 z-10 flex items-center">
          <div className="mx-auto w-full max-w-7xl px-6 sm:px-10">
            <motion.span
              style={{ opacity: entryCueOpacity }}
              className="hidden items-center gap-4 text-base font-semibold uppercase tracking-[0.28em] text-ink/70 lg:inline-flex"
            >
              Keep scrolling
              <span className="inline-block animate-bounce text-2xl">&darr;</span>
            </motion.span>
          </div>
        </div>
      </section>
    </div>
  );
}
