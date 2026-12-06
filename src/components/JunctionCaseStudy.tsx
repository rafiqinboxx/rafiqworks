import { useEffect } from "react";
import { Link } from "react-router-dom";
import Reveal from "./Reveal";

// Approved article source: assets-src/junction-case-study.md.
// Desktop captures show fictional data; the phone exchange is genuine and privacy-redacted.
function BackLink({ label }: { label: string }) {
  return <Link to="/#work" state={{ skipIntro: true }} className="group inline-flex items-center gap-2 text-sm font-medium uppercase tracking-[0.16em] text-teal"><span aria-hidden="true" className="transition-transform duration-300 group-hover:-translate-x-1">&larr;</span>{label}</Link>;
}

type Capture = { file: string; caption: string; width: number; height: number };
function Screenshot({ file, caption, width, height }: Capture) {
  const src = `/assets/junction/${file}.webp`;
  return <figure className="py-3"><a href={src} target="_blank" rel="noopener noreferrer" aria-label={`Open full-size image: ${caption}`} className="block overflow-hidden rounded-2xl border border-ink/10 bg-oatmeal-deep p-3 shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal sm:p-4"><img src={src} alt={caption} width={width} height={height} loading="lazy" decoding="async" className="block h-auto w-full rounded-xl" /></a><figcaption className="mt-4 text-center text-sm italic leading-relaxed text-ink/65">{caption}</figcaption></figure>;
}

function CalendarExchange() {
  return <figure className="py-3"><div className="grid grid-cols-1 items-start gap-5 sm:grid-cols-2">
    <div><p className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-teal-deep">The request on WhatsApp</p><a href="/assets/junction/whatsapp-request.webp" target="_blank" rel="noopener noreferrer" aria-label="Open the WhatsApp request and event confirmation" className="flex min-h-[22rem] items-center overflow-hidden rounded-2xl border border-ink/10 bg-oatmeal-deep p-3 shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal sm:aspect-[4/5]"><div className="w-full overflow-hidden rounded-xl" style={{ aspectRatio: "738 / 635" }}><img src="/assets/junction/whatsapp-request.webp" alt="WhatsApp request to block thirty minutes for an AI pilot stakeholder review, followed by Junction confirming 7 December 2026, 3:00 to 3:30 pm IST, private with no guests." width="738" height="1600" loading="lazy" decoding="async" className="block h-auto w-full" style={{ transform: "translateY(-50.3125%)" }} /></div></a></div>
    <div><p className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-teal-deep">The event in Google Calendar</p><a href="/assets/junction/calendar-redacted.webp" target="_blank" rel="noopener noreferrer" aria-label="Open the privacy-redacted Calendar event" className="block overflow-hidden rounded-2xl border border-ink/10 bg-oatmeal-deep p-3 shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"><div className="aspect-[4/5] overflow-hidden rounded-xl bg-white"><img src="/assets/junction/calendar-redacted.webp" alt="Google Calendar showing AI pilot stakeholder review on Monday 7 December, 3:00 to 3:30 pm, marked Private. Email and internal booking reference removed." width="852" height="1847" loading="lazy" decoding="async" className="block h-auto w-full" /></div></a></div>
  </div><figcaption className="mt-4 text-center text-sm italic leading-relaxed text-ink/65">A conversational request and the matching saved event. Genuine interaction using a fictional meeting subject; images cropped and privacy-redacted for publication.</figcaption></figure>;
}

