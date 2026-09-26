import { useEffect } from "react";
import { Link } from "react-router-dom";
import Reveal from "./Reveal";

/* ==========================================================================
   Case-study page for Selected Work card 01 — Message Found. A standalone,
   shareable page rendered at /work/message-found (wired in App.tsx).

   Mirrors the structure of the other four case studies: long-form prose in a
   centred max-w-3xl column, framed artifacts, shared <Reveal> for entrance,
   built only on existing tokens. Copy is verbatim from
   assets-src/message-found-case-study.md and must not be edited.

   THREE THINGS ARE NEW HERE, and this file is the reference for them:
     1. SEMANTIC HEADINGS. Section headings are real <h2>, and section 3's four
        findings are <h3>. The other four case studies still use <p> for their
        section headings (a separate round). The classes below reproduce that
        <p> treatment EXACTLY, so this page is semantically better and visually
        identical to its siblings.
     2. TABLES. No table styling existed anywhere on the site, and Tailwind's
        Preflight strips borders, so the treatment below is bespoke.
     3. LISTS. Preflight also strips list markers, so they are restored
        explicitly. There is no typography plugin to lean on.
   ========================================================================== */

// Reusable back link, styled exactly like the other case studies'. Returns to
// the main site's Selected Work section; the { skipIntro } nav-state tells App
// not to replay the intro (the reader already passed it on the way in).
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

/** Section heading treatment, shared by the <h2> and <h3> levels so they can
    never drift apart. `sub` is the h3 step: one size down at each breakpoint,
    everything else identical. */
const HEADING = "font-display font-bold leading-tight text-pretty text-ink";
const H2 = `${HEADING} text-2xl sm:text-3xl`;
const H3 = `${HEADING} text-xl sm:text-2xl`;

// A prose beat: section heading + a stack of paragraphs, in the narrow column.
// Between-section gap = this Reveal's top margin (mt-7 sm:mt-8), matching the
// other case studies exactly.
function Beat({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <Reveal className="mx-auto mt-7 w-full max-w-3xl px-6 sm:mt-8 sm:px-10">
      <h2 className={H2}>{heading}</h2>
      <div className="mt-4 space-y-5 text-lg leading-relaxed text-ink/80">{children}</div>
    </Reveal>
  );
}

/** One of section 3's four findings. The number is real sequence information
    (four experiments, run in order, four changes to the product), so it is kept
    as part of the heading rather than decoration, and tinted teal-deep to sit
    back from the words it counts. teal-deep is the accessible accent: plain
    teal fails 4.5:1 on oatmeal at small sizes. */
function Finding({ n, heading, children }: { n: number; heading: string; children: React.ReactNode }) {
  return (
    <div className="mt-7 sm:mt-8">
      <h3 className={H3}>
        <span className="text-teal-deep">{n}.</span> {heading}
      </h3>
      <div className="mt-4 space-y-5 text-lg leading-relaxed text-ink/80">{children}</div>
    </div>
  );
}

/** A comparison table, framed in the SAME mat as the artifact images
    (oatmeal-deep, soft border, lift). That is deliberate: on this page the
    tables ARE artifacts, the same kind of evidence as a screenshot, so they
    carry the same visual weight rather than reading as loose body text.

    OVERFLOW: the mat scrolls horizontally on its own (overflow-x-auto) and the
    table holds a min width, so narrow screens scroll the TABLE and never the
    PAGE. The clipped column at the rounded edge is the affordance.

    CAVEAT: rendered as the <figcaption>, but NOT in the image-caption register
    (centred, italic, ink/55). These sentences qualify the claim the table
    makes, so they are left-aligned, upright and a step more legible. A caption
    labels; a caveat argues. */
