import Reveal from "./Reveal";

/* ==========================================================================
   TRANSITIONAL "thesis" beat. A single statement that sits alone between
   Selected Work and How I Work, like a chapter-break line in a book: no label,
   no support copy, no actions. Its weight comes entirely from isolation —
   generous vertical space and a large, calm Spectral statement, centered.

   Background = BASE oatmeal so the flat-band alternation reads naturally INTO
   How I Work (which sits on the DEEPER tone): base -> deep is a proper tone
   change. See note in App.tsx.

   Motion: only the shared Reveal fade/rise on scroll-in (honors reduced-motion).
   No pin, no heavy animation.
   ========================================================================== */

export default function Thesis() {
  return (
    <section
      id="thesis"
      className="relative bg-oatmeal px-6 py-32 sm:px-10 sm:py-40 lg:py-48"
    >
      <Reveal className="mx-auto w-full max-w-5xl text-center">
        <p className="font-display font-medium leading-[1.18] text-balance text-ink text-[clamp(1.85rem,4.2vw,3.5rem)]">
          As expertise becomes easier to access, the edge moves to learning fast, seeing the
          pattern, and executing well.
        </p>
      </Reveal>
    </section>
  );
}
