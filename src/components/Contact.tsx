import Reveal from "./Reveal";
import { LINKS } from "../lib/site";

/* ==========================================================================
   SECTION 7 — "Contact". The final beat of the site, and the ONLY fully-dark
   section. After six light, oatmeal sections this lands on a deep, grounded,
   warm-dark close: petrol teal (#243B37, warm-dark, never cold black/grey)
   with oatmeal text for strong, comfortable contrast.

   Tone: calm, confident, a graceful ending. Headline "Got a problem worth
   solving?" is a deliberate callback to the intro's question. No contact form,
   no CV/resume download (both deliberately omitted): just a prominent email
   (mailto) and a quieter LinkedIn link.

   Layout: a single left-aligned column whose eyebrow sits on the same left line
   as every other section. (An earlier robot cameo was removed: it read as if
   the visitor was contacting the robot/an assistant rather than Rafiq.) The copy
   now carries the dark close on its own, balanced by generous space.

   Motion: only a gentle Reveal fade/rise on entry (honors reduced-motion).
   No pinning.

   NOTE: eyebrow + sub-line are flagged PLACEHOLDER pending the site-wide copy
   pass. Email/LinkedIn are real.
   ========================================================================== */

const PETROL = "#243B37"; // warm-dark petrol teal — closing section only

export default function Contact() {
  return (
    <section
      id="contact"
      className="relative overflow-hidden px-6 py-28 text-oatmeal sm:px-10 sm:py-36 lg:py-40"
      style={{ backgroundColor: PETROL }}
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="max-w-3xl">
          {/* Eyebrow — sage reads cleanly on the dark; placeholder flag. */}
          <Reveal>
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold uppercase tracking-[0.24em] text-sage">
              Contact
              <span className="rounded-full border border-oatmeal/25 px-2.5 py-0.5 text-[10px] font-medium tracking-[0.12em] text-oatmeal/55">
                Placeholder copy
              </span>
            </p>
          </Reveal>

          {/* Headline — Spectral, oatmeal, large. Intro callback. */}
          <Reveal delay={0.05}>
            <h2 className="mt-6 font-display font-medium leading-[1.05] text-balance text-oatmeal text-[clamp(2.5rem,6vw,5rem)]">
              Got a problem worth solving?
            </h2>
          </Reveal>

          {/* Sub-line — Hanken, muted oatmeal. Placeholder. */}
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-xl text-pretty font-sans text-lg leading-relaxed text-oatmeal/70 sm:text-xl">
              If it is messy, undefined, or arrived without a plan, that is exactly the kind of thing
              worth a conversation.
            </p>
          </Reveal>

          {/* Actions — prominent email (mailto), quieter LinkedIn. No form, no CV. */}
          <Reveal delay={0.15}>
            <div className="mt-10 flex flex-col items-stretch gap-4 sm:flex-row sm:items-center">
              <a
                href={LINKS.emailHref}
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-oatmeal px-8 py-4 text-base font-semibold text-[#243B37] shadow-lift transition-transform duration-300 hover:-translate-y-0.5"
              >
                {LINKS.email}
                <span className="transition-transform duration-300 group-hover:translate-x-1">
                  &rarr;
                </span>
              </a>
              <a
                href={LINKS.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-oatmeal/30 px-8 py-4 text-base font-medium text-oatmeal/85 transition-colors duration-300 hover:border-oatmeal hover:text-oatmeal"
              >
                LinkedIn
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
