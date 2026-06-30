import { useEffect } from "react";
import { Link } from "react-router-dom";
import Reveal from "./Reveal";

/* ==========================================================================
   Case-study page for Selected Work card 01 — the AI Usage Diagnostic. A
   standalone, shareable page rendered at /work/ai-diagnostic (wired in App.tsx).

   Long-form prose in a centred max-w-3xl column; the four artifact images break
   constrained to the text-column width (max-w-3xl) so they don't overpower the
   prose. Built only on the
   site's existing tokens (oatmeal / ink / teal / sage, font-display, text-section,
   shadow-lift). Content blocks use the shared <Reveal> for entrance, the same way
   KindWords does. Copy is verbatim and must not be edited.

   Images load from /assets/ (where every other site image lives, same as the
   Selected Work card images). They render clean (no filter).
   ========================================================================== */

// Reusable back link, styled exactly like CaseStudyStub's.
function BackLink({ label }: { label: string }) {
  return (
    <Link
      to="/"
      className="group inline-flex items-center gap-2 text-sm font-medium uppercase tracking-[0.16em] text-teal transition-colors hover:text-ink"
    >
      <span className="transition-transform duration-300 group-hover:-translate-x-1">&larr;</span>
      {label}
    </Link>
  );
}

// A prose beat: teal eyebrow + a stack of paragraphs, in the narrow column.
function Beat({ eyebrow, children }: { eyebrow: string; children: React.ReactNode }) {
  return (
    <Reveal className="mx-auto mt-8 w-full max-w-3xl px-6 sm:mt-10 sm:px-10">
      <p className="text-sm font-semibold uppercase tracking-[0.24em] text-teal">{eyebrow}</p>
      <div className="mt-4 space-y-5 text-lg leading-relaxed text-ink/80">{children}</div>
    </Reveal>
  );
}

// A framed artifact image: oatmeal-deep mat, soft border + lift, clean (no
// duotone). Image is width-driven (h-auto) so each aspect ratio fits and nothing
// clips or overflows on mobile.
//   narrow: the questionnaire is a square shot; among three wide (~1.8:1) slides
//   it would tower over them at full column width. Capping its frame to max-w-md
//   makes the square render ~368px tall, roughly matching the wide slides' height,
//   and sit narrower (it is the taller shape). Aspect ratio is untouched
//   (w-full + h-auto), no crop. On mobile both are viewport-constrained, so this
//   has no effect there.
function Figure({ src, caption, narrow }: { src: string; caption: string; narrow?: boolean }) {
  return (
    <Reveal
      className={[
        "mx-auto mt-8 w-full px-6 sm:mt-10 sm:px-10",
        narrow ? "max-w-md" : "max-w-3xl",
      ].join(" ")}
    >
      <figure>
        <div className="overflow-hidden rounded-2xl border border-ink/10 bg-oatmeal-deep p-3 shadow-lift sm:p-4">
          <img
            src={src}
            alt=""
            loading="lazy"
            draggable={false}
            className="block h-auto w-full rounded-xl"
          />
        </div>
        <figcaption className="mt-4 text-center text-sm italic text-ink/55">{caption}</figcaption>
      </figure>
    </Reveal>
  );
}

const IMG = "/assets";

