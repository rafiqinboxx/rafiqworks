# I built Junction to bring my conversations, daily tasks and tools together.

Junction turns my ChatGPT conversations into tasks and projects I can track in one dashboard. It connects with Gmail and Google Calendar, and I can use it through WhatsApp too.

[Explore Junction on GitHub](https://github.com/rafiqinboxx/junction)

## How it started

I use ChatGPT for almost everything I am working on. Projects, rough ideas, personal tasks, or something I want to figure out. Some of those conversations are inside Projects. Others are separate chats. The more I use it, the more there is to keep track of.

I had been using Notion for tasks. But keeping it updated meant going back through my ChatGPT conversations, remembering what I had decided to do and writing it down again. I had already spent time working through the idea. Now I had to enter its next steps somewhere else before I could track them.

I wanted those two parts to be connected. If I had discussed something worth acting on, could a tool pick it up and help me turn it into a task? Could it then give me a clearer view of what to work on today?

That became the starting point for Junction. I wanted to approach my own scattered work the way I would approach a project: bring the inputs together, identify the actions, organise them and decide what comes next. WhatsApp, Gmail and Calendar followed as I started thinking about where else I needed that workflow to work.

## From a conversation to a task

Plan my day looks at recent conversations available through the paired ChatGPT reader, relevant Gmail messages, Calendar context and the tasks already in Junction. It suggests possible next actions and shows where they came from.

I can review a suggestion, open its source and decide whether to add it to my tasks. From there, I can put it under a project and choose Today, Tomorrow or Backlog. I can also add tasks directly or through Talk to Junction.

Keeping that review step mattered. I use ChatGPT to think aloud as well as make decisions. A question I asked or an idea I explored should not automatically become something I have committed to doing. I wanted help finding the actions, with a choice about which ones to take forward.

The reader is still experimental. It reads a limited set of rendered conversations through a paired Edge extension, so it cannot promise to cover my entire ChatGPT account. Junction shows the freshness and gaps in what it has read. Fresh conversation reading currently needs my Mac and the paired browser to be available.

## Making it work for an ordinary day

Getting the tasks into one place was the first part. I then needed a way to work through them without making the list another thing to manage.

Today, Tomorrow and Backlog give me a simple starting point. Projects keep related work together. I can drag tasks into the order I want, change their priority, move them to another day or mark them complete. Overview brings the immediate work together with an active focus session and upcoming Calendar events.

The details came from using it. When unfinished tasks moved back to Backlog overnight, they initially appeared below older tasks. That made yesterday's work harder to find. I asked for recent arrivals to go to the top, keeping their previous order and leaving the arrangement underneath intact.

The focus timer needed a similar adjustment. Sometimes I would still be working when the time I had set was nearly over. I wanted to extend that session without restarting it or losing the time already spent. The Extend control now lets me add minutes in the middle of a session.

Those are small features, but they are the ones I use. My work does not stay in the same order all day. Junction needed to make it easy to change the plan as well as create one.

## Taking it with me on WhatsApp

When I am at my laptop, clicking a control can be faster than describing a change. I wanted WhatsApp for the times I was away from it and needed to add something or give an instruction.

I connected WhatsApp to the same Talk engine used by the dashboard. I can send an ordinary message to create or change a task, manage a project, set a reminder or book time in Calendar. Follow-ups can continue without adding a special prefix to every message. If the target is unclear, Junction can ask for clarification.

For the example shown here, I sent:

> Block 30 minutes tomorrow at 3 pm for an AI pilot stakeholder review. No guests.

Junction confirmed a private event for 7 December, from 3:00 to 3:30 pm IST. I opened Google Calendar and checked that the event was there with the matching title and time.

That is what I wanted the connection between the tools to do. I could give the instruction in WhatsApp and find the result in Calendar, without entering it again. Gmail gives Junction another place to find possible actions. Reminders give it a way to reach me about something I have asked it to remember or an eligible upcoming meeting.

I moved the backend to a VPS so these operations could continue while my Mac was off. I tested Calendar creation and cancellation with the Mac shut down, then reopened Junction afterward. The browser reader remains a separate dependency for fresh ChatGPT context.

## Checking the result

A confirmation in a chat is useful only if the action has happened. I checked the saved records as well as the replies. Replaying an incoming message should not create a second task, project or reply. A follow-up rename should change the existing task. Calendar changes should be checked against the provider's saved result.

Source reading needed attention too. An email investigation showed that a search had found a message without its body being read in an earlier refresh. The system had still advanced its coverage marker, making the refresh appear more complete than it was.

The correction tracked which messages had actually been assessed and kept unfinished ones for later review. If a refresh fails, Junction retains the saved information and labels it stale. I wanted to be able to see what it had checked and what still needed attention.

## Building the connections

Junction runs on a Python backend with SQLite, with a browser interface built in HTML, CSS and JavaScript. The connected installation uses Codex for broader language interpretation and Google connectors. The paired Edge extension supplies ChatGPT context. n8n handles WhatsApp message transport.

Desktop and WhatsApp use the same backend and database. A task changed from my phone is the same task I see on desktop. The application validates supported actions, checks Calendar writes through provider readback, and saves reminder and delivery state so they can survive a restart.

I built Junction with AI coding assistants. My role was to define the product, work through the user journeys, set acceptance criteria and test it in the situations I needed it for. As I used it, I prioritised the changes that made the daily workflow easier.

## Where it is now

Junction is part of my daily routine. I can bring actions from my conversations into a task list, organise a messy set of things to do and make changes from WhatsApp. It gives me a connection between the place where I think through the work and the place where I keep track of it.

I have also made the source available on GitHub under the MIT license as a single-user, self-hosted preview. The core task, project, note and focus features were checked from a fresh public clone without connected accounts. The optional integrations need each installer's own accounts and further verification. The repository explains the setup and current limitations.

There are still boundaries to it. ChatGPT reading is partial, recurring Calendar changes remain blocked, and WhatsApp reminder delivery depends on the service window and template approval. Those limits are documented alongside what works.

I am happy with where it has landed. It has the day-to-day controls I need, and it cuts down the work of carrying information between the tools I use. The most useful changes came from trying to get through an actual day with it: finding yesterday's tasks, changing what matters first, or giving a task a little more time.
