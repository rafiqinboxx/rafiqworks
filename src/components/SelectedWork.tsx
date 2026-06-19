import {
  cubicBezier,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Reveal from "./Reveal";

/* ==========================================================================
   SECTION 3 — "Selected Work". The site's SECOND (and final) sanctioned wow.

   Reworked from a horizontal spotlight (which mapped vertical scroll to
   sideways motion and was hard to operate) to a VERTICAL CARD STACK that you
   navigate by natural downward scroll.

   DESKTOP (>= lg, motion allowed): a BRIEF, light pin. Four wide landscape
   cards stack one over the next as you scroll: each new card rises from below
   and settles in front, while the one beneath recedes with a GENTLE scale-back
   and a subtle backward tilt. The wow is the butter-smooth stacking itself, not
   loud effects. The pin is short (a skimmer passes through in ~2s), fully
   self-contained (sticky over a local scroll range), and releases cleanly into
   the next section. It never touches the frozen hero/intro or shared scroll
   utilities.

   MOBILE (< lg) and prefers-reduced-motion: NO pin, NO stacking hijack. The
   same four cards become a calm vertical list in normal flow (image above text),
   each revealed with a gentle fade/rise.

   Copy/metrics/routes are unchanged from the previous tiles; only the layout and
   motion changed. Copy is PLACEHOLDER and clearly flagged in the UI.
   ========================================================================== */

/* ---- Tunable pacing / feel (all in one place, easy to adjust) ------------ */
// THE pacing knob: scroll distance (in vh) allotted to EACH card transition.
// Every transition gets exactly this much scroll, so 1->2, 2->3 and 3->4 are
// identical in pace. Raise it to make the whole stack slower/more deliberate.
const TRANSITION_VH = 58;
const LEAD_VH = 12; // scroll holding the first card alone before stacking begins
// Settle-before-release buffer: scroll distance the final card sits FULLY settled
// and static before the pin releases. Kept generous and SEPARATE from the per-card
// transition budget, so (a) it never eats into the last transition's share (all
// four stay identical in pace) and (b) the sticky->static release happens well
// after card 4 has stopped moving, so the two never overlap or jitter.
const END_HOLD_VH = 48;
const RISE_VH = 88; // how far BELOW (vh) an incoming card starts: large enough to be
//                     fully off-screen, so it slides up as a SOLID object (no fade)
const RECEDE_SCALE = 0.06; // how much a covered card shrinks back (subtle)
const RECEDE_TILT = 5; // deg of gentle backward tilt on a covered card
const RECEDE_LIFT = 30; // px a covered card lifts so its top peeks above the next
// Gentle ease-in-out: slow in AND out, so each card decelerates to rest and the
// next accelerates from rest. Identical curve on every transition = consistent feel.
const TRANSITION_EASE = cubicBezier(0.66, 0, 0.34, 1);
const STACK_BREAKPOINT = "(max-width: 1023px)"; // below this we use the plain vertical list

type Work = {
  id: string;
  route: string;
  headline: string;
  support: string;
  metricValue: string;
  metricLabel: string;
};

// Order = priority = stack order = mobile list order. Copy unchanged.
const WORKS: Work[] = [
  {
    id: "ai-diagnostic",
    route: "/work/ai-diagnostic",
    headline: "Nobody could see how AI was really being used at work. So I measured it.",
    support:
      "A company-wide diagnostic that turned scattered, invisible AI habits into one clear picture leaders could finally act on.",
    metricValue: "149",
    metricLabel: "people surveyed, one clear signal",
  },
  {
    id: "ipac",
    route: "/work/ipac",
    headline: "Move millions of people across states that share neither language nor mood.",
    support:
      "Field campaigns coordinated under pressure, where one slow decision is measured in millions of people never reached.",
    metricValue: "7 crore",
    metricLabel: "people reached organically",
  },
  {
    id: "blueprint",
    route: "/work/blueprint",
    headline: "Teams wanted the speed of AI without giving up their own judgment.",
    support:
      "A 54-page operating framework for putting AI to work in a high-stakes setting without losing the human call.",
    metricValue: "54",
    metricLabel: "page operating framework",
  },
  {
    id: "clarity",
    route: "/work/clarity",
    headline: "An idea is not a product until one person ships the whole thing alone.",
    support:
      "Built and ranked a product end to end, solo: the research, the design, the build, and the long tail of being found.",
    metricValue: "Solo",
    metricLabel: "built and ranked, end to end",
  },
];

const N = WORKS.length;
// Pinned scroll distance = lead + one equal transition per gap + final hold.
const PIN_VH = LEAD_VH + (N - 1) * TRANSITION_VH + END_HOLD_VH;
// The sticky element is one viewport (100vh) tall, so the wrapper must be that
// much taller than the scroll distance we actually want to pin across.
const SECTION_VH = PIN_VH + 100;

/** True when we should fall back to the calm vertical list: small viewport OR
    reduced-motion. Keeps the pin strictly desktop + motion-ok. */
function useStackMode() {
  const reduce = useReducedMotion();
  const [small, setSmall] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia(STACK_BREAKPOINT).matches : false
  );
  useEffect(() => {
    const mq = window.matchMedia(STACK_BREAKPOINT);
    const apply = () => setSmall(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);
  return Boolean(reduce) || small;
}

/* -------------------------------------------------------------------------- */
/* Warm abstract placeholder art — a TEMPORARY stand-in for the real work       */
/* visual, so we can see the card with its image side filled. Soft overlapping  */
/* shapes in the oatmeal/sage/terracotta palette; one variant per card.         */
/* -------------------------------------------------------------------------- */
type Shape =
  | { kind: "circle"; cx: number; cy: number; r: number; fill: string; o: number }
  | { kind: "rect"; x: number; y: number; w: number; h: number; rx: number; rot: number; fill: string; o: number };

const ART: { from: string; to: string; shapes: Shape[] }[] = [
  {
    from: "#F3EDE2",
    to: "#D9C3A8",
    shapes: [
      { kind: "circle", cx: 300, cy: 110, r: 150, fill: "#7C9A92", o: 0.32 },
      { kind: "rect", x: 30, y: 150, w: 190, h: 190, rx: 30, rot: -10, fill: "#8A6F5C", o: 0.22 },
      { kind: "circle", cx: 120, cy: 90, r: 70, fill: "#5E8B86", o: 0.3 },
    ],
  },
  {
    from: "#F1EEE6",
    to: "#BFD0C7",
    shapes: [
      { kind: "rect", x: 180, y: -20, w: 240, h: 240, rx: 36, rot: 14, fill: "#C9A88A", o: 0.4 },
      { kind: "circle", cx: 110, cy: 250, r: 130, fill: "#5E8B86", o: 0.3 },
      { kind: "circle", cx: 330, cy: 300, r: 90, fill: "#8A6F5C", o: 0.2 },
    ],
  },
  {
    from: "#F4ECDE",
    to: "#C9A88A",
    shapes: [
      { kind: "circle", cx: 200, cy: 160, r: 150, fill: "#7C9A92", o: 0.28 },
      { kind: "rect", x: -30, y: 40, w: 170, h: 170, rx: 26, rot: 8, fill: "#5E8B86", o: 0.26 },
      { kind: "circle", cx: 340, cy: 90, r: 80, fill: "#8A6F5C", o: 0.22 },
    ],
  },
  {
    from: "#EFEFE7",
    to: "#A9C2B9",
    shapes: [
      { kind: "rect", x: 60, y: 120, w: 280, h: 200, rx: 34, rot: -6, fill: "#C9A88A", o: 0.38 },
      { kind: "circle", cx: 300, cy: 80, r: 110, fill: "#8A6F5C", o: 0.24 },
      { kind: "circle", cx: 90, cy: 70, r: 60, fill: "#5E8B86", o: 0.3 },
    ],
  },
];

function PlaceholderArt({ i }: { i: number }) {
  const a = ART[i % ART.length];
  return (
    <svg
      viewBox="0 0 400 400"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="absolute inset-0 h-full w-full"
    >
      <defs>
        <linearGradient id={`art-${i}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={a.from} />
          <stop offset="100%" stopColor={a.to} />
        </linearGradient>
      </defs>
      <rect width="400" height="400" fill={`url(#art-${i})`} />
      {a.shapes.map((s, k) =>
        s.kind === "circle" ? (
          <circle key={k} cx={s.cx} cy={s.cy} r={s.r} fill={s.fill} opacity={s.o} />
        ) : (
          <rect
            key={k}
            x={s.x}
            y={s.y}
            width={s.w}
            height={s.h}
            rx={s.rx}
            fill={s.fill}
            opacity={s.o}
            transform={`rotate(${s.rot} ${s.x + s.w / 2} ${s.y + s.h / 2})`}
          />
        )
      )}
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* The card itself — shared by the pinned stack and the mobile list.           */
/* "wide" = landscape (image left, text right). "stacked" = image above text.  */
/* -------------------------------------------------------------------------- */
function CardFace({ w, i, variant }: { w: Work; i: number; variant: "wide" | "stacked" }) {
  const wide = variant === "wide";
  const num = String(i + 1).padStart(2, "0");
  return (
    <Link
      to={w.route}
      className={[
        "group relative flex overflow-hidden rounded-[1.8rem] border border-brown/15",
        // OPAQUE gradient is essential: stacked cards must fully cover the one
        // beneath, or the receding card bleeds through and headlines overlap.
        "bg-[linear-gradient(135deg,#F4EFE5_0%,#E8DFD0_100%)] shadow-lift",
        "transition-colors duration-300 hover:border-sage focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal",
        wide ? "h-[min(60vh,460px)] w-[min(94vw,1060px)] flex-row" : "w-full flex-col",
      ].join(" ")}
    >
      {/* IMAGE AREA — abstract placeholder art for now; real work visual later. */}
      <div
        className={[
          "relative overflow-hidden bg-tan/20",
          wide ? "h-full w-[44%] border-r border-brown/12" : "aspect-[16/10] w-full border-b border-brown/12",
        ].join(" ")}
      >
        <PlaceholderArt i={i} />
        <span className="absolute bottom-3 left-3 rounded-full bg-oatmeal/75 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-ink/55 backdrop-blur-sm">
          work visual coming later
        </span>
      </div>

      {/* TEXT SIDE */}
      <div className={["flex flex-1 flex-col justify-between", wide ? "p-8 lg:p-10" : "p-7"].join(" ")}>
        <div>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <span className="text-xs font-semibold uppercase tracking-[0.24em] text-teal">
              Selected Work / {num}
            </span>
            <span className="rounded-full border border-brown/30 px-2.5 py-0.5 text-[10px] font-medium tracking-[0.12em] text-brown/70">
              Placeholder copy
            </span>
          </div>
          <h3
            className={[
              "font-display font-medium leading-[1.08] text-balance text-ink",
              wide ? "text-[clamp(1.7rem,2.3vw,2.5rem)]" : "text-[clamp(1.6rem,6vw,2.1rem)]",
            ].join(" ")}
          >
            {w.headline}
          </h3>
          <p className="mt-4 max-w-md text-pretty text-base leading-relaxed text-ink/65">
            {w.support}
          </p>
        </div>

        <div className="mt-6 flex flex-col items-start gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
          <div>
            <div className="font-display text-4xl font-medium leading-none text-teal sm:text-5xl">
              {w.metricValue}
            </div>
            <div className="mt-2 max-w-[15rem] text-xs uppercase tracking-[0.14em] text-ink/55">
              {w.metricLabel}
            </div>
          </div>
          <span className="inline-flex items-center gap-2 whitespace-nowrap pb-1 text-sm font-medium uppercase tracking-[0.14em] text-ink/55 transition-colors duration-300 group-hover:text-teal">
            View case study
            <span className="transition-transform duration-300 group-hover:translate-x-1">&rarr;</span>
          </span>
        </div>
      </div>
    </Link>
  );
}

/* -------------------------------------------------------------------------- */
/* DESKTOP — brief light pin, butter-smooth vertical stacking.                 */
/* -------------------------------------------------------------------------- */
type Windows = { entry: (([number, number]) | null)[]; recede: (([number, number]) | null)[] };

function PinnedCard({
  w,
  i,
  p,
  windows,
}: {
  w: Work;
  i: number;
  p: MotionValue<number>;
  windows: Windows;
}) {
  const entry = windows.entry[i]; // null for the first card (already settled)
  const recede = windows.recede[i]; // null for the last card (stays in front)

  // Entry: a SOLID slide. The card starts fully off-screen below and slides up to
  // cover the one beneath. NO opacity anywhere, so every card is always opaque and
  // you never see two cards' content through each other.
  const riseY = useTransform(
    p,
    entry ?? [0, 1],
    entry ? [`${RISE_VH}vh`, "0vh"] : ["0vh", "0vh"],
    { clamp: true, ease: TRANSITION_EASE }
  );

  // Recede: when the next card rises, this one shrinks back, tilts, and lifts so
  // its top edge peeks above the incoming card (a subtle deck-stack depth cue).
  const lift = useTransform(p, recede ?? [0, 1], recede ? [0, -RECEDE_LIFT] : [0, 0], {
    clamp: true,
    ease: TRANSITION_EASE,
  });
  const scale = useTransform(p, recede ?? [0, 1], recede ? [1, 1 - RECEDE_SCALE] : [1, 1], {
    clamp: true,
    ease: TRANSITION_EASE,
  });
  const rotateX = useTransform(p, recede ?? [0, 1], recede ? [0, -RECEDE_TILT] : [0, 0], {
    clamp: true,
    ease: TRANSITION_EASE,
  });

  return (
    // Outer layer = the entry slide (vh, off-screen -> settled). Inner layer = the
    // recede (px lift + scale + tilt). Separate elements so the vh slide and the px
    // recede never fight over a single transform.
    // pointer-events-none on the full-viewport wrapper is ESSENTIAL: otherwise the
    // top card's wrapper (whose own card may be translated off-screen) covers the
    // viewport and swallows clicks meant for the settled card. The card surface
    // re-enables pointer events, so only the actual card is clickable.
    <div
      className="pointer-events-none absolute inset-0 flex items-center justify-center"
      style={{ zIndex: i }}
    >
      <motion.div style={{ y: riseY }} className="pointer-events-auto will-change-transform">
        <motion.div
          style={{ y: lift, scale, rotateX }}
          className="will-change-transform [transform-style:preserve-3d]"
        >
          <CardFace w={w} i={i} variant="wide" />
        </motion.div>
      </motion.div>
    </div>
  );
}

function WorkStackPinned() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  // Carve the pin progress into per-card windows. Card 0 starts settled; each
  // later card rises during its window while the card beneath it recedes over
  // that SAME window. Windows are sized directly from the vh budget, so EVERY
  // transition spans exactly TRANSITION_VH of scroll (identical pace), with a
  // lead beat before the first and a settled hold after the last.
  const windows = useMemo<Windows>(() => {
    const leadF = LEAD_VH / PIN_VH;
    const transF = TRANSITION_VH / PIN_VH; // equal fraction per transition
    return {
      entry: WORKS.map((_, i) =>
        i === 0 ? null : ([leadF + (i - 1) * transF, leadF + i * transF] as [number, number])
      ),
      recede: WORKS.map((_, i) =>
        i === N - 1 ? null : ([leadF + i * transF, leadF + (i + 1) * transF] as [number, number])
      ),
    };
  }, []);

  return (
    <div ref={ref} style={{ height: `${SECTION_VH}vh` }} className="relative">
      <div className="sticky top-0 h-screen overflow-hidden">
        {/* Soft static warm glow the stack rests in. */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[60vmax] w-[60vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-tan/15 blur-3xl" />

        {/* Section label, persistent through the pin. Uses the shared section
            eyebrow treatment so every section heading matches. */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 px-6 pt-10 sm:px-10">
          <div className="mx-auto flex w-full max-w-6xl items-center gap-4">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-teal">
              Selected Work
            </p>
            <span className="rounded-full border border-brown/30 px-2.5 py-0.5 text-[10px] font-medium tracking-[0.12em] text-brown/70">
              Placeholder copy
            </span>
          </div>
        </div>

        <div className="absolute inset-0 flex items-center justify-center [perspective:1400px]">
          {WORKS.map((w, i) => (
            <PinnedCard key={w.id} w={w} i={i} p={scrollYProgress} windows={windows} />
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* MOBILE / reduced-motion — calm vertical list.                               */
/* -------------------------------------------------------------------------- */
function WorkStackStatic() {
  return (
    <div className="mx-auto w-full max-w-2xl px-6 pb-28 pt-28 sm:px-10 sm:py-36">
      <Reveal>
        <p className="mb-6 flex flex-wrap items-center gap-3 text-sm font-semibold uppercase tracking-[0.24em] text-teal">
          Selected Work
          <span className="rounded-full border border-brown/30 px-2.5 py-0.5 text-[10px] font-medium tracking-[0.12em] text-brown/70">
            Placeholder copy
          </span>
        </p>
      </Reveal>
      <Reveal delay={0.05}>
        <h2 className="mb-10 font-display text-section font-medium text-balance text-ink">
          A few problems worth solving, and what shipped.
        </h2>
      </Reveal>

      <div className="flex flex-col gap-6">
        {WORKS.map((w, i) => (
          <Reveal key={w.id} delay={i * 0.05} className="h-full">
            <CardFace w={w} i={i} variant="stacked" />
          </Reveal>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
export default function SelectedWork() {
  const stack = useStackMode();
  return (
    <section id="work" className="relative bg-oatmeal">
      {stack ? <WorkStackStatic /> : <WorkStackPinned />}
    </section>
  );
}
