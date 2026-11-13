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

function ArchitectureDiagram() {
  return (
    <figure className="rounded-2xl border border-ink/10 bg-oatmeal-deep p-3 shadow-lift sm:p-4">
      <svg viewBox="0 0 640 360" role="img" aria-labelledby="sprigsy-architecture-title sprigsy-architecture-desc" className="block h-auto w-full">
        <title id="sprigsy-architecture-title">How Sprigsy connects the app, saved context and services</title>
        <desc id="sprigsy-architecture-desc">The web interface and iPhone shell connect through a private HTTPS gateway to Next.js APIs. The APIs access SQLite, AI services and prepared session media. Prepared media plays through the shared routine player.</desc>
        <defs><marker id="sprigsy-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E8B86" /></marker></defs>
        <g fill="none" stroke="#5E8B86" strokeWidth="2" markerEnd="url(#sprigsy-arrow)">
          <path d="M320 63 V103" /><path d="M320 175 V209 H110 V243" /><path d="M320 175 V243" /><path d="M320 175 V209 H530 V243" />
        </g>
        <g fill="#EDE6D9" stroke="#7C9A92" strokeWidth="1.5">
          <rect x="175" y="9" width="290" height="54" rx="12" /><rect x="175" y="103" width="290" height="72" rx="12" />
          <rect x="15" y="243" width="190" height="92" rx="12" /><rect x="225" y="243" width="190" height="92" rx="12" /><rect x="435" y="243" width="190" height="92" rx="12" />
        </g>
        <g fill="#3A2E26" fontFamily="Hanken Grotesk, system-ui, sans-serif" textAnchor="middle">
          <text x="320" y="42" fontSize="17" fontWeight="600">Web UI / iPhone shell</text>
          <text x="320" y="88" fontSize="13" fill="#516A64">Private HTTPS gateway</text>
          <text x="320" y="134" fontSize="17" fontWeight="600">Next.js APIs</text><text x="320" y="156" fontSize="13">Context, requests and access</text>
          <text x="110" y="273" fontSize="17" fontWeight="600">SQLite</text><text x="110" y="297" fontSize="13">Profiles, sessions</text><text x="110" y="317" fontSize="13">and request records</text>
          <text x="320" y="273" fontSize="17" fontWeight="600">AI services</text><text x="320" y="297" fontSize="13">Talk, food lookup</text><text x="320" y="317" fontSize="13">and transcription</text>
          <text x="530" y="273" fontSize="17" fontWeight="600">Prepared media</text><text x="530" y="297" fontSize="13">Morning / Nightfall</text><text x="530" y="317" fontSize="13">Shared routine player</text>
        </g>
      </svg>
      <figcaption className="mt-4 text-center text-sm italic leading-relaxed text-ink/65">A simplified view of the implemented system. AI requests use saved context; guided sessions use prepared media.</figcaption>
    </figure>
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
          <Screenshots images={[{"src": "/assets/sprigsy/home-arjun.webp", "caption": "Arjun’s home screen, captured on 13 November. The central Talk button keeps the main action easy to find.", "width": 738, "height": 1600}]} wide={false} />
        </div>
      </section>
      <section className="mx-auto mt-7 w-full max-w-3xl px-6 sm:mt-8 sm:px-10">
        <Reveal><h2 className="font-display text-2xl font-bold leading-tight text-pretty text-ink sm:text-3xl">{"Giving the app some context"}</h2></Reveal>
        <div className="mt-4 space-y-5 text-lg leading-relaxed text-ink/80">
          <p>{"Once Talk and Food Checker became part of Sprigsy, the saved profile became important. Someone asking about a snack should not have to repeat their health circumstances and goals every time. I wanted them to enter that context once, update it when needed, and have the app use the relevant details in its answers."}</p>
          <p>{"The profile brings together measurements, health conditions, allergies, goals, sleep schedule and food preferences. The examples below use Arjun, a fictional demo profile with prediabetes and goals around stamina and weight loss. Keeping the same profile across Food Checker and Talk makes it easier to see how that context appears in the responses."}</p>
          <Screenshots images={[{"src": "/assets/sprigsy/profile-health.webp", "caption": "Arjun’s expanded health profile, including measurements and reported prediabetes.", "width": 738, "height": 1600}, {"src": "/assets/sprigsy/profile-goals.webp", "caption": "The continuation of the same profile, showing allergies, personal goals and the weight goal.", "width": 738, "height": 1600}]} wide={false} />
        </div>
      </section>
      <section className="mx-auto mt-7 w-full max-w-3xl px-6 sm:mt-8 sm:px-10">
        <Reveal><h2 className="font-display text-2xl font-bold leading-tight text-pretty text-ink sm:text-3xl">{"Checking a food before eating it"}</h2></Reveal>
        <div className="mt-4 space-y-5 text-lg leading-relaxed text-ink/80">
          <p>{"Food Checker starts with a photo and a food name. Someone can add more detail if it helps, but I did not want an ordinary food question to turn into a nutrition-tracking exercise. The promise was to help them judge whether the food was broadly a reasonable choice for them now, using its apparent identity, general food knowledge and their saved profile. It was not a promise to discover the exact recipe or calculate precise nutrients from a photograph."}</p>
          <p>{"The chocolate and pumpkin-seed examples show that experience with the same demo profile. Chocolate receives “No — skip”, with an explanation tied to the reported prediabetes and weight-loss goal. Pumpkin seeds receive “Yes — have”, with a reminder about portion size. The reason matters as much as the short verdict: it helps someone understand what informed the answer."}</p>
          <h3 className="pt-4 font-display text-xl font-bold leading-tight text-ink sm:text-2xl">{"Chocolate: from input to recommendation"}</h3>
          <Screenshots images={[{"src": "/assets/sprigsy/food-chocolate-input.webp", "caption": "Chocolate submitted with its photo and food name, ready for an explicit check.", "width": 738, "height": 1600}, {"src": "/assets/sprigsy/food-chocolate-result.webp", "caption": "The chocolate result: “No — skip”, followed by the app’s explanation for this demo profile.", "width": 738, "height": 1600}]} wide={false} />
          <h3 className="pt-4 font-display text-xl font-bold leading-tight text-ink sm:text-2xl">{"Pumpkin seeds: the contrasting example"}</h3>
          <Screenshots images={[{"src": "/assets/sprigsy/food-seeds-input.webp", "caption": "Pumpkin seeds submitted through the same input flow.", "width": 738, "height": 1600}, {"src": "/assets/sprigsy/food-seeds-result.webp", "caption": "The pumpkin-seed result: “Yes — have”, with guidance to keep the portion modest.", "width": 738, "height": 1600}]} wide={false} />
          <h3 className="pt-4 font-display text-xl font-bold leading-tight text-ink sm:text-2xl">{"Deciding whether a larger model helped"}</h3>
          <p>{"Behind this flow, a preliminary lookup helps identify the named food before a separate assessment uses the profile. I wanted to know whether a larger lookup model improved the complete result enough to justify changing it. I compared five matched pairs, keeping the photo, name, details, fictional profile and assessment time the same within each pair. Only the lookup model changed."}</p>
          <p>{"All ten runs completed and the verdicts matched in all five pairs. The larger lookup produced a more photo-specific description for one momos example, but the benefit was inconsistent across the set and complete runs took longer on average."}</p>
          <Comparison head={["Lookup route", "Mean complete-run time", "Verdict agreement"]} rows={[["Smaller lookup model", "6.86 seconds", "Matched in all five pairs"], ["Larger lookup model", "8.49 seconds", "Matched in all five pairs"]]} />
          <Screenshots images={[{"src": "/assets/sprigsy/lookup-comparison.webp", "caption": "The actual comparison tool showing both pipelines on the fifth matched pair, captured on 8 November.", "width": 1347, "height": 957}]} wide={true} />
          <p>{"I kept the smaller lookup model. This was a limited comparison for a specific decision, rather than a general accuracy score. Agreement alone could not establish correctness: separate testing had shown a laptop photo, labelled as chicken biryani, receiving a confident “Yes”. Another non-food input correctly triggered clarification, but that was a different case and did not close the false acceptance. The failure stayed open."}</p>
        </div>
      </section>
      <section className="mx-auto mt-7 w-full max-w-3xl px-6 sm:mt-8 sm:px-10">
        <Reveal><h2 className="font-display text-2xl font-bold leading-tight text-pretty text-ink sm:text-3xl">{"Asking Sprigsy a question"}</h2></Reveal>
        <div className="mt-4 space-y-5 text-lg leading-relaxed text-ink/80">
          <p>{"Talk offers a more open way to use the same saved context. In this example, Arjun asks for evening snacks. The response refers to his reported prediabetes, stamina and weight-loss goals, and bedtime. That is the connection I wanted between the profile and the conversation: someone should be able to ask a normal question and still get an answer that considers what they have already entered."}</p>
          <Screenshots images={[{"src": "/assets/sprigsy/talk-question.webp", "caption": "The evening-snack question in Talk, ready to review and send.", "width": 738, "height": 1600}, {"src": "/assets/sprigsy/talk-answer.webp", "caption": "The response refers to the demo profile and gives a concrete snack suggestion.", "width": 738, "height": 1600}]} wide={false} />
          <p>{"Getting that connection right took more than adding a profile form. Earlier testing found generic meal questions leaving out saved restrictions. In another conversation, a proposed dinner time came back as though it was already part of the saved routine. I required the system to distinguish saved information from a new suggestion and from information it did not have. A seven-question conversation recorded six initial passes and that dinner-time failure; the failed question passed its targeted retest after the correction."}</p>
          <p>{"Voice input needed a similar review step. On ten selected recordings, a local recogniser identified five food names correctly, while hosted transcription identified nine from the same recordings. I chose hosted transcription and kept the words editable before submission. A recording becomes text for the person to review; it does not automatically send a question or run a food check. The small comparison supported that choice while the interface gave people a way to correct mistakes."}</p>
        </div>
      </section>
      <section className="mx-auto mt-7 w-full max-w-3xl px-6 sm:mt-8 sm:px-10">
        <Reveal><h2 className="font-display text-2xl font-bold leading-tight text-pretty text-ink sm:text-3xl">{"Coming back to the guided sessions"}</h2></Reveal>
        <div className="mt-4 space-y-5 text-lg leading-relaxed text-ink/80">
          <p>{"Morning Recharge was where Sprigsy began. As the scope grew, I defined Nightfall as a companion experience for winding down before sleep. The sessions screen brings both together, with a simple record of completed sessions."}</p>
          <Screenshots images={[{"src": "/assets/sprigsy/sessions-library.webp", "caption": "The guided-session library with Morning Recharge, Nightfall and the demo account’s completed-session count.", "width": 738, "height": 1600}]} wide={false} />
          <p>{"Morning Recharge offers ten active minutes of guidance around morning daylight. Nightfall offers fifteen active minutes of breathing and quiet guidance. Their narration and music are prepared in advance, with the player handling preparation, timing, pause, resume and completion. That gave me a defined experience to review and test each time."}</p>
          <Screenshots images={[{"src": "/assets/sprigsy/morning-entry.webp", "caption": "Morning Recharge’s introduction and its daylight entry point.", "width": 738, "height": 1600}, {"src": "/assets/sprigsy/nightfall-entry.webp", "caption": "Nightfall’s introduction, leading into the evening session.", "width": 738, "height": 1600}]} wide={false} />
          <p>{"I set a clear timing rule: preparation sits outside the active session. Skipping the introduction should still leave the full ten or fifteen minutes. Both routines use the same player, so the fixes to timing and playback can serve both experiences."}</p>
          <Screenshots images={[{"src": "/assets/sprigsy/morning-player.webp", "caption": "Morning Recharge during preparation, before the ten active minutes begin.", "width": 738, "height": 1600}, {"src": "/assets/sprigsy/nightfall-player.webp", "caption": "Nightfall during preparation, before the fifteen active minutes begin.", "width": 738, "height": 1600}]} wide={false} />
          <h3 className="pt-4 font-display text-xl font-bold leading-tight text-ink sm:text-2xl">{"What the iPhone tests revealed"}</h3>
          <p>{"The player became one of the most demanding parts of delivery. A Nightfall test failed to load audio. Later desktop checks passed, but my iPhone tests still exposed narration and music starting apart. In one Morning diagnostic capture, their reported playback positions ended roughly 13.6 seconds apart, even though both tracks had reported that playback had started."}</p>
          <Screenshots images={[{"src": "/assets/sprigsy/nightfall-failure.webp", "caption": "An actual Nightfall audio-loading failure captured on iPhone on 11 November.", "width": 738, "height": 1490}]} wide={false} />
          <p>{"I supplied the phone captures and kept the issue open. The repair waited for actual progress in both tracks before starting the guide, and paused them together if that shared progress broke down. In repeated checks, approximately five to six starts per Morning mode, I then observed narration and music beginning together within one to two seconds. Repeated Skip Intro checks also worked on the tested phone."}</p>
          <p>{"Listening was a separate acceptance step. I rejected a later mix because the music still sounded too subdued on the phone despite passing its digital measurements. The following revision passed 79 focused audio, player and diagnostics checks, followed by my listening and full-session acceptance across both Morning modes and Nightfall. That gave me a more useful finish line: the checks had to pass and the experience had to work on the device."}</p>
        </div>
      </section>
      <section className="mx-auto mt-7 w-full max-w-3xl px-6 sm:mt-8 sm:px-10">
        <Reveal><h2 className="font-display text-2xl font-bold leading-tight text-pretty text-ink sm:text-3xl">{"Leading the product from idea to delivery"}</h2></Reveal>
        <div className="mt-4 space-y-5 text-lg leading-relaxed text-ink/80">
          <p>{"Sprigsy runs as a hosted Next.js application, displayed on the iPhone through a Swift shell. Requests pass through private access controls to server-side handlers, which load relevant profile and conversation context before calling the AI services. SQLite stores profiles, session records and request information used in testing. Guided sessions use prepared media and the shared player rather than generating narration during a session."}</p>
          <ArchitectureDiagram />
          <p>{"I led product definition and delivery, using AI-assisted development to turn the requirements into working features. I defined the scope and user journeys, set acceptance criteria, reviewed the AI outputs and prioritised fixes from testing. My role was to guide the work through each stage and make the release decisions, keeping the implementation tied to the problem Sprigsy was meant to solve."}</p>
        </div>
      </section>
      <section className="mx-auto mt-7 w-full max-w-3xl px-6 sm:mt-8 sm:px-10">
        <Reveal><h2 className="font-display text-2xl font-bold leading-tight text-pretty text-ink sm:text-3xl">{"Where I drew the release line"}</h2></Reveal>
        <div className="mt-4 space-y-5 text-lg leading-relaxed text-ink/80">
          <p>{"By the latest documented release on 12 November, all four experiences were implemented in a deployed private MVP running through an installed iPhone development shell. I had accepted the guided sessions for the startup, skipping, full-session operation and music-balance scope I tested. The new screenshots on this page were captured on 13 November."}</p>
          <p>{"Talk and Food Checker had working flows and specific tested improvements, with recognition errors, medical-answer boundaries and broader recommendation quality still needing work. Testing was based on my own use, controlled comparisons and automated checks. There was no external-user study or public adoption result to report."}</p>
          <p>{"The next step would be to resolve those AI-quality boundaries against a fixed set of fictional profiles and cases, expand real-device checks, and then learn from external users. I would look at whether people reach a helpful first interaction, return to the product and can be served at a sustainable cost. Leading Sprigsy’s delivery made me more careful about what “ready” means: a convincing answer or a passing test is useful evidence, but I still have to check what happened when someone actually used the product."}</p>
        </div>
      </section>
      <div className="mx-auto mt-12 w-full max-w-3xl px-6 pb-20 sm:px-10 sm:pb-28">
        <Reveal>
          <p className="mb-8 text-sm leading-relaxed text-ink/65">Based on private development records and owner testing from October and November 2026. Product captures are from 13 November; the test-tool and failure captures are from 8 and 11 November. Arjun is a fictional demo profile. The app’s colours vary with time of day. Select a screenshot to open it at full size.</p>
          <BackLink label="Back to selected work" />
        </Reveal>
      </div>
    </main>
  );
}
