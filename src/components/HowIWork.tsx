/* ==========================================================================
   SECTION 4 — "How I work". The calm, still, thinking section that follows the
   two sanctioned wow moments (Hero, Selected Work).

   DELIBERATELY STATIC. No illustration, no character, no images. No scroll
   animation, no reveals, no fade-ins, no pinning. The content is simply present
   and you scroll to it like reading a beautifully set page. The stillness is the
   point: a restful, confident pause where all the quality lives in type and space.

   Treatment: three PURE single statements (no support text), each an index
   number (01/02/03) + the statement in Cormorant Garamond, separated by thin
   sage hairline rules. No cards, no boxes. All three sit together in one
   compact screen, set in an editorial offset column with generous space.

   Because there is no motion at all, prefers-reduced-motion needs nothing
   disabled here; it is honored trivially.

   NOTE: copy below is PLACEHOLDER (flagged in the UI beside the label). It is
   sized to real statement length so the layout survives the real wording later.
   ========================================================================== */

// Three single statements, no support lines. Placeholder, on-theme with the
// "research-driven execution" thesis.
const STATEMENTS: string[] = [
  "I start with the question everyone skipped, then build the system that answers it.",
  "Ship something real early, learn from first contact, and let the evidence redraw the plan.",
  "The hard part is judgment under pressure, never the tools. I keep the human call in the loop.",
];

export default function HowIWork() {
  return (
    <section
      id="how-i-work"
      className="relative bg-oatmeal-deep px-6 py-28 sm:px-10 sm:py-36 lg:py-40"
    >
      {/* Wide content sits in an OFFSET column: pushed off the left margin with a
          deliberate right gutter of whitespace, so it reads as composed editorial
          rather than a centred block. */}
      <div className="mx-auto w-full max-w-6xl">
        <div className="lg:pl-[6%] xl:pl-[10%]">
          {/* Section label — matches the other sections' eyebrow treatment. */}
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold uppercase tracking-[0.24em] text-teal">
            How I work
            <span className="rounded-full border border-brown/30 px-2.5 py-0.5 text-[10px] font-medium tracking-[0.12em] text-brown/70">
              Placeholder copy
            </span>
          </p>

          {/* Three statements, separated by thin sage hairline rules. */}
          <div className="mt-12 border-t border-sage/30 sm:mt-14">
            {STATEMENTS.map((line, i) => (
              <div
                key={i}
                className="grid grid-cols-[auto_1fr] items-baseline gap-x-5 border-b border-sage/30 py-6 sm:gap-x-8 sm:py-8 lg:gap-x-12"
              >
                {/* Quiet hanging index — the one structural device. */}
                <span className="select-none font-sans text-xs font-semibold tracking-[0.22em] text-sage/70 sm:text-sm">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="max-w-3xl font-display font-medium leading-[1.12] text-balance text-ink text-[clamp(1.3rem,2.9vw,2.15rem)]">
                  {line}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
