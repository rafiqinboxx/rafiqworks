import Reveal from "./Reveal";
import { LINKS } from "../lib/site";

/* ==========================================================================
   SECTION 6 — "Writing & Thinking". The LIGHTEST section on the site: an airy,
   humble set of outbound pointers to where the writing/thinking lives. A gentle
   off-ramp, NOT a wow moment.

   Treatment: three roomy, full-width horizontal BANDS stacked vertically,
   separated by full-width sage hairline rules. No boxes, no cards, no logos.
   The weight comes from generous vertical padding + the full-width rules, NOT
   from oversized type, so it reads as a substantial section rather than a thin
   header strip. Distinct from How I work (which is a centred, numbered, smaller
   statement stack in an offset column): these bands are full-width with larger
   names and heavier padding. Each band stacks a confident Spectral name over a
   muted Hanken descriptor, with a subtle outbound arrow; the whole band is the
   outbound link.

   Motion: only the calm Reveal fade/rise on entry (honors reduced-motion).

   NOTE: descriptors are PLACEHOLDER (flagged in the UI beside the label). The
   names/links are real; real descriptor copy lands in the site-wide copy pass.
   ========================================================================== */

type Pointer = { name: string; descriptor: string; href: string };

const POINTERS: Pointer[] = [
  {
    name: "Clarity Circuit",
    descriptor: "Essays that simplify complex topics",
    href: LINKS.clarityCircuit,
  },
  {
    name: "What If",
    descriptor: "Speculative pieces on where things are heading",
    href: "https://www.linkedin.com/newsletters/what-if%3F-7194604684785901568/",
  },
  {
    name: "LinkedIn",
    descriptor: "Where I post and think out loud",
    href: "https://www.linkedin.com/in/syedrafiqahmed/recent-activity/all/",
  },
];

export default function WritingThinking() {
  return (
    <section id="writing" className="relative bg-oatmeal px-6 py-24 sm:px-10 sm:py-32 lg:py-36">
      <div className="mx-auto w-full max-w-6xl">
        {/* Standardized section eyebrow. */}
        <Reveal>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold uppercase tracking-[0.24em] text-teal">
            Writing &amp; thinking
            {/* clearly-marked placeholder flag — remove when real copy lands */}
            <span className="rounded-full border border-brown/30 px-2.5 py-0.5 text-[10px] font-medium tracking-[0.12em] text-brown/70">
              Placeholder copy
            </span>
          </p>
        </Reveal>

        {/* Full-width bands, full-width sage hairline rules between them. */}
        <ul className="mt-12 border-t border-sage/30 sm:mt-14">
          {POINTERS.map((p, i) => {
            const external = p.href.startsWith("http");
            return (
              <Reveal as="li" key={p.name} delay={i * 0.06} className="border-b border-sage/30">
                <a
                  href={p.href}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group block py-9 sm:py-12"
                >
                  <div className="flex items-start justify-between gap-6">
                    <div className="flex flex-col gap-2.5">
                      {/* Name — Spectral display, confident but not oversized. */}
                      <span className="font-display font-medium leading-[1.05] text-ink transition-colors duration-300 group-hover:text-teal text-[clamp(1.7rem,3.2vw,2.5rem)]">
                        {p.name}
                      </span>
                      {/* Descriptor — Hanken, muted, short. */}
                      <span className="max-w-md font-sans text-[0.95rem] leading-snug text-ink/55 sm:text-lg">
                        {p.descriptor}
                      </span>
                    </div>
                    {/* Subtle outbound arrow, nudges up and out on hover. */}
                    <span
                      aria-hidden="true"
                      className="mt-1.5 shrink-0 font-sans text-2xl text-sage transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 sm:text-3xl"
                    >
                      &#8599;
                    </span>
                  </div>
                </a>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
