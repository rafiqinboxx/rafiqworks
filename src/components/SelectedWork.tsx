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
import { ASSETS } from "../lib/site";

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
  proof: string;
  image: string;
  alt: string;
  /** object-position for the cover-fit image. Defaults to "center". */
  imagePosition?: string;
  /** Landscape export for image-above-text cards, including reduced motion. */
  stackedImage?: string;
};

// Order = priority = stack order = mobile list order. AI-first.
const WORKS: Work[] = [
  {
    id: "sprigsy",
    route: "/work/sprigsy",
    headline: "I wanted health to feel simpler. That became Sprigsy.",
    support: "Sprigsy brings everyday questions, food checks and guided routines into one private iPhone MVP.",
    proof: "From idea to working app",
    image: "/assets/work-sprigsy-desktop-v2.webp",
    stackedImage: "/assets/work-sprigsy-mobile-v2.webp",
    alt: "Sprigsy Home on a phone with the line Your everyday wellness companion",
  },
  {
    id: "junction",
    route: "/work/junction",
    headline: "I built Junction to bring my conversations, daily tasks and tools together.",
    support: "ChatGPT conversations become tasks and projects in one dashboard, connected to Gmail, Google Calendar and WhatsApp.",
    proof: "Open-source personal workspace",
    image: "/assets/junction/cover.webp",
    stackedImage: "/assets/junction/cover-wide.webp",
    alt: "Junction lime icon and wordmark on charcoal",
  },
  {
    id: "message-found",
    route: "/work/message-found",
    headline: "After years of using AI, I built my own product.",
    support:
      "An audience research tool that finds the experiences people describe online.",
    proof: "Working MVP in 45 days",
    // Literal path rather than an ASSETS key: site.ts was out of scope for this
    // round, and ASSETS.work01-04 are plain string constants anyway.
    // 1200x1000 like the other four covers, logo centred, so the default
    // "center" crop keeps it whole at both the desktop and stacked panels.
    image: "/assets/work-message-found.webp",
    alt: "Message Found logo",
  },
  {
    id: "ai-diagnostic",
    route: "/work/ai-diagnostic",
    headline: "Before the AI strategy, I mapped real usage.",
    support:
      "A company-wide diagnostic across four teams showed the real uses, the risks, and the gaps a policy had to address.",
    proof: "149 surveyed",
    image: ASSETS.work01,
    alt: "AI usage diagnostic dashboard across a team",
  },
  {
    id: "blueprint",
    route: "/work/healthcare-ai-blueprint",
    headline: "AI in Healthcare needed a clear plan. I built the blueprint for that.",
    support:
      "The tools, risks, costs, and controls in one reference, instead of a team piecing it together from vendor pages.",
    proof: "Blueprint to implement AI",
    image: ASSETS.work02,
    alt: "AI Blueprint for Healthcare document",
  },
  {
    id: "ipac",
    route: "/work/ipac-campaigns",
    headline: "Three states. 7+ crore people. I learned what scale feels like.",
    support:
      "I led digital and content strategy across campaigns: social media, volunteer networks, app adoption, and digital funnels.",
    proof: "1M+ app downloads",
    image: ASSETS.work03,
    alt: "Large political campaign rally crowd",
  },
  {
    id: "clarity",
    route: "/work/clarity-circuit",
    headline: "I founded Clarity Circuit to make complex topics easier to understand.",
    support:
      "I turned a clear user problem into a live education platform, owning the product, the content system, and how it got discovered.",
    proof: "Idea to launch",
    image: ASSETS.work04,
    alt: "Clarity Circuit education website",
    // Logo sits near the top; anchor the cover-crop to the top so mobile (a
    // shorter panel) keeps the logo instead of cropping it away.
    imagePosition: "top",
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
        // No outer border: a single border colour can't stay invisible against
        // both a card's dark image side and its light text side, and a faint
        // light border showed as a hairline along card 04's dark image top.
        // The cards stay defined by their shadow-lift + background gradient.
        "group relative flex overflow-hidden rounded-[1.8rem]",
        // OPAQUE gradient is essential: stacked cards must fully cover the one
        // beneath, or the receding card bleeds through and headlines overlap.
        "bg-[linear-gradient(135deg,#F4EFE5_0%,#E8DFD0_100%)] shadow-lift",
        "transition-colors duration-300 hover:border-sage focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal",
        wide ? "h-[min(60vh,460px)] w-[min(94vw,1060px)] flex-row" : "w-full flex-col",
      ].join(" ")}
    >
      {/* IMAGE AREA — the real work visual, cover-fit in the panel. The panel
          carries a deep ink-brown fallback so any sub-pixel seam at the rounded
          mask edge reads dark (invisible against the images' dark edges) rather
          than showing the light card background. */}
      <div
        className={[
          "relative overflow-hidden bg-[#2A211C]",
          wide ? "h-full w-[44%] border-r border-brown/12" : "aspect-[16/10] w-full border-b border-brown/12",
        ].join(" ")}
      >
        <img
          src={!wide && w.stackedImage ? w.stackedImage : w.image}
          alt={w.alt}
          // scale-[1.03] bleeds the image ~1.5% past the panel edges so no card
          // background hairline shows through the rounded-corner clip. For the
          // top-anchored image (card 04) the transform scales from the top, so
          // the extra bleed crops from the BOTTOM and the logo stays in view.
          className="absolute inset-0 h-full w-full scale-[1.03] object-cover"
          style={{
            objectPosition: w.imagePosition ?? "center",
            transformOrigin: w.imagePosition === "top" ? "top center" : "center",
          }}
          loading="lazy"
          draggable={false}
        />
      </div>

      {/* TEXT SIDE */}
      <div className={["flex flex-1 flex-col justify-between", wide ? "p-8 lg:p-10" : "p-7"].join(" ")}>
        <div>
          {wide ? (
            // DESKTOP kicker — index only. "Some of my work" is dropped because the
            // section already shows that label persistently at the top of the pin,
            // so repeating it on every card is redundant (same reasoning as mobile).
            // The proof stays in the roomy footer below, where it is not crowded.
            <div className="mb-4">
              <span className="text-xs font-semibold uppercase tracking-[0.24em] text-teal-deep">
                {num}
              </span>
            </div>
          ) : (
            // MOBILE meta strip — the words "Some of my work" repeat the section
            // heading on every card, so drop them and keep only the progression
            // index (the works are priority-ordered). The proof rides up here as a
            // quiet right-aligned credential, so it stays visible for persuasion
            // without adding another stacked line to the crowded card body.
            <div className="mb-5 flex items-baseline justify-between gap-4">
              <span className="text-xs font-semibold uppercase tracking-[0.24em] text-teal-deep">
                {num}
              </span>
              <span className="text-right text-xs font-medium uppercase tracking-[0.14em] text-teal-deep">
                {w.proof}
              </span>
            </div>
          )}
          <h3
            className={[
              "font-display font-medium leading-[1.08] text-balance text-ink",
              wide ? "text-[clamp(1.7rem,2.3vw,2.5rem)]" : "text-[clamp(1.4rem,5vw,2.1rem)]",
            ].join(" ")}
          >
            {w.headline}
          </h3>
          <p className="mt-4 max-w-md text-pretty text-base leading-relaxed text-ink/70">
            {w.support}
          </p>
        </div>

        {wide ? (
          // DESKTOP footer — proof and CTA share a text baseline.
          <div className="mt-6 flex flex-col items-start gap-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
            {/* Left proof line — a quiet credential in place of the old big stat. */}
            <span className="text-sm font-medium uppercase tracking-[0.14em] text-teal-deep">
              {w.proof}
            </span>
            <span className="inline-flex items-center gap-2 whitespace-nowrap text-sm font-medium uppercase tracking-[0.14em] text-ink/70 transition-colors duration-300 group-hover:text-teal-deep">
              View case study
              <span className="transition-transform duration-300 group-hover:translate-x-1">&rarr;</span>
            </span>
          </div>
        ) : (
          // MOBILE footer — proof already sits in the top strip, so the tail is a
          // single uncrowded CTA with room to breathe.
          <div className="mt-7">
            <span className="inline-flex items-center gap-2 whitespace-nowrap text-sm font-medium uppercase tracking-[0.14em] text-ink/70 transition-colors duration-300 group-hover:text-teal-deep">
              View case study
              <span className="transition-transform duration-300 group-hover:translate-x-1">&rarr;</span>
            </span>
          </div>
        )}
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
            <h2 className="text-sm font-semibold uppercase tracking-[0.24em] text-teal-deep">
              Some of my work
            </h2>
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
        <h2 className="mb-12 flex flex-wrap items-center gap-3 text-sm font-semibold uppercase tracking-[0.24em] text-teal-deep sm:mb-14">
          Some of my work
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



