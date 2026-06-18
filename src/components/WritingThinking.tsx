import Reveal from "./Reveal";
import { LINKS } from "../lib/site";

/* ==========================================================================
   SECTION 6 — "Writing & Thinking". The LIGHTEST section on the site: an airy,
   humble set of outbound pointers to where the writing/thinking lives. A gentle
   off-ramp, NOT a wow moment.

   Laid out as THREE COLUMNS side by side, read left-to-right, separated by thin
   vertical sage hairlines. This is deliberately the opposite reading direction
   of How I work (which stacks rows top-to-bottom with horizontal hairlines), so
   the two adjacent typographic sections feel distinct. Text-only: no logos, no
   image placeholders, no boxes/cards. Each column stacks a confident Spectral
   name over a muted Hanken descriptor over a subtle outbound arrow; the whole
   column is the outbound link.

   On mobile the three columns stack full-width with generous spacing.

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
      {/* Same offset editorial column as How I work for the eyebrow position
          (label-alignment pass deferred), but the content below reads across. */}
      <div className="mx-auto w-full max-w-6xl">
        <div className="lg:pl-[6%] xl:pl-[10%]">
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

          {/* Three columns, read left-to-right. Vertical sage hairlines between
              columns on desktop; clean full-width stack on mobile. */}
          <ul className="mt-12 grid grid-cols-1 gap-10 sm:mt-14 sm:grid-cols-3 sm:gap-0">
            {POINTERS.map((p, i) => {
              const external = p.href.startsWith("http");
              return (
                <Reveal
                  as="li"
                  key={p.name}
                  delay={i * 0.08}
                  className={
                    i > 0
                      ? "sm:border-l sm:border-sage/30 sm:pl-8 lg:pl-10"
                      : "sm:pr-8 lg:pr-10"
                  }
                >
                  <a
                    href={p.href}
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="group flex h-full flex-col items-start"
                  >
                    {/* Name — Spectral display. */}
                    <span className="font-display text-[1.6rem] font-medium leading-tight text-ink transition-colors duration-300 group-hover:text-teal sm:text-[1.85rem]">
                      {p.name}
                    </span>
                    {/* Descriptor — Hanken, muted. */}
                    <span className="mt-3 max-w-xs font-sans text-[0.95rem] leading-snug text-ink/55">
                      {p.descriptor}
                    </span>
                    {/* Outbound arrow, nudges up and out on hover. */}
                    <span
                      aria-hidden="true"
                      className="mt-5 font-sans text-xl text-sage transition-[transform,color] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-teal"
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
