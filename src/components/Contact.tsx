import Reveal from "./Reveal";
import { ASSETS, LINKS } from "../lib/site";

/* ==========================================================================
   SECTION 7 — "Contact". The final beat of the site, and the ONLY fully-dark
   section. After six light, oatmeal sections this lands on a deep, grounded,
   warm-dark close: petrol teal (#243B37, warm-dark, never cold black/grey)
   with oatmeal text for strong, comfortable contrast.

   Tone: calm, confident, a graceful ending. Headline "Got a problem worth
   solving?" is a deliberate callback to the intro's question. No contact form,
   no CV/resume download (both deliberately omitted): just a prominent email
   (mailto) and a quieter LinkedIn link.

   Robot bookend: bot-farewell.png is the same guide who welcomed the visitor
   in the intro, now seeing them off. A modest cameo beside the headline that
   scales down sensibly on mobile, never dominant.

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
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Copy + actions */}
        <div className="order-2 lg:order-1 lg:col-span-7">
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

        {/* Robot bookend — the guide who welcomed the visitor sees them off.
            Modest cameo; scales down on mobile, never dominant. */}
        <div className="order-1 flex justify-center lg:order-2 lg:col-span-5 lg:justify-end">
          <Reveal delay={0.12}>
            <img
              src={ASSETS.botFarewell}
              alt="The guide robot, waving farewell"
              className="w-[74%] max-w-[300px] drop-shadow-[0_24px_50px_rgba(0,0,0,0.35)] sm:max-w-[340px] lg:w-full lg:max-w-[440px]"
              loading="lazy"
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
