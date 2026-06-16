/* ==========================================================================
   SECTION 4 — "How I work". The calm, still, thinking section that follows the
   two sanctioned wow moments (Hero, Selected Work).

   DELIBERATELY STATIC. No illustration, no character, no images. No scroll
   animation, no reveals, no fade-ins, no pinning. The content is simply present
   and you scroll to it like reading a beautifully set page. The stillness is the
   point: a restful, confident pause where all the quality lives in type and space.

   Premium feel comes from typography and negative space alone:
   - an editorial OFFSET column (not a dead-centred block) with a clear margin,
   - large confident Cormorant Garamond statements, restrained Inter support,
   - generous vertical breathing room between statements,
   - ONE quiet structural device: a hanging index number per statement.

   Because there is no motion at all, prefers-reduced-motion needs nothing
   disabled here; it is honored trivially.

   NOTE: copy below is PLACEHOLDER (flagged in the UI beside the label). It is
   sized to real statement length (~8-16 words each, plus a short support line)
   so the layout survives the real wording later.
   ========================================================================== */

type Statement = {
  line: string;
  support: string;
};

// 2-3 big statements, each a short strong claim about how the work gets done.
// Placeholder, on-theme with the "research-driven execution" thesis.
const STATEMENTS: Statement[] = [
  {
    line: "I start with the question everyone skipped, then build the system that answers it.",
    support: "Placeholder support line. Research before motion, so the work points the right way from day one.",
  },
  {
    line: "Ship something real early, learn from first contact, and let the evidence redraw the plan.",
    support: "Placeholder support line. Small honest releases beat a perfect plan that never meets reality.",
  },
  {
    line: "The hard part is judgment under pressure, never the tools. I keep the human call in the loop.",
    support: "Placeholder support line. AI does the lifting; the decision that matters stays a person's to make.",
  },
];

export default function HowIWork() {
  return (
    <section
      id="how-i-work"
      className="relative bg-oatmeal px-6 py-32 sm:px-10 sm:py-44 lg:py-52"
    >
      {/* Wide content sits in an OFFSET column: pushed off the left margin with a
          deliberate right gutter of whitespace, so it reads as composed editorial
          rather than a centred paragraph. */}
      <div className="mx-auto w-full max-w-6xl">
        <div className="lg:pl-[6%] xl:pl-[10%]">
          {/* Section label — matches the other sections' eyebrow treatment. */}
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold uppercase tracking-[0.24em] text-teal">
            How I work
            <span className="rounded-full border border-brown/30 px-2.5 py-0.5 text-[10px] font-medium tracking-[0.12em] text-brown/70">
              Placeholder copy
            </span>
          </p>

          {/* The statements. GENEROUS vertical space between them; the emptiness
              is part of the premium feel, so do not crowd. */}
          <div className="mt-20 space-y-24 sm:mt-24 sm:space-y-32 lg:space-y-40">
            {STATEMENTS.map((s, i) => (
              <div
                key={i}
                className="grid grid-cols-[auto_1fr] gap-x-5 sm:gap-x-8 lg:gap-x-12"
              >
                {/* Quiet hanging index — the one structural device. Baseline-aligned
                    with the first line of the statement. */}
                <span className="select-none pt-[0.35em] font-sans text-xs font-semibold tracking-[0.22em] text-sage/70 sm:text-sm">
                  {String(i + 1).padStart(2, "0")}
                </span>

                <div className="max-w-3xl">
                  <p className="font-display font-medium leading-[1.1] text-balance text-ink text-[clamp(1.9rem,4.6vw,3.75rem)]">
                    {s.line}
                  </p>
                  <p className="mt-5 max-w-xl text-pretty text-base leading-relaxed text-ink/60 sm:mt-6 sm:text-lg">
                    {s.support}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
