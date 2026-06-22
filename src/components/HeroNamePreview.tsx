/* ==========================================================================
   TEMPORARY — hero name-size preview (route: /hero-name-preview).
   NOT part of the final site, and it does NOT touch the frozen hero.

   It STATICALLY reproduces the hero's final headline state (kicker name +
   three-line tagline) so the "RAFIQ" name can be judged at three sizes against
   the real tagline. Nothing here imports HeroStage/Summit or any animation; the
   classes are copied so the type/tracking/colour match, and only the NAME font
   size changes between panels (A current / B ~1.5x / C nameplate). The tagline
   is identical in all three so you can see how big the name gets before it
   competes with it. Delete this file + its route once a size is chosen.
   ========================================================================== */

type Variant = { id: string; label: string; nameSize: string };

// Only the font-size token differs; everything else on the kicker is held to the
// real hero's values (font-semibold uppercase tracking-[0.32em] text-teal).
const VARIANTS: Variant[] = [
  { id: "A", label: "A (current)", nameSize: "text-xs sm:text-sm" },
  { id: "B", label: "B (~1.5x, still subordinate)", nameSize: "text-[1.05rem] sm:text-[1.3rem]" },
  { id: "C", label: "C (nameplate, ~3x)", nameSize: "text-[1.9rem] sm:text-[2.5rem]" },
];

function HeroWords({ v }: { v: Variant }) {
  return (
    // Same warm hero ground (oatmeal body bg + paper-veil), same text column
    // widths/alignment as the real hero, so proportions read true.
    <section className="relative flex min-h-[78vh] items-center overflow-hidden bg-oatmeal paper-veil px-6 sm:px-10">
      {/* throwaway label chip */}
      <span className="absolute left-6 top-6 rounded-full bg-neutral-900 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-white sm:left-10">
        {v.label}
      </span>

      <div className="mx-auto w-full max-w-7xl">
        <div className="mx-auto max-w-[34rem] text-center sm:mx-0 sm:max-w-[44rem] sm:text-left lg:max-w-[52rem]">
          {/* KICKER name — the ONLY thing that changes size between panels. */}
          <p
            className={`mb-5 font-semibold uppercase tracking-[0.32em] text-teal sm:mb-7 ${v.nameSize}`}
          >
            Rafiq
          </p>

          {/* TAGLINE — identical in every panel (stays the visual hero). */}
          <h1 className="font-display font-medium leading-[1.02] text-balance text-ink [text-shadow:0_1px_0_rgba(237,230,217,0.6)]">
            <span className="block text-[clamp(2.5rem,5.6vw,4.3rem)]">Vision without execution</span>
            <span className="block text-[clamp(2.5rem,5.6vw,4.3rem)]">is hallucination.</span>
            <span className="mt-1 block text-[clamp(2.7rem,6vw,4.6rem)] italic text-teal">
              I do both.
            </span>
          </h1>
        </div>
      </div>
    </section>
  );
}

export default function HeroNamePreview() {
  return (
    // Own scroll container (scrolls even if the body is left position:fixed by a
    // prior overlay). Three full-width panels stacked so the vw-based tagline
    // clamps render at true size for a fair name-vs-tagline read.
    <main className="fixed inset-0 overflow-y-auto overscroll-contain bg-neutral-100">
      <div className="flex flex-col divide-y divide-neutral-300">
        {VARIANTS.map((v) => (
          <HeroWords key={v.id} v={v} />
        ))}
      </div>
    </main>
  );
}
