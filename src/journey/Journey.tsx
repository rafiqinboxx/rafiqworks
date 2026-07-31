import {
  cubicBezier,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { COLD_OPEN_LINES, Q1, Q2, WORLDS, type Q2Key } from "./copy";
import HeroStage from "../components/HeroStage";

type Phase = "cold" | "q1" | "gag" | "q2" | "handoff" | "done";
type GagStage = "jolt" | "hold" | null;

const BOT = {
  greeting: "/assets/bot-greeting.webp",
  asking: "/assets/bot-asking.webp",
  asking2: "/assets/bot-asking-2.webp",
  knowing: "/assets/bot-knowing.webp",
  guide: "/assets/bot-guide.webp",
} as const;

/** One distinct pose per beat; consecutive beats never repeat a pose.
    (The gag is a sly, knowing beat, not a shocked one.) */
const POSE_BY_PHASE: Record<Phase, keyof typeof BOT> = {
  cold: "greeting",
  q1: "asking",
  gag: "knowing",
  q2: "asking2",
  handoff: "guide",
  done: "guide",
};

/** Measured content bounds of each pose PNG: the art sits differently inside
    each square canvas (visual center 34%..51% across, feet 12.8%..18.6% above
    the canvas bottom). These per-pose transforms recenter the visible robot on
    the box center (x) and drop the visible feet to the box bottom (y), so one
    seating rule lands every pose flush on the card edge with no gap. Values
    are % of box size, from scripts/dealpha.py-processed assets. */
const BOT_ALIGN: Record<keyof typeof BOT, { x: number; y: number }> = {
  greeting: { x: 3.6, y: 18.6 },
  asking: { x: 8.3, y: 14.4 },
  asking2: { x: -0.6, y: 12.8 },
  knowing: { x: 0.7, y: 13.5 },
  guide: { x: 15.9, y: 16.7 },
};

/** Where the robot perches along the card's top edge per beat, as a fraction
    of the available half-width (0 = center, +/-1 = far right/left). Clearly
    distinct spots beat to beat. */
const PERCH_BY_PHASE: Record<Phase, number> = {
  cold: 0, // center, the welcome beat
  q1: 0.95, // clearly right
  gag: 0, // head-on for the reaction
  q2: -0.95, // clearly left
  handoff: 0.35, // center-right: the guide pose points toward the exit ahead
  done: 0.35,
};

const SENS = 900; // px of wheel/swipe per unit of travel

/** MOBILE TOUCH GAIN (2026-07-23, Part B of the mobile round) — LIVE-TUNABLE.
    Touch deltas are multiplied by this on NARROW (<640px) viewports only.
    WHY: the journey maps finger movement 1:1 into the same SENS=900 divisor
    that was tuned for wheel input, and preventDefault kills native flick
    momentum with nothing synthesized in its place — so the full journey cost
    ~8,900px of literal finger dragging (~18-25 swipes; the real-device strain
    complaint). At 2.5 the journey cost ~3,560 finger-px ≈ 9 swipes — still
    reported as "slightly draggy" on the real device, so 2.5 -> 3.25
    (2026-07-23 round 2): full journey ≈ 2,725 finger-px ≈ 6-7 natural swipes.
    Wheel, keyboard, and any touch at >=640px are UNAFFECTED (gain 1). Raising
    this makes swipes travel further (fewer swipes, faster-feeling); lowering
    it is more cinematic but more work. Change ONLY this number — never SENS,
    which desktop wheel pacing shares. NOTE ON "SMOOTHNESS": gain buys fewer
    stop-start cycles, but the residual stop-dead-on-lift feel is the missing
    touchend momentum (preventDefault kills the native flick). The lever for
    that is Option B — synthesizing touchend momentum — still DEFERRED by
    decision: new physics near the release gate / question hard-lock / reverse
    boundaries. Revisit only if 3.25 still feels dead on a real flick. */
const TOUCH_GAIN = 3.25;

/** MOBILE NARRATION RESPONSE CURVE (2026-07-24 round 5 — the ghost fix that
    finally addresses the FAIL MODE, not just the symptom).

    ⚠️ FAIL MODE, STATED PLAINLY: every text layer's opacity is a PURE FUNCTION
    OF t, evaluated through the same MotionValue chain on every breakpoint. So
    if rAF stalls at any point — mid-band, mid-swipe, on a bfcache restore, in
    Low Power Mode — the user sees the narration for the CURRENT t and nothing
    else. There is no timer, no tween, and no React state that can hold a text
    layer visible after its t has passed. Nothing can freeze half-drawn.

    WHAT THIS REPLACES (round 4, reverted here): opacity was DECOUPLED from
    scroll on narrow — the <p> was pinned to 1 and a React boolean drove a
    250ms framer tween on an inner <span>. That tween is rAF-driven, so a
    stalled rAF froze the span at its last value with NO scroll-linked gate
    underneath to correct it: fail-OPEN. Measured in rendered pixels: at
    t=3.5 the Q2 card line and the "Keep going" cue both sat visible while
    their scroll math said 0. On a real iPhone the same stall on REVERSE left
    each narration you reversed past stuck on screen, accumulating.

    WHY A CURVE AT ALL: the original ghost complaint is real — on touch, one
    swipe is one spring flight that can PARK anywhere, and the desktop fade
    spends 0.2L of travel at partial opacity, so a parked reader could sit on
    a half-drawn line. The answer is NOT to leave the scroll chain, but to
    make the mobile RESPONSE steeper: same band math, same keyframes, same
    anchor points — only the output is shaped, so the partial-opacity window a
    spring can park inside shrinks from 0.2L to 0.08L (~22 finger-px at
    TOUCH_GAIN 3.25) while the transition still reads as a fade, not a cut.
    Expressed as a transform of the raw fade (itself a pure function of t) —
    never as a bypass. smoothstep keeps it C1-continuous, so there is no
    visible corner where the ramp meets the clamp.

    ⚠️ ARCHITECTURE RULE (from the round-2/3 iOS regression, still standing):
    NEVER bind a motion style to a render-time `narrow ? mvA : mvB`
    MotionValue instance swap — narrow flips false->true one render after
    mount (async matchMedia init) and a stale binding froze one world's
    narration on a real iPhone while its sibling ran. Single chain per
    element, flag read INSIDE the transform callback, always. Note the first
    paint uses narrow=false for one frame, i.e. the DESKTOP curve: that is
    still a correct function of t (fail-safe, and every raw is 0 at t=0), not
    a flash. The separate useNarrowViewport first-paint issue is NOT fixed in
    this round — see CLAUDE.md. */
const NARROW_CURVE_EDGE = 0.3;
const sharpenNarrow = (v: number) => {
  if (v <= NARROW_CURVE_EDGE) return 0;
  if (v >= 1 - NARROW_CURVE_EDGE) return 1;
  const u = (v - NARROW_CURVE_EDGE) / (1 - 2 * NARROW_CURVE_EDGE);
  return u * u * (3 - 2 * u); // smoothstep — no corner at the clamp edges
};

/* ======================== PHASE-2 SEGMENT LAYOUT =========================
   Travel begins at t=1 (questions release). Each section's SCROLL LENGTH is
   set here in travel units (1 unit = SENS px of wheel); boundaries are
   computed cumulatively, so tweaking one length re-flows everything after
   it. Tunnels and the arrival are intentionally longer than a world so the
   passage takes real scrolling to cross. */
const LEN = {
  clear: 0.35, // robot screen dissolves on plain oatmeal BEFORE the tunnel
  // grows in: prevents the env popping in behind the still-visible card
  tunnelA: 1.6, // -> Spark teaser wormhole. All three tunnels share one length
  spark: 1, //      so the only thing setting fragment speed is TUNNEL_FEEL.PACE
  tunnelB: 1.6, // -> Surge teaser wormhole
  surge: 1,
  tunnelC: 1.6, // -> Build teaser wormhole
  build: 1,
  settle: 1.4, // Build -> summit: the SCROLL-DRIVEN hero compose (no debris);
  // longer = a slower, more deliberate arrival scrub
};
const SEG = (() => {
  let at = 1;
  const next = (l: number): [number, number] => [at, (at += l)];
  return {
    clear: next(LEN.clear),
    tunnelA: next(LEN.tunnelA),
    spark: next(LEN.spark),
    tunnelB: next(LEN.tunnelB),
    surge: next(LEN.surge),
    tunnelC: next(LEN.tunnelC),
    build: next(LEN.build),
    settle: next(LEN.settle),
    end: at,
  };
})();

/* ====================== TUNNEL (wormhole) DESIGN ==========================
   A tunnel is a VISIBLE warm-light environment plus debris from the world
   being left. Environment: depth vignette (light oatmeal center, deeper
   terracotta/brown edges = a point of light ahead), faint radial motion
   streaks, and a sparse particle field, all rushing outward. Debris rides
   the same outward rush: small near center (far) -> scales up, flies off an
   edge, fades (passing the camera). Never arranged. All knobs here. */
const TUNNEL_FEEL = {
  RADIUS: { from: 4, to: 80 }, // vw: how far off-center a pass carries debris
  SCALE: { from: 0.15, to: 2.3 }, // depth illusion: far -> past-the-camera
  FADE_IN: 0.12, // first fraction of a pass spent fading in (emerging far)
  FADE_OUT: 0.78, // fraction of a pass where fade-out begins
  PASS_EASE: [0.45, 0.05, 0.85, 0.4] as [number, number, number, number], // accelerating
  // PACE = scale-growth per travel unit (the ONE global speed knob). A
  // fragment's scroll span is derived as (scaleTo - SCALE.from) / PACE, so
  // EVERY fragment looms at the same rate no matter its end scale, end
  // radius, or which tunnel it is in. Higher = faster, lower = slower.
  PACE: 3.3,
  VIGNETTE_MAX: 0.9, // tunnel intensity: depth-vignette peak opacity
  STREAK_MAX: 0.55, // tunnel intensity: motion-streak peak opacity
  STREAKS: 10, // streak count (narrow screens: 6)
  PARTICLES: 14, // particle count (narrow screens: 7)
};

/** Levitation: slow continuous buoyancy layered on every debris pass so
    fragments read as physical objects floating in space, not flat cutouts.
    Gentle by design; raise/lower the amounts here. */
const LEVITATE = {
  X: 5, // px of side-to-side drift
  Y: 8, // px of up-and-down drift
  ROT: 2.4, // degrees of slow rotation
  PERIOD: 4.6, // seconds per half-cycle (mirrored)
};

/** Debris configs. `start` is a FRACTION of the tunnel window where the pass
    begins; the pass SPAN is derived from TUNNEL_FEEL.PACE so every fragment in
    every tunnel looms at the same perceived speed (do NOT hand-set per-pass
    speed via length; use `lenMul` only for a deliberate small nudge). All
    three tunnels use the same staggered starts (0.06 / 0.33 / 0.60) for even,
    uniform pacing. angle (deg) = radial exit direction; tilt/drift = floating
    rotation across the pass; mobile:false drops it on narrow screens.
    Each tunnel teases the world AHEAD with that world's own fragments. */
// -> Spark tunnel: warm and inviting (mild tilts).
const DEBRIS_A = [
  { src: "/assets/frag-spark-books.webp", start: 0.06, angle: 205, tilt: -8, drift: -5, mobile: true },
  { src: "/assets/frag-spark-poster.webp", start: 0.33, angle: 22, tilt: 7, drift: 5, mobile: true },
  { src: "/assets/frag-spark-handshake.webp", start: 0.6, angle: 152, tilt: -6, drift: -6, mobile: true },
];
// -> Surge tunnel: kinetic (big tilts). -v2 names are cache-busted art. The
// whatsapp pass is the readable one: larger and routed near center (exits down
// through the middle, not off an edge), so "Broadcast Group" is legible. Its
// smaller scaleTo automatically gives it a shorter span at the SAME loom rate.
const DEBRIS_B = [
  { src: "/assets/frag-surge-feed.webp", start: 0.06, angle: 200, tilt: -16, drift: -9, mobile: true },
  { src: "/assets/frag-surge-views-v2.webp", start: 0.33, angle: 25, tilt: 12, drift: 9, mobile: true },
  {
    src: "/assets/frag-surge-whatsapp.webp",
    start: 0.6,
    angle: 96, // mostly downward: stays horizontally centered while passing
    tilt: 6,
    drift: 3,
    mobile: true,
    size: "min(58vw, 560px)", // larger than the default debris width
    radiusTo: 52, // passes the camera before reaching an edge
    scaleTo: 1.9,
  },
];
// -> Build tunnel: calmer (gentle tilts). These are naturally small objects,
// so they get larger sizes and center-routed trajectories (mostly vertical
// exits, shorter radius) so each pass is clearly visible instead of darting
// off a far edge. Same loom rate as every other tunnel via PACE.
const DEBRIS_C = [
  {
    src: "/assets/frag-build-notebook.webp",
    start: 0.06,
    angle: 258, // exits upward, just left of center
    tilt: -5,
    drift: -2,
    mobile: true,
    size: "min(48vw, 440px)",
    sizeNarrow: "78vw", // mobile: large enough that the notebook detail reads
    radiusTo: 50,
    scaleTo: 1.9,
  },
  {
    src: "/assets/frag-build-dashboard-v2.webp",
    start: 0.33,
    angle: 99, // exits downward, just left of center
    tilt: 4,
    drift: 2,
    mobile: true,
    size: "min(56vw, 540px)",
    sizeNarrow: "84vw", // mobile: keeps the "AI SYSTEM" title legible
    radiusTo: 52,
    scaleTo: 1.9,
  },
  {
    src: "/assets/frag-build-flowchart-v2.webp",
    start: 0.6,
    angle: 80, // exits downward, just right of center
    tilt: -3,
    drift: -1,
    mobile: true,
    size: "min(44vw, 410px)",
    sizeNarrow: "74vw", // mobile: the "WORKFLOW" title must read
    radiusTo: 50,
    scaleTo: 1.85,
  },
];
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * The two-phase entrance that plays in front of the main site.
 *
 * Phase 1 (questions): an illustrated robot host on plain oatmeal. Cold open,
 * then two hard-locked questions with a reactive handoff line. No world art.
 *
 * Phase 2 (worlds): travel-only. Spark -> Surge -> Build, one narration line
 * each, no questions. Then the summit (existing main site) takes over.
 *
 * Travel progress t: 0..1 cold open scrub, LOCKED at 1 through both questions,
 * then released to scrub 1..4 across the three worlds (one unit per world).
 */
export default function Journey({
  onComplete,
  onSkip,
}: {
  onComplete: () => void;
  /** Fired when the reader SKIPS the intro (before onComplete). App uses it to
      land the hero on its settled end state — a skipper shouldn't be dropped
      at the top of an animation. Natural completion never fires this. */
  onSkip?: () => void;
}) {
  const reduce = useReducedMotion();

  // ---- travel progress ----------------------------------------------------
  const target = useMotionValue(0);
  const spring = useSpring(target, { stiffness: 120, damping: 30, mass: 0.5 });
  const t = reduce ? target : spring;

  // ---- phase state (ref mirror so input listeners read the latest) --------
  const [phase, setPhase] = useState<Phase>("cold");
  const phaseRef = useRef<Phase>("cold");
  const setPhaseBoth = (p: Phase) => {
    phaseRef.current = p;
    setPhase(p);
  };
  if (import.meta.env.DEV) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).__journeyDebug = {
      target,
      spring,
      phase: () => phaseRef.current,
      jump: (p: Phase, gag: GagStage = null) => {
        setPhaseBoth(p);
        setGagStage(gag);
        if (p !== "cold") target.set(1);
      },
    };
  }

  const [gagStage, setGagStage] = useState<GagStage>(null);

  // How far (px) the robot may shift from center while staying fully on the
  // card's top edge. Measured from real card/robot widths so the same perch
  // fractions work at every viewport (reduced range on narrow cards).
  const cardRef = useRef<HTMLDivElement>(null);
  const botRef = useRef<HTMLDivElement>(null);
  const [shiftBudget, setShiftBudget] = useState(0);
  // useLayoutEffect (2026-07-23 round 4): measured BEFORE the browser paints,
  // so the first painted frame already has the correct perch position (a plain
  // useEffect painted one frame at budget 0 first).
  useLayoutEffect(() => {
    const measure = () => {
      if (!cardRef.current || !botRef.current) return;
      // Budget from the VISIBLE robot width (the art fills at most ~68% of its
      // box), so the box's transparent margins may overhang the card edge and
      // the far positions read clearly far while the art stays on the card.
      const cw = cardRef.current.offsetWidth;
      const bw = botRef.current.offsetWidth;
      setShiftBudget(Math.max(0, cw / 2 - bw * 0.34 - 12));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (cardRef.current) ro.observe(cardRef.current);
    return () => ro.disconnect();
  }, []);

  // Viewport-fit safety: the composition (robot + card + cue) renders at its
  // normal size by default, and only scales DOWN, proportionally and just
  // enough, when the viewport is too short for it (short laptops, high zoom).
  // Never scales up past 1. offsetHeight ignores transforms, so no feedback.
  const compRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(1);
  // useLayoutEffect (2026-07-23 round 4, the desktop "robot flashes large then
  // shrinks" fix): a plain useEffect runs AFTER first paint, so short viewports
  // painted the composition at scale 1 and then snapped it down (reproduced at
  // 1280x620: fit≈0.75, a visible 25% shrink). useLayoutEffect runs after DOM
  // layout but BEFORE paint, so the first painted frame is already scaled.
  // NOTE: this flash is invisible to layout-shift audits — `scale` is a CSS
  // transform and transforms are exempt from LS tracking; verify first-paint
  // transform state with an rAF check instead.
  useLayoutEffect(() => {
    const measure = () => {
      if (!compRef.current) return;
      const avail = window.innerHeight - 96; // headroom for skip button + breathing
      const nat = compRef.current.offsetHeight;
      setFit(nat > 0 ? Math.min(1, avail / nat) : 1);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(compRef.current!);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);
  const [handoffKey, setHandoffKey] = useState<Q2Key>("looking");
  const doneRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    setPhaseBoth("done");
    // ONE-WAY BOUNDARY (R15): the journey is never re-entered after the
    // handoff, so tear the scroll machinery down SYNCHRONOUSLY instead of
    // waiting for React to unmount us. Restoring overflow here means the very
    // next wheel event — even one arriving before the unmount commits —
    // scrolls the page natively (the input handlers also stop swallowing once
    // doneRef is set). This removes the last swallowed tick of the forward
    // handoff (the R13 "unmount listener-removal race"). The unmount cleanup
    // restores the same values again, which is harmless.
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
    onComplete();
  };

  useEffect(() => {
    const timers = timersRef.current;
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, []);
  const later = (ms: number, fn: () => void) => {
    timersRef.current.push(window.setTimeout(fn, ms));
  };

  // ---- input drive ---------------------------------------------------------
  useEffect(() => {
    // Live media query (not a captured boolean) so a rotation/resize mid-intro
    // picks the right behavior on the very next event. Shared by the touch
    // gain below and the cold->q1 flip threshold.
    const narrowMq = window.matchMedia("(max-width: 639px)");
    const drive = (deltaY: number) => {
      const p = phaseRef.current;
      // HARD LOCK during the questions; nothing moves until a choice is made.
      if (p === "q1" || p === "gag" || p === "q2" || p === "done") return;

      if (p === "cold") {
        if (reduce) {
          if (deltaY > 0) {
            target.set(1);
            setPhaseBoth("q1");
          } else {
            target.set(0);
          }
          return;
        }
        const next = clamp(target.get() + deltaY / SENS, 0, 1);
        target.set(next);
        // FIRST-CARD DEAD-BEAT FIX (2026-07-23 round 4, mobile only): the cold
        // text is fully faded by t=0.4 (coldOpacity [0,0.4]), but the flip to
        // q1 required next >= 0.999 — so t∈(0.4,1) was a BLANK-CARD dead zone.
        // At TOUCH_GAIN 3.25 the visible cold text spans only the first ~111
        // finger-px of the ~277px cold segment; a hesitant first swipe
        // (~110-270px) stranded the reader on an empty card until swipe 2
        // ("scroll 1 blanks, scroll 2 brings Q1"). On narrow, flip exactly
        // where the cold text finishes fading, so the FIRST swipe of any
        // realistic length lands Q1 directly. Desktop keeps 0.999 (wheel users
        // scroll continuously; the cold beat reads as designed).
        if (next >= (narrowMq.matches ? 0.4 : 0.999)) {
          target.set(1);
          setPhaseBoth("q1");
        }
      } else if (p === "handoff") {
        if (reduce) {
          // Step world by world between segment midpoints; the tunnels and
          // the arrival are skipped entirely (plain quick fades, no debris,
          // no tunnel environment).
          const stops = [SEG.spark[0] + 0.5, SEG.surge[0] + 0.5, SEG.build[0] + 0.5];
          const cur = target.get();
          if (deltaY > 0) {
            const ahead = stops.find((s) => cur < s - 0.01);
            if (ahead !== undefined) target.set(ahead);
            else finish();
          } else {
            const back = [...stops].reverse().find((s) => cur > s + 0.01);
            target.set(back ?? 1);
          }
          return;
        }
        // Drive the target only; the lock release is gated on the SPRING (t)
        // below, so the journey never unmounts until the hero has VISIBLY
        // finished composing (the spring lags the target during the scrub).
        const next = clamp(target.get() + deltaY / SENS, 1, SEG.end);
        target.set(next);
      }
    };

    // R15: once finish() has fired (doneRef), stop swallowing input entirely —
    // scroll is already unlocked there, so events in the brief window before
    // React unmounts us flow straight into the page (the pin). Zero swallowed
    // ticks at the forward handoff.
    const onWheel = (e: WheelEvent) => {
      if (doneRef.current) return;
      e.preventDefault();
      drive(e.deltaY);
    };
    let lastTouch: number | null = null;
    // (narrowMq is declared at the top of this effect — shared with the
    // cold->q1 flip. Touch on a >=640px viewport, e.g. iPad landscape, stays
    // 1:1, same as before.)
    const onTouchStart = (e: TouchEvent) => {
      lastTouch = e.touches[0].clientY;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (lastTouch == null || doneRef.current) return;
      e.preventDefault();
      const y = e.touches[0].clientY;
      // MOBILE ONLY: amplify the finger delta (see TOUCH_GAIN at the top).
      drive((lastTouch - y) * (narrowMq.matches ? TOUCH_GAIN : 1));
      lastTouch = y;
    };
    const onKey = (e: KeyboardEvent) => {
      if (doneRef.current) return;
      if (["ArrowDown", "PageDown", " ", "Spacebar"].includes(e.key)) {
        e.preventDefault();
        drive(reduce ? 9999 : 140);
      } else if (["ArrowUp", "PageUp"].includes(e.key)) {
        e.preventDefault();
        drive(reduce ? -9999 : -140);
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: false });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKey);
    };
  }, [reduce, target]);

  // ---- scroll-lock release, gated on the SPRING -----------------------------
  // The hero composes off `t` (the spring), which lags the scrubbed target.
  // Releasing on the target would unmount the journey mid-compose (portrait in,
  // text not yet). Instead we watch the spring and only finish once it has
  // passed the fully-composed-and-settled mark, so the whole hero (portrait +
  // text) is on screen and at rest before normal page scroll takes over.
  useEffect(() => {
    if (reduce) return; // reduced motion releases via the checkpoint logic
    const releaseAt = SEG.settle[0] + LEN.settle * HERO_COMPOSE.RELEASE;
    const unsub = t.on("change", (v) => {
      if (phaseRef.current === "handoff" && v >= releaseAt) finish();
    });
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce, t]);

  // ---- freeze the page behind the journey ----------------------------------
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prevH = html.style.overflow;
    const prevB = body.style.overflow;
    window.scrollTo(0, 0);
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    return () => {
      html.style.overflow = prevH;
      body.style.overflow = prevB;
    };
  }, []);

  // ---- choices --------------------------------------------------------------
  const answerQ1Know = () => {
    if (phaseRef.current !== "q1") return;
    setPhaseBoth("q2");
  };

  const answerQ1Scrolling = () => {
    if (phaseRef.current !== "q1") return;
    setPhaseBoth("gag");
    if (reduce) {
      setGagStage("hold");
      return;
    }
    // Brief screen-edge feint (~0.5s), then settle on the surprised robot.
    // The beat then WAITS: nothing auto-advances until the visitor clicks
    // the continue button.
    setGagStage("jolt");
    later(500, () => setGagStage("hold"));
  };

  const continueFromGag = () => {
    if (phaseRef.current !== "gag") return;
    setGagStage(null);
    setPhaseBoth("q2");
  };

  const answerQ2 = (key: Q2Key) => {
    if (phaseRef.current !== "q2") return;
    setHandoffKey(key);
    setPhaseBoth("handoff"); // releases the scroll lock; worlds await
  };

  // ---- derived visuals -------------------------------------------------------
  const coldOpacity = useTransform(t, [0, 0.4], [1, 0]);
  const coldY = useTransform(t, [0, 0.4], [0, -20]);
  const phase1Opacity = useTransform(t, [1, 1.28], [1, 0]);
  const phase1Y = useTransform(t, [1, 1.28], [0, -48]);
  const scrollCueOpacity = useTransform(t, [0, 0.12], [1, 0]);
  const keepGoingFade = useTransform(t, [1.3, 1.55], [1, 0]);

  // MOBILE ONLY (2026-07-23): fade the Skip button out as the hero ARRIVAL
  // composes. On mobile the arrival is the V1 hero whose HEADLINE sits at the
  // top of the screen — the same corner the Skip pill occupies — so a pill that
  // lives until unmount overlaps "Vision without execution..." for the whole
  // settle segment (the real-device bug). Desktop is untouched (its arrival is
  // the v2 typing frame with no text near the button; style is only applied
  // when narrow). Gone by 30% of the settle window — well before the headline
  // is legible, and long before the RELEASE point (0.495) unmounts us.
  const narrowViewport = useNarrowViewport();
  const skipFadeMobile = useTransform(
    t,
    [SEG.settle[0] + 0.08 * LEN.settle, SEG.settle[0] + 0.3 * LEN.settle],
    [1, 0]
  );
  const skipPointerEvents = useTransform(skipFadeMobile, (v) => (v < 0.5 ? "none" : "auto"));

  // SCROLL-CHAIN OPACITY (2026-07-24 round 5; see the fail-mode note at
  // sharpenNarrow). Both layers are a pure function of t on every breakpoint:
  // desktop gets the raw scrub fade, narrow gets the same fade through the
  // steeper response curve. One chain per element, narrow read INSIDE the
  // callback — no bypass, no boolean gate, no tween, nothing rAF can freeze.
  // Questions are unaffected: t is locked at 1 there, where phase1Opacity = 1.
  const phase1OpacityShaped = useTransform(phase1Opacity, (v) =>
    narrowViewport ? sharpenNarrow(v) : v
  );
  const keepGoingFadeShaped = useTransform(keepGoingFade, (v) =>
    narrowViewport ? sharpenNarrow(v) : v
  );
  // ⚠️ CURRENTLY UNUSED, AND DELIBERATELY KEPT. Its only consumer was the intro
  // handoff "Keep going" cue, removed 2026-07-27 (see the marker further down).
  // Both this and `keepGoingFade` belong to the f946740 sharpen chain that also
  // feeds the world narration and the Q2 card line, so they are NOT tidied away
  // without tracing every consumer first. The `void` below exists ONLY to
  // satisfy tsconfig's `noUnusedLocals` (the build is `tsc -b && vite build`,
  // so an unused local fails the deploy). It has no runtime effect.
  void keepGoingFadeShaped;

  const pose = POSE_BY_PHASE[phase];
  const jolting = gagStage === "jolt";

  return (
    <>
      {/* SHORT-VIEWPORT BACKDROP (X/Twitter's iOS in-app browser).
          The intro root below is `fixed inset-0`, so its box is exactly the
          fixed-position containing block the engine reports. X's in-app
          WKWebView PAINTS a region taller than that box, so a strip opened
          along the bottom and exposed the hero, which sits permanently in
          normal flow beneath us (App renders MainScroll and Journey as
          siblings). Two approaches were tried and failed/rejected:
          - box-shadow flooding oatmeal outward (5ee368c): X clips painting at
            the containing block, so the ink overflow was clipped too. That
            rules out the whole family (shadow, outline, ::before overflow) —
            anything painting OUTSIDE the element's own box is clipped.
          - a min-height floor in lvh on the root itself: growing that box also
            grows every `absolute inset-0` child, measurably re-centering the
            card (+48px at 800px tall) and dropping the `bottom-8` scroll cues
            below the fold.
          So the coverage lives on its own element with NO CHILDREN: growing its
          box shifts nothing, and the extra height is real box, not ink overflow,
          so it is not subject to the clip that killed the shadow. Sits at z-[55]
          — above the hero (no z-index) and below the intro root (z-[60]) — so it
          only ever fills a gap and never occludes the intro. Height comes from
          `.intro-backdrop` in index.css (100lvh + a 25vh overshoot, with a vh
          fallback). Rendered inside this same return, so it mounts and unmounts
          in exact lockstep with the intro and can never outlive the handoff. */}
      <div
        aria-hidden
        className="intro-backdrop pointer-events-none fixed inset-x-0 top-0 z-[55] bg-oatmeal"
      />
    <div className="fixed inset-0 z-[60] overflow-hidden bg-oatmeal">
      {/* Eject-gag jolt wraps the whole stage: edges pull in, warm dim, snap back */}
      <motion.div
        animate={
          jolting
            ? { scale: 0.9, borderRadius: 32 }
            : { scale: 1, borderRadius: 0 }
        }
        transition={{ duration: reduce ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 overflow-hidden bg-oatmeal"
      >
        {/* PHASE 2: the three worlds (travel-only), behind phase 1 */}
        {/* Three symmetrical teaser wormholes, each BEFORE its world (the
            world's own fragments fly past, then the world resolves over the
            tunnel's tail). Tunnels render under the worlds. After Build, the
            settle window is a calm fragment-free fade into the summit. */}
        {!reduce && (
          <>
            <Tunnel t={t} window={SEG.tunnelA} debris={DEBRIS_A} />
            <Tunnel t={t} window={SEG.tunnelB} debris={DEBRIS_B} />
            <Tunnel t={t} window={SEG.tunnelC} debris={DEBRIS_C} calm />
          </>
        )}
        <WorldLayer t={t} window={SEG.spark} {...WORLDS[0]} />
        <WorldLayer t={t} window={SEG.surge} {...WORLDS[1]} />
        <WorldLayer t={t} window={SEG.build} recedeInto={SEG.settle} {...WORLDS[2]} />
        {/* The arrival: the summit composes under the visitor's scroll and
            locks fully formed; finish() then swaps to the real (identical,
            at-rest) summit beneath. Calm: no tunnel, no debris. */}
        {!reduce && <HeroArrival t={t} window={SEG.settle} />}

        {/* PHASE 1: robot host + card on plain oatmeal */}
        <motion.div
          style={{
            opacity: phase1OpacityShaped,
            y: phase1Y,
            pointerEvents: phase === "handoff" || phase === "done" ? "none" : "auto",
          }}
          className="absolute inset-0 flex items-center justify-center px-6"
        >
          {/* The whole composition scales down (never up) on short viewports,
              robot and card together so the perch stays flush. The small y
              nudge optically centers it against the skip button's top weight. */}
          <motion.div
            ref={compRef}
            style={{ scale: fit, y: -10 }}
            className="flex w-full max-w-xl flex-col items-center"
          >
            {/* The robot host: perched on the card's top edge, scooting to a
                clearly different spot each beat (slides, never teleports).
                Out of the card's content flow: it overlaps the edge by a fixed
                fraction of its own size, and per-pose BOT_ALIGN transforms
                seat every pose's feet flush on the edge, no gap. The handoff
                beat scales up slightly (origin at the feet) so the robot reads
                consistently sized against its much shorter card. */}
            <motion.div
              ref={botRef}
              initial={false}
              animate={{
                x: shiftBudget * PERCH_BY_PHASE[phase],
                scale: phase === "handoff" ? 1.14 : 1,
              }}
              transition={{ duration: reduce ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: "50% 100%" }}
              className="pointer-events-none relative z-10 mb-[calc(clamp(190px,28vw,300px)*-0.13)] h-[clamp(190px,28vw,300px)] w-[clamp(190px,28vw,300px)]"
            >
              {(Object.keys(BOT) as Array<keyof typeof BOT>).map((k) => (
                <motion.img
                  key={k}
                  src={BOT[k]}
                  alt={k === pose ? "The robot host" : ""}
                  initial={false}
                  animate={{ opacity: pose === k ? 1 : 0 }}
                  transition={{ duration: reduce ? 0 : 0.35 }}
                  style={{ x: `${BOT_ALIGN[k].x}%`, y: `${BOT_ALIGN[k].y}%` }}
                  className="absolute inset-0 h-full w-full object-contain"
                  draggable={false}
                  loading="eager"
                />
              ))}
            </motion.div>

            {/* The card the robot sits on, through every phase-1 beat
                (cold open included, so the robot is always anchored).
                Symmetric padding + flex centering: the text sits centered in
                the card regardless of the robot overlapping the top edge. */}
            <motion.div
              ref={cardRef}
              initial={{ opacity: 0, y: reduce ? 0 : 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduce ? 0 : 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="flex min-h-[300px] w-full items-center justify-center rounded-3xl border border-brown/15 bg-tan/15 px-7 py-9 shadow-lift sm:min-h-[340px] sm:px-10 sm:py-10"
            >
              <div className="w-full">
              {phase === "cold" && (
                <motion.div style={{ opacity: coldOpacity, y: coldY }} className="text-center">
                  <div className="space-y-2 sm:space-y-3">
                    {COLD_OPEN_LINES.map((line, i) => (
                      <motion.p
                        key={line}
                        initial={{ opacity: 0, y: reduce ? 0 : 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: reduce ? 0 : 0.8,
                          delay: reduce ? 0 : 0.5 + i * 0.7,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="font-display text-[clamp(1.5rem,3.6vw,2.6rem)] font-medium leading-[1.08] text-ink"
                      >
                        {line}
                      </motion.p>
                    ))}
                  </div>
                </motion.div>
              )}

              {phase === "q1" && (
                <CardContent reduce={reduce} prompt={Q1.prompt}>
                  <ChoiceButton onClick={answerQ1Know}>{Q1.options.know}</ChoiceButton>
                  <ChoiceButton onClick={answerQ1Scrolling}>{Q1.options.scrolling}</ChoiceButton>
                </CardContent>
              )}

              {/* Eject gag: the line STAYS with the knowing robot until the
                  visitor clicks continue; nothing auto-advances */}
              {phase === "gag" && gagStage === "jolt" && (
                <CardContent reduce={reduce} prompt={Q1.prompt}>
                  <ChoiceButton disabled>{Q1.options.know}</ChoiceButton>
                  <ChoiceButton disabled>{Q1.options.scrolling}</ChoiceButton>
                </CardContent>
              )}
              {phase === "gag" && gagStage === "hold" && (
                <motion.div
                  initial={{ opacity: 0, y: reduce ? 0 : 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: reduce ? 0 : 0.5 }}
                >
                  <p className="text-center font-display text-[clamp(1.4rem,2.8vw,2rem)] font-medium italic leading-[1.2] text-balance text-ink">
                    {Q1.gagLine}
                  </p>
                  <div className="mt-7">
                    <ChoiceButton onClick={continueFromGag}>{Q1.gagButton}</ChoiceButton>
                  </div>
                </motion.div>
              )}

              {phase === "q2" && (
                <CardContent reduce={reduce} prompt={Q2.prompt}>
                  {(Object.keys(Q2.options) as Q2Key[]).map((k) => (
                    <ChoiceButton key={k} onClick={() => answerQ2(k)}>
                      {Q2.options[k]}
                    </ChoiceButton>
                  ))}
                </CardContent>
              )}

                {phase === "handoff" && (
                  {/* preLine: this card authors its own line breaks (see
                      Q2.handoff in copy.ts). It is the ONLY caller that opts in. */}
                  <CardLine reduce={reduce} preLine>
                    {Q2.handoff[handoffKey]}
                  </CardLine>
                )}
              </div>
            </motion.div>

            {/* Desktop scroll cue: in the composition flow, clearly separated
                below the card so it can never collide with it. Mobile keeps
                the bottom-anchored cue. */}
            <motion.div
              style={{ opacity: scrollCueOpacity }}
              className="pointer-events-none mt-10 hidden flex-col items-center gap-2 text-ink/65 sm:flex"
            >
              <span className="text-[13px] font-semibold uppercase tracking-[0.24em]">
                Scroll
              </span>
              <motion.span
                animate={reduce ? undefined : { y: [0, 6, 0] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                className="text-xl"
              >
                &darr;
              </motion.span>
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Warm dim for the eject gag (brown tint, never dark) */}
        <motion.div
          initial={false}
          animate={{ opacity: jolting ? 0.16 : 0 }}
          transition={{ duration: reduce ? 0 : 0.4 }}
          className="pointer-events-none absolute inset-0 bg-brown"
        />
      </motion.div>

      {/* Scroll cue at the cold open (mobile only; desktop uses the in-flow
          cue below the card). PROMINENCE BUMP 2 (2026-07-23 round 2 — the
          first bump, ink/55 -> ink/85 + 13px semibold + a text glyph arrow,
          was STILL too faint on the real device; a phone user given no
          visible slider needs an unmistakable "this scrolls" signal): label
          is now full ink, 14px BOLD at the site's widest eyebrow tracking,
          and the arrow is a drawn SVG chevron (28px, 2.5px stroke) — a text
          glyph can never render heavier than its font, an SVG stroke can.
          Still plain text on the page — deliberately NOT a pill, so it never
          reads as a tappable control next to the real Skip button.
          sm:hidden = desktop untouched. */}
      <motion.div
        style={{ opacity: scrollCueOpacity }}
        className="pointer-events-none absolute inset-x-0 bottom-8 flex flex-col items-center gap-2.5 text-ink sm:hidden"
      >
        {/* "Scroll down" on mobile, not "Scroll" (2026-07-24 round 6): a phone
            swipe is bidirectional and the chevron alone did not disambiguate,
            so first-load users hesitated. The desktop in-flow cue above keeps
            the shorter "Scroll" (a mouse wheel has an unambiguous default
            direction). Fits one line at 375px. */}
        <span className="text-sm font-bold uppercase tracking-[0.28em]">Scroll down</span>
        <motion.svg
          animate={reduce ? undefined : { y: [0, 7, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-7 w-7"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </motion.svg>
      </motion.div>

      {/* THE INTRO HANDOFF "Keep going" CUE WAS REMOVED HERE (2026-07-27).
          It used to render below the Q2 handoff card, gated
          `phase === "handoff" && !narrowViewport`, opacity keepGoingFadeShaped.
          It was made desktop-only in round 6 because on a phone it stacked
          directly under a card that also said "Keep scrolling". Mobile then ran
          without it and the handoff kept working — direct evidence the cue was
          never load-bearing — so it is now gone at EVERY breakpoint and the
          card itself carries the affordance instead.
          ⚠️ COUPLED CHANGE: the Q2 handoff cards gained a "Keep scrolling."
          line in the very next commit. Reverting THIS commit alone recreates
          the stacked double-prompt; reverting THAT one alone leaves the screen
          with no scroll affordance at all. Revert both or neither.
          The block was absolutely positioned (inset-x-0 bottom-8), so nothing
          else depended on it for layout or spacing. */}

      {/* Persistent skip intro.
          DESKTOP (sm:+): byte-identical to the approved build — min-h-[44px]
          pill, px-5 py-2.5 text-xs, lives until the journey unmounts.
          MOBILE (2026-07-23, two changes):
          1. SMALLER PILL — px-4 py-2 text-[11px], visually ~31px tall (it read
             oversized on a phone). The 44px TOUCH TARGET is preserved by an
             invisible before: overlay extending the hit area 8px above/below
             (before: is part of the button's hit-testing box).
          2. FADES OUT during the hero arrival via skipFadeMobile (see the
             transform above) so it can never overlap the mobile hero headline;
             pointer-events off once faded. Desktop gets NO style override.
          FOUT FIX (2026-07-23 round 2): the pill is now FIXED-WIDTH
          (w-32 = the measured 128px mobile steady width; sm:w-[9rem] = the
          measured 143.7px desktop steady width) with centered, nowrap content.
          WHY: Google Fonts loads with display=swap, so the label first paints
          in system-ui (~6px wider than Hanken at these sizes) and the auto-
          width pill visibly shrank ~6px at the swap (~1s on a cold network —
          the reported desktop flash, caught by a buffered layout-shift trace).
          With a fixed box the swap only re-centers the text inside; the
          fallback's extra ~3px per side spills harmlessly into the px padding,
          never past the pill edge. Steady-state size is unchanged on both
          breakpoints (128 / 144 vs auto 127.98 / 143.73). */}
      <motion.button
        onClick={() => {
          onSkip?.();
          finish();
        }}
        style={narrowViewport ? { opacity: skipFadeMobile, pointerEvents: skipPointerEvents } : undefined}
        className="group absolute right-5 top-5 z-[70] inline-flex w-32 items-center justify-center whitespace-nowrap rounded-full border border-oatmeal/30 bg-ink px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-oatmeal transition-colors duration-300 before:absolute before:-inset-x-2 before:-inset-y-2 before:content-[''] hover:bg-brown sm:right-8 sm:top-8 sm:min-h-[44px] sm:w-[9rem] sm:px-5 sm:py-2.5 sm:text-xs sm:before:hidden"
      >
        Skip intro
        <span className="ml-2 inline-block transition-transform duration-300 group-hover:translate-x-0.5">
          &rarr;
        </span>
      </motion.button>
    </div>
    </>
  );
}

/* -------------------------------------------------------------------------- */

/** One world scene occupying travel segment [seg, seg+1], with its narration. */
function WorldLayer({
  t,
  window: [a, b],
  src,
  alt,
  line,
  objectPosition,
  objectPositionMobile,
  recedeInto,
}: {
  t: MotionValue<number>;
  window: [number, number];
  src: string;
  alt: string;
  line: string;
  objectPosition: string;
  objectPositionMobile: string;
  /** If set (the arrival window), the world dissolves gently INTO it:
      longer fade plus a slight scale-back instead of a hard exit. */
  recedeInto?: [number, number];
}) {
  const L = b - a;
  // Fade-in starts strictly after the window begins so no world art ever
  // shows behind the phase-1 questions; it overlaps the tail of the previous
  // tunnel slightly, reading as "emerging from the passage."
  const inW: [number, number] = [a + 0.06 * L, a + 0.4 * L];
  const outW: [number, number] = recedeInto
    ? [recedeInto[0], recedeInto[0] + 0.45 * (recedeInto[1] - recedeInto[0])]
    : [b - 0.12 * L, b + 0.1 * L];

  const opacity = useTransform(t, [inW[0], inW[1], outW[0], outW[1]], [0, 1, 1, 0]);
  const scale = useTransform(
    t,
    recedeInto ? [inW[0], outW[0], outW[1]] : [inW[0], b],
    recedeInto ? [1.08, 1, 0.955] : [1.08, 1]
  );
  const lineOpacityRaw = useTransform(
    t,
    [a + 0.22 * L, a + 0.42 * L, a + 0.72 * L, a + 0.92 * L],
    [0, 1, 1, 0]
  );
  const lineY = useTransform(t, [a + 0.22 * L, a + 0.42 * L], [24, 0]);

  // Narrow portrait screens see only a slim slice of the landscape scene;
  // reframe that slice on the character's face.
  const narrow = useNarrowViewport();

  // NARRATION OPACITY = PURE FUNCTION OF t, BOTH BREAKPOINTS (2026-07-24
  // round 5). Desktop gets the raw scrub fade unchanged; narrow gets the SAME
  // fade (same band math, same keyframes) through the steeper response curve.
  // One chain, narrow read INSIDE the callback — no bypass, no boolean gate,
  // no rAF tween. FAIL MODE: if rAF stalls at any point, the line renders the
  // value for the CURRENT t and nothing else; it cannot be left on screen
  // after its band has passed. See sharpenNarrow at the top of this file.
  const lineOpacity = useTransform(lineOpacityRaw, (v) =>
    narrow ? sharpenNarrow(v) : v
  );

  // COMPOSITOR REPAINT (2026-07-24 round 8, the ghost-text fix). On iOS the
  // narration <p> is a transformed (translateY) + opacity-animated element
  // stacked on its identical siblings — WebKit promotes it to a GPU layer and
  // RETAINS its last-painted tiles when opacity reaches 0, so old text lingers
  // as a ghost the DOM says is gone (confirmed: probe reads opacity 0 while the
  // device shows the text; reproduces in Safari AND Chrome iOS, clean on other
  // phones = a device compositor artifact, not a code bug). Forcing
  // visibility:hidden the instant the rendered opacity hits ~0 makes the
  // compositor drop the layer's backing store instead of keeping stale tiles.
  // This READS the already-computed lineOpacity — it adds NO fade logic and
  // does not touch the f946740 chain / band math / sharpenNarrow. Single chain,
  // narrow read INSIDE the callback (no MotionValue instance swap). DESKTOP:
  // narrow=false -> always "visible" = the CSS default = a no-op (proven
  // unchanged). Hiding below 0.01 is imperceptible (that opacity is already
  // invisible), so a legitimate fade never pops. */
  const lineVisibility = useTransform(lineOpacity, (o) =>
    narrow && o < 0.01 ? "hidden" : "visible"
  );

  return (
    <div className="absolute inset-0">
      <motion.img
        src={src}
        alt={alt}
        style={{ opacity, scale, objectPosition: narrow ? objectPositionMobile : objectPosition }}
        className="absolute inset-0 h-full w-full object-cover will-change-transform"
        draggable={false}
        loading="eager"
      />
      {/* Warm light scrim so the narration stays legible (stronger on mobile,
          where the art sits closer behind the text) */}
      <motion.div
        style={{ opacity }}
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-oatmeal/95 via-oatmeal/70 to-transparent sm:via-oatmeal/45"
      />
      <div className="absolute inset-y-0 left-0 flex w-full items-center px-6 sm:w-[55%] sm:px-12 lg:w-[44%] lg:px-16">
        {/* MOBILE MEASURE CAP (2026-07-23): max-w-md (448px) never binds on a
            phone, so the real wrap width was the viewport — and whether a line
            wrapped became an accident of its character count: "Then, he
            reached millions." (26ch) squeaked through as ONE edge-to-edge line
            at 390pt while the other worlds wrapped to two. max-w-[9.5em]
            (~274px at the clamped 28.8px size; em-based, so identical at every
            phone width) forces the same left-aligned two-line treatment as
            desktop for ALL three lines. sm:max-w-md = desktop byte-identical. */}
        <motion.p
          style={{ opacity: lineOpacity, y: lineY, visibility: lineVisibility }}
          className="max-w-[9.5em] font-display text-[clamp(1.8rem,3.6vw,3rem)] font-medium leading-[1.12] text-balance text-ink sm:max-w-md"
        >
          {line}
        </motion.p>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* TUNNELS: a visible warm wormhole (depth vignette + radial streaks + dust)  */
/* with the departing world's debris riding the same outward rush. And the    */
/* (Build -> summit is a calm fragment-free fade via the settle window.)      */
/* All scroll-driven, GPU transforms only.                                    */
/* -------------------------------------------------------------------------- */

/** True below the sm breakpoint (shared by tunnels + world framing). */
function useNarrowViewport() {
  // SYNCHRONOUS FIRST-PAINT READ (2026-07-24 round 6). Previously this started
  // `false` and corrected in a useEffect AFTER the first paint — so on a phone
  // the very first rendered frame ran the DESKTOP branch of every narrow-gated
  // transform for one frame (a sub-second ghost-text flash on cold load before
  // the welcome card, introduced when the narration chain became a pure
  // function of t in f946740: the desktop curve briefly showed a line the
  // mobile curve would have snapped to 0). The lazy initializer reads
  // matchMedia during the first render, so `narrow` is already correct on
  // paint one — mobile AND desktop. The effect stays only to track live
  // rotation/resize across the 639px boundary. (SSR guard: window may be
  // undefined; this app is client-only, but the guard keeps it safe.)
  const [narrow, setNarrow] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 639px)").matches
  );
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const apply = () => setNarrow(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);
  return narrow;
}

/** Deterministic pseudo-random in [0, 1) from an index (stable renders). */
const prand = (i: number, salt = 1) => {
  const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

type DebrisCfg = {
  src: string;
  start: number; // fraction of the tunnel window where the pass begins
  angle: number;
  tilt: number;
  drift: number;
  mobile: boolean;
  /** Optional per-pass overrides (e.g. the readable whatsapp pass): */
  lenMul?: number; // deliberate small nudge to the PACE-derived span (default 1)
  size?: string; // css width, default "min(44vw,360px)"
  sizeNarrow?: string; // mobile-only width override (titles must stay legible)
  radiusTo?: number; // vw the pass travels off-center, default TUNNEL_FEEL.RADIUS.to
  scaleTo?: number; // end scale, default TUNNEL_FEEL.SCALE.to
};

function Tunnel({
  t,
  window: win,
  debris,
  calm = false,
}: {
  t: MotionValue<number>;
  window: [number, number];
  debris: DebrisCfg[];
  /** calm: the environment eases off toward the end (deceleration into order) */
  calm?: boolean;
}) {
  const narrow = useNarrowViewport();
  const [w0, w1] = win;
  const L = w1 - w0;

  // Tunnel environment opacity: in fast, out toward the end (earlier and
  // softer when calming into the next world).
  const envKeys = [w0, w0 + 0.15 * L, w1 - (calm ? 0.38 : 0.2) * L, w1 - 0.02 * L];
  const vignette = useTransform(t, envKeys, [
    0,
    TUNNEL_FEEL.VIGNETTE_MAX,
    TUNNEL_FEEL.VIGNETTE_MAX * (calm ? 0.45 : 0.9),
    0,
  ]);
  const streaks = useTransform(t, envKeys, [
    0,
    TUNNEL_FEEL.STREAK_MAX,
    TUNNEL_FEEL.STREAK_MAX * (calm ? 0.35 : 0.85),
    0,
  ]);

  const streakCount = narrow ? 6 : TUNNEL_FEEL.STREAKS;
  const particleCount = narrow ? 7 : TUNNEL_FEEL.PARTICLES;

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Depth vignette: light center ahead, warm deep edges */}
      <motion.div
        style={{
          opacity: vignette,
          background:
            "radial-gradient(circle at 50% 50%, rgba(237,230,217,0) 0%, rgba(237,230,217,0.25) 22%, rgba(201,168,138,0.55) 58%, rgba(138,111,92,0.62) 100%)",
        }}
        className="absolute inset-0"
      />

      {/* Radial motion streaks, sliding outward as you travel */}
      <motion.div style={{ opacity: streaks }} className="absolute inset-0">
        {Array.from({ length: streakCount }, (_, i) => (
          <Streak key={i} t={t} w0={w0} L={L} index={i} count={streakCount} />
        ))}
      </motion.div>

      {/* Particle dust drifting outward past the viewer */}
      {Array.from({ length: particleCount }, (_, i) => (
        <TunnelParticle key={i} t={t} w0={w0} L={L} index={i} calm={calm} />
      ))}

      {/* Debris of the departing world, caught in the same rush */}
      {debris
        .filter((d) => !narrow || d.mobile)
        .map((d) => (
          <Debris key={d.src} t={t} w0={w0} L={L} cfg={d} narrow={narrow} />
        ))}
    </div>
  );
}

/** One faint radial streak: a thin gradient line from near-center outward,
    sliding further out as the visitor travels. */
function Streak({
  t,
  w0,
  L,
  index,
  count,
}: {
  t: MotionValue<number>;
  w0: number;
  L: number;
  index: number;
  count: number;
}) {
  const angle = (index / count) * 360 + prand(index, 3) * 24;
  const off = 6 + prand(index, 5) * 14; // vmax: where the streak starts
  const slide = 16 + prand(index, 7) * 22; // vmax: how far it slides outward
  const sage = index % 3 === 0;
  const x = useTransform(t, [w0, w0 + L], [`${off}vmax`, `${off + slide}vmax`]);

  return (
    <div
      className="absolute left-1/2 top-1/2"
      style={{ transform: `rotate(${angle}deg)` }}
    >
      <motion.div
        style={{
          x,
          background: `linear-gradient(90deg, transparent 0%, ${
            sage ? "rgba(124,154,146,0.7)" : "rgba(201,168,138,0.8)"
          } 35%, transparent 95%)`,
        }}
        className="h-[2px] w-[46vmax] origin-left will-change-transform"
      />
    </div>
  );
}

/** A soft dust particle making one outward pass through the tunnel. */
function TunnelParticle({
  t,
  w0,
  L,
  index,
  calm,
}: {
  t: MotionValue<number>;
  w0: number;
  L: number;
  index: number;
  calm: boolean;
}) {
  const ease = cubicBezier(...TUNNEL_FEEL.PASS_EASE);
  // When calming, bias the dust toward the first 65% of the tunnel.
  const start = prand(index, 11) * (calm ? 0.5 : 0.66);
  const len = 0.3 + prand(index, 13) * 0.3;
  const s = w0 + start * L;
  const e = s + len * L;
  const angle = prand(index, 17) * 360;
  const ux = Math.cos((angle * Math.PI) / 180);
  const uy = Math.sin((angle * Math.PI) / 180);
  const size = 5 + prand(index, 19) * 9;
  const color =
    index % 3 === 0
      ? "rgba(124,154,146,0.7)"
      : index % 3 === 1
        ? "rgba(201,168,138,0.8)"
        : "rgba(138,111,92,0.55)";

  const radius = useTransform(t, [s, e], [3, 64], { ease });
  const x = useTransform(radius, (v) => `${(v * ux).toFixed(2)}vw`);
  const y = useTransform(radius, (v) => `${(v * uy).toFixed(2)}vh`);
  const scale = useTransform(t, [s, e], [0.5, 2.2], { ease });
  const opacity = useTransform(t, [s, s + 0.15 * (e - s), e - 0.2 * (e - s), e], [0, 1, 1, 0]);

  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <motion.div
        style={{ x, y, scale, opacity, width: size, height: size, background: color }}
        className="rounded-full blur-[1px] will-change-transform"
      />
    </div>
  );
}

/** One piece of debris making one pass: far (small, near center) -> past the
    camera (large, off its edge, gone). Drifts a little as it floats by. */
function Debris({
  t,
  w0,
  L,
  cfg,
  narrow = false,
}: {
  t: MotionValue<number>;
  w0: number;
  L: number;
  cfg: DebrisCfg;
  narrow?: boolean;
}) {
  const ease = cubicBezier(...TUNNEL_FEEL.PASS_EASE);
  const scaleTo = cfg.scaleTo ?? TUNNEL_FEEL.SCALE.to;
  // Span is DERIVED from the loom range and the global PACE, so every fragment
  // grows at the same perceived rate regardless of its end scale or tunnel.
  const span = ((scaleTo - TUNNEL_FEEL.SCALE.from) / TUNNEL_FEEL.PACE) * (cfg.lenMul ?? 1);
  const s = w0 + cfg.start * L;
  const e = s + span;
  const rad = (cfg.angle * Math.PI) / 180;
  const ux = Math.cos(rad);
  const uy = Math.sin(rad);

  const radius = useTransform(
    t,
    [s, e],
    [TUNNEL_FEEL.RADIUS.from, cfg.radiusTo ?? TUNNEL_FEEL.RADIUS.to],
    { ease }
  );
  const x = useTransform(radius, (v) => `${(v * ux).toFixed(2)}vw`);
  const y = useTransform(radius, (v) => `${(v * uy).toFixed(2)}vh`);
  const scale = useTransform(t, [s, e], [TUNNEL_FEEL.SCALE.from, scaleTo], { ease });
  const rotate = useTransform(t, [s, e], [cfg.tilt, cfg.tilt + cfg.drift]);
  const opacity = useTransform(
    t,
    [s, s + span * TUNNEL_FEEL.FADE_IN, s + span * TUNNEL_FEEL.FADE_OUT, e],
    [0, 1, 1, 0]
  );

  // Levitation: gentle buoyancy on an inner layer, desynced per fragment so
  // debris floats independently, layered over the scroll-driven travel above.
  const phase = prand(cfg.angle, 23);

  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <motion.div style={{ x, y, scale, rotate, opacity }} className="will-change-transform">
        <motion.img
          src={cfg.src}
          alt=""
          animate={{
            x: [-LEVITATE.X, LEVITATE.X],
            y: [-LEVITATE.Y, LEVITATE.Y],
            rotate: [-LEVITATE.ROT, LEVITATE.ROT],
          }}
          transition={{
            duration: LEVITATE.PERIOD * (0.85 + phase * 0.5),
            repeat: Infinity,
            repeatType: "mirror",
            ease: "easeInOut",
            delay: -phase * LEVITATE.PERIOD * 2,
          }}
          style={{ width: (narrow && cfg.sizeNarrow) || cfg.size || "min(44vw, 360px)" }}
          className="will-change-transform"
          draggable={false}
          loading="eager"
        />
      </motion.div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */

function CardContent({
  prompt,
  children,
  reduce,
}: {
  prompt: string;
  children: React.ReactNode;
  reduce: boolean | null;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: reduce ? 0 : 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      <p className="text-center font-display text-[clamp(1.5rem,3vw,2.2rem)] font-medium leading-[1.15] text-balance text-ink">
        {prompt}
      </p>
      <div className="mt-7 flex flex-col gap-3">{children}</div>
    </motion.div>
  );
}

/** `preLine` (OPT-IN, default false): honour explicit "\n" in the copy as hard
    line breaks instead of letting the browser choose the wrap points.
    WHY IT SWAPS RATHER THAN ADDS: `text-wrap: balance` equalises LINE LENGTHS
    and ignores sentence boundaries, which is what split "Three / worlds" and
    "Then / him" across lines on the handoff card. Balance and authored breaks
    fight each other, so the opt-in branch drops `text-balance` and takes
    `whitespace-pre-line` in its place.
    `whitespace-pre-line` was chosen over `<br>` deliberately: the copy stays a
    plain string in copy.ts (no JSX in the copy layer), AND a forced line that
    is too wide for the card STILL WRAPS normally instead of overflowing — the
    graceful degradation that matters at 320px.
    ⚠️ The default branch below is byte-identical to what shipped before, so any
    caller that does not opt in renders exactly as it always did. */
function CardLine({
  children,
  reduce,
  preLine = false,
}: {
  children: React.ReactNode;
  reduce: boolean | null;
  preLine?: boolean;
}) {
  return (
    <motion.p
      initial={{ opacity: 0, y: reduce ? 0 : 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.5 }}
      className={`text-center font-display text-[clamp(1.4rem,2.8vw,2rem)] font-medium italic leading-[1.2] ${
        preLine ? "whitespace-pre-line" : "text-balance"
      } text-ink`}
    >
      {children}
    </motion.p>
  );
}

function ChoiceButton({
  children,
  onClick,
  disabled,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="group w-full rounded-2xl border border-brown/20 bg-oatmeal/70 px-6 py-4 text-left text-base font-medium text-ink backdrop-blur transition-[border-color,background-color,transform] duration-300 hover:border-sage hover:bg-oatmeal hover:shadow-sage focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal disabled:cursor-default sm:text-lg"
    >
      <span className="inline-flex items-center gap-3">
        <span className="text-teal transition-transform duration-300 group-hover:translate-x-1">
          &rarr;
        </span>
        {children}
      </span>
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/* HERO ARRIVAL: the summit composes under the visitor's SCROLL (no timers,   */
/* no cutscene). Mirrors the real Summit's resting layout class-for-class so  */
/* the unmount swap at finish() is seamless. Compose timing knobs below.      */
/* -------------------------------------------------------------------------- */

/** The arrival maps the journey spring onto the shared <HeroStage>'s compose
    progress. `compose` is the fraction-of-settle-window over which the hero
    assembles (fully formed by compose[1]); the scroll-lock holds until the
    spring reaches `RELEASE`, then releases. Both are knobs; the lock listener
    reads RELEASE.
    R13 FIRST-ENTRY FREEZE FIX: RELEASE was 0.97 — a "settle beat" past
    compose-complete (0.9). The journey's wheel handler preventDefault()s
    everything while mounted, and the overdamped spring (slow pole ~230ms)
    crawls through that final stretch AFTER the hero already looks finished —
    so on the FIRST forward entry every scroll in that window was silently
    swallowed. R13 set RELEASE = compose[1] = 0.9.

    R17 FIRST-ENTRY FREEZE, MEASURED AND CUT FURTHER. A per-event trace of a
    real scroll-slammed journey proved there is NO lazy initialization left to
    blame (canvas painted + useScroll bound from t=2ms; the first event after
    release advanced the scrub in 33ms). The whole residual freeze was this
    spring-settling window: the user's input maxed `target` 546ms before the
    spring crawled up to RELEASE, and all 17 wheel ticks in between were
    swallowed. The spring drives the worlds too, so it cannot be retuned
    (worlds untouched) — but the RELEASE POINT can move, because the hero is
    VISUALLY DONE well before composeProgress 1:
      - every HeroStage compose transform reaches its end value by
        composeProgress 0.6 (portOpacity by .5, portComposeY by .55,
        portScale/bgScale by .6; the bg blobs are hidden under flatMeld and
        the arrival's text is pinned to 0 by the v2 context), and
      - World 3 has fully receded by t = settle[0] + 0.45*LEN.settle (its
        WorldLayer recede window), i.e. BEFORE that point.
    So releasing at composeProgress ~0.66 is pixel-identical to releasing at
    1.0 and hands control over ~320ms sooner. RELEASE 0.9 -> 0.65 (in settle-
    window fraction) = composeProgress ~0.66, comfortably past the 0.6 where
    everything has settled, and past World 3's recede. Anything below ~0.6
    WOULD visibly truncate the arrival (the portrait would pop mid-rise). */
/* R19 — BOTH-ENDS FREEZE FIX. The felt "1-2s freeze at the World-3 handoff"
   was NOT the spring crawling to release (that tail is only ~96-162ms). It was
   the sum of TWO dead scroll bands that produce no character motion, measured
   as SCROLL DISTANCE (what a reader feels), not slammed-run elapsed time:
     - DEAD LEAD-IN (~202px): compose[0] started the arrival 16% into the
       settle window, so 202px of scroll passed with the character still at
       opacity 0 (World 3 fading, nothing arriving).
     - DEAD TAIL (~144px): RELEASE sat 0.16 spring-units past the moment the
       portrait hits full opacity, so scroll stayed locked on a visually
       finished, motionless character.
   Together 346px of an 819px window = 42% dead. At a natural 200-300px/s that
   is ~1.15-1.73s of "standing still but can't scroll" — exactly the complaint.
   Prior rounds (R13 0.97->0.9, R17 0.9->0.65) only nudged the TAIL and measured
   SLAMMED runs (where the same dead distance crosses in ~1/6 the time), so the
   traces read green while the felt freeze survived.

   FIX (both ends; NO spring physics change — stiffness/damping/mass at
   useSpring untouched, so the worlds' recede is identical):
     - COMPOSE_START 0.16 -> 0.02: the character begins arriving as World 3
       starts receding, killing the lead-in. This overlaps the arrival with the
       recede more than before (a VISUAL composition change to eyeball, not a
       physics change).
     - RELEASE 0.65 -> 0.545: the scroll-lock releases the instant the portrait
       reaches full opacity (spring ~9.913), killing the tail.
   Result (measured, natural cadence): dead distance 346px -> ~30px, freeze
   ~1.15s -> ~0.1s at 300px/s.

   CALIBRATION NOTE: the two ends are NOT independent. Widening the compose
   window (lowering COMPOSE_START) makes every compose transform finish EARLIER
   in spring-space, so the perceptual-settle point moves down too and HERO_RELEASE
   must follow it. Measured with COMPOSE_START=0.02 and EASE front-loading the
   transforms: the last PERCEPTIBLE change (rise+opacity+scale, thresholds 0.5px
   / 0.002 scale / 0.01 opacity) lands at spring ~9.81 = settle-fraction ~0.47.
   HERO_RELEASE=0.495 releases at spring ~9.84 — right at perceptual settle with
   a ~20px safety margin so the portrait never pops mid-rise (the raw scale/rise
   micro-settle continues sub-threshold to ~9.92 but is imperceptible under EASE,
   and the pin's canvas frame 0 is pixel-matched, so the scroll takes over on a
   visually settled character). 0.545 (the naive "opacity-complete under the OLD
   window" value) left a 122px tail; 0.495 cuts it to ~30px.

   LIVE-TUNABLE: both are named constants; the dev server hot-reloads them, so
   the World-3/character overlap and the release point can be nudged while
   scrolling the handoff. COMPOSE_START lower = character arrives even earlier
   (more overlap with the recede); HERO_RELEASE lower = lock frees sooner (must
   stay >= perceptual settle ~0.47 or the portrait pops mid-rise on release).
   compose[1] (0.9, assembly-complete mark) is unchanged. */
const COMPOSE_START = 0.02; // R19 lead-in: fraction of settle window where the arrival begins
const HERO_RELEASE = 0.495; // R19 tail: scroll-lock releases at perceptual settle (spring ~9.84)
const HERO_COMPOSE = {
  compose: [COMPOSE_START, 0.9] as [number, number],
  RELEASE: HERO_RELEASE,
};

function HeroArrival({ t, window: win }: { t: MotionValue<number>; window: [number, number] }) {
  const [a, b] = win;
  const L = b - a;
  const reduce = useReducedMotion();

  // Drive the shared hero's assembly from the journey spring. Depth parallax
  // is held at 0 here (the "into" depth comes from the staged compose itself);
  // the page-scroll "through" parallax is the resting Summit's job, so both
  // sit at depth 0 at the handoff -> seamless.
  const composeProgress = useTransform(
    t,
    [a + HERO_COMPOSE.compose[0] * L, a + HERO_COMPOSE.compose[1] * L],
    [0, 1]
  );
  const depthZero = useMotionValue(0);

  // MOBILE ARRIVAL PLATE (2026-07-23 round 2, the World-3 bleed-through fix).
  // On narrow the arriving hero is the V1 static portrait — a TRANSPARENT
  // CUTOUT with no backing plate — while R19's compose window deliberately
  // overlaps World-3's recede. Desktop hides that overlap behind the OPAQUE
  // palette-matched v2 canvas plate; mobile had nothing, so the office scene
  // showed through/around the figure, and a parked spring froze the double
  // exposure (the real-device screenshot). FIX: an opaque oatmeal plate (with
  // the same paper-veil grade as the arrival's resting background, so the
  // covered state is identical to the post-recede state) fades in across the
  // FIRST 15% of the compose — World 3 is fully covered by composeProgress
  // 0.15, well before the portrait is substantially in (portOpacity completes
  // at 0.5). Sequence on a phone is now: world washes out to plain background,
  // THEN the character resolves, then text. Compose/RELEASE timing untouched;
  // reverse stays symmetric (reversing fades the plate back out into World 3).
  // Desktop renders NO plate (narrow-gated), so it is byte-identical.
  const narrow = useNarrowViewport();
  const plateOpacity = useTransform(composeProgress, [0, 0.15], [0, 1]);

  return (
    // ISOLATION: this hero layer is mounted (invisible) throughout the whole
    // journey, so it must never run motion or intercept clicks during the
    // intro questions/tunnels:
    //  - pointer-events-none  -> clicks pass through to the question card.
    //  - depth = 0            -> no parallax here (the "into" depth is the
    //                            staged compose itself).
    //  - breath = false       -> no ambient breath loop runs during the intro;
    //                            the hero only animates its compose-in during
    //                            the actual arrival. Ambient breath lives only
    //                            on the in-view main-site Summit.
    <div className="pointer-events-none absolute inset-0 flex items-center overflow-hidden paper-veil">
      {narrow && (
        <motion.div
          style={{ opacity: plateOpacity }}
          className="absolute inset-0 bg-oatmeal paper-veil"
        />
      )}
      <HeroStage composeProgress={composeProgress} depth={depthZero} breath={false} reduce={reduce} />
    </div>
  );
}
