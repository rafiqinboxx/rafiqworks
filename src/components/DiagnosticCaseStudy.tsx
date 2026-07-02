import { useEffect } from "react";
import { Link } from "react-router-dom";
import Reveal from "./Reveal";

/* ==========================================================================
   Case-study page for Selected Work card 01 — the AI Usage Diagnostic. A
   standalone, shareable page rendered at /work/ai-diagnostic (wired in App.tsx).

   Long-form prose in a centred max-w-3xl column; the four artifact images are
   framed (oatmeal-deep mat, soft border + lift). Built only on the site's
   existing tokens. Content blocks use the shared <Reveal> for entrance, the same
   way KindWords does. Copy is verbatim and must not be edited.

   Images load from /assets/ (where every other site image lives, same as the
   Selected Work card images). They render clean (no filter).
   ========================================================================== */

// Reusable back link, styled exactly like CaseStudyStub's. Returns to the main
// site's Selected Work section; the { skipIntro } nav-state tells App not to
// replay the intro (the reader already passed it on the way in).
function BackLink({ label }: { label: string }) {
  return (
    <Link
      to="/#work"
      state={{ skipIntro: true }}
      className="group inline-flex items-center gap-2 text-sm font-medium uppercase tracking-[0.16em] text-teal transition-colors hover:text-ink"
    >
      <span className="transition-transform duration-300 group-hover:-translate-x-1">&larr;</span>
      {label}
    </Link>
  );
}

// A prose beat: bold teal eyebrow + a stack of paragraphs, in the narrow column.
// Between-section gap = this Reveal's top margin (mt-7 sm:mt-8). The within-section
// spacing (eyebrow -> paragraphs, paragraph -> paragraph) is deliberately left as-is.
function Beat({ eyebrow, children }: { eyebrow: string; children: React.ReactNode }) {
  return (
    <Reveal className="mx-auto mt-7 w-full max-w-3xl px-6 sm:mt-8 sm:px-10">
      <p className="font-display text-2xl font-bold leading-tight text-pretty text-ink sm:text-3xl">
        {eyebrow}
      </p>
      <div className="mt-4 space-y-5 text-lg leading-relaxed text-ink/80">{children}</div>
    </Reveal>
  );
}

