import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { ASSETS } from "../lib/site";

/* ==========================================================================
   SECTION 2 — "Who I am". The first section after the scroll-composed hero,
   and the first beat in FIRST person: the voice flips from the robot narrator
   ("he learned to move people") to the subject speaking plainly himself.

   Calm and content-first. Mirrors/inverts the hero: portrait on the LEFT,
   words on the RIGHT (hero is the reverse), so the section reads as quieter
   and more conversational by contrast. Minimal motion: a gentle reveal as the
   section enters; no parallax, no pinning. Self-contained; touches no other
   section, no shared component, no global state.

   The reveal is driven by this section's OWN scroll position (a local
   useScroll), NOT the shared whileInView Reveal: that one fires on mount while
   the main site is hidden behind the journey overlay, so it never animates on
   real scroll-in. This local trigger can't pre-fire because it is purely a
   function of where the section sits in the viewport.

   NOTE: copy below is PLACEHOLDER (clearly marked in the UI). It matches the
   intended length/line-count so the layout survives the real wording later.
   ========================================================================== */

// Reveal cadence (fractions of the local enter-scroll 0..1). Tune the calm here.
const REVEAL = {
  eyebrow: [0.0, 0.45] as [number, number],
  line: [0.08, 0.6] as [number, number], // opening line
  paragraph: [0.2, 0.78] as [number, number], // paragraph follows a beat later
  portrait: [0.0, 0.55] as [number, number],
  rise: 26, // px the content rises as it fades in
};

export default function WhoIAm() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);

  // 0 when the section's top is a screen below the fold, 1 once it has risen
  // to roughly a third up the viewport. Drives the gentle enter reveal.
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start 0.35"],
  });

  // Reduced motion: outputs collapse to a static visible state (no transform).
  const op: [number, number] = reduce ? [1, 1] : [0, 1];
  const ry: [number, number] = reduce ? [0, 0] : [REVEAL.rise, 0];

  const eyebrowO = useTransform(scrollYProgress, REVEAL.eyebrow, op);
  const eyebrowY = useTransform(scrollYProgress, REVEAL.eyebrow, ry);
  const lineO = useTransform(scrollYProgress, REVEAL.line, op);
  const lineY = useTransform(scrollYProgress, REVEAL.line, ry);
  const paraO = useTransform(scrollYProgress, REVEAL.paragraph, op);
  const paraY = useTransform(scrollYProgress, REVEAL.paragraph, ry);
  const portraitO = useTransform(scrollYProgress, REVEAL.portrait, op);
  const portraitY = useTransform(scrollYProgress, REVEAL.portrait, ry);

  return (
    <section
      ref={ref}
      id="who"
      className="relative mx-auto w-full max-w-6xl px-6 py-28 sm:px-10 sm:py-40"
    >
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Portrait — LEFT (inverts the hero). Calm fade-in, face never cropped. */}
        <div className="flex justify-center lg:col-span-5 lg:justify-start">
          <motion.img
            src={ASSETS.about}
            alt="Rafiq, relaxed"
            style={{ opacity: portraitO, y: portraitY }}
            className="w-[72%] max-w-[380px] object-contain drop-shadow-[0_26px_50px_rgba(58,46,38,0.16)] will-change-transform sm:w-[58%] lg:w-full lg:max-w-[440px]"
            draggable={false}
            loading="lazy"
          />
        </div>

        {/* Statement — RIGHT. */}
        <div className="lg:col-span-7">
          <motion.p
            style={{ opacity: eyebrowO, y: eyebrowY }}
            className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold uppercase tracking-[0.24em] text-teal will-change-transform"
          >
            Who I am
            {/* clearly-marked placeholder flag — remove when real copy lands */}
            <span className="rounded-full border border-brown/30 px-2.5 py-0.5 text-[10px] font-medium tracking-[0.12em] text-brown/70">
              Placeholder copy
            </span>
          </motion.p>

          <motion.p
            style={{ opacity: lineO, y: lineY }}
            className="font-display text-[clamp(1.9rem,3.6vw,3rem)] font-medium leading-[1.12] text-balance text-ink will-change-transform"
          >
            I'm a project manager who turns unclear problems into systems that ship.
          </motion.p>

          <motion.p
            style={{ opacity: paraO, y: paraY }}
            className="mt-7 max-w-xl text-pretty text-lg leading-relaxed text-ink/70 will-change-transform"
          >
            For about eight years I've worked the arc from persuasion to scale to AI systems:
            moving people, then millions of them, and now putting AI to work responsibly. Most of
            my focus is AI adoption and governance, though I still run broader programs end to end.
          </motion.p>
        </div>
      </div>
    </section>
  );
}
