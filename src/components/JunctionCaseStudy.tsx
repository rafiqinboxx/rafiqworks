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

function ConversationSource() {
  return <figure className="rounded-2xl border border-teal/30 bg-oatmeal-deep p-4 sm:p-5">
    <h3 className="text-lg font-semibold text-ink">See the conversation behind the suggestion</h3>
    <p className="mt-2 text-base text-ink/75">The source is the ChatGPT conversation <mark className="rounded bg-[#DDF582] px-1.5 py-0.5 font-semibold text-[#203027]">AI pilot planning</mark>.</p>
    <a href="/assets/junction/plan-recommendation-source.webp" target="_blank" rel="noopener noreferrer" aria-label="Open the full screenshot showing AI pilot planning as the source" className="relative mt-4 block overflow-hidden rounded-xl border border-ink/15 bg-[#f9fbf4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal" style={{aspectRatio:"1320 / 720"}}>
      <img src="/assets/junction/plan-recommendation-source.webp" alt="Close-up of Review AI pilot results, its explanation, the AI pilot planning source chat and matching quotation, with Add to Today and Book time controls." width={2528} height={1432} loading="lazy" decoding="async" className="absolute max-w-none" style={{width:"191.5152%",left:"-45.4545%",top:"-58.3333%"}} />
      <span aria-hidden="true" className="pointer-events-none absolute rounded border-2 border-teal" style={{left:"1%",top:"47.2%",width:"46%",height:"6.8%"}} />
    </a>
    <figcaption className="mt-3 text-sm italic leading-relaxed text-ink/65">Enlarged detail from the original capture. The outline highlights the source chat; the full screenshot opens on click. Fictional demonstration data.</figcaption>
  </figure>;
}

type WorkflowCapture = Capture & { original: string; label: string; compact?: boolean };
function WorkflowCapture({ file, original, label, caption, width, height, compact = false }: WorkflowCapture) {
  return <figure className={compact ? "mx-auto w-full max-w-[37rem] py-3" : "relative left-1/2 w-[calc(100vw-3rem)] max-w-5xl -translate-x-1/2 py-3"}>
    <p className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-teal-deep">{label}</p>
    <a href={`/assets/junction/${original}`} target="_blank" rel="noopener noreferrer" aria-label={`Open full screenshot: ${label}`} className="block overflow-hidden rounded-2xl border border-ink/10 bg-oatmeal-deep p-3 shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal sm:p-4">
      <img src={`/assets/junction/${file}.webp`} alt={caption} width={width} height={height} loading="lazy" decoding="async" className="block h-auto w-full rounded-xl" />
    </a>
    <figcaption className="mt-3 text-center text-sm italic leading-relaxed text-ink/65">{caption} <a href={`/assets/junction/${original}`} target="_blank" rel="noopener noreferrer" className="text-teal-deep underline underline-offset-4">Open full screenshot</a>.</figcaption>
  </figure>;
}