function DataTable({
  head,
  rows,
  caveat,
}: {
  head: string[];
  rows: string[][];
  caveat: string;
}) {
  return (
    <Reveal className="mx-auto mt-8 w-full max-w-3xl px-6 sm:mt-10 sm:px-10">
      <figure>
        <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-oatmeal-deep p-3 shadow-lift sm:p-4">
          <table className="w-full min-w-[34rem] border-collapse text-left">
            <thead>
              <tr className="border-b border-ink/20">
                {head.map((h, i) => (
                  <th
                    key={i}
                    scope="col"
                    className="px-3 pb-3 text-xs font-bold uppercase tracking-[0.14em] text-teal-deep sm:text-sm"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, ri) => (
                <tr key={ri} className="border-b border-ink/10 last:border-b-0">
                  <th
                    scope="row"
                    className="px-3 py-3 text-left text-base font-medium leading-snug text-ink"
                  >
                    {r[0]}
                  </th>
                  {r.slice(1).map((c, ci) => (
                    <td key={ci} className="px-3 py-3 text-base tabular-nums text-ink/80">
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <figcaption className="mt-4 text-sm leading-relaxed text-ink/65">{caveat}</figcaption>
      </figure>
    </Reveal>
  );
}

/** Bulleted list. Preflight removes markers, so list-disc is restored
    explicitly and the marker tinted teal-deep, which is the only accent the
    page uses at this size. Every item in this page's lists opens with a bold
    lead-in, so the marker stays small and quiet and lets that lead-in carry. */
function Bullets({ children }: { children: React.ReactNode }) {
  return (
    <ul className="mt-5 list-disc list-outside space-y-3 pl-5 marker:text-teal-deep">{children}</ul>
  );
}

function Bullet({ lead, children }: { lead: string; children: React.ReactNode }) {
  return (
    <li className="pl-1 text-lg leading-relaxed text-ink/80">
      <strong className="font-semibold text-ink">{lead}</strong> {children}
    </li>
  );
}

const IMG = "/assets";

export default function MessageFoundCaseStudy() {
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
          After years of using AI, I built my own product.
        </h1>
        <p className="mt-6 max-w-2xl text-pretty text-xl leading-relaxed text-ink/70">
          An audience research tool that finds the experiences people describe online.
        </p>
      </Reveal>

      {/* 1 */}
      <Beat heading="My first AI product">
        <p>
          I've spent years using AI and helping teams adopt it. Building an AI product of my own,
          from scratch, turned out to be a different thing entirely.
        </p>
        <p>
          It started in August with a simple question: could NotebookLM turn large volumes of
          customer feedback into marketing insight? I tested it on what I had. I collected every
          public review of our company I could find, positive and negative, sorted them by platform,
          and gave them to NotebookLM. The patterns that came back were specific and useful.
        </p>
        <p>
          But that only worked because the data already existed. I knew where every review lived and
          how to collect it. The real goal was bigger: an audience research tool that works for any
          topic, starting without a ready-made dataset. It would have to find the right conversations
          on its own, then decide which ones describe a real experience.
        </p>
        <p>That's what I spent the next 45 days building.</p>
      </Beat>

      {/* 2 */}
      <Beat heading="What it does">
        <p>
          Message Found is an audience research tool for marketers. Mention-tracking tools show what
          people are talking about. This one looks for what they have experienced.
        </p>
        <p>
          You give it a company and a topic. It reads public conversations on YouTube and X, keeps
          only the ones where people describe their own experience, and finds the experiences that
          repeat. Each finding comes with the audience's exact words and the conversations behind it.
        </p>
        <p>
          From there, a marketer can compare their current messaging against what the audience
          actually says, turn a finding into ad hooks, or generate a marketing brief grounded in the
          research.
        </p>
      </Beat>

      {/* The demo. preload="none" so nothing downloads until the reader presses
          play: the file is 45.8 MiB. It is remuxed for faststart, so playback
          and seeking start from a small range request rather than a full
          download. No autoplay, no mute, no loop. */}
      <Reveal className="mx-auto mt-8 w-full max-w-3xl px-6 sm:mt-10 sm:px-10">
        <div className="overflow-hidden rounded-2xl border border-ink/10 bg-oatmeal-deep p-3 shadow-lift sm:p-4">
          <video
            className="block aspect-video h-auto w-full rounded-xl bg-ink/5"
            controls
            preload="none"
            playsInline
            poster={`${IMG}/message-found-poster.webp`}
            aria-label="Message Found product demo"
          >
            <source src={`${IMG}/message-found-demo.mp4`} type="video/mp4" />
          </video>
        </div>
      </Reveal>

      <Reveal className="mx-auto mt-7 w-full max-w-3xl px-6 sm:mt-8 sm:px-10">
        <div className="space-y-5 text-lg leading-relaxed text-ink/80">
          <p>
            I'm not a coder. I built this with Codex and Claude Code. I defined the scope, designed
            the user journeys, set the evidence rules and tested the product.
          </p>
        </div>
      </Reveal>

      {/* 3 */}
      <Beat heading="Test first, build second">
        <p>
          My first plan was a scraper I assumed could run inside ChatGPT. It couldn't, and working
          out why taught me how APIs and hosting actually fit together.
        </p>
        <p>
          I also asked ChatGPT to teach me product management step by step while I built. So instead
          of starting with screens, I spent three days in mid-August running nine small experiments,
          each testing whether one step could work before anything was built around it. Four of them
          changed the product.
        </p>
      </Beat>

      <Reveal className="mx-auto w-full max-w-3xl px-6 sm:px-10">
        <Finding n={1} heading="Popular isn't the same as relevant">
          <p>
            Of 986 YouTube videos that looked promising on engagement and format, 282 failed a
            relevance check. Now a source has to be on topic before its popularity counts at all.
          </p>
        </Finding>

        <Finding n={2} heading="Real experiences are rare">
          <p>
            Of 1,144 comments, the model judged only 77 to describe a problem the person had lived
            through. More data wasn't the answer. Deciding what counts was. So qualification became
            the core of the product: every conversation is checked against a written definition of a
            real experience, and only those that pass move on.
          </p>
        </Finding>

        <Finding n={3} heading="The AI was too eager">
          <p>
            I checked its labels against 149 comments labelled by hand. It caught 17 of the 18 real
            experiences. The problem was the 20 it flagged that weren't, reading experiences into
            comments that never stated them. A stricter definition, and a switch of model, cut those
            false alarms from 20 to 12 while still catching nearly all the real ones. That became a
            core rule: the comment itself has to state the experience. Context can explain it, but
            can't supply it.
          </p>
        </Finding>

        <Finding n={4} heading="Guessing which sources would be rich didn't work">
          <p>
            The AI could roughly separate promising sources from weak ones, but it ranked them
            poorly. The videos it expected to be best barely matched the ones that actually were. So
            collection now samples widely first, then goes deeper wherever real experiences turn up.
          </p>
        </Finding>
      </Reveal>

      <Reveal className="mx-auto mt-7 w-full max-w-3xl px-6 sm:mt-8 sm:px-10">
        <div className="space-y-5 text-lg leading-relaxed text-ink/80">
          <p>
            The product I had imagined collected conversations. The product I needed decided which
            ones counted.
          </p>
        </div>
      </Reveal>

      {/* 4 */}
      <Beat heading="Choosing the models">
        <p>
          Choosing a model meant testing, not trusting reputations. I tested models from OpenAI,
          Google, Anthropic and xAI on the same job: collect 1,000 conversations on a topic and keep
          the real experiences.
        </p>
        <p>
          My first two attempts at a fair comparison failed, once on technical errors and once
          because my laptop went to sleep mid-run. So I ran a clean one: one topic, three models, no
          interruptions.
        </p>
      </Beat>

      <DataTable
        head={["", "Gemini 3.6 Flash", "GPT-5.6 Terra", "GPT-5.6 Sol"]}
        rows={[
          ["Conversations collected and read", "1,000", "1,000", "1,000"],
          ["Kept as real experiences", "220", "145", "232"],
          ["Time taken", "29m 19s", "12m 35s", "26m 41s"],
        ]}
        caveat="Each model collected its own 1,000 conversations on the same topic, so these are single-run collection results, not accuracy scores."
      />

      <Reveal className="mx-auto mt-7 w-full max-w-3xl px-6 sm:mt-8 sm:px-10">
        <div className="space-y-5 text-lg leading-relaxed text-ink/80">
          <p>
            On speed and cost alone, the answer was GPT-5.6 Terra. It took less than half the time of
            Sol and cost less than half as much. But the bigger question was which model could write
            the findings, and that needed a different test.
          </p>
        </div>
      </Reveal>

      {/* 5 */}
      <Beat heading="Can you trust the findings?">
        <p>
          The original plan was to hand the collected evidence to NotebookLM and let it write the
          findings. Its reports were confident and its citations were real. Its counts were another
          matter. In one report, 7 of 8 recurring themes claimed more separate videos than there were
          comments behind them, which is impossible. Another merged three pairs of different channels
          into one. A third got 9 of its 10 counts right.
        </p>
        <p>
          So I tested it. Three systems wrote findings from the same 232 conversations. A reviewer
          then checked every link between a finding and a conversation cited for it, with the
          systems' identities hidden.
        </p>
      </Beat>

      <DataTable
        head={["", "NotebookLM", "Gemini (direct)", "Sol (direct)"]}
        rows={[
          ["Finding-to-conversation links checked", "51", "85", "104"],
          ["Clearly supported", "23", "37", "70"],
          ["Unclear", "22", "33", "27"],
          ["Not supported", "6", "15", "7"],
          ["Findings backed by at least 3 clearly supporting conversations", "5 of 9", "7 of 9", "12 of 12"],
        ]}
        caveat="The reviewer was Claude, an AI model, not a human panel. It checked one set of conversations, which Sol had picked out earlier and which may have favoured it. So the result points in a direction; it doesn't settle a universal ranking."
      />

      <Reveal className="mx-auto mt-7 w-full max-w-3xl px-6 sm:mt-8 sm:px-10">
        <div className="space-y-5 text-lg leading-relaxed text-ink/80">
          <p>
            The review method mattered too. An earlier check, with Gemini as the reviewer, passed 54
            of Gemini's 85 links. The later blind review by Claude passed 37. Both the reviewer and
            the method had changed.
          </p>
          <p>
            My original bar was 85% of links clearly supported. No system reached it. Sol came
            closest, and fell short in both reviews. That shaped two decisions.
          </p>
          <p>
            <strong className="font-semibold text-ink">I chose Sol.</strong> Its findings were the
            best supported by their evidence, which meant it could replace NotebookLM entirely. No
            more exporting evidence, uploading it, downloading a report and bringing it back. Sol was
            slower than Terra at collecting conversations, but faster than Gemini at writing
            findings: 56 seconds against 86. Research costs more to run, but a marketer never has to
            leave the product.
          </p>
          <p>
            <strong className="font-semibold text-ink">
              I built rules that make inventing hard and checking easy.
            </strong>{" "}
            They can't stop a model misreading the evidence, but they limit what it can get away
            with:
          </p>
        </div>

        <Bullets>
          <Bullet lead="The post must say it.">
            A comment counts only if the experience is stated in its own text, not inferred from
            context.
          </Bullet>
          <Bullet lead="Quotes must be real.">
            Every quoted line is checked, word for word, against the original post.
          </Bullet>
          <Bullet lead="One vivid quote is not a pattern.">
            A finding needs at least three conversations from at least two separate places. A dozen
            comments under one video count as one place.
          </Bullet>
          <Bullet lead="Code does the counting.">
            After NotebookLM's impossible numbers, every count is calculated from stored records,
            never written by the AI.
          </Bullet>
          <Bullet lead="Every claim can be checked.">
            Each finding opens onto the conversations behind it.
          </Bullet>
        </Bullets>

        <div className="mt-5 space-y-5 text-lg leading-relaxed text-ink/80">
          <p>
            One more rule came from an expensive mistake. An early experiment failed partway and lost
            about 20 batches of work that had already been paid for. Now progress is saved after
            every paid batch.
          </p>
        </div>
      </Reveal>

      {/* 6 */}
      <Beat heading="What's in it, and why">
        <p>
          <strong className="font-semibold text-ink">How much to screen.</strong> The first design
          promised a set number of real experiences. A test run screened 116 conversations to find 8,
          and projected a 258-minute wait to reach its target. So the user now chooses how many
          conversations to screen, 500, 1,000 or 2,000, and the product is upfront that the yield
          varies.
        </p>
        <p>
          <strong className="font-semibold text-ink">Two sources, one pool.</strong> YouTube comments
          react to a video. X adds posts people write on their own, along with replies. Each is
          collected its own way, then pooled so a pattern can show up across both.
        </p>
        <p>
          <strong className="font-semibold text-ink">Evidence, in three views.</strong> What the
          findings used, everything that qualified, and everything screened, all downloadable as
          Excel. Rejected conversations stay available to review, but they never feed a finding.
        </p>
        <p>
          <strong className="font-semibold text-ink">
            Messaging Gap, Hooks and Marketing Brief.
          </strong>{" "}
          Each turns the research into something a team can use. Messaging Gap compares up to five of
          the brand's real messages with what the audience says, and suggests rewrites. Early
          rewrites drifted from what the company actually sells, so they are now instructed to keep
          the original message's intent. Hooks turns one finding into five or ten ad hooks, with the
          marketer setting what to include and avoid. The Marketing Brief packages the research into
          a PDF for a specific campaign. Hooks are deliberately kept out of the brief, so the
          strategy is never built on its own ad copy.
        </p>
        <p>
          <strong className="font-semibold text-ink">Company context is not evidence.</strong> The
          product builds its understanding of the company from its website or a search, but nothing
          from the company ever counts as proof of what the audience experiences.
        </p>
        <p>
          <strong className="font-semibold text-ink">Region filtering, removed.</strong> I built a
          way to focus research on one country. It didn't work reliably, so I took it out rather than
          ship something half-working.
        </p>
        <p>
          <strong className="font-semibold text-ink">Saved projects.</strong> Research is saved, so
          reopening it never means paying to run it again.
        </p>
      </Beat>

      {/* 7 */}
      <Beat heading="Where it landed">
        <p>
          Message Found works end to end. Give it a company and a topic, and it comes back with
          evidence-backed findings, a messaging gap analysis, ad hooks and a marketing brief.
        </p>
        <p>What building it taught me, and what I'd bring to the next one:</p>
      </Beat>

      <Reveal className="mx-auto w-full max-w-3xl px-6 sm:px-10">
        <Bullets>
          <Bullet lead="Validate before you build.">
            A few days of cheap experiments decided what the product should be, before any real
            engineering time was spent.
          </Bullet>
          <Bullet lead="Give code the jobs code can do.">
            Counting, IDs, checks and rules run in code; the model only makes the judgment calls.
            That makes a system cheaper to run and easier to trust.
          </Bullet>
          <Bullet lead="Choose models on evidence, task by task.">
            Reputation is a hypothesis. And the fastest, cheapest model isn't always the cheapest
            product once you count the manual steps it leaves behind.
          </Bullet>
          <Bullet lead="Design for failure, because paid runs fail.">
            Save progress after every paid step and keep every result, so a crash doesn't mean paying
            for the same work twice.
          </Bullet>
          <Bullet lead="Check the output, not just the citations.">
            An answer can cite real sources and still not be supported by them. Evaluation has to test
            that, and the checker needs checking too.
          </Bullet>
          <Bullet lead="Budget honestly.">
            A $20 subscription is where the bill for an AI product starts, not where it ends.
          </Bullet>
        </Bullets>
      </Reveal>

      {/* Close — no heading */}
      <Reveal className="mx-auto mt-7 w-full max-w-3xl px-6 sm:mt-8 sm:px-10">
        <div className="space-y-5 text-lg leading-relaxed text-ink/80">
          <p>
            Using AI and building with it turn out to be different skills. In August, I thought a
            scraper could run inside ChatGPT. By September, I had built a working AI product.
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