// A framed artifact image: oatmeal-deep mat, soft border + lift, clean (no
// duotone). Image is width-driven (h-auto) so each aspect ratio fits and nothing
// clips or overflows on mobile.
//   narrow: the questionnaire is a square shot; among three wide (~1.8:1) slides
//   it would tower over them at full column width. Capping its frame to max-w-md
//   makes the square render ~334px tall, roughly matching the wide slides' height,
//   and sit narrower (it is the taller shape). Aspect ratio is untouched
//   (w-full + h-auto), no crop. On mobile both are viewport-constrained.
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
        <p className="text-sm font-bold uppercase tracking-[0.24em] text-teal">
          Some of my work / 01
        </p>
        <h1 className="mt-6 font-display text-section font-bold leading-[1.1] text-balance text-ink">
          Before the AI strategy, I mapped real usage.
        </h1>
        <p className="mt-6 max-w-2xl text-pretty text-xl leading-relaxed text-ink/70">
          Before policy, workflows, or training, I asked a simpler question first: what is everyone
          already doing?
        </p>
      </Reveal>

      {/* The first question */}
      <Beat eyebrow="The first question">
        <p>
          AI rollouts usually start with the visible things: a tool, a policy, a training plan. That
          was the natural path here too.
        </p>
        <p>
          But it would have been easy to build all of that on a false picture. The honest move was
          to measure first. Before deciding how AI should be used, find out how it already was. So I
          surveyed the four largest teams and asked them plainly, in a form that opened with one
          line: not a performance review. People underreport what they think they're being judged
          on, and I needed the truth, not the safe answer.
        </p>
      </Beat>
      <Figure src={`${IMG}/questionnaire-intro.png`} caption="The survey opened by setting the terms." narrow />

      {/* What I found */}
      <Beat eyebrow="What I found">
        <p>
          Of 149 people across four teams, 97.3% were already using AI, with nearly half using it
          every day. This hadn't come from a formal rollout. People had adopted the tools on their
          own and built them into the work: summarizing notes, research, and drafting client replies
          were the top three use cases, with 94, 89, and 75 people relying on them.
        </p>
        <p>
          And they weren't using one tool, they were using everything. ChatGPT led with 138
          mentions, more than every other tool combined, then Gemini at 95 and Perplexity at 39,
          trailed by a handful of others. Eight-plus tools in the wild, none of them coordinated. By
          the time policy entered the conversation, AI was already part of how the company ran.
        </p>
      </Beat>
      <Figure src={`${IMG}/org-snapshot.png`} caption="The organisation-level picture." />

      {/* The number that misled */}
      <Beat eyebrow="The number that misled">
        <p>97.3% looks like a finished job. It wasn't.</p>
        <p>
          Because for three of the four teams, the typical person was saving under thirty minutes a
          day. High usage, modest returns. The company didn't have an adoption problem, it had a
          depth problem, and the impressive headline number was hiding it. Everyone had picked up the
          tools. Almost no one had gone deep. That gap, between using AI and getting meaningful value
          from it, was the real problem to solve, and you could only see it once you stopped looking
          at the average.
        </p>
      </Beat>

      {/* Why the teams split */}
      <Beat eyebrow="Why the teams split">
        <p>
          So I broke it down by team, and the tidy number fell apart in a way that turned out to make
          complete sense.
        </p>
        <p>
          One team lived inside these tools, at full usage, most of them saving one to two hours a
          day and some saving more. Another team used AI just as widely but barely gained from it,
          more than half saving under thirty minutes. Same company, same week, same tools available,
          and one team was getting several times the return of another.
        </p>
        <p>
          The difference wasn't skill or willingness. It was the shape of the work. The teams that
          gained the most had thinking time, room to research, test, and build AI into how they
          worked. The teams that gained the least worked in tighter operational loops, with less
          uninterrupted time to experiment or redesign their own workflows. They wanted AI as much as
          anyone. They just had no gaps to use it in, so they reached for it in the seconds between
          tasks and never got past the surface. The deep teams even found different tools,
          specialized ones like NotebookLM that the higher-volume teams never had time to discover.
          Adoption wasn't a function of how much people liked AI. It was a function of whether their
          day left any room for it.
        </p>
        <p>
          That changed the shape of the next step. The policy could be company-wide, but the
          workflows and the training couldn't be generic.
        </p>
      </Beat>
      <Figure src={`${IMG}/team-snapshot.png`} caption="One team, up close." />

      {/* What high usage was quietly costing */}
      <Beat eyebrow="What high usage was quietly costing">
        <p>Looking this closely also surfaced what informal adoption had exposed.</p>
        <p>
          Sensitive information was entering public AI tools with no rule for what was allowed.
          AI-drafted client messages were sometimes leaving without a review step. The same habits
          that saved time were also creating exposure, and because usage was informal, ownership of
          that risk was unclear. None of it was reckless. It's just what happens when adoption runs
          ahead of any agreement on how the tools should be used: no shared line on what's safe to
          paste, no review step before something reaches a client, no standard anyone had signed up
          to. The diagnostic didn't create those gaps. It made them visible, which is the part that's
          easy to skip and the reason the policy that came next had something real to fix.
        </p>
      </Beat>

      {/* Where it led */}
      <Beat eyebrow="Where it led">
        <p>
          The study was step one of five, and it was built that way on purpose: measure, then set
          policy, then redesign the workflows, then train, then scale. You can't write a sensible
          rule for something you haven't looked at.
        </p>
        <p>
          And the next steps weren't guesses. When I'd asked people the one task they wished AI would
          take off their hands, the answers clustered hard: data entry, note-taking, follow-ups,
          transcription, and review-heavy admin. The roadmap became much clearer from what people had
          already told me they needed. The diagnostic became the basis for the AI policy that
          followed, what data could go where, what needed review, which tools were approved, and gave
          the rollout a starting point based on evidence, not assumption.
        </p>
      </Beat>
      <Figure src={`${IMG}/roadmap.png`} caption="The diagnostic was step one." />

      {/* Close — no eyebrow */}
      <Reveal className="mx-auto mt-7 w-full max-w-3xl px-6 sm:mt-8 sm:px-10">
        <div className="space-y-5 text-lg leading-relaxed text-ink/80">
          <p>
            The most useful part of this project was also the least technical: not skipping the
            measurement step. Strategy came later. First, we needed to know what was actually
            happening.
          </p>
          <p>That picture is easy to skip. It's also where the useful strategy starts.</p>
        </div>
      </Reveal>

      {/* Bottom back link */}
      <div className="mx-auto mt-7 w-full max-w-3xl px-6 pb-20 sm:mt-8 sm:px-10 sm:pb-28">
        <Reveal>
          <BackLink label="Back to work" />
        </Reveal>
      </div>
    </main>
  );
}