function ArchitectureDiagram() {
  return <figure className="rounded-2xl border border-ink/10 bg-oatmeal-deep p-3 shadow-lift sm:p-4">
    <svg viewBox="0 0 720 540" role="img" aria-labelledby="junction-system-title junction-system-desc" className="block h-auto w-full">
      <title id="junction-system-title">One Junction workspace across desktop and WhatsApp</title>
      <desc id="junction-system-desc">The dashboard and WhatsApp through n8n connect to Junction's shared Python backend and SQLite workspace. Codex supports language interpretation and Google connections. A paired Edge reader provides limited ChatGPT context and requires the Mac and browser.</desc>
      <defs><marker id="junction-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8" fill="#5E8B86" /></marker></defs>
      <g fill="none" stroke="#5E8B86" strokeWidth="2" markerEnd="url(#junction-arrow)"><path d="M172 98 V124 H360 V156"/><path d="M548 98 V124 H360 V156"/><path d="M360 246 V282 H172 V314"/><path d="M360 246 V314"/><path d="M548 314 V282 H400 V246"/></g>
      <g fill="#EDE6D9" stroke="#7C9A92" strokeWidth="1.5"><rect x="30" y="20" width="284" height="78" rx="12"/><rect x="406" y="20" width="284" height="78" rx="12"/><rect x="175" y="156" width="370" height="90" rx="12"/><rect x="12" y="314" width="220" height="130" rx="12"/><rect x="250" y="314" width="220" height="130" rx="12"/><rect x="488" y="314" width="220" height="130" rx="12"/></g>
      <g fill="#3A2E26" fontFamily="Hanken Grotesk, system-ui, sans-serif" textAnchor="middle"><text x="172" y="54" fontSize="21" fontWeight="600">Desktop dashboard</text><text x="172" y="80" fontSize="16">Tasks, projects and focus</text><text x="548" y="54" fontSize="21" fontWeight="600">WhatsApp</text><text x="548" y="80" fontSize="16">Message transport through n8n</text><text x="360" y="193" fontSize="22" fontWeight="600">Junction backend</text><text x="360" y="222" fontSize="16">Python, shared actions and SQLite</text><text x="122" y="350" fontSize="21" fontWeight="600">Codex</text><text x="122" y="381" fontSize="16">Language interpretation</text><text x="122" y="407" fontSize="16">and connected actions</text><text x="360" y="350" fontSize="21" fontWeight="600">Google connections</text><text x="360" y="381" fontSize="16">Gmail and Calendar</text><text x="360" y="407" fontSize="16">through Codex</text><text x="598" y="350" fontSize="21" fontWeight="600">ChatGPT context</text><text x="598" y="381" fontSize="16">Paired Edge reader</text><text x="598" y="407" fontSize="16">Partial conversation coverage</text><text x="360" y="490" fontSize="16">The backend runs on the VPS.</text><text x="360" y="517" fontSize="16">Fresh ChatGPT reading requires the paired Mac and browser.</text></g>
    </svg><figcaption className="mt-4 text-center text-sm italic leading-relaxed text-ink/65">Desktop and WhatsApp share one workspace. The paired browser reader supplies fresh ChatGPT context separately.</figcaption>
  </figure>;
}

