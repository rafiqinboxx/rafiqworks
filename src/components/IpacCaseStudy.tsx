import { useEffect } from "react";
import { Link } from "react-router-dom";
import Reveal from "./Reveal";

/* ==========================================================================
   Case-study page for Selected Work card 03 — the I-PAC Campaigns. A standalone,
   shareable page rendered at /work/ipac-campaigns (wired in App.tsx).

   Matches cards 01 (DiagnosticCaseStudy) and 02 (BlueprintCaseStudy): long-form
   prose in a centred max-w-3xl column; framed artifact images (oatmeal-deep mat,
   soft border + lift, italic caption, no filter); the same back links, eyebrow
   style/weight, and section spacing. Copy is verbatim and must not be edited.

   This page has more images than the others, most in pairs. A pair sits side by
   side on desktop and stacks on mobile; the two images keep their own aspect
   ratios (top-aligned, no forced height, no crop). All images load from /assets/.
   ========================================================================== */

// Reusable back link, styled exactly like the other case-study pages'. Returns to
// the main site's Selected Work section; the { skipIntro } nav-state tells App not
// to replay the intro (the reader already passed it on the way in).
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
// spacing (eyebrow -> paragraphs, paragraph -> paragraph) matches the other pages.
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

type Img = { src: string; caption: string; tall?: boolean };

// The shared framed image + caption used by both single and paired figures:
// oatmeal-deep mat, soft border + lift, clean (no filter). Landscape images are
// width-driven (w-full, h-auto) and fill the column.
//   tall: portrait/square screenshots (a social post, an app-store page, a video
//   thumbnail) would tower over the landscape photos at the full column width. For
//   those, cap the displayed height (max-h-96 = 384px, about the height a landscape
//   image renders at) and let the width shrink to preserve aspect ratio, then hug
//   the frame to the image (inline-block) and centre it in the column. No crop,
//   no distortion; max-w-full keeps it inside the column on narrow screens.
function Frame({ src, caption, tall }: Img) {
  return (
    <figure className={tall ? "text-center" : undefined}>
      <div
        className={[
          "overflow-hidden rounded-2xl border border-ink/10 bg-oatmeal-deep p-3 shadow-lift sm:p-4",
          tall ? "inline-block max-w-full" : "",
        ].join(" ")}
      >
        <img
          src={src}
          alt=""
          loading="lazy"
          draggable={false}
          className={
            tall
              ? "mx-auto block h-auto max-h-96 w-auto max-w-full rounded-xl"
              : "block h-auto w-full rounded-xl"
          }
        />
      </div>
      <figcaption className="mt-4 text-center text-sm italic text-ink/55">{caption}</figcaption>
    </figure>
  );
}

// A single framed image, centred in the same column as the prose.
function Figure({ src, caption, tall }: Img) {
  return (
    <Reveal className="mx-auto mt-8 w-full max-w-3xl px-6 sm:mt-10 sm:px-10">
      <Frame src={src} caption={caption} tall={tall} />
    </Reveal>
  );
}

// Two framed images from one section, stacked vertically. Each renders as a plain
// single Figure, so every image on the page (paired or single) shares the same
// prose-column width (max-w-3xl) and lines up on both edges; height follows each
// image's own aspect ratio (no forced height, no crop). Stacking avoids the uneven
// look side-by-side gave the sections whose two images have mismatched ratios.
function FigurePair({ a, b }: { a: Img; b: Img }) {
  return (
    <>
      <Figure {...a} />
      <Figure {...b} />
    </>
  );
}

const IMG = "/assets";

