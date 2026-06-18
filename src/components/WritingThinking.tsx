import Reveal from "./Reveal";
import { LINKS } from "../lib/site";

/* ==========================================================================
   SECTION 6 — "Writing & Thinking". The LIGHTEST section on the site: an airy,
   humble set of outbound pointers to where the writing/thinking lives. A gentle
   off-ramp, NOT a wow moment.

   Deliberately NOT cards (Selected Work and Kind Words already use cards). This
   is a clean, light list: three full-row outbound links separated by thin sage
   hairlines. It shares How I work's exact frame so the two typographic sections
   read as a consistent pair: same section padding, same offset editorial column
   (max-w-6xl + lg:pl-[6%]), same standardized eyebrow, same eyebrow-to-list
   rhythm. Each row stacks a confident Spectral name over a muted Hanken
   descriptor, with a subtle outbound arrow, so the rows feel intentional and
   premium rather than thin.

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
      {/* Same offset editorial column as How I work, so the eyebrow and content
          sit on the identical rhythm when scrolling between the two sections. */}
      <div className="mx-auto w-full max-w-6xl">
        <div className="lg:pl-[6%] xl:pl-[10%]">
          {/* Standardized section eyebrow — identical treatment to other sections. */}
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
          <ul className="mt-12 border-t border-sage/30 sm:mt-14">
            {POINTERS.map((p, i) => {
              const external = p.href.startsWith("http");
              return (
                <Reveal as="li" key={p.name} delay={i * 0.06} className="border-b border-sage/30">
                  <a
                    href={p.href}
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="group flex items-start justify-between gap-6 py-8 sm:gap-10 sm:py-9"
                  >
                    <span className="flex flex-col gap-2">
                      {/* Name — Spectral display, confident size. */}
                      <span className="font-display text-[1.7rem] font-medium leading-tight text-ink transition-colors duration-300 group-hover:text-teal sm:text-[2.05rem]">
                        {p.name}
                      </span>
                      {/* One-line descriptor — Hanken, muted. */}
                      <span className="max-w-md font-sans text-[0.95rem] leading-snug text-ink/55 sm:text-base">
                        {p.descriptor}
                      </span>
                    </span>
                    {/* Subtle outbound arrow, nudges up and out on hover. */}
                    <span
                      aria-hidden="true"
                      className="mt-1.5 shrink-0 font-sans text-xl text-sage transition-[transform,color] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-teal sm:mt-2.5 sm:text-2xl"
                    >
                      &#8599;
                    </span>
                  </a>
                </Reveal>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
