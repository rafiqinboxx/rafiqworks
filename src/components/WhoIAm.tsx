import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { ASSETS } from "../lib/site";

/* ==========================================================================
   SECTION 2 — "Who I am". The first section after the scroll-composed hero,
   and the first beat in FIRST person: the voice flips from the robot narrator
   ("he learned to move people") to the subject speaking plainly himself.

   Calm and content-first. Mirrors/inverts the hero: portrait on the LEFT,
   words on the RIGHT (hero is the reverse), so the section reads as quieter
   and more conversational by contrast.

   The portrait is GROUNDED on the section's bottom edge (its cropped lower edge
   sits flush on the dividing line, like the hero portrait) — a calm, still
   figure with NO motion. Only the text carries the gentle scroll-reveal, driven
   by this section's OWN scroll position (a local useScroll), NOT the shared
   whileInView Reveal (which fires on mount behind the journey overlay and so
   never animates on real scroll-in). This local trigger cannot pre-fire.

   NOTE: copy below is FINAL (lead-in + headline + body + closing line). The
   placeholder marker has been removed.
   ========================================================================== */

// Reveal cadence (fractions of the local enter-scroll 0..1). Tune the calm here.
const REVEAL = {
  eyebrow: [0.0, 0.45] as [number, number],
  line: [0.08, 0.6] as [number, number], // opening line
  paragraph: [0.2, 0.78] as [number, number], // paragraph follows a beat later
  rise: 26, // px the content rises as it fades in
};

export default function WhoIAm() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);

  // 0 when the section's top is a screen below the fold, 1 once it has risen
  // to roughly a third up the viewport. Drives the gentle text reveal only.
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

  return (
    // Full-bleed deeper-tone band behind the centered section (alternating
    // section rhythm). Background fill only; the section's own layout and the
    // portrait's grounding are unchanged (still relative to the max-w-6xl box).
    <div className="bg-oatmeal-deep">
    <section
      ref={ref}
      id="who"
      className="relative mx-auto flex w-full max-w-6xl flex-col items-center gap-3 overflow-hidden px-6 pb-28 pt-24 sm:px-10 lg:min-h-[600px] lg:flex-row lg:items-center lg:gap-0 lg:py-0"
    >
      {/* Portrait — LEFT, grounded. Mobile: still figure above the text, its
          cropped lower edge resting on the text block, face never cropped.
          Desktop: absolutely grounded on the section's bottom edge. No motion. */}
      <img
        src={ASSETS.about}
        alt="Rafiq, relaxed"
        className="aspect-[4/5] w-[82%] max-w-[420px] object-contain object-bottom drop-shadow-[0_26px_50px_rgba(58,46,38,0.16)] lg:aspect-auto lg:absolute lg:bottom-0 lg:left-0 lg:h-[600px] lg:w-auto lg:max-w-none"
        draggable={false}
        loading="lazy"
      />

      {/* Statement — RIGHT, vertically centered against the grounded portrait. */}
      <div className="w-full text-center lg:ml-auto lg:w-[56%] lg:pl-8 lg:text-left">
        {/* Name anchor — opens the section in place of an eyebrow. This is the
            only place the name appears site-wide, so it greets in Spectral:
            present and confident, but still clearly subordinate to the headline. */}
        <motion.p
          style={{ opacity: eyebrowO, y: eyebrowY }}
          className="mb-4 font-display font-medium leading-tight text-teal-deep text-[clamp(1.4rem,2.6vw,2rem)] will-change-transform"
        >
          Hi, I'm Rafiq.
        </motion.p>

        <motion.h2
          style={{ opacity: lineO, y: lineY }}
          className="font-display text-[clamp(1.9rem,3.6vw,3rem)] font-medium leading-[1.12] text-balance text-ink will-change-transform"
        >
          I find the pattern before the playbook.
        </motion.h2>

        <motion.p
          style={{ opacity: paraO, y: paraY }}
          className="mx-auto mt-7 max-w-2xl text-pretty text-[1.05rem] leading-relaxed text-ink/70 will-change-transform lg:mx-0"
        >
          Doing one thing well kept earning me the next, harder problem. That is how I have ended up
          working across very different fields that ask for the same thing underneath: read the
          situation before reaching for an answer, learn it fast, and earn the trust of the people in
          it.
        </motion.p>

        {/* Closing line — its own emphasised final beat. */}
        <motion.p
          style={{ opacity: paraO, y: paraY }}
          className="mx-auto mt-6 max-w-xl font-display text-[clamp(1.2rem,2.3vw,1.6rem)] font-medium leading-snug text-balance text-ink will-change-transform lg:mx-0"
        >
          I am at my best when one hard problem needs all of it.
        </motion.p>
      </div>
    </section>
    </div>
  );
}
