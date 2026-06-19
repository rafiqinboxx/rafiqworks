/* ==========================================================================
   SECTION 5 — "Kind Words". Calm social proof. Two real quotes (Tamanna
   Sakhala, Srobona Choudhury), understated text-only attribution, warm palette.

   Treatment: each quote sits in a restrained, barely-there warm card (soft
   rounded corners, faint fill, the lightest lift, no heavy border) that quietly
   evokes a social post without becoming loud UI. Deliberately LIGHTER, smaller,
   and quieter than the Selected Work image-cards so the two never read as the
   same card style. Quotes set in upright Cormorant; the words are the object.
   A soft quotation-mark accent and a name-only caption inside each card.

   No photos, no titles, no logos, no star ratings.

   Motion: a single gentle fade/rise on entry via Reveal, which honors
   prefers-reduced-motion (content simply appears). No pinning, no spectacle.

   NOTE: the quotes/attributions are REAL and verbatim. The label keeps a
   "Placeholder copy" marker only while site-wide section copy is finalized.
   ========================================================================== */
import Reveal from "./Reveal";

type Quote = { words: string; name: string };

// Real quotes, equal weight. Roughly 30 words each so the pair stays balanced.
const QUOTES: Quote[] = [
  {
    words:
      "During our highest-stakes campaigns, Rafiq was the one we turned to for content that actually moved people. His attention to detail and the way he built our online community were exceptional.",
    name: "Tamanna Sakhala",
  },
  {
    words:
      "Rafiq stayed calm under real pressure, valued the team's input, and made room for creativity. Under his leadership we delivered some of our most successful projects.",
    name: "Srobona Choudhury",
  },
];

export default function KindWords() {
  return (
    <section
      id="kind-words"
      className="relative bg-oatmeal px-6 py-28 sm:px-10 sm:py-36 lg:py-40"
    >
      <div className="mx-auto w-full max-w-6xl">
        {/* Section label — shared site-wide eyebrow treatment. */}
        <Reveal>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold uppercase tracking-[0.24em] text-teal">
            Kind words
            <span className="rounded-full border border-brown/30 px-2.5 py-0.5 text-[10px] font-medium tracking-[0.12em] text-brown/70">
              Placeholder copy
            </span>
          </p>
        </Reveal>

        {/* Two equal cards, side by side on desktop, stacked on mobile. */}
        <div className="mt-12 grid grid-cols-1 gap-8 sm:mt-14 md:grid-cols-2 md:gap-10">
          {QUOTES.map((q, i) => (
            <Reveal key={q.name} delay={i * 0.1}>
              {/* Restrained card: soft rounded corners, barely-there warm fill,
                  the faintest lift. Intentionally lighter and quieter than the
                  Selected Work cards. No heavy border, no loud social UI. */}
              <figure className="relative h-full rounded-[1.75rem] bg-brown/[0.05] p-8 shadow-[0_1px_2px_rgba(58,46,38,0.04)] sm:p-10">
                {/* Soft quotation-mark accent, decorative only. */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-6 top-4 select-none font-display leading-none text-sage/25 text-[5rem]"
                >
                  &ldquo;
                </span>
                <blockquote className="relative font-display font-medium leading-[1.2] text-balance text-ink text-[clamp(1.35rem,2.2vw,1.8rem)]">
                  {q.words}
                </blockquote>
                {/* Understated attribution: name only, quiet muted Inter. */}
                <figcaption className="mt-7 font-sans text-sm tracking-[0.02em] text-brown/80">
                  {q.name}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
