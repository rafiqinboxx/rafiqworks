import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

/* ==========================================================================
   SECTION 2 — "Who I am". The first section after the hero, and the first beat
   in FIRST person: the voice flips from the robot narrator to the subject
   speaking plainly himself.

   TEXT-ONLY, by design. The portrait was removed because it duplicated the hero
   figure (same person, same style). Rather than leave a hole, the section is
   recomposed as an editorial masthead:
     - a small teal-deep first-person kicker,
     - an oversized, LEFT-aligned Spectral statement (the masthead — deliberately
       larger than the centered Thesis line and never centered, so the two never
       read alike),
     - the reading text (body + closing) dropped into the LOWER-RIGHT on desktop,
       which sets up an asymmetric diagonal against the masthead. The open
       upper-right / lower-left is active negative space, not a gap.
     - a thin sage hairline lifts the closing line into its own final beat.
   On mobile it all stacks into one left-aligned column.

   Only the text carries the gentle scroll-reveal, driven by this section's OWN
   scroll position (a local useScroll), NOT the shared whileInView Reveal (which
   fires on mount behind the journey overlay). This local trigger cannot pre-fire.

   Copy is FINAL and unchanged.
   ========================================================================== */

// Reveal cadence (fractions of the local enter-scroll 0..1). Staggered so the
// four beats land one after another as the section rises into view.
const REVEAL = {
  kicker: [0.0, 0.4] as [number, number],
  statement: [0.06, 0.55] as [number, number],
  body: [0.18, 0.72] as [number, number],
  close: [0.28, 0.82] as [number, number],
  rise: 26, // px the content rises as it fades in
};

export default function WhoIAm() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);

  // 0 when the section's top is a screen below the fold, 1 once it has risen to
  // roughly a third up the viewport. Drives the gentle text reveal only.
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start 0.35"],
  });

  // Reduced motion: outputs collapse to a static visible state (no transform).
  const op: [number, number] = reduce ? [1, 1] : [0, 1];
  const ry: [number, number] = reduce ? [0, 0] : [REVEAL.rise, 0];

  const kickerO = useTransform(scrollYProgress, REVEAL.kicker, op);
  const kickerY = useTransform(scrollYProgress, REVEAL.kicker, ry);
  const stmtO = useTransform(scrollYProgress, REVEAL.statement, op);
  const stmtY = useTransform(scrollYProgress, REVEAL.statement, ry);
  const bodyO = useTransform(scrollYProgress, REVEAL.body, op);
  const bodyY = useTransform(scrollYProgress, REVEAL.body, ry);
  const closeO = useTransform(scrollYProgress, REVEAL.close, op);
  const closeY = useTransform(scrollYProgress, REVEAL.close, ry);

  return (
    // Full-bleed deeper-tone band (alternating section rhythm).
    <div className="bg-oatmeal-deep">
      <section
        ref={ref}
        id="who"
        className="mx-auto w-full max-w-6xl px-6 py-28 sm:px-10 sm:py-36 lg:py-40"
      >
        {/* Kicker — first-person eyebrow in the established small teal-deep style. */}
        <motion.p
          style={{ opacity: kickerO, y: kickerY }}
          className="text-sm font-semibold uppercase tracking-[0.24em] text-teal-deep will-change-transform"
        >
          Hi, I&apos;m Rafiq.
        </motion.p>

        {/* Masthead — the oversized statement. Left-aligned, dominant; this is
            what fills the space the portrait used to hold. */}
        <motion.h2
          style={{ opacity: stmtO, y: stmtY }}
          className="mt-6 max-w-4xl font-display font-medium leading-[1.05] text-balance text-ink text-[clamp(2.1rem,4.8vw,3.9rem)] will-change-transform sm:mt-7"
        >
          I find the pattern before the playbook.
        </motion.h2>

        {/* Reading zone — offset to the lower right on desktop (asymmetric
            diagonal against the masthead); a plain stacked column on mobile. */}
        <div className="mt-12 sm:mt-16 lg:mt-24 lg:ml-auto lg:w-1/2">
          <motion.p
            style={{ opacity: bodyO, y: bodyY }}
            className="max-w-xl text-pretty font-sans text-lg leading-relaxed text-ink/70 will-change-transform"
          >
            Doing one thing well kept earning me the next, harder problem. That is how I have ended up
            working across very different fields that ask for the same thing underneath: read the
            situation before reaching for an answer, learn it fast, and earn the trust of the people
            in it.
          </motion.p>

          <motion.div
            style={{ opacity: closeO, y: closeY }}
            className="mt-8 max-w-xl border-t border-sage/30 pt-6 will-change-transform sm:mt-10 sm:pt-8"
          >
            <p className="font-display font-medium leading-snug text-balance text-ink text-[clamp(1.3rem,2.3vw,1.85rem)]">
              I am at my best when one hard problem needs all of it.
            </p>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