function TaskWorkflowCaptures() {
  return <div className="space-y-3">
    <WorkflowCapture file="task-menu" original="task-menu-full.jpg" label="Set a task’s priority and day" caption="The task menu keeps priority and day controls close to the work. Actual interface with fictional demonstration data." width={1018} height={300} />
    <WorkflowCapture file="task-project-assignment" original="task-project-assignment-full.jpg" label="Assign it to a project" caption="Assign or change the project without leaving the task list. The checkmark shows the current assignment. Fictional demonstration data." width={1018} height={420} />
    <WorkflowCapture file="project-detail" original="project-detail-full.jpg" label="Track related work together" caption="The same task appears with related work inside Customer Support AI Pilot. Actual interface with fictional demonstration data." width={592} height={559} compact />
  </div>;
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
      <desc id="junction-system-desc">The dashboard and WhatsApp through a Meta app and n8n connect to Junction's shared Python backend and SQLite workspace. Codex supports language interpretation and Google connections. The browser plugin built for Junction provides recent ChatGPT context and requires the Mac and browser.</desc>
      <defs><marker id="junction-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8" fill="#5E8B86" /></marker></defs>
      <g fill="none" stroke="#5E8B86" strokeWidth="2" markerEnd="url(#junction-arrow)"><path d="M172 98 V124 H360 V156"/><path d="M548 98 V124 H360 V156"/><path d="M360 246 V282 H172 V314"/><path d="M360 246 V314"/><path d="M548 314 V282 H400 V246"/></g>
      <g fill="#EDE6D9" stroke="#7C9A92" strokeWidth="1.5"><rect x="30" y="20" width="284" height="78" rx="12"/><rect x="406" y="20" width="284" height="78" rx="12"/><rect x="175" y="156" width="370" height="90" rx="12"/><rect x="12" y="314" width="220" height="130" rx="12"/><rect x="250" y="314" width="220" height="130" rx="12"/><rect x="488" y="314" width="220" height="130" rx="12"/></g>
      <g fill="#3A2E26" fontFamily="Hanken Grotesk, system-ui, sans-serif" textAnchor="middle"><text x="172" y="54" fontSize="21" fontWeight="600">Desktop dashboard</text><text x="172" y="80" fontSize="16">Tasks, projects and focus</text><text x="548" y="54" fontSize="21" fontWeight="600">WhatsApp</text><text x="548" y="80" fontSize="16">Meta WhatsApp API + n8n</text><text x="360" y="193" fontSize="22" fontWeight="600">Junction backend</text><text x="360" y="222" fontSize="16">Python, shared actions and SQLite</text><text x="122" y="350" fontSize="21" fontWeight="600">Codex</text><text x="122" y="381" fontSize="16">Language interpretation</text><text x="122" y="407" fontSize="16">and connected actions</text><text x="360" y="350" fontSize="21" fontWeight="600">Google connections</text><text x="360" y="381" fontSize="16">Gmail and Calendar</text><text x="360" y="407" fontSize="16">through Codex</text><text x="598" y="350" fontSize="21" fontWeight="600">ChatGPT context</text><text x="598" y="381" fontSize="16">Browser plugin I built</text><text x="598" y="407" fontSize="16">Partial conversation coverage</text><text x="360" y="490" fontSize="16">The backend runs on the VPS.</text><text x="360" y="517" fontSize="16">Fresh ChatGPT reading requires the paired Mac and browser.</text></g>
    </svg><figcaption className="mt-4 text-center text-sm italic leading-relaxed text-ink/65">Desktop and WhatsApp share one workspace. The browser plugin I built supplies recent ChatGPT context separately.</figcaption>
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
    <div className="mx-auto mt-8 w-full max-w-3xl px-6 sm:px-10"><img src="/assets/junction/cover-wide.webp" alt="Junction's lime icon and wordmark on charcoal" width="1200" height="750" loading="eager" className="block h-auto w-full rounded-2xl shadow-lift" /></div>
    <section className="mx-auto mt-7 w-full max-w-3xl px-6 sm:mt-8 sm:px-10">
      <Reveal><h2 className="font-display text-2xl font-bold leading-tight text-pretty text-ink sm:text-3xl">{"How it started"}</h2></Reveal>
      <div className="mt-4 space-y-5 text-lg leading-relaxed text-ink/80">
        <p>{"I use ChatGPT for almost everything I am working on. Projects, rough ideas, personal tasks, or something I want to figure out. Some conversations are inside Projects. Others are separate chats. Over time, the things I wanted to do were scattered across all of them."}</p>
        <p>{"I use Notion to track my tasks. Every time I update my task manager, I have to go back, remember what I have decided in ChatGPT, write down the next steps and enter them again. Sometimes, something useful stays buried in a chat because it slips my mind."}</p>
        <p>{"I could ask for a checklist in a chat, but I still had to carry it into Notion and keep it updated myself. That missing connection became the starting point for Junction."}</p>
        <p>{"I wanted to open one place and see what needed my attention, based on the work I was already discussing. Connecting Gmail, Google Calendar and WhatsApp came next, as I started using it through an ordinary day."}</p>
        <Screenshot file="overview" caption="The dashboard brings tasks, focus and upcoming meetings together. Fictional demonstration data; integrations simulated." width={2528} height={1432} />
      </div>
    </section>
    <section className="mx-auto mt-7 w-full max-w-3xl px-6 sm:mt-8 sm:px-10">
      <Reveal><h2 className="font-display text-2xl font-bold leading-tight text-pretty text-ink sm:text-3xl">{"From a conversation to a plan"}</h2></Reveal>
      <div className="mt-4 space-y-5 text-lg leading-relaxed text-ink/80">
        <p>{"The first thing I needed was a way to bring those conversations into Junction. ChatGPT did not give me a built-in way to keep my existing chats synced with my task dashboard. Connecting an app through MCP did not solve that missing link. So I built a browser plugin that reads recent ChatGPT chats and passes their context to Junction."}</p>
        <p>{"That is why I built a feature called Plan my day. When I click it, Junction reads my latest ChatGPT chats, relevant emails, my calendar and existing tasks to suggest what I could work on next. Each recommendation shows where it came from and why it matters."}</p>
        <p>{"For example, a discussion about an AI pilot might end with a need to review its evaluation results. Junction can suggest that review as a task and link back to the conversation. I can check the suggestion and add it to the right project, without typing it out again."}</p>
        <p>{"I kept that choice with me. I think aloud in ChatGPT, so an idea I explore should not automatically become a commitment. Junction helps me find the next steps; I decide which ones belong on my list."}</p>
        <p>{"This is the connection I wanted: the conversation gives me a place to think, and Junction gives me a place to follow through."}</p>
        <Screenshot file="plan-recommendations" caption="Junction recommends next steps from conversations and shows the source behind each suggestion. Demonstration using fictional data." width={2528} height={1432} />
        <ConversationSource />
      </div>
    </section>
    <section className="mx-auto mt-7 w-full max-w-3xl px-6 sm:mt-8 sm:px-10">
      <Reveal><h2 className="font-display text-2xl font-bold leading-tight text-pretty text-ink sm:text-3xl">{"A task list I can actually use"}</h2></Reveal>
      <div className="mt-4 space-y-5 text-lg leading-relaxed text-ink/80">
        <p>{"Once the tasks were there, I needed the dashboard to work around the way my day changes. Today, Tomorrow and Backlog give each task a place. Projects keep related work together. I can drag tasks into order, change their priority, move them to another day or mark them complete."}</p>
        <p>{"I often add a task before deciding where it belongs. I can now assign it to a project directly from the task list, without changing when I plan to work on it or where it sits in my day."}</p>
        <TaskWorkflowCaptures />
        <p>{"Using it showed me what needed improving. Yesterday's unfinished tasks should be easy to find at the top of Backlog. If a task takes longer than expected, I should be able to extend its focus timer without starting again. Both became part of Junction because I needed them during the day."}</p>
        <Screenshot file="focus-extension" caption="Extending a focus session without restarting it. Actual interface with fictional demonstration data." width={2528} height={1432} />
        <p>{"The dashboard brings my tasks, current focus session and upcoming meetings into one view. I can make a plan and adjust it as I go."}</p>
      </div>
    </section>
    <section className="mx-auto mt-7 w-full max-w-3xl px-6 sm:mt-8 sm:px-10">
      <Reveal><h2 className="font-display text-2xl font-bold leading-tight text-pretty text-ink sm:text-3xl">{"The same workspace on WhatsApp"}</h2></Reveal>
      <div className="mt-4 space-y-5 text-lg leading-relaxed text-ink/80">
        <p>{"OpenClaw inspired this part of Junction. I liked the idea of giving instructions through a chat, and I wanted to use my workspace when I was away from my laptop. WhatsApp gave me a familiar place to do that. I can send a normal message to create, rename, move or delete a task, manage a project, set a reminder or book time in my calendar. I can also reply with a follow-up instruction."}</p>
        <p>{"For the example shown here, I sent:"}</p>
        <blockquote className="border-l-2 border-teal pl-5 italic text-ink">{"Block 30 minutes tomorrow at 3 pm for an AI pilot stakeholder review. No guests."}</blockquote>
        <p>{"Junction confirmed a private event for 7 December, from 3:00 to 3:30 pm IST. I opened Google Calendar and checked the matching event. I had given the instruction once, in WhatsApp, and it was saved where I needed it."}</p>
        <CalendarExchange />
        <p>{"WhatsApp and the dashboard use the same saved workspace. A task changed on my phone is the same task I see on my laptop. I moved the main application to a cloud server and tested calendar creation and cancellation with my Mac switched off."}</p>
      </div>
    </section>
    <section className="mx-auto mt-7 w-full max-w-3xl px-6 sm:mt-8 sm:px-10">
      <Reveal><h2 className="font-display text-2xl font-bold leading-tight text-pretty text-ink sm:text-3xl">{"Making sure I could trust it"}</h2></Reveal>
      <div className="mt-4 space-y-5 text-lg leading-relaxed text-ink/80">
        <p>{"As the connections grew, I needed to check more than the confirmation messages. A rename had to update the original task. A repeated message could not create a duplicate. A calendar confirmation had to match what Google had actually saved."}</p>
        <p>{"One email investigation made this especially clear. Junction had found an important message but had not read its body, so it missed the action inside it. I changed the workflow to track which messages had actually been checked and keep unfinished ones for the next refresh. If a connection fails, the dashboard keeps the saved information and says it needs updating."}</p>
        <p>{"I built Junction using Codex. My role was to define the problem, shape the workflow, set the acceptance criteria and test it against the way I actually work. The feedback came from using the product and finding the points where it got in my way."}</p>

      </div>
    </section>
    <section className="mx-auto mt-7 w-full max-w-3xl px-6 sm:mt-8 sm:px-10">
      <Reveal><h2 className="font-display text-2xl font-bold leading-tight text-pretty text-ink sm:text-3xl">How it is built</h2></Reveal>
      <div className="mt-4 space-y-5 text-lg leading-relaxed text-ink/80">
        <p>{"The browser plugin supplies ChatGPT context. A Python application with a SQLite database keeps the tasks, projects and reminders together. The dashboard is built with HTML, CSS and JavaScript. Codex supports language interpretation and Google connections."}</p>
        <p>{"For WhatsApp, I set up a Meta developer app with WhatsApp, connected a WhatsApp Business Account and phone number, and configured the API credentials and webhook in n8n. That gives Junction a way to receive messages and send replies."}</p>
        <p>{"The plugin is still experimental. It reads a limited set of recent chats and needs my Mac and browser running for fresh ChatGPT context. It does not sync the whole account. Tasks and connected Google operations can continue on the cloud server."}</p>
        <ArchitectureDiagram />
      </div>
    </section>
    <section className="mx-auto mt-7 w-full max-w-3xl px-6 sm:mt-8 sm:px-10">
      <Reveal><h2 className="font-display text-2xl font-bold leading-tight text-pretty text-ink sm:text-3xl">{"Where it is now"}</h2></Reveal>
      <div className="mt-4 space-y-5 text-lg leading-relaxed text-ink/80">
        <p>{"Junction is part of my daily routine. The useful difference is that a next step discussed in ChatGPT can become something I track and act on, without rebuilding the list somewhere else. I can then organise it on the dashboard or give an instruction through WhatsApp."}</p>
        <p>{"Junction started over a weekend because I wanted something that fits the way I work, think and organise my day. It grew as I used it. After I showed it to friends, they kept asking for something similar, so I decided to share it on GitHub."}</p>
        <p>{"If it fits the way you work too, you can try it, adapt it or build on it. The current version is designed for one person to run on their own computer or server."}</p>
        <div className="rounded-2xl border border-teal/25 bg-oatmeal-deep p-5 sm:p-6">
          <h3 className="text-xl font-semibold text-ink">Try Junction</h3>
          <p className="mt-3">Share <a className="font-semibold text-teal-deep underline underline-offset-4" href="https://github.com/rafiqinboxx/junction" target="_blank" rel="noopener noreferrer">the Junction repository</a> with Codex, Claude Code or another AI coding tool and ask:</p>
          <blockquote className="my-4 break-words border-l-2 border-teal pl-4 text-base leading-relaxed">Help me set up Junction from this repository: https://github.com/rafiqinboxx/junction. Start with the fictional demo, then help me customise the dashboard and connect my own accounts using the README.</blockquote>
          <p className="text-base leading-relaxed">Tasks, projects, notes and focus work without connected accounts. Gmail, Google Calendar and ChatGPT reading need your own accounts and connection setup.</p>
          <p className="mt-3 text-base leading-relaxed">To use WhatsApp, you must create a Meta developer app, add WhatsApp to it, and set up a WhatsApp Business Account with a connected phone number. Then configure the credentials and webhook in n8n to connect WhatsApp to Junction. Your coding tool can guide you through setup, but you must complete account sign-ins and any required Meta approvals yourself.</p>
          <p className="mt-3 text-base leading-relaxed">Connected integrations are still a preview. Follow the <a className="text-teal-deep underline underline-offset-4" href="https://github.com/rafiqinboxx/junction/blob/main/n8n/README.md" target="_blank" rel="noopener noreferrer">WhatsApp setup guide</a> for configuration and current limits.</p>
          <a className="mt-5 inline-flex items-center gap-2 rounded-full border border-ink/20 px-5 py-3 text-sm font-semibold text-ink hover:bg-oatmeal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal" href="https://github.com/rafiqinboxx/junction#readme" target="_blank" rel="noopener noreferrer">Read the setup guide <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </section>
    <div className="mx-auto mt-8 w-full max-w-3xl px-6 pb-20 sm:px-10 sm:pb-28"><Reveal><BackLink label="Back to work" /></Reveal></div>
  </main>;
}