export default function DiagnosticCaseStudy() {
  // Standalone page: start at the top, not wherever the grid was scrolled to.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <main className="min-h-screen bg-oatmeal">
      {/* Top back link */}
      <div className="mx-auto w-full max-w-3xl px-6 pt-14 sm:px-10 sm:pt-20">
        <Reveal>
          <BackLink label="Back" />
        </Reveal>
      </div>

      {/* Opening */}
      <Reveal className="mx-auto mt-10 w-full max-w-3xl px-6 sm:mt-14 sm:px-10">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-teal">
          Some of my work / 01
        </p>
        <h1 className="mt-6 font-display text-section font-bold leading-[1.1] text-balance text-ink">
          Before the AI strategy, I mapped real usage.
        </h1>
        <p className="mt-6 max-w-2xl text-pretty text-xl leading-relaxed text-ink/70">
          A company-wide diagnostic across four teams. What people actually did with AI, before
          anyone decided what they should do.
        </p>
      </Reveal>

      {/* The first question */}
      <Beat eyebrow="The first question">
        <p>
          Most AI rollouts start with a tool or a policy. This one started with a question: what is
          everyone already doing?
        </p>
        <p>
          Adoption wasn't the problem. People had found AI on their own. The real question was
          whether anyone had looked at how they were using it before deciding what came next.
          Measuring first felt obvious. It mostly isn't.
        </p>
      </Beat>
      <Figure src={`${IMG}/questionnaire-intro.png`} caption="The survey opened by setting the terms." narrow />

      {/* What we asked */}
      <Beat eyebrow="What we asked">
        <p>
          The survey was built to be answered honestly, not to be graded. One line at the top set
          the terms: not a performance review. That mattered more than any question. People
          underreport what they think they're being judged on.
        </p>
        <p>
          Underneath, it asked the plain things: which tools, how often, for what, how much time
          saved, and the one task they wished AI would take off their hands. The point wasn't to
          measure enthusiasm. It was to find where AI had already entered the work.
        </p>
      </Beat>

      {/* What we found */}
      <Beat eyebrow="What we found">
        <p>
          149 people answered, across the four largest teams. Almost everyone was already using AI:
          97.3%, with nearly half using it every day. The tools clustered around a few names, and
          the use cases clustered too: summarizing notes, research, drafting replies.
        </p>
        <p>
          On the surface, a clean success story. High adoption, real time saved, little convincing
          required. But the averages hid more than they showed. A single company-wide number told
          you almost nothing about how any one team actually worked, and the gap between teams turned
          out to be the whole point.
        </p>
      </Beat>
      <Figure src={`${IMG}/org-snapshot.png`} caption="The organisation-level picture." />

      {/* Not one story, four */}
      <Beat eyebrow="Not one story, four">
        <p>The teams looked nothing alike.</p>
        <p>
          Most of the company looked like one team in particular: almost everyone using AI, but the
          time it saved staying thin, a few minutes here and there. High adoption, shallow payoff.
          Then the contrast: one team had folded AI deep into daily work, with people saving hours a
          day. A third reached for it mainly to look things up. Same company, same week, completely
          different relationships with the same tools.
        </p>
        <p>
          That was the finding that mattered. One AI strategy across all four would have fit none of
          them. A policy written for the deepest users would overwhelm the lightest. A policy written
          for the lightest would barely touch the people doing the most. Whatever came next needed
          company-wide rules, but team-level workflows.
        </p>
      </Beat>
      <Figure src={`${IMG}/team-snapshot.png`} caption="One team, up close." />

      {/* What the measuring revealed */}
      <Beat eyebrow="What the measuring revealed">
        <p>Looking closely also surfaced what high usage had quietly exposed.</p>
        <p>
          Sensitive information was entering public AI tools without a clear rule for what was
          allowed. AI-drafted client messages were sometimes leaving without a review step. The same
          habits that saved time were also creating exposure, and because usage was informal,
          ownership of that risk was unclear.
        </p>
        <p>
          None of it was reckless. It was what happens when adoption runs ahead of any agreement on
          how a tool should be used: no shared line on what data is safe to paste, no step where
          output gets checked before it leaves, no standard anyone had agreed to. The diagnostic
          didn't create those gaps. It made them visible, which is the part that's easy to skip and
          the reason the policy that followed had something real to fix.
        </p>
      </Beat>

      {/* Where it led */}
      <Beat eyebrow="Where it led">
        <p>
          The study was step one of five, and it was built that way from the start: measure, then
          set policy, then redesign the workflows, then train, then scale. Usage first, on purpose.
          You can't write a sensible rule for something you haven't looked at.
        </p>
        <p>
          The diagnostic became the basis for the AI policy that followed: what data could go where,
          what needed review, and which tools were approved.
        </p>
      </Beat>
      <Figure src={`${IMG}/roadmap.png`} caption="The diagnostic was step one." />

      {/* Close */}
      <Beat eyebrow="Close">
        <p>
          This was the first AI project I led. It became the basis for how the company governed AI
          before scaling it.
        </p>
        <p>
          The thinking underneath wasn't complicated. Look before you build. Measure before you
          mandate. Read the whole board before you move.
        </p>
      </Beat>

      {/* Bottom back link */}
      <div className="mx-auto mt-8 w-full max-w-3xl px-6 pb-20 sm:mt-10 sm:px-10 sm:pb-28">
        <Reveal>
          <BackLink label="Back to work" />
        </Reveal>
      </div>
    </main>
  );
}
