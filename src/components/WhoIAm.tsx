import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

/* ==========================================================================
   SECTION 2 — "Who I am". The first section after the hero, and the first beat
   in FIRST person: the voice flips from the robot narrator to the subject
   speaking plainly himself.

   TEXT-ONLY, by design (the portrait duplicated the hero figure and was removed;
   the image file is kept on disk). Composed as a two-column editorial spread
   organized by a full-height vertical sage rule (the site's hairline, turned
   vertical). The rule divides two real halves of the beat:
     - LEFT = the VOICE (Spectral display): the name opens it, the big statement
       dominates the top, and the closing line anchors the BOTTOM of the column
       (so the lower-left is the resolved final beat, not an empty void).
     - RIGHT = the ELABORATION (Hanken prose): the working detail, vertically
       centered against the voice.
   A modest min-height gives the rule vertical presence and pins the closing to
   the floor. On mobile the columns collapse to the single left-aligned stack
   (name -> statement -> body -> horizontal rule -> closing); the vertical rule
   only exists at lg and up. Left-aligned and multi-part, so it never reads like
   the centered Thesis aphorism.

   Two deliberate typographic beats:
     1. NAME "Hi, I'm Rafiq." is larger than a small kicker so it registers as
        the greeting; the statement still dominates the column.
     2. The horizontal DIVIDING rule above the closing is a bold, intentional
        structural element (border-t-2 border-sage), not a faint hairline.

   Only the text carries the gentle scroll-reveal, driven by this section's OWN
   scroll position (a local useScroll). Copy is FINAL and unchanged.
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

  // TEMPORARY A/B for the name treatment (fallback preserved). Default (no
  // param) keeps the current kicker; ?name=big previews a more prominent name
  // (larger + heavier + tighter tracking) that still stays below the statement.
  // Remove this switch once the treatment is confirmed.
  const bigName =
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("name") === "big";
  const nameClass = bigName
    ? "font-bold uppercase tracking-[0.14em] text-teal-deep text-[clamp(1.35rem,2.4vw,1.95rem)]"
    : "font-semibold uppercase tracking-[0.2em] text-teal-deep text-[clamp(1.1rem,1.8vw,1.5rem)]";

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
        {/* Two-column spread. DOM order (name, statement, body, closing) IS the
            mobile order; on lg the four beats are placed by column/row so the
            voice sits left and the prose right, divided by the rule (border-l on
            the body). Row 3 grows (1fr) so the closing self-ends to the floor. */}
        <div className="grid gap-0 lg:min-h-[480px] lg:grid-cols-2 lg:grid-rows-[auto_auto_1fr]">
          {/* NAME — first-person greeting, larger/more present than a small
              kicker while staying well below the dominant statement. Top-left,
              uppercase teal-deep treatment. */}
          <motion.p
            style={{ opacity: kickerO, y: kickerY }}
            className={`${nameClass} will-change-transform lg:col-start-1 lg:row-start-1 lg:pr-16`}
          >
            Hi, I&apos;m Rafiq.
          </motion.p>

          {/* Statement — the largest element; opens the voice column. */}
          <motion.h2
            style={{ opacity: stmtO, y: stmtY }}
            className="mt-6 font-display font-medium leading-[1.05] text-balance text-ink text-[clamp(2.1rem,4.4vw,3.6rem)] will-change-transform lg:col-start-1 lg:row-start-2 lg:pr-16"
          >
            I find the pattern before the playbook.
          </motion.h2>

          {/* Body — the elaboration; right column, vertically centered, divided
              from the voice by the full-height sage rule. */}
          <motion.div
            style={{ opacity: bodyO, y: bodyY }}
            className="mt-12 will-change-transform lg:col-start-2 lg:row-start-1 lg:row-span-3 lg:mt-0 lg:flex lg:items-center lg:border-l lg:border-sage/30 lg:pl-16"
          >
            <p className="max-w-xl text-pretty font-sans text-lg leading-relaxed text-ink/70">
              Doing one thing well kept earning me the next, harder problem. That is how I have ended
              up working across very different fields that ask for the same thing underneath: read the
              situation before reaching for an answer, learn it fast, and earn the trust of the people
              in it.
            </p>
          </motion.div>

          {/* Closing — the final beat of the voice, anchored to the floor of the
              left column on desktop. The horizontal dividing rule above it is a
              bold, intentional structural element (border-t-2 border-sage). */}
          <motion.div
            style={{ opacity: closeO, y: closeY }}
            className="mt-10 border-t-2 border-sage pt-6 will-change-transform lg:col-start-1 lg:row-start-3 lg:mt-0 lg:self-end lg:pr-16 lg:pt-8"
          >
            <p className="max-w-md font-display font-medium leading-snug text-balance text-ink text-[clamp(1.3rem,2.1vw,1.75rem)]">
              I am at my best when one hard problem needs all of it.
            </p>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
