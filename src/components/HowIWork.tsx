/* ==========================================================================
   SECTION 4 — "How I work". The calm, still, thinking section that follows the
   two sanctioned wow moments (Hero, Selected Work).

   DELIBERATELY STATIC. No illustration, no character, no images. No scroll
   animation, no reveals, no fade-ins, no pinning. The content is simply present
   and you scroll to it like reading a beautifully set page. The stillness is the
   point: a restful, confident pause where all the quality lives in type and space.

   Treatment: four principles, each a hanging index number (01-04) + a bold
   display headline and a muted supporting line, separated by thin sage hairline
   rules. No cards, no boxes. They sit together in an editorial offset column.

   Because there is no motion at all, prefers-reduced-motion needs nothing
   disabled here; it is honored trivially.

   NOTE: copy below is FINAL. The eyebrow ("How I work") is final and its
   placeholder pill has been removed.
   ========================================================================== */

// Four principles, each a bold headline + one supporting line. Final copy.
type Principle = { headline: string; support: string };

const PRINCIPLES: Principle[] = [
  {
    headline: "I start with the win.",
    support:
      "Before anything begins, I get clear on what winning looks like and work backwards from it. Not just to finish the work, but to finish it well.",
  },
  {
    headline: "I get the right people in the room.",
    support:
      "I don't try to do it all alone. If someone can get us there faster or better, I bring them in, get everyone aligned on what matters, and we move together.",
  },
  {
    headline: "I stay curious before I decide.",
    support:
      "I'd rather understand a problem properly than rush to look decisive. That understanding is usually what makes the next move the right one.",
  },
  {
    headline: "I find the friction and remove it.",
    support:
      "Between where we are and the result, there's usually something slowing the work down. I look for it, clear it, and keep the effort moving.",
  },
];

export default function HowIWork() {
  return (
    <section
      id="how-i-work"
      className="relative bg-oatmeal px-6 py-28 sm:px-10 sm:py-36 lg:py-40"
    >
      {/* Wide content sits in an OFFSET column: pushed off the left margin with a
          deliberate right gutter of whitespace, so it reads as composed editorial
          rather than a centred block. */}
      <div className="mx-auto w-full max-w-6xl">
        <div className="lg:pl-[6%] xl:pl-[10%]">
          {/* Section label — matches the other sections' eyebrow treatment. */}
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold uppercase tracking-[0.24em] text-teal">
            How I work
          </p>

          {/* Four principles, separated by thin sage hairline rules. */}
          <div className="mt-12 border-t border-sage/30 sm:mt-14">
            {PRINCIPLES.map((p, i) => (
              <div
                key={i}
                className="grid grid-cols-[auto_1fr] items-baseline gap-x-5 border-b border-sage/30 py-8 sm:gap-x-8 sm:py-10 lg:gap-x-12"
              >
                {/* Quiet hanging index — the one structural device. */}
                <span className="select-none font-sans text-xs font-semibold tracking-[0.22em] text-sage/70 sm:text-sm">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="max-w-3xl">
                  <p className="font-display font-medium leading-[1.12] text-balance text-ink text-[clamp(1.3rem,2.9vw,2.15rem)]">
                    {p.headline}
                  </p>
                  <p className="mt-3 max-w-2xl text-pretty font-sans text-base leading-relaxed text-ink/65 sm:mt-4 sm:text-lg">
                    {p.support}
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