export default function JunctionCaseStudy() {
  useEffect(() => { window.scrollTo(0, 0); }, []);
  return <main className="min-h-screen bg-oatmeal">
    <div className="mx-auto w-full max-w-3xl px-6 pt-14 sm:px-10 sm:pt-20"><Reveal><BackLink label="Back" /></Reveal></div>
    <Reveal className="mx-auto mt-10 w-full max-w-3xl px-6 sm:mt-14 sm:px-10">
      <p className="text-sm font-bold uppercase tracking-[0.24em] text-teal-deep">Some of my work / 02</p>
      <h1 className="mt-6 font-display text-section font-bold leading-[1.1] text-balance text-ink">{"I built Junction to bring my conversations, daily tasks and tools together."}</h1>
      <p className="mt-6 max-w-2xl text-pretty text-xl leading-relaxed text-ink/70">{"Junction turns my ChatGPT conversations into tasks and projects I can track in one dashboard. It connects with Gmail and Google Calendar, and I can use it through WhatsApp too."}</p>
    </Reveal>
    <div className="mx-auto mt-8 w-full max-w-3xl px-6 sm:px-10"><img src="/assets/junction/cover-wide.webp" alt="Junction's lime icon and wordmark on charcoal" width="1200" height="750" loading="eager" className="block h-auto w-full rounded-2xl shadow-lift" /><a href="https://github.com/rafiqinboxx/junction" target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 rounded-full border border-ink/20 px-5 py-3 text-sm font-semibold text-ink transition-colors hover:bg-oatmeal-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal">Explore Junction on GitHub <span aria-hidden="true">↗</span></a></div>
    <section className="mx-auto mt-7 w-full max-w-3xl px-6 sm:mt-8 sm:px-10">
      <Reveal><h2 className="font-display text-2xl font-bold leading-tight text-pretty text-ink sm:text-3xl">{"How it started"}</h2></Reveal>
      <div className="mt-4 space-y-5 text-lg leading-relaxed text-ink/80">
        <p>{"I use ChatGPT for almost everything I am working on. Projects, rough ideas, personal tasks, or something I want to figure out. Some of those conversations are inside Projects. Others are separate chats. The more I use it, the more there is to keep track of."}</p>
        <p>{"I had been using Notion for tasks. But keeping it updated meant going back through my ChatGPT conversations, remembering what I had decided to do and writing it down again. I had already spent time working through the idea. Now I had to enter its next steps somewhere else before I could track them."}</p>
        <p>{"I wanted those two parts to be connected. If I had discussed something worth acting on, could a tool pick it up and help me turn it into a task? Could it then give me a clearer view of what to work on today?"}</p>
        <p>{"That became the starting point for Junction. I wanted to approach my own scattered work the way I would approach a project: bring the inputs together, identify the actions, organise them and decide what comes next. WhatsApp, Gmail and Calendar followed as I started thinking about where else I needed that workflow to work."}</p>
        <Screenshot file="overview" caption="Junction’s Overview combines the day’s work, focus and upcoming events. Fictional demonstration data; integrations simulated." width={2528} height={1432} />
      </div>
    </section>
    <section className="mx-auto mt-7 w-full max-w-3xl px-6 sm:mt-8 sm:px-10">
      <Reveal><h2 className="font-display text-2xl font-bold leading-tight text-pretty text-ink sm:text-3xl">{"From a conversation to a task"}</h2></Reveal>
      <div className="mt-4 space-y-5 text-lg leading-relaxed text-ink/80">
        <p>{"Plan my day looks at recent conversations available through the paired ChatGPT reader, relevant Gmail messages, Calendar context and the tasks already in Junction. It suggests possible next actions and shows where they came from."}</p>
        <p>{"I can review a suggestion, open its source and decide whether to add it to my tasks. From there, I can put it under a project and choose Today, Tomorrow or Backlog. I can also add tasks directly or through Talk to Junction."}</p>
        <p>{"Keeping that review step mattered. I use ChatGPT to think aloud as well as make decisions. A question I asked or an idea I explored should not automatically become something I have committed to doing. I wanted help finding the actions, with a choice about which ones to take forward."}</p>
        <p>{"The reader is still experimental. It reads a limited set of rendered conversations through a paired Edge extension, so it cannot promise to cover my entire ChatGPT account. Junction shows the freshness and gaps in what it has read. Fresh conversation reading currently needs my Mac and the paired browser to be available."}</p>
      </div>
    </section>
    <section className="mx-auto mt-7 w-full max-w-3xl px-6 sm:mt-8 sm:px-10">
      <Reveal><h2 className="font-display text-2xl font-bold leading-tight text-pretty text-ink sm:text-3xl">{"Making it work for an ordinary day"}</h2></Reveal>
      <div className="mt-4 space-y-5 text-lg leading-relaxed text-ink/80">
        <p>{"Getting the tasks into one place was the first part. I then needed a way to work through them without making the list another thing to manage."}</p>
        <p>{"Today, Tomorrow and Backlog give me a simple starting point. Projects keep related work together. I can drag tasks into the order I want, change their priority, move them to another day or mark them complete. Overview brings the immediate work together with an active focus session and upcoming Calendar events."}</p>
        <Screenshot file="tasks" caption="Today’s tasks organised under their projects. Actual interface with fictional demonstration data." width={2528} height={1432} />
        <p>{"The details came from using it. When unfinished tasks moved back to Backlog overnight, they initially appeared below older tasks. That made yesterday's work harder to find. I asked for recent arrivals to go to the top, keeping their previous order and leaving the arrangement underneath intact."}</p>
        <Screenshot file="projects" caption="Three fictional AI project-management workstreams in Junction." width={2528} height={1432} />
        <p>{"The focus timer needed a similar adjustment. Sometimes I would still be working when the time I had set was nearly over. I wanted to extend that session without restarting it or losing the time already spent. The Extend control now lets me add minutes in the middle of a session."}</p>
        <Screenshot file="focus-extension" caption="Adding time to the current focus session. Fictional demonstration data; integrations simulated." width={2528} height={1432} />
        <p>{"Those are small features, but they are the ones I use. My work does not stay in the same order all day. Junction needed to make it easy to change the plan as well as create one."}</p>
      </div>
    </section>
    <section className="mx-auto mt-7 w-full max-w-3xl px-6 sm:mt-8 sm:px-10">
      <Reveal><h2 className="font-display text-2xl font-bold leading-tight text-pretty text-ink sm:text-3xl">{"Taking it with me on WhatsApp"}</h2></Reveal>
      <div className="mt-4 space-y-5 text-lg leading-relaxed text-ink/80">
        <p>{"When I am at my laptop, clicking a control can be faster than describing a change. I wanted WhatsApp for the times I was away from it and needed to add something or give an instruction."}</p>
        <p>{"I connected WhatsApp to the same Talk engine used by the dashboard. I can send an ordinary message to create or change a task, manage a project, set a reminder or book time in Calendar. Follow-ups can continue without adding a special prefix to every message. If the target is unclear, Junction can ask for clarification."}</p>
        <p>{"For the example shown here, I sent:"}</p>
        <blockquote className="border-l-2 border-teal pl-5 italic text-ink">{"Block 30 minutes tomorrow at 3 pm for an AI pilot stakeholder review. No guests."}</blockquote>
        <p>{"Junction confirmed a private event for 7 December, from 3:00 to 3:30 pm IST. I opened Google Calendar and checked that the event was there with the matching title and time."}</p>
        <CalendarExchange />
        <p>{"That is what I wanted the connection between the tools to do. I could give the instruction in WhatsApp and find the result in Calendar, without entering it again. Gmail gives Junction another place to find possible actions. Reminders give it a way to reach me about something I have asked it to remember or an eligible upcoming meeting."}</p>
        <p>{"I moved the backend to a VPS so these operations could continue while my Mac was off. I tested Calendar creation and cancellation with the Mac shut down, then reopened Junction afterward. The browser reader remains a separate dependency for fresh ChatGPT context."}</p>
      </div>
    </section>
    <section className="mx-auto mt-7 w-full max-w-3xl px-6 sm:mt-8 sm:px-10">
      <Reveal><h2 className="font-display text-2xl font-bold leading-tight text-pretty text-ink sm:text-3xl">{"Checking the result"}</h2></Reveal>
      <div className="mt-4 space-y-5 text-lg leading-relaxed text-ink/80">
        <p>{"A confirmation in a chat is useful only if the action has happened. I checked the saved records as well as the replies. Replaying an incoming message should not create a second task, project or reply. A follow-up rename should change the existing task. Calendar changes should be checked against the provider's saved result."}</p>
        <p>{"Source reading needed attention too. An email investigation showed that a search had found a message without its body being read in an earlier refresh. The system had still advanced its coverage marker, making the refresh appear more complete than it was."}</p>
        <p>{"The correction tracked which messages had actually been assessed and kept unfinished ones for later review. If a refresh fails, Junction retains the saved information and labels it stale. I wanted to be able to see what it had checked and what still needed attention."}</p>
      </div>
    </section>
    <section className="mx-auto mt-7 w-full max-w-3xl px-6 sm:mt-8 sm:px-10">
      <Reveal><h2 className="font-display text-2xl font-bold leading-tight text-pretty text-ink sm:text-3xl">{"Building the connections"}</h2></Reveal>
      <div className="mt-4 space-y-5 text-lg leading-relaxed text-ink/80">
        <p>{"Junction runs on a Python backend with SQLite, with a browser interface built in HTML, CSS and JavaScript. The connected installation uses Codex for broader language interpretation and Google connectors. The paired Edge extension supplies ChatGPT context. n8n handles WhatsApp message transport."}</p>
        <p>{"Desktop and WhatsApp use the same backend and database. A task changed from my phone is the same task I see on desktop. The application validates supported actions, checks Calendar writes through provider readback, and saves reminder and delivery state so they can survive a restart."}</p>
        <ArchitectureDiagram />
        <p>{"I built Junction with AI coding assistants. My role was to define the product, work through the user journeys, set acceptance criteria and test it in the situations I needed it for. As I used it, I prioritised the changes that made the daily workflow easier."}</p>
      </div>
    </section>
    <section className="mx-auto mt-7 w-full max-w-3xl px-6 sm:mt-8 sm:px-10">
      <Reveal><h2 className="font-display text-2xl font-bold leading-tight text-pretty text-ink sm:text-3xl">{"Where it is now"}</h2></Reveal>
      <div className="mt-4 space-y-5 text-lg leading-relaxed text-ink/80">
        <p>{"Junction is part of my daily routine. I can bring actions from my conversations into a task list, organise a messy set of things to do and make changes from WhatsApp. It gives me a connection between the place where I think through the work and the place where I keep track of it."}</p>
        <p>{"I have also made the source available on GitHub under the MIT license as a single-user, self-hosted preview. The core task, project, note and focus features were checked from a fresh public clone without connected accounts. The optional integrations need each installer's own accounts and further verification. The repository explains the setup and current limitations."}</p>
        <p>{"There are still boundaries to it. ChatGPT reading is partial, recurring Calendar changes remain blocked, and WhatsApp reminder delivery depends on the service window and template approval. Those limits are documented alongside what works."}</p>
        <p>{"I am happy with where it has landed. It has the day-to-day controls I need, and it cuts down the work of carrying information between the tools I use. The most useful changes came from trying to get through an actual day with it: finding yesterday's tasks, changing what matters first, or giving a task a little more time."}</p>
      </div>
    </section>
    <div className="mx-auto mt-8 w-full max-w-3xl px-6 pb-20 sm:px-10 sm:pb-28"><Reveal><BackLink label="Back to work" /></Reveal></div>
  </main>;
}
