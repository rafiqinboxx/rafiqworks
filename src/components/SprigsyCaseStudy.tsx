import { useEffect } from "react";
import { Link } from "react-router-dom";
import Reveal from "./Reveal";

// Copy source: assets-src/sprigsy-case-study.md.
// Editorial evidence map: assets-src/sprigsy-case-study-evidence.md (not shipped).
// Uses the existing case-study typography, colours and prose width.
function BackLink({ label }: { label: string }) {
  return (
    <Link to="/#work" state={{ skipIntro: true }} className="group inline-flex items-center gap-2 text-sm font-medium uppercase tracking-[0.16em] text-teal transition-colors hover:text-ink">
      <span className="transition-transform duration-300 group-hover:-translate-x-1">&larr;</span>
      {label}
    </Link>
  );
}

type Screenshot = { src: string; caption: string; width: number; height: number };
function Screenshots({ images, wide }: { images: Screenshot[]; wide: boolean }) {
  return (
    <div className={wide ? "space-y-8 py-3" : "grid grid-cols-1 gap-8 py-3 sm:grid-cols-2"}>
      {images.map(({ src, caption, width, height }) => (
        <figure key={src} className={!wide && images.length === 1 ? "sm:col-span-2" : undefined}>
          <a href={src} target="_blank" rel="noopener noreferrer" aria-label={`Open full-size screenshot: ${caption}`} className="mx-auto block w-fit max-w-full overflow-hidden rounded-2xl border border-ink/10 bg-oatmeal-deep p-3 shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal sm:p-4">
            <img src={src} alt={caption} width={width} height={height} loading="lazy" decoding="async" className={wide ? "block h-auto w-full rounded-xl" : "mx-auto block h-auto max-h-[32rem] w-auto max-w-full rounded-xl"} />
          </a>
          <figcaption className="mt-4 text-center text-sm italic leading-relaxed text-ink/65">{caption}</figcaption>
        </figure>
      ))}
    </div>
  );
}

