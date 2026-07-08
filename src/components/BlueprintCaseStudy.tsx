import { useEffect } from "react";
import { Link } from "react-router-dom";
import Reveal from "./Reveal";

/* ==========================================================================
   Case-study page for Selected Work card 02 — the Healthcare AI Blueprint. A
   standalone, shareable page rendered at /work/blueprint (wired in App.tsx).

   Matches card 01 (DiagnosticCaseStudy) exactly: long-form prose in a centred
   max-w-3xl column; framed artifact images (oatmeal-deep mat, soft border +
   lift, italic caption, no filter); the same back links, eyebrow style/weight,
   and section spacing. Copy is verbatim and must not be edited.

   The four images have different aspect ratios (orchestration/deployment wide,
   readiness tall, approval-matrix wide); each is framed centred in its own
   width-driven container, no forced height and no crop. Images and the PDF load
   from /assets/ (where every other site asset lives).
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
// Between-section gap = this Reveal's top margin (mt-7 sm:mt-8). Within-section
// spacing (eyebrow -> paragraphs, paragraph -> paragraph) matches card 01.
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
// filter). Image is width-driven (h-auto) so each aspect ratio fits and nothing
// clips or overflows on mobile. The three wide images render at full column
// width; their differing aspect ratios each set their own height.
//   narrow: the readiness image is nearly square, so at the full column width it
//   towers over the wide (~2:1) slides. Capping its frame to max-w-[38rem] (a
//   middle size, roughly halfway between the full column and the tighter max-w-md
//   it first used) keeps it in proportion with the others while still reading
//   comfortably. Aspect ratio is untouched (w-full + h-auto), no crop.
function Figure({ src, caption, narrow }: { src: string; caption: string; narrow?: boolean }) {
  return (
    <Reveal
      className={[
        "mx-auto mt-8 w-full px-6 sm:mt-10 sm:px-10",
        narrow ? "max-w-[38rem]" : "max-w-3xl",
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

export default function BlueprintCaseStudy() {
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
          Some of my work / 02
        </p>
        <h1 className="mt-6 font-display text-section font-bold leading-[1.1] text-balance text-ink">
          AI in Healthcare needed a clear plan. I built the blueprint for that.
        </h1>
        <p className="mt-6 max-w-2xl text-pretty text-xl leading-relaxed text-ink/70">
          A vendor-neutral reference for what to route, what to verify, what to govern, and what to
          budget. Built in healthcare, on a method that travels.
        </p>
      </Reveal>

      {/* Why I built it */}
      <Beat eyebrow="Why I built it">
        <p>Every organization rushing into AI hits the same wall.</p>
        <p>
          Not &ldquo;which tool is best,&rdquo; but &ldquo;how do we actually put this into a business
          where the output matters and the mistakes are expensive.&rdquo;
        </p>
        <p>
          There was no single answer to point people to. The useful information was scattered across
          research papers, regulatory guidance, vendor documentation, benchmarks, and cost models,
          each with a piece of the picture and none with the whole.
        </p>
        <p>
          I brought it into one working reference: a way to move from &ldquo;we should use AI&rdquo;
          to &ldquo;here is how we route it, verify it, govern it, and pay for it.&rdquo;
        </p>
        <p>
          Healthcare was the hardest test case I knew: real consequences, real regulation, and real
          patient data you cannot afford to mishandle.
        </p>
        <p>
          But almost none of the method is about healthcare. It&rsquo;s about implementing AI anywhere
          the stakes are real.
        </p>
      </Beat>

      {/* The core idea */}
      <Beat eyebrow="The core idea: don't pick one AI, orchestrate several">
        <p>
          The most common mistake is treating AI as one thing, a single tool you adopt and roll out.
        </p>
        <p>It isn&rsquo;t.</p>
        <p>
          No model is best at everything, and betting a whole organization on one is how you end up
          with the wrong tool for most of the work.
        </p>
        <p>
          The better model is orchestration: route each task to the tool built for it. Research to
          the one that cites sources, drafting to the one tuned for writing, reasoning to the one
          built for it, and a human review step before anything consequential leaves.
        </p>
        <p>That principle applies beyond healthcare.</p>
      </Beat>
      <Figure
        src={`${IMG}/blueprint-orchestration.png`}
        caption="The orchestration model: route, execute, verify, use."
      />

      {/* Before the tools, the readiness */}
      <Beat eyebrow="Before the tools, the readiness">
        <p>The instinct is to start with the tool.</p>
        <p>
          The document starts earlier, with a question most rollouts skip: is the organization
          actually ready?
        </p>
        <p>
          So it includes a readiness assessment: a checklist any company can run before spending on
          tools.
        </p>
        <p>
          Is there a budget and an owner? Can IT provision and secure the tools? Is there a rule for
          what data can go where? Are the workflows even documented?
        </p>
        <p>
          You score it, and the score tells you whether to start or to fix the gaps first.
        </p>
        <p>
          It&rsquo;s the least glamorous page in the document and the one I&rsquo;d point a leader to
          first.
        </p>
        <p>
          It also starts with the data. Before choosing a model, the document asks whether the
          underlying records are complete, accurate, current, and governed.
        </p>
        <p>If the data is broken, the AI output will be broken too.</p>
        <p>Data is the asset. AI only renders what the system gives it.</p>
      </Beat>
      <Figure
        src={`${IMG}/blueprint-readiness.png`}
        caption="The readiness assessment, run before any tool decision."
        narrow
      />

      {/* Governing by consequence */}
      <Beat eyebrow="Governing by consequence">
        <p>
          Not every AI use carries the same risk, so not every use should clear the same bar.
        </p>
        <p>
          Drafting an internal email is not the same as supporting a clinical decision, approving a
          claim, or flagging a safety risk.
        </p>
        <p>
          Treating them the same is how organizations either freeze out of caution or move recklessly.
        </p>
        <p>
          The document maps use cases to risk levels, and escalates the review to match.
        </p>
        <p>
          Low-risk work gets a light touch. High-consequence work gets qualified human ownership
          before any output is used. Some things are simply prohibited.
        </p>
        <p>
          It turns &ldquo;be careful with AI&rdquo; into a table someone can actually apply.
        </p>
      </Beat>
      <Figure
        src={`${IMG}/blueprint-approval-matrix.png`}
        caption="Use cases mapped to risk, with review escalating by consequence."
      />

      {/* Choosing how to deploy */}
      <Beat eyebrow="Choosing how to deploy">
        <p>
          Once an organization is ready and knows how it will govern AI, one decision remains: how to
          actually run it.
        </p>
        <p>
          There are three broad paths, which I label Model A, B, and C in the document.
        </p>
        <p>
          Model A orchestrates several specialized tools. Model B commits to a single enterprise
          platform. Model C is a custom build using direct API access and routing logic.
        </p>
        <p>
          Each trades off differently on speed, cost, control, and the engineering it demands.
        </p>
        <p>
          There&rsquo;s no universal right answer, so the document doesn&rsquo;t pretend there is.
        </p>
        <p>
          It lays the three models side by side on the factors that actually decide the choice: setup
          time, cost, lock-in, and engineering needed.
        </p>
        <p>
          That lets a leader match the model to their reality instead of a vendor&rsquo;s pitch.
        </p>
      </Beat>
      <Figure
        src={`${IMG}/blueprint-deployment.png`}
        caption="Three deployment models, compared on what actually decides the choice."
      />

      {/* What's in the full document */}
      <Beat eyebrow="What's in the full document">
        <p>
          The page is the shape. The document is the depth: foundations, tools, verification and
          risk, governance, deployment, and operations.
        </p>
        <p>
          It&rsquo;s built on 100+ cited sources, and it&rsquo;s honest about its own limits: what it
          is, what it isn&rsquo;t, and where the judgment is mine versus the evidence&rsquo;s.
        </p>
        <p>The prices, benchmarks, and vendor details are a snapshot; they will age.</p>
        <p>
          The method underneath - what to measure, how to route, verify, and govern - will not.
        </p>
        <div className="pt-2">
          <a
            href={`${IMG}/blueprint.pdf`}
            download="Blueprint.pdf"
            className="group inline-flex items-center justify-center gap-2 rounded-full bg-teal px-8 py-4 text-base font-semibold text-oatmeal shadow-lift transition-transform duration-300 hover:-translate-y-0.5"
          >
            Download the full blueprint (PDF)
            <span className="transition-transform duration-300 group-hover:translate-y-0.5">
              &darr;
            </span>
          </a>
        </div>
      </Beat>

      {/* Close — no eyebrow */}
      <Reveal className="mx-auto mt-7 w-full max-w-3xl px-6 sm:mt-8 sm:px-10">
        <div className="space-y-5 text-lg leading-relaxed text-ink/80">
          <p>
            This is the manual I wanted to hand people when they asked me where to start with AI.
          </p>
          <p>
            Built in healthcare, but the questions it answers are the same in any serious AI rollout:
            what&rsquo;s ready, what&rsquo;s risky, what needs review, and what&rsquo;s worth paying
            for.
          </p>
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
