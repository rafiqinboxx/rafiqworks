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
const STEP_VH = 46; // scroll length (vh) the pin spends per card; SHORT = brief pin
const TAIL_VH = 34; // a settled beat after the last card lands, before release
const RISE = 120; // px a card rises from below as it enters
const RECEDE_SCALE = 0.06; // how much a covered card shrinks back (subtle)
const RECEDE_TILT = 5; // deg of gentle backward tilt on a covered card
const RECEDE_LIFT = 30; // px a covered card lifts so its top peeks above the next
const EASE = cubicBezier(0.22, 1, 0.36, 1); // butter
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
const SECTION_VH = N * STEP_VH + TAIL_VH; // total scroll height of the pinned wrapper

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
      {/* IMAGE PLACEHOLDER — real work visual lands here later. */}
      <div
        className={[
          "relative flex items-center justify-center bg-tan/20",
          wide ? "h-full w-[44%] border-r border-brown/12" : "aspect-[16/10] w-full border-b border-brown/12",
        ].join(" ")}
      >
        <div className="flex flex-col items-center gap-2 text-center">
          <span className="rounded-md border border-dashed border-brown/40 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-brown/60">
            Image placeholder
          </span>
          <span className="text-xs text-ink/35">work visual coming later</span>
        </div>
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

  // Entry: rise from below + fade in over the card's window.
  const riseY = useTransform(p, entry ?? [0, 1], entry ? [RISE, 0] : [0, 0], {
    clamp: true,
    ease: EASE,
  });
  const opacity = useTransform(
    p,
    entry ? [entry[0], entry[0] + (entry[1] - entry[0]) * 0.45] : [0, 1],
    entry ? [0, 1] : [1, 1],
    { clamp: true }
  );

  // Recede: when the next card rises, this one shrinks back, tilts, and lifts so
  // its top edge peeks above the incoming card.
  const lift = useTransform(p, recede ?? [0, 1], recede ? [0, -RECEDE_LIFT] : [0, 0], {
    clamp: true,
    ease: EASE,
  });
  const scale = useTransform(p, recede ?? [0, 1], recede ? [1, 1 - RECEDE_SCALE] : [1, 1], {
    clamp: true,
    ease: EASE,
  });
  const rotateX = useTransform(p, recede ?? [0, 1], recede ? [0, -RECEDE_TILT] : [0, 0], {
    clamp: true,
    ease: EASE,
  });

  const y = useTransform<number, number>([riseY, lift], ([a, b]) => a + b);

  return (
    <div className="absolute inset-0 flex items-center justify-center" style={{ zIndex: i }}>
      <motion.div
        style={{ y, scale, rotateX, opacity }}
        className="will-change-transform [transform-style:preserve-3d]"
      >
        <CardFace w={w} i={i} variant="wide" />
      </motion.div>
    </div>
  );
}

function WorkStackPinned() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  // Carve the pin progress into per-card windows. Card 0 starts settled; each
  // later card rises during its window while the card beneath it recedes over
  // that SAME window. A short lead lets card 0 read alone; the tail is the final
  // settled beat before release.
  const windows = useMemo<Windows>(() => {
    const lead = 0.04;
    const tail = TAIL_VH / SECTION_VH;
    const seg = (1 - lead - tail) / (N - 1);
    return {
      entry: WORKS.map((_, i) =>
        i === 0 ? null : ([lead + (i - 1) * seg, lead + i * seg] as [number, number])
      ),
      recede: WORKS.map((_, i) =>
        i === N - 1 ? null : ([lead + i * seg, lead + (i + 1) * seg] as [number, number])
      ),
    };
  }, []);

  return (
    <div ref={ref} style={{ height: `${SECTION_VH}vh` }} className="relative">
      <div className="sticky top-0 h-screen overflow-hidden">
        {/* Soft static warm glow the stack rests in. */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[60vmax] w-[60vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-tan/15 blur-3xl" />

        {/* Section label, quietly persistent through the pin. */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 mx-auto flex w-full max-w-7xl items-center gap-3 px-6 pt-10 sm:px-10">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-teal">Selected Work</p>
          <span className="rounded-full border border-brown/30 px-2.5 py-0.5 text-[10px] font-medium tracking-[0.12em] text-brown/70">
            Placeholder copy
          </span>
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
    <div className="mx-auto w-full max-w-2xl px-6 pb-28 pt-20 sm:px-10">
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