export default function IpacCaseStudy() {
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
          Some of my work / 06
        </p>
        <h1 className="mt-6 font-display text-section font-bold leading-[1.1] text-balance text-ink">
          Three states. 7+ crore people. I learned what scale feels like.
        </h1>
        <p className="mt-6 max-w-2xl text-pretty text-xl leading-relaxed text-ink/70">
          I joined a political campaign in the middle of a pandemic, with no experience and no map. I
          left three years later with a much clearer sense of what I could handle.
        </p>
      </Reveal>

      {/* Why I even did this */}
      <Beat eyebrow="Why I even did this">
        <p>
          In 2020 I had a comfortable sales career. Structured, respectable, the kind of path nobody
          questions. I left it to join I-PAC, a political consultancy I barely understood, in the
          middle of COVID, to do work I&rsquo;d never done at a scale I&rsquo;d never seen. Most
          people were staying still. I went to the field.
        </p>
        <p>
          I did it because I suspected the safe path had stopped teaching me anything, and I wanted to
          know what I could do when nobody handed me the answer. That turned out to be the whole point
          of the place. I-PAC isn&rsquo;t where you build a career, it&rsquo;s where you get forged:
          you come for a year or two, handle a level of pressure and scale I had never seen before,
          and carry what it builds in you somewhere else.
        </p>
        <p>
          Here&rsquo;s the thing about the work itself. Nobody hands you a campaign. They hand you an
          outcome. Reach this audience. Change this perception. Make this outcome happen. The how is
          yours to invent, on the ground, usually yesterday.
        </p>
        <p>
          What follows are five examples from many. Across three years and six roles I did a hundred
          things, and most of them aren&rsquo;t here. These five made the cut not because they were
          the biggest, but because they show what I actually care about: building something from
          nothing, and making it work when the scale is too large for guesswork.
        </p>
      </Beat>

      {/* Community — Tamil Nadu */}
      <Beat eyebrow="I built a community from nothing: Tamil Nadu">
        <p>
          My first assignment was adoption: get people using a campaign app. There was no team to make
          that happen, so I built one. A hundred-plus digital volunteers across Chennai, recruited,
          trained, and kept going without paid incentives, not a rupee of pay between them.
        </p>
        <p>
          That network became the engine for everything after it. It drove app adoption, powered the
          digital push behind public events pulling crowds of 20,000 and more, and covered the
          campaign&rsquo;s first major launch event. I had never built a team in my life. I learned
          because the work needed one.
        </p>
      </Beat>
      <FigurePair
        a={{
          src: `${IMG}/ipac-community-leading.jpg`,
          caption: "Building the volunteer network on the ground.",
        }}
        b={{
          src: `${IMG}/ipac-community-team.jpg`,
          caption: "Part of the hundred-plus community we built in Chennai.",
        }}
      />

      {/* Makkalin Kural — Tamil Nadu */}
      <Beat eyebrow="Then I created something new: Tamil Nadu">
        <p>
          Once the community existed, I saw what we were missing: a real way to hear the public, and
          to make public sentiment visible. So I made one. Makkalin Kural, People&rsquo;s Voice. I
          took my volunteers across 10-plus constituencies and interviewed hundreds of people on the
          ground about the election and the issues they were living with.
        </p>
        <p>
          Nobody assigned this. It was mine, start to finish. It became a hit across Facebook,
          YouTube, and Instagram, news channels picked up our footage, candidates started asking for
          versions in their own constituencies, and other teams began adapting the format. That was
          the moment I understood what I enjoy most: spotting the gap, building the thing that fills
          it, and seeing something I built become useful beyond its original brief.
        </p>
      </Beat>
      <FigurePair
        a={{
          src: `${IMG}/ipac-makkalinkural-interview.jpg`,
          caption: "On the ground, capturing the public's voice.",
        }}
        b={{
          src: `${IMG}/ipac-makkalinkural-proof.jpg`,
          caption: "The series traveled far beyond the team that made it.",
          tall: true,
        }}
      />

      {/* WE Card — Meghalaya */}
      <Beat eyebrow="I made a flagship programme land: WE Card">
        <p>
          Some campaigns come from the top, and the job is to take a big mandate and make it land with
          millions. WE Card was one: a financial-inclusion scheme promising women a monthly transfer,
          launched in a state where the campaign was still seen as an outsider.
        </p>
        <p>
          The target was registrations, in a place where trust had to be built first. We built the
          content and the digital push around the launch, focused hard on YouTube because that was
          where the audience actually was, and the explainer video crossed 700K views. The scheme
          pulled over 3 lakh registrations in the first month alone.
        </p>
      </Beat>
      <FigurePair
        a={{
          src: `${IMG}/ipac-wecard-creative.jpg`,
          caption: "The campaign creative, built around a clear call to register.",
        }}
        b={{
          src: `${IMG}/ipac-wecard-proof.jpg`,
          caption: "The explainer video crossed 700K views.",
          tall: true,
        }}
      />

      {/* Didir Doot — West Bengal */}
      <Beat eyebrow="I brought a dormant app back to life: Didir Doot, West Bengal">
        <p>
          When I moved to Kolkata I was handed Didir Doot, a campaign app with a million-plus
          downloads that had gone dormant six months after the election. My job was to make people
          care about it again.
        </p>
        <p>
          We rebuilt the experience, fixed what was broken, sped it up, and rethought why anyone would
          open it, including simple tasks and rewards that gave people a reason to come back. Daily
          active users went from 500 to 21,000, growing 35% month on month. Our first live session
          pulled more than 15,000 people in under three minutes. I found out I could take something
          dormant, understand why it had gone quiet, and make people return to it.
        </p>
      </Beat>
      <FigurePair
        a={{
          src: `${IMG}/ipac-didirdoot-install.jpg`,
          caption: "A million-plus downloads on the Play Store.",
          tall: true,
        }}
        b={{
          src: `${IMG}/ipac-didirdoot-tasks.jpg`,
          caption: "The tasks-and-rewards system we built to bring people back.",
        }}
      />

      {/* Trinamoole Nabo Jowar — West Bengal */}
      <Beat eyebrow="And then I led at full scale: Trinamoole Nabo Jowar">
        <p>
          My last campaign was my biggest. As Digital Communications Lead I ran a team of 25-plus
          across every platform, for a statewide effort built to rebuild trust with the public after a
          major setback, stretching from Cooch Behar to Kakdwip over nearly three months.
        </p>
        <p>
          We set a daily target of one crore video views and hit it 65% of the time. I was responsible
          for the analytics, reporting, content strategy, and coordination across internal teams and
          outside agencies, all under real deadlines and real stakes. This was a version of me I could
          not have pictured three years earlier, when I walked into a field I knew nothing about.
        </p>
      </Beat>
      <Figure
        src={`${IMG}/ipac-trinamool-proof.jpg`}
        caption="87.9 million views across the campaign period."
      />

      {/* What it actually taught me */}
      <Beat eyebrow="What it actually taught me">
        <p>
          Three states. Six roles. Every one of them something I&rsquo;d never done before, worked out
          under pressure, at a scale that left no room for vague thinking.
        </p>
        <p>
          But the real thing I took wasn&rsquo;t any single skill. It was a way of working. I learned
          that curiosity is enough to get started, that a genuine love of learning can help you
          survive the gap before experience catches up. I learned to zoom out when a problem felt huge
          up close, to step back and read the whole board before moving. I learned to find the pattern
          before anyone hands you the playbook, because in that world there is no playbook,
          there&rsquo;s just the outcome and the clock.
        </p>
        <p>
          That&rsquo;s what I-PAC really gave me. Not a political skill set. A way of thinking under
          pressure, when the problem is unfamiliar and the answer isn&rsquo;t waiting in a manual.
          It&rsquo;s the reason I trust myself with the next one, whatever it turns out to be.
        </p>
      </Beat>

      {/* Bottom back link */}
      <div className="mx-auto mt-7 w-full max-w-3xl px-6 pb-20 sm:mt-8 sm:px-10 sm:pb-28">
        <Reveal>
          <BackLink label="Back to work" />
        </Reveal>
      </div>
    </main>
  );
}

