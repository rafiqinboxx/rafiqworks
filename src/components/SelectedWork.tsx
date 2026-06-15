import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Reveal from "./Reveal";

/* ==========================================================================
   SECTION 3 — "Selected Work". The site's SECOND (and final) sanctioned wow.
   The wow serves the content: the visitor should FEEL the weight and range of
   the work, not just see a trick.

   DESKTOP (>= lg, motion allowed): the section PINS and the four works travel
   horizontally, one commanding the center spotlight at a time. Built entirely
   on `position: sticky` + a local useScroll over a tall wrapper, so it is fully
   self-contained: it does not touch the frozen hero/intro, shared scroll
   controllers, or global animation utilities, and the pin releases cleanly when
   the wrapper ends (no leak into later sections).

   MOBILE (< lg) and prefers-reduced-motion: NO scroll hijack. The same four
   works become a calm vertical stack, each revealed with a gentle fade/rise.

   Each work is framed as a PROBLEM SOLVED (per the positioning rule: no job
   titles, no labels), with one supporting line and one proof metric. Routes to
   a dedicated, shareable case-study page (stubs for now). Copy is PLACEHOLDER,
   sized to the real thing, and clearly flagged in the UI.
   ========================================================================== */

/* ---- Tunable pacing / feel (all in one place, easy to adjust) ------------ */
const CELL_VW = 56; // horizontal slot width per work, in vw (centered tile size)
const DWELL_VH = 80; // scroll length (vh) spent per work; raise = slower / more deliberate
const HOLD = 0.1; // half-width (in pin progress) of each work's centered DWELL; must stay below 1/(TILES-1)/2
const SIDE_SCALE = 0.2; // how much off-center works shrink (0 = none, 1 = vanish)
const SIDE_OPACITY = 0.34; // resting opacity of off-center works
const STACK_BREAKPOINT = "(max-width: 1023px)"; // below this we use the vertical stack

type Work = {
  id: string;
  route: string;
  large: boolean; // size hierarchy: the two heaviest read visually larger
  headline: string;
  support: string;
  metricValue: string;
  metricLabel: string;
};

// Order = priority = spotlight travel order = mobile stack order.
const WORKS: Work[] = [
  {
    id: "ai-diagnostic",
    route: "/work/ai-diagnostic",
    large: true,
    headline: "Nobody could see how AI was really being used at work. So I measured it.",
    support:
      "A company-wide diagnostic that turned scattered, invisible AI habits into one clear picture leaders could finally act on.",
    metricValue: "149",
    metricLabel: "people surveyed, one clear signal",
  },
  {
    id: "ipac",
    route: "/work/ipac",
    large: true,
    headline: "Move millions of people across states that share neither language nor mood.",
    support:
      "Field campaigns coordinated under pressure, where one slow decision is measured in millions of people never reached.",
    metricValue: "7 crore",
    metricLabel: "people reached organically",
  },
  {
    id: "blueprint",
    route: "/work/blueprint",
    large: false,
    headline: "Teams wanted the speed of AI without giving up their own judgment.",
    support:
      "A 54-page operating framework for putting AI to work in a high-stakes setting without losing the human call.",
    metricValue: "54",
    metricLabel: "page operating framework",
  },
  {
    id: "clarity",
    route: "/work/clarity",
    large: false,
    headline: "An idea is not a product until one person ships the whole thing alone.",
    support:
      "Built and ranked a product end to end, solo: the research, the design, the build, and the long tail of being found.",
    metricValue: "Solo",
    metricLabel: "built and ranked, end to end",
  },
];

const TILES = WORKS.length;
const SECTION_VH = TILES * DWELL_VH + 90; // total scroll height of the pinned wrapper

// Stepped mapping from pin progress (0..1) to spotlight position (0..TILES-1):
// each work HOLDS at center for a dwell band, then travels to the next. This is
// what makes it read as "one work at a time, dwelt on" rather than a smooth pan.
const ACTIVE_STOPS: number[] = [];
const ACTIVE_VALS: number[] = [];
for (let i = 0; i < TILES; i++) {
  const center = TILES === 1 ? 0 : i / (TILES - 1);
  ACTIVE_STOPS.push(Math.max(0, center - HOLD));
  ACTIVE_VALS.push(i);
  ACTIVE_STOPS.push(Math.min(1, center + HOLD));
  ACTIVE_VALS.push(i);
}

