import Reveal from "./Reveal";
import { LINKS } from "../lib/site";

/* ==========================================================================
   SECTION 6 — "Writing & Thinking". The LIGHTEST section on the site: an airy,
   humble set of outbound pointers to where the writing/thinking lives. A gentle
   off-ramp, NOT a wow moment.

   Deliberately NOT cards (Selected Work and Kind Words already use cards). This
   is a clean, light list: three full-row outbound links separated by thin sage
   hairlines, echoing the hairline treatment of How I work but quieter and more
   compact. Generous negative space, brief overall height.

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
    href: "#", // placeholder until the newsletter has a public home
  },
  {
    name: "LinkedIn",
    descriptor: "Where I post and think out loud",
    href: LINKS.linkedin,
  },
];

export default function WritingThinking() {
  return (
    <section id="writing" className="relative bg-oatmeal px-6 py-20 sm:px-10 sm:py-28">
      <div className="mx-auto w-full max-w-4xl">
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

        {/* Light list: full-row outbound links, thin sage hairlines between. */}
        <ul className="mt-10 border-t border-sage/30 sm:mt-12">
          {POINTERS.map((p, i) => {
            const external = p.href.startsWith("http");
            return (
              <Reveal as="li" key={p.name} delay={i * 0.06} className="border-b border-sage/30">
                <a
                  href={p.href}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group flex items-baseline justify-between gap-5 py-7 sm:gap-10 sm:py-8"
                >
                  <span className="flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:gap-5">
                    {/* Name — Spectral display, modest size. */}
                    <span className="font-display text-2xl font-medium leading-tight text-ink transition-colors duration-300 group-hover:text-teal sm:text-[1.7rem]">
                      {p.name}
                    </span>
                    {/* One-line descriptor — Hanken, muted. */}
                    <span className="font-sans text-sm leading-snug text-ink/55 sm:text-[0.95rem]">
                      {p.descriptor}
                    </span>
                  </span>
                  {/* Subtle outbound arrow, nudges up and out on hover. */}
                  <span
                    aria-hidden="true"
                    className="shrink-0 translate-y-[2px] font-sans text-lg text-sage transition-[transform,color] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-teal"
                  >
                    &#8599;
                  </span>
                </a>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