function Comparison({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-oatmeal-deep p-3 shadow-lift sm:p-4">
      <table className="w-full min-w-[30rem] border-collapse text-left text-base">
        <caption className="sr-only">Five matched Food Checker pairs, 8 November 2026. Complete pipeline timings; verdict agreement does not establish correctness.</caption>
        <thead><tr className="border-b border-ink/20">{head.map(h => <th key={h} scope="col" className="px-3 pb-3 text-xs font-bold uppercase tracking-[0.14em] text-teal-deep">{h}</th>)}</tr></thead>
        <tbody>{rows.map(row => <tr key={row[0]} className="border-b border-ink/10 last:border-b-0">{row.map((cell,i) => i === 0 ? <th key={i} scope="row" className="px-3 py-3 font-medium text-ink">{cell}</th> : <td key={i} className="px-3 py-3 tabular-nums text-ink/80">{cell}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export default function SprigsyCaseStudy() {
  useEffect(() => { window.scrollTo(0, 0); }, []);
  return (
    <main className="min-h-screen bg-oatmeal">
      <div className="mx-auto w-full max-w-3xl px-6 pt-14 sm:px-10 sm:pt-20"><Reveal><BackLink label="Back" /></Reveal></div>
      <Reveal className="mx-auto mt-10 w-full max-w-3xl px-6 sm:mt-14 sm:px-10">
        <p className="text-sm font-bold uppercase tracking-[0.24em] text-teal">Some of my work / 01</p>
        <h1 className="mt-6 font-display text-section font-bold leading-[1.1] text-balance text-ink">{"I wanted health to feel simpler. So I built Sprigsy."}</h1>
        <p className="mt-6 max-w-2xl text-pretty text-xl leading-relaxed text-ink/70">{"Sprigsy is an AI-powered mobile app that uses your health profile to answer everyday health questions and check whether a food you want to eat is suitable for you. It also helps you take small steps towards a healthier life through guided sessions."}</p>
      </Reveal>
      <section className="mx-auto mt-7 w-full max-w-3xl px-6 sm:mt-8 sm:px-10">
        <Reveal><h2 className="font-display text-2xl font-bold leading-tight text-pretty text-ink sm:text-3xl">{"How it started"}</h2></Reveal>
        <div className="mt-4 space-y-5 text-lg leading-relaxed text-ink/80">
          <p>{"Before I get into how Sprigsy works, let me tell you how it started. I spend a lot of time reading about longevity, and one recommendation I kept coming across was to get some daylight soon after waking up. As I looked into the reasoning behind it and its connection to the body clock, I started wondering whether I could build something that helped people understand and practise a simple morning routine."}</p>
          <p>{"A guided session felt like a good place to start because I already used Calm and loved that experience, although I found the subscription expensive. I wanted to explore a guided experience of my own, built around the things I was learning. That became the starting point for Morning Recharge, before Talk or Food Checker entered the picture."}</p>
          <p>{"As the idea developed, I also thought about what frustrated me in the health apps I had used. Often, I would open an app for something simple and find myself working through a crowded dashboard, filling in fields or moving between screens before getting there. I wanted Sprigsy to be easier to use, and useful more regularly than the occasional medicine order or appointment booking."}</p>
          <p>{"That is how it grew beyond the morning session. Talk gave people a way to ask everyday health questions, while Food Checker helped them think through something as ordinary as what they were about to eat. A saved health profile could give those interactions context without making people explain their circumstances every time."}</p>
          <p>{"With those features taking shape, the main interaction needed to stay simple. Shazam was a reference I kept coming back to: you open it, see one obvious button and know what to do. That influenced the central Talk button on Sprigsy’s home screen. I wanted someone opening the app to have that same sense of ease, even as more experiences were added around it."}</p>
          <Screenshots images={[{"src": "/assets/sprigsy/home.webp", "caption": "The daytime home screen in a private test build, 5 November. Personal fields are redacted.", "width": 738, "height": 1490}, {"src": "/assets/sprigsy/talk.webp", "caption": "Talk to Sprigsy using a fictional demo profile, 6 November. This is a historical test answer.", "width": 738, "height": 1276}]} wide={false} />
        </div>
      </section>
      <section className="mx-auto mt-7 w-full max-w-3xl px-6 sm:mt-8 sm:px-10">
        <Reveal><h2 className="font-display text-2xl font-bold leading-tight text-pretty text-ink sm:text-3xl">{"Four experiences, one saved profile"}</h2></Reveal>
        <div className="mt-4 space-y-5 text-lg leading-relaxed text-ink/80">
          <p>{"Sprigsy has four connected experiences. Talk to Sprigsy answers everyday health questions and supports follow-ups. Food Checker takes a photo, a required food name and optional details, then gives a short recommendation with a reason. Morning Recharge offers ten active minutes of guidance. Nightfall is a fifteen-minute relaxation session."}</p>
          <p>{"The food experience needed a clear promise. It should help someone judge whether a food is broadly reasonable for them now, using what it appears to be, general food knowledge and their saved profile. Requiring a full recipe or nutrition label for every ordinary question would make that experience much harder to use. Exact nutrients and hidden ingredients were beyond what the photo could establish."}</p>
          <p>{"The app runs as a hosted Next.js application, with a Swift shell bringing it onto the iPhone. Server-side handlers load the relevant profile and conversation context, call the AI services and return the result. SQLite stores profiles, session records and the information needed to inspect test runs."}</p>
          <p>{"I kept the guided routines separate from live AI generation. Their narration and music are prepared in advance. Code handles the timeline, pause, resume, skipping the introduction and recording a completed session. Morning and Nightfall share the same player, so a reliability fix can serve both."}</p>
          <Screenshots images={[{"src": "/assets/sprigsy/food-yes.webp", "caption": "A Food Checker result for pumpkin seeds, 6 November. The profile is fictional; this capture demonstrates the interface, not independently verified advice.", "width": 738, "height": 1490}, {"src": "/assets/sprigsy/food-no.webp", "caption": "A contrasting chips result from the same demo session. Both product photos were displayed on a screen during testing.", "width": 738, "height": 1490}]} wide={false} />
        </div>
      </section>
      <section className="mx-auto mt-7 w-full max-w-3xl px-6 sm:mt-8 sm:px-10">
        <Reveal><h2 className="font-display text-2xl font-bold leading-tight text-pretty text-ink sm:text-3xl">{"The decisions that shaped it"}</h2></Reveal>
        <div className="mt-4 space-y-5 text-lg leading-relaxed text-ink/80">
          <h3 className="pt-4 font-display text-xl font-bold leading-tight text-ink sm:text-2xl">{"A saved profile has to reach the answer"}</h3>
          <p>{"Personalisation took more than adding a profile form."}</p>
          <p>{"During testing, generic meal and snack questions were leaving out relevant saved restrictions. In another case, a dinner time proposed in the conversation came back as though it was already part of the saved routine."}</p>
          <p>{"I required the system to distinguish what was saved, what the person had just proposed, and what was still unknown. The repair changed how relevant fields were selected and labelled before the model saw them."}</p>
          <p>{"A seven-question conversation recorded six initial passes and one dinner-time failure. After the correction, that specific question passed its retest. That closed the observed error; it still left broader answer quality to evaluate."}</p>
          <h3 className="pt-4 font-display text-xl font-bold leading-tight text-ink sm:text-2xl">{"A larger model had to earn the extra step"}</h3>
          <p>{"Food Checker uses a preliminary lookup to help identify a named food, followed by a separate assessment using the person's profile. I wanted to know whether using a larger model for the lookup would improve the complete result enough to justify changing it."}</p>
          <p>{"I ran five matched pairs. Within each pair, the photo, food name, details, fictional profile and assessment time stayed the same. Only the lookup model changed; the final assessment model stayed fixed."}</p>
          <p>{"All ten runs completed, and each pair reached the same verdict. The larger model gave a more photo-specific description for the momos example, but the improvement was inconsistent across the set."}</p>
          <Comparison head={["Lookup route", "Mean complete-run time", "Verdict agreement"]} rows={[["Smaller lookup model", "6.86 seconds", "Matched in all five pairs"], ["Larger lookup model", "8.49 seconds", "Matched in all five pairs"]]} />
          <p>{"I kept the smaller lookup model. Five examples were enough to decide against switching at that point. They did not establish general food accuracy, and agreeing verdicts could still be wrong."}</p>
          <Screenshots images={[{"src": "/assets/sprigsy/lookup-comparison.webp", "caption": "The original comparison tool showing both pipelines on the fifth matched pair, 8 November. This is a testing screen, not the consumer interface.", "width": 1347, "height": 957}, {"src": "/assets/sprigsy/lookup-accounting.webp", "caption": "The original accounting and input-matching diagnostics for the first pair. Cost figures are usage estimates, not verified billed spend.", "width": 1347, "height": 945}]} wide={true} />
          <h3 className="pt-4 font-display text-xl font-bold leading-tight text-ink sm:text-2xl">{"Voice should make input easier to correct"}</h3>
          <p>{"Regional food names were another practical problem. On ten selected recordings, the local recogniser identified five correctly. Hosted transcription identified nine correctly when the same recordings were reviewed for food identity."}</p>
          <p>{"That supported using hosted transcription, but one wrong food name was enough reason to keep the user in control. Speech becomes editable text. Recording does not send the question or trigger a food assessment. The user reviews the words and explicitly submits them."}</p>
          <p>{"The comparison was small and used selected recordings. I treated it as evidence for an input choice, with room to correct mistakes built into the experience."}</p>
        </div>
      </section>
      <section className="mx-auto mt-7 w-full max-w-3xl px-6 sm:mt-8 sm:px-10">
        <Reveal><h2 className="font-display text-2xl font-bold leading-tight text-pretty text-ink sm:text-3xl">{"The tests that changed the product"}</h2></Reveal>
        <div className="mt-4 space-y-5 text-lg leading-relaxed text-ink/80">
          <h3 className="pt-4 font-display text-xl font-bold leading-tight text-ink sm:text-2xl">{"The timer had to keep its promise"}</h3>
          <p>{"For Morning Recharge, I chose ten active minutes, with preparation outside the timer. Skipping the introduction should still leave the full routine. Nightfall followed the same principle for its fifteen minutes."}</p>
          <p>{"That sounds straightforward until the experience depends on narration, music, media readiness, pauses and a phone browser agreeing about time."}</p>
          <Screenshots images={[{"src": "/assets/sprigsy/morning.webp", "caption": "Morning Recharge during preparation, 5 November. The ten-minute active session has not started.", "width": 738, "height": 1490}, {"src": "/assets/sprigsy/nightfall.webp", "caption": "Nightfall during preparation, 10 November. Its fifteen active minutes sit after the introduction.", "width": 738, "height": 1490}]} wide={false} />
          <h3 className="pt-4 font-display text-xl font-bold leading-tight text-ink sm:text-2xl">{"Desktop passes did not settle the iPhone experience"}</h3>
          <p>{"One Nightfall test failed to load audio. Later, controlled desktop recovery checks passed, but my iPhone testing still exposed narration and music starting apart."}</p>
          <p>{"The diagnostic captures explained why a successful playback call was a poor finish line. Both tracks could report that playback had started while the music clock stayed still. In one Morning capture, their reported positions ended roughly 13.6 seconds apart."}</p>
          <p>{"I supplied the phone captures and kept the issue open. The next repair waited for actual movement in both tracks before running the guide and paused them together if shared progress broke down."}</p>
          <p>{"In repeated iPhone checks, approximately five to six starts per Morning mode, I then observed music and narration beginning together within one to two seconds. Repeated Skip Intro checks also worked. Those were my observations on the tested device, rather than a timing guarantee for every phone."}</p>
          <Screenshots images={[{"src": "/assets/sprigsy/nightfall-failure.webp", "caption": "An actual Nightfall loading failure captured on iPhone, 11 November. The retry state is visible; the later successful checks are documented separately.", "width": 738, "height": 1490}]} wide={false} />
          <p>{"Audio balance needed its own acceptance step. I rejected a later mix because the music still felt too subdued on the phone, even though its digital measurements passed. The following revision passed 79 focused audio, player and diagnostics checks, followed by my listening and full-session acceptance across both Morning modes and Nightfall."}</p>
          <p>{"The automated checks and the listening test answered different questions. I needed both before closing the session work."}</p>
          <h3 className="pt-4 font-display text-xl font-bold leading-tight text-ink sm:text-2xl">{"A convincing answer could still be wrong"}</h3>
          <p>{"Food testing exposed a different limit. One non-food photo correctly prompted the app to ask for a corrected food name. A separate laptop photo, labelled as chicken biryani, received a confident “Yes”."}</p>
          <p>{"The request had carried the image correctly. The model had accepted the wrong identity, and the app had accepted its answer."}</p>
          <p>{"I kept that failure in the record. The two screenshots below are different inputs, so the successful rejection cannot stand in as a fix for the false acceptance."}</p>
          <Screenshots images={[{"src": "/assets/sprigsy/food-guard.webp", "caption": "A non-food photo labelled Juice correctly receives a clarification, 5 November.", "width": 590, "height": 1190}, {"src": "/assets/sprigsy/food-false-accept.webp", "caption": "A separate laptop photo labelled chicken biryani incorrectly receives a Yes result on the same date. Screen contents are redacted. This failure remains open.", "width": 738, "height": 960}]} wide={false} />
        </div>
      </section>
      <section className="mx-auto mt-7 w-full max-w-3xl px-6 sm:mt-8 sm:px-10">
        <Reveal><h2 className="font-display text-2xl font-bold leading-tight text-pretty text-ink sm:text-3xl">{"Where I drew the release line"}</h2></Reveal>
        <div className="mt-4 space-y-5 text-lg leading-relaxed text-ink/80">
          <p>{"By the latest recorded release on 12 November, Sprigsy was a deployed private MVP running through an installed iPhone development shell. All four experiences were implemented. I had accepted the guided sessions for the startup, skipping, full-session operation and music-balance scope I tested."}</p>
          <p>{"Talk and Food Checker had working flows and specific tested improvements. Their medical-answer boundaries, recognition errors and broader recommendation quality still needed work. Sprigsy remained in private testing, with no claim of public adoption or validated health outcomes."}</p>
          <p>{"My next step would be to resolve those AI-quality boundaries against a fixed set of fictional profiles and cases, expand real-device checks, and then test with external users. The useful measures would be whether people reach a helpful first interaction, return to the product, and can be served at a sustainable cost."}</p>
          <p>{"Sprigsy taught me to define the finish line more carefully. An answer arriving, a timer moving and a test passing each tell part of the story. The product has to make sense in the moment someone uses it. My job was to keep bringing the work back to that moment."}</p>
        </div>
      </section>
      <div className="mx-auto mt-12 w-full max-w-3xl px-6 pb-20 sm:px-10 sm:pb-28">
        <Reveal>
          <p className="mb-8 text-sm leading-relaxed text-ink/65">Based on private development records and owner testing from October and November 2026. Screenshots are historical captures from 5–11 November; demo health details are fictional and personal fields are redacted. Select a screenshot to open it at full size.</p>
          <BackLink label="Back to selected work" />
        </Reveal>
      </div>
    </main>
  );
}