/** True when we should fall back to the calm vertical stack: small viewport OR
    reduced-motion. Keeps the heavy pinned effect strictly desktop + motion-ok. */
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
/* The work card — shared by both the spotlight and the stack.                 */
/* -------------------------------------------------------------------------- */
function TileCard({ w, variant }: { w: Work; variant: "spotlight" | "stack" }) {
  const spotlight = variant === "spotlight";
  return (
    <Link
      to={w.route}
      className={[
        "group relative flex w-full flex-col justify-between overflow-hidden rounded-[2rem]",
        "border border-brown/15 bg-gradient-to-br from-oatmeal to-tan/20 shadow-lift",
        "transition-colors duration-300 hover:border-sage focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal",
        spotlight ? "p-9 sm:p-11" : "p-7 sm:p-9",
        spotlight
          ? w.large
            ? "max-w-[680px] min-h-[470px]"
            : "max-w-[560px] min-h-[410px]"
          : "min-h-[320px]",
      ].join(" ")}
    >
      <div>
        <h3
          className={[
            "font-display font-medium leading-[1.08] text-balance text-ink",
            spotlight
              ? w.large
                ? "text-[clamp(2rem,2.6vw,2.9rem)]"
                : "text-[clamp(1.7rem,2.2vw,2.4rem)]"
              : "text-[clamp(1.7rem,6vw,2.2rem)]",
          ].join(" ")}
        >
          {w.headline}
        </h3>
        <p className="mt-5 max-w-md text-pretty text-base leading-relaxed text-ink/65 sm:text-lg">
          {w.support}
        </p>
      </div>

      <div className="mt-8 flex flex-col items-start gap-5 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
        <div>
          <div className="font-display text-5xl font-medium leading-none text-teal sm:text-6xl">
            {w.metricValue}
          </div>
          <div className="mt-2 max-w-[16rem] text-xs uppercase tracking-[0.14em] text-ink/55">
            {w.metricLabel}
          </div>
        </div>
        <span className="inline-flex items-center gap-2 whitespace-nowrap pb-1 text-sm font-medium uppercase tracking-[0.14em] text-ink/55 transition-colors duration-300 group-hover:text-teal">
          View case study
          <span className="transition-transform duration-300 group-hover:translate-x-1">&rarr;</span>
        </span>
      </div>
    </Link>
  );
}

/* -------------------------------------------------------------------------- */
/* DESKTOP — pinned horizontal spotlight.                                      */
/* -------------------------------------------------------------------------- */
function SpotlightTile({ w, i, active }: { w: Work; i: number; active: MotionValue<number> }) {
  // Distance from the spotlight center drives scale + opacity, so the centered
  // work is large and fully legible while neighbors shrink and dim to the sides.
  const scale = useTransform(active, (a) => 1 - SIDE_SCALE * Math.min(Math.abs(a - i), 1));
  const opacity = useTransform(active, (a) => {
    const d = Math.abs(a - i);
    return d >= 1 ? SIDE_OPACITY : 1 - (1 - SIDE_OPACITY) * d;
  });
  return (
    <motion.div style={{ scale, opacity }} className="will-change-transform">
      <TileCard w={w} variant="spotlight" />
    </motion.div>
  );
}

function WorkSpotlight() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  // Spotlight position: 0 = first work centered, TILES-1 = last. Stepped so each
  // work holds at center (a real moment) before travelling to the next.
  const active = useTransform(scrollYProgress, ACTIVE_STOPS, ACTIVE_VALS, { clamp: true });
  // Center the active slot: translate the track so slot `active` sits at 50vw.
  const trackX = useTransform(active, (a) => `${50 - CELL_VW * (a + 0.5)}vw`);
  // The "keep scrolling" nudge fades once the user has clearly engaged.
  const hintOpacity = useTransform(scrollYProgress, [0, 0.12], [1, 0]);

  // Lightweight index for the progress readout (dots + "n / N").
  const [idx, setIdx] = useState(0);
  useEffect(() => active.on("change", (a) => setIdx(Math.round(a))), [active]);

  return (
    <div ref={ref} style={{ height: `${SECTION_VH}vh` }} className="relative">
      <div className="sticky top-0 h-screen overflow-hidden">
        {/* Warm pool of light the centered work sits in. Static = the spotlight. */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[62vmax] w-[62vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-tan/20 blur-3xl" />

        {/* The travelling track. Only translateX is animated (GPU-friendly). */}
        <div className="absolute inset-0 flex items-center">
          <motion.div style={{ x: trackX }} className="flex items-center will-change-transform">
            {WORKS.map((w, i) => (
              <div
                key={w.id}
                style={{ width: `${CELL_VW}vw` }}
                className="flex flex-none justify-center px-4"
              >
                <SpotlightTile w={w} i={i} active={active} />
              </div>
            ))}
          </motion.div>
        </div>

        {/* Persistent frame: eyebrow + placeholder flag (left), progress (right). */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 mx-auto flex w-full max-w-7xl items-center justify-between px-6 pt-10 sm:px-10">
          <p className="flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.24em] text-teal">
            Selected Work
            <span className="rounded-full border border-brown/30 px-2.5 py-0.5 text-[10px] font-medium tracking-[0.12em] text-brown/70">
              Placeholder copy
            </span>
          </p>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              {WORKS.map((w, i) => (
                <span
                  key={w.id}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === idx ? "w-6 bg-teal" : "w-1.5 bg-brown/30"
                  }`}
                />
              ))}
            </div>
            <span className="text-sm font-medium tabular-nums text-ink/60">
              {idx + 1} / {TILES}
            </span>
          </div>
        </div>

        {/* Scroll nudge, fades after the first move. */}
        <motion.div
          style={{ opacity: hintOpacity }}
          className="pointer-events-none absolute inset-x-0 bottom-8 flex justify-center text-xs uppercase tracking-[0.2em] text-ink/45"
        >
          Scroll to move through
        </motion.div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* MOBILE / reduced-motion — calm vertical stack.                              */
/* -------------------------------------------------------------------------- */
function WorkStack() {
  return (
    <div className="mx-auto w-full max-w-3xl px-6 pb-28 pt-20 sm:px-10">
      <Reveal>
        <p className="mb-5 flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.24em] text-teal">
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
            <TileCard w={w} variant="stack" />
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
      {stack ? <WorkStack /> : <WorkSpotlight />}
    </section>
  );
}
