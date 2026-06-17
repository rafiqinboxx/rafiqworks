/* ==========================================================================
   SECTION 5 — "Kind Words". Calm social proof. Two real quotes presented as
   EQUAL peers in a balanced side-by-side pair, fitting in roughly one screen.

   Deliberately NOT a testimonial cliche: no cards/boxes, no shadows, no round
   headshots, no star ratings, no company logos. The words ARE the design
   object, set large in warm Cormorant Garamond. Attribution stays a whisper:
   name only, small muted Inter, no role/title.

   The one "voices" device: a soft oversized quotation glyph in muted
   terracotta sitting behind each quote. Subtle, premium, never a billboard.
   Distinct from How I Work (hairline-separated statements), so the calm
   sections do not read as the same template twice.

   Motion: a single gentle fade/rise on entry via Reveal, which honors
   prefers-reduced-motion (content simply appears). No pinning, no spectacle.

   NOTE: these are REAL quotes/attributions, kept verbatim. The label still
   carries a "Placeholder copy" marker only because section copy across the
   site is being finalized in a later pass.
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
      className="relative bg-oatmeal px-6 py-28 sm:px-10 sm:py-36 lg:py-44"
    >
      <div className="mx-auto w-full max-w-6xl">
        {/* Section label — same eyebrow treatment as the other sections. */}
        <Reveal>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold uppercase tracking-[0.24em] text-teal">
            Kind words
            <span className="rounded-full border border-brown/30 px-2.5 py-0.5 text-[10px] font-medium tracking-[0.12em] text-brown/70">
              Placeholder copy
            </span>
          </p>
        </Reveal>

        {/* Balanced peer pair: two equal columns on desktop, stacked on mobile.
            Generous gap so the two quotes breathe and read as equals, not a
            grid of cards. */}
        <div className="mt-16 grid grid-cols-1 gap-16 sm:mt-20 md:grid-cols-2 md:gap-x-20 lg:gap-x-28">
          {QUOTES.map((q, i) => (
            <Reveal key={q.name} delay={i * 0.1}>
              <figure className="relative">
                {/* The one "voices" device: an oversized opening quotation
                    glyph in muted terracotta, sitting softly behind the words.
                    Decorative only, hidden from assistive tech. */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-1 -top-10 select-none font-display leading-none text-tan/35 text-[7rem] sm:-top-14 sm:text-[9rem]"
                >
                  &ldquo;
                </span>

                <blockquote className="relative font-display font-medium leading-[1.18] text-balance text-ink text-[clamp(1.5rem,2.8vw,2.15rem)]">
                  {q.words}
                </blockquote>

                {/* Understated attribution: name only, quiet muted Inter. */}
                <figcaption className="mt-7 flex items-center gap-3 font-sans text-sm tracking-[0.02em] text-brown/80">
                  <span aria-hidden="true" className="h-px w-6 bg-sage/50" />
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
