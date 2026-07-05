import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

/* ==========================================================================
   SECTION 2 — "Who I am". The first section after the hero and the first beat in
   FIRST person: the voice flips from the robot narrator to the subject himself.

   TEXT-ONLY, by design (the portrait duplicated the hero figure and was removed;
   the file is kept on disk). Composed as a 2x2 editorial grid so every corner
   carries weight and nothing floats in a void:

     ROW 1 (identity)   : the NAME (huge, the section's signature) + the statement
     ---- full-width sage rule: identity above, elaboration below ----
     ROW 2 (elaboration): the body prose + the closing (a right-anchored signature)

   The NAME is the signature element: this is the ONLY place Rafiq's name appears
   site-wide, so it is the largest type in the section (a warm "Hi, I'm" lead-in
   sits above it). The statement is a strong secondary, not dwarfed. The huge name
   (top-left) and the right-aligned closing (bottom-right) set up a reading diagonal
   across the grid; the full-width rule fills horizontally.

   Left-anchored and multi-part, so it never reads like the centered Thesis line.
   On mobile the grid collapses to one clean left-aligned column.

   Only the text carries the gentle scroll-reveal, driven by this section's OWN
   scroll position (a local useScroll). Copy is FINAL and unchanged.
   ========================================================================== */

// Reveal cadence (fractions of the local enter-scroll 0..1). Staggered so the
// name, statement, body/rule, and closing land one after another.
const REVEAL = {
  name: [0.0, 0.42] as [number, number],
  statement: [0.08, 0.55] as [number, number],
  body: [0.2, 0.74] as [number, number],
  close: [0.3, 0.84] as [number, number],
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

  const nameO = useTransform(scrollYProgress, REVEAL.name, op);
  const nameY = useTransform(scrollYProgress, REVEAL.name, ry);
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
        {/* ROW 1 — identity: the name (dominant) balanced by the statement. */}
        <div className="grid gap-y-7 lg:grid-cols-2 lg:items-center lg:gap-x-16">
          {/* The greeting. h2 reads "Hi, I'm Rafiq."; the NAME is the signature,
              the largest type in the section (its sole appearance site-wide). */}
          <motion.h2 style={{ opacity: nameO, y: nameY }} className="will-change-transform">
            <span className="block font-display font-medium leading-none text-teal-deep text-[clamp(1.15rem,2.2vw,1.6rem)]">
              Hi, I&apos;m
            </span>
            <span className="mt-2 block font-display font-medium leading-[0.92] text-balance text-ink text-[clamp(2.75rem,6.4vw,4.75rem)]">
              Rafiq.
            </span>
          </motion.h2>

          {/* Statement — strong secondary, not dwarfed. */}
          <motion.p
            style={{ opacity: stmtO, y: stmtY }}
            className="font-display font-medium leading-[1.1] text-balance text-ink text-[clamp(1.6rem,3vw,2.5rem)] will-change-transform"
          >
            I find the pattern before the playbook.
          </motion.p>
        </div>

        {/* The one structural rule: identity above, elaboration below. */}
        <motion.div
          style={{ opacity: bodyO }}
          className="mt-12 border-t border-sage/30 will-change-transform sm:mt-14 lg:mt-16"
        />

        {/* ROW 2 — elaboration: body prose, and the closing as a right-anchored
            signature that terminates the reading diagonal at the bottom edge. */}
        <div className="mt-12 grid gap-y-8 sm:mt-14 lg:mt-16 lg:grid-cols-2 lg:items-end lg:gap-x-16">
          <motion.p
            style={{ opacity: bodyO, y: bodyY }}
            className="max-w-xl text-pretty font-sans text-lg leading-relaxed text-ink/70 will-change-transform"
          >
            Doing one thing well kept earning me the next, harder problem. That is how I have ended up
            working across very different fields that ask for the same thing underneath: read the
            situation before reaching for an answer, learn it fast, and earn the trust of the people
            in it.
          </motion.p>

          <motion.p
            style={{ opacity: closeO, y: closeY }}
            className="max-w-md font-display font-medium leading-snug text-balance text-ink text-[clamp(1.3rem,2.1vw,1.75rem)] will-change-transform lg:justify-self-end lg:text-right"
          >
            I am at my best when one hard problem needs all of it.
          </motion.p>
        </div>
      </section>
    </div>
  );
}
