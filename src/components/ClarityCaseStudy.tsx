import { useEffect } from "react";
import { Link } from "react-router-dom";
import Reveal from "./Reveal";

/* ==========================================================================
   Case-study page for Selected Work card 04 — Clarity Circuit. A standalone,
   shareable page rendered at /work/clarity-circuit (wired in App.tsx).

   Matches cards 01-03 (Diagnostic, Blueprint, I-PAC) exactly: long-form prose in
   a centred max-w-3xl column; framed artifact images (oatmeal-deep mat, soft
   border + lift, italic caption, no filter); the same back links, strengthened
   section headings, and section spacing. Copy is verbatim and must not be edited.

   A couple of sections place an image mid-flow, so heading-less continuation
   paragraphs use the shared <Prose> block (the same treatment as the close). The
   tall screenshots reuse the I-PAC height-cap (see Frame's `tall`). All images
   load from /assets/.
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

// A prose beat: strengthened display heading + a stack of paragraphs, in the
// narrow column. Between-section gap = this Reveal's top margin (mt-7 sm:mt-8).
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

// Heading-less prose: used for paragraphs that continue a section after an image,
// and for the closing block (same treatment as cards 01/02's close).
function Prose({ children }: { children: React.ReactNode }) {
  return (
    <Reveal className="mx-auto mt-7 w-full max-w-3xl px-6 sm:mt-8 sm:px-10">
      <div className="space-y-5 text-lg leading-relaxed text-ink/80">{children}</div>
    </Reveal>
  );
}

// capClass: optional per-image height cap for `tall` images (defaults to
// max-h-96). Used to trim the LinkedIn screenshot a touch below the default.
type Img = { src: string; caption: string; tall?: boolean; capClass?: string };

// The shared framed image + caption: oatmeal-deep mat, soft border + lift, clean
// (no filter). Landscape images are width-driven (w-full, h-auto) and fill the
// column.
//   tall: portrait/screenshot images that would tower at the full column width get
//   their displayed height capped (max-h-96 = 384px, about the height a landscape
//   image renders at); the width shrinks to preserve aspect ratio, the frame hugs
//   the image (inline-block) and centres in the column. No crop, no distortion;
//   max-w-full keeps it inside the column on narrow screens.
function Frame({ src, caption, tall, capClass }: Img) {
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
              ? `mx-auto block h-auto ${capClass ?? "max-h-96"} w-auto max-w-full rounded-xl`
              : "block h-auto w-full rounded-xl"
          }
        />
      </div>
      <figcaption className="mt-4 text-center text-sm italic text-ink/55">{caption}</figcaption>
    </figure>
  );
}

// A single framed image, centred in the same column as the prose.
function Figure({ src, caption, tall, capClass }: Img) {
  return (
    <Reveal className="mx-auto mt-8 w-full max-w-3xl px-6 sm:mt-10 sm:px-10">
      <Frame src={src} caption={caption} tall={tall} capClass={capClass} />
    </Reveal>
  );
}

const IMG = "/assets";

export default function ClarityCaseStudy() {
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
          Some of my work / 07
        </p>
        <h1 className="mt-6 font-display text-section font-bold leading-[1.1] text-balance text-ink">
          I founded Clarity Circuit to make complex topics easier to understand.
        </h1>
        <p className="mt-6 max-w-2xl text-pretty text-xl leading-relaxed text-ink/70">
          I turned a clear user problem into a live education platform, owning the product, the
          content system, and how it got discovered.
        </p>
      </Reveal>
      <Figure src={`${IMG}/clarity-live-site.webp`} caption="Clarity Circuit, live." />

      {/* Why it started */}
      <Beat eyebrow="Why it started">
        <p>Two separate itches met and became one project.</p>
        <p>
          One was a content idea. There are important topics that almost nobody explains well, the
          unpopular ones, the ones that do not trend. I wanted a place that took those seriously and
          made them clear.
        </p>
        <p>
          The other had nothing to do with content. I wanted to know if I could build a website and
          get it to rank on Google, first result, for a term I chose, starting from zero on both the
          site and the SEO.
        </p>
        <p>
          That second itch is the same one that has started most of the work I care about. Not a full
          plan, a question strong enough to build around.
        </p>
      </Beat>

      {/* The first version was wrong, so I dropped it */}
      <Beat eyebrow="The first version was wrong, so I dropped it">
        <p>Clarity Circuit began as a YouTube channel.</p>
        <p>
          Before I filmed anything, I looked at the space. India already had plenty of infotainment
          channels covering general topics well. The niche I wanted was different, but the format was
          not, and a crowded format is a hard place to be heard. The video idea did not fit the thing
          I was actually trying to build.
        </p>
        <p>So I dropped it before building it. The clarity was worth keeping. The format was not.</p>
        <p>
          The name stayed from that early thinking. Clarity Circuit, as in a race circuit, a loop you
          enter to come out the other side with clarity. Not an electrical one. It was deliberate, and
          it took a while to land on.
        </p>
      </Beat>

      {/* What I built */}
      <Beat eyebrow="What I built">
        <p>A website, and then the parts that make a website real.</p>
        <p>
          I started by learning how WordPress actually works, then went looking for a theme. I tried
          more than ten, checking how each behaved and looked, before settling on one called
          ChromeBlog. Out of the box it was cluttered, too many features fighting for attention. Most
          of the work was subtraction: stripping it back to the clean, quiet layout I wanted, so the
          reading was the thing and nothing else competed with it.
        </p>
        <p>
          I designed the whole identity myself in Canva. The name, the voice, the colours, the logo,
          the cover, the favicon, all of it. No design background, no budget, and no AI image tools to
          lean on back then. It came out bigger and bolder than a designer would have made it. I
          shipped it anyway.
        </p>
      </Beat>
      <Figure src={`${IMG}/clarity-editors-picks.webp`} caption="Editor's picks on the home page." />
      <Prose>
        <p>
          Under the surface sat the harder half, the part that decides whether anyone ever finds the
          site. I was not adding features for the sake of it: the site had to be readable, fast,
          crawlable, and able to collect subscribers. So I assembled the foundation from scratch, a
          specific plugin for each job, Rank Math running the SEO, MailPoet handling the newsletter
          and sign-ups, caching for speed, structured data so Google could read each article, a
          sitemap so it could find them at all. I learned each piece in the act of shipping it.
        </p>
      </Prose>
      <Figure src={`${IMG}/clarity-plugins.webp`} caption="The plugin stack, a specific tool for each job." />

      {/* The system that made it rank */}
      <Beat eyebrow="The system that made it rank">
        <p>
          Ranking is not writing and hoping. It is a process, and I built one before I wrote a single
          article. Each piece took the same path: pick a winnable topic, research the keywords, write
          around one primary keyword with a few to support it, score it, publish only when it cleared
          the bar.
        </p>
        <p>
          The first decision was which topics to even attempt. I would search a topic and use
          Ubersuggest to see the domain authority of everything already ranking for it. If the front
          pages were owned by sites scoring ninety and above, established institutions and big
          publishers, that was not the right first fight for a new site. Health was the clearest
          example: the top results were usually real medical bodies, so it was not where a new site
          should start. I went the other way, choosing important topics the heavyweights had ignored,
          where a small, careful site actually had room to win.
        </p>
        <p>
          Once a topic cleared that test, I researched the keywords behind it, in India and the US,
          using tools like Ahrefs, SEMrush and Google Keyword Planner. I would pick one primary
          keyword to aim at and three to five secondary ones to support it, mostly long-tail, which
          are easier to win. The primary went everywhere it mattered, the title, the URL slug, the
          opening. The secondaries carried the rest of the piece. Even the title was its own small
          craft, checked for length and tone before I committed to it.
        </p>
        <p>
          The discipline was doing all of this without stuffing. Ranking was useless if the page read
          like bait, so the keywords had to sit naturally, in writing that read like a person actually
          wrote it. That balance, targeted but natural, was the hardest thing to learn and the part I
          got most particular about. Each finished piece was scored against Rank Math before it went
          out, and nothing published until it cleared a bar I set.
        </p>
      </Beat>

      {/* How I got it found */}
      <Beat eyebrow="How I got it found">
        <p>A good article that nobody sees is not finished.</p>
        <p>
          So I built Clarity Circuit a presence on LinkedIn, a brand page that gave each article a
          second path back to the site and pushed the search work along. I had never built one before,
          so it was another thing to learn from scratch. It grew past three hundred followers, small,
          but enough to make the site feel alive, and people from places I had worked, some who had
          once interviewed me, started following along.
        </p>
      </Beat>
      <Figure
        src={`${IMG}/clarity-linkedin.webp`}
        caption="The LinkedIn page built to send readers back."
        tall
        capClass="max-h-[22rem]"
      />

      {/* It worked */}
      <Beat eyebrow="It worked">
        <p>The articles ranked.</p>
        <p>
          Several reached the first page of Google, and a few reached number one for non-branded
          search terms. A piece on a Tamil queen who shaped Korean history. One on fluid intelligence.
          There was even a health-topic ranking, which I hold more carefully now, but it showed the
          system could reach past the easier niches.
        </p>
      </Beat>
      <Figure src={`${IMG}/clarity-rank-princess.webp`} caption="The piece on the Tamil queen, ranking." tall />
      <Figure src={`${IMG}/clarity-rank-fluid.webp`} caption="The piece on fluid intelligence, ranking." tall />
      <Prose>
        <p>
          At its peak it drew over five thousand readers a month for a sustained stretch, most of them
          from Korea, Japan, and the United States, which told me the work had reached well beyond
          where it was made.
        </p>
        <p>
          I have since handed the day to day to a partner who keeps it running, and I still help with
          the SEO when it is needed. We have both moved to other priorities for now, so it is quieter
          than it was, but it was built to outlast my daily attention, and it has.
        </p>
      </Prose>
      <Figure src={`${IMG}/clarity-footer.webp`} caption="The foot of the site." />

      {/* Close — no heading */}
      <Prose>
        <p>
          Every other thing I have worked on, someone handed me the problem. This one I found myself.
        </p>
        <p>
          I had a question I could not answer, taught myself the parts I did not know, and took it all
          the way to something real that worked. That is the part that matters. Not the site. The fact
          that I started it.
        </p>
      </Prose>

      {/* Bottom back link */}
      <div className="mx-auto mt-7 w-full max-w-3xl px-6 pb-20 sm:mt-8 sm:px-10 sm:pb-28">
        <Reveal>
          <BackLink label="Back to work" />
        </Reveal>
      </div>
    </main>
  );
}

