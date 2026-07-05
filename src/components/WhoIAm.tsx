import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

/* ==========================================================================
   SECTION 2 — "Who I am". The first section after the hero and the first beat in
   FIRST person: the voice flips from the robot narrator to the subject himself.

   TEXT-ONLY, by design (the portrait duplicated the hero figure and was removed;
   the file is kept on disk). Composed as a "set page": ONE left-anchored column
   at a book measure with a single top-to-bottom reading path, and the right of
   the section left as a deliberate, generous margin (whitespace as a frame, not
   a void). Reading order, uninterrupted:

     Hi, I'm
     Rafiq.            <- the NAME, huge; sole appearance of the name site-wide,
                          so it is the signature (largest + heaviest type here)
     I find the pattern before the playbook.   <- statement
     ---- short sage rule (a measure marker) ----
     Doing one thing well...                   <- body prose (tight measure)
     I am at my best when one hard problem...   <- closing

   Deliberately a single dense column (never fragments spread to corners), so the
   whitespace reads as the margin of a considered page. Left-anchored and
   multi-part, so it never reads like the centered Thesis line. On mobile the same
   column simply fills the width.

   Only the text carries the gentle scroll-reveal, driven by this section's OWN
   scroll position (a local useScroll). Copy is FINAL and unchanged.
   ========================================================================== */

// Reveal cadence (fractions of the local enter-scroll 0..1). Staggered so the
// name, statement, rule/body, and closing land one after another.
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
        {/* The set-page column: left-anchored, book measure; the right of the
            section stays as an intentional margin. */}
        <div className="max-w-3xl">
          {/* Greeting. h2 reads "Hi, I'm Rafiq."; the NAME is the signature, the
              largest and heaviest type in the section (its sole appearance). */}
          <motion.h2 style={{ opacity: nameO, y: nameY }} className="will-change-transform">
            <span className="block font-display font-medium leading-none text-teal-deep text-[clamp(1.15rem,2vw,1.5rem)]">
              Hi, I&apos;m
            </span>
            <span className="mt-1 block font-display font-semibold leading-[0.95] text-balance text-ink text-[clamp(2.75rem,5.8vw,4.5rem)]">
              Rafiq.
            </span>
          </motion.h2>

          {/* Statement — strong secondary. */}
          <motion.p
            style={{ opacity: stmtO, y: stmtY }}
            className="mt-7 max-w-2xl font-display font-medium leading-[1.12] text-balance text-ink text-[clamp(1.5rem,2.6vw,2.4rem)] will-change-transform"
          >
            I find the pattern before the playbook.
          </motion.p>

          {/* Measure marker — a short sage rule that turns the flow from identity
              into elaboration. The one line in the composition. */}
          <motion.div
            style={{ opacity: bodyO }}
            className="mt-8 w-2/3 max-w-md border-t border-sage/30 will-change-transform"
          />

          {/* Body — the elaboration, set to a tight reading measure. */}
          <motion.p
            style={{ opacity: bodyO, y: bodyY }}
            className="mt-8 max-w-2xl text-pretty font-sans text-lg leading-relaxed text-ink/70 will-change-transform"
          >
            Doing one thing well kept earning me the next, harder problem. That is how I have ended up
            working across very different fields that ask for the same thing underneath: read the
            situation before reaching for an answer, learn it fast, and earn the trust of the people
            in it.
          </motion.p>

          {/* Closing — the final beat of the voice. */}
          <motion.p
            style={{ opacity: closeO, y: closeY }}
            className="mt-8 max-w-2xl font-display font-medium leading-snug text-balance text-ink text-[clamp(1.3rem,2.1vw,1.75rem)] will-change-transform"
          >
            I am at my best when one hard problem needs all of it.
          </motion.p>
        </div>
      </section>
    </div>
  );
}
