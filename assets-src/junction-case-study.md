# I built Junction to bring my conversations, daily tasks and tools together.

Junction turns my ChatGPT conversations into tasks and projects I can track in one dashboard. It connects with Gmail and Google Calendar, and I can use it through WhatsApp too.

## How it started

I use ChatGPT for almost everything I am working on. Projects, rough ideas, personal tasks, or something I want to figure out. Some conversations are inside Projects. Others are separate chats. Over time, the things I wanted to do were scattered across all of them.

I use Notion to track my tasks. Every time I update my task manager, I have to go back, remember what I have decided in ChatGPT, write down the next steps and enter them again. Sometimes, something useful stays buried in a chat because it slips my mind.

I could ask for a checklist in a chat, but I still had to carry it into Notion and keep it updated myself. That missing connection became the starting point for Junction.

I wanted to open one place and see what needed my attention, based on the work I was already discussing. Connecting Gmail, Google Calendar and WhatsApp came next, as I started using it through an ordinary day.

## From a conversation to a plan

The first thing I needed was a way to bring those conversations into Junction. ChatGPT did not give me a built-in way to keep my existing chats synced with my task dashboard. Connecting an app through MCP did not solve that missing link. So I built a browser plugin that reads recent ChatGPT chats and passes their context to Junction.

That is why I built a feature called Plan my day. When I click it, Junction reads my latest ChatGPT chats, relevant emails, my calendar and existing tasks to suggest what I could work on next. Each recommendation shows where it came from and why it matters.

For example, a discussion about an AI pilot might end with a need to review its evaluation results. Junction can suggest that review as a task and link back to the conversation. I can check the suggestion and add it to the right project, without typing it out again.

I kept that choice with me. I think aloud in ChatGPT, so an idea I explore should not automatically become a commitment. Junction helps me find the next steps; I decide which ones belong on my list.

This is the connection I wanted: the conversation gives me a place to think, and Junction gives me a place to follow through.

## A task list I can actually use

Once the tasks were there, I needed the dashboard to work around the way my day changes. Today, Tomorrow and Backlog give each task a place. Projects keep related work together. I can drag tasks into order, change their priority, move them to another day or mark them complete.

I often add a task before deciding where it belongs. I can now assign it to a project directly from the task list, without changing when I plan to work on it or where it sits in my day.

Using it showed me what needed improving. Yesterday's unfinished tasks should be easy to find at the top of Backlog. If a task takes longer than expected, I should be able to extend its focus timer without starting again. Both became part of Junction because I needed them during the day.

The dashboard brings my tasks, current focus session and upcoming meetings into one view. I can make a plan and adjust it as I go.

## The same workspace on WhatsApp

OpenClaw inspired this part of Junction. I liked the idea of giving instructions through a chat, and I wanted to use my workspace when I was away from my laptop. WhatsApp gave me a familiar place to do that. I can send a normal message to create, rename, move or delete a task, manage a project, set a reminder or book time in my calendar. I can also reply with a follow-up instruction.

For the example shown here, I sent:

> Block 30 minutes tomorrow at 3 pm for an AI pilot stakeholder review. No guests.

Junction confirmed a private event for 7 December, from 3:00 to 3:30 pm IST. I opened Google Calendar and checked the matching event. I had given the instruction once, in WhatsApp, and it was saved where I needed it.

WhatsApp and the dashboard use the same saved workspace. A task changed on my phone is the same task I see on my laptop. I moved the main application to a cloud server and tested calendar creation and cancellation with my Mac switched off.

## Making sure I could trust it

As the connections grew, I needed to check more than the confirmation messages. A rename had to update the original task. A repeated message could not create a duplicate. A calendar confirmation had to match what Google had actually saved.

One email investigation made this especially clear. Junction had found an important message but had not read its body, so it missed the action inside it. I changed the workflow to track which messages had actually been checked and keep unfinished ones for the next refresh. If a connection fails, the dashboard keeps the saved information and says it needs updating.

I built Junction using Codex. My role was to define the problem, shape the workflow, set the acceptance criteria and test it against the way I actually work. The feedback came from using the product and finding the points where it got in my way.

## How it is built

The browser plugin supplies ChatGPT context. A Python application with a SQLite database keeps the tasks, projects and reminders together. The dashboard is built with HTML, CSS and JavaScript. Codex supports language interpretation and Google connections.

For WhatsApp, I set up a Meta developer app with WhatsApp, connected a WhatsApp Business Account and phone number, and configured the API credentials and webhook in n8n. That gives Junction a way to receive messages and send replies.

The plugin is still experimental. It reads a limited set of recent chats and needs my Mac and browser running for fresh ChatGPT context. It does not sync the whole account. Tasks and connected Google operations can continue on the cloud server.

## Where it is now

Junction is part of my daily routine. The useful difference is that a next step discussed in ChatGPT can become something I track and act on, without rebuilding the list somewhere else. I can then organise it on the dashboard or give an instruction through WhatsApp.

Junction started over a weekend because I wanted something that fits the way I work, think and organise my day. It grew as I used it. After I showed it to friends, they kept asking for something similar, so I decided to share it on GitHub.

If it fits the way you work too, you can try it, adapt it or build on it. The current version is designed for one person to run on their own computer or server.


### Try Junction

Share [the Junction repository](https://github.com/rafiqinboxx/junction) with Codex, Claude Code or another AI coding tool and ask:

> Help me set up Junction from this repository: https://github.com/rafiqinboxx/junction. Start with the fictional demo, then help me customise the dashboard and connect my own accounts using the README.

Tasks, projects, notes and focus work without connected accounts. Gmail, Google Calendar and ChatGPT reading need your own accounts and connection setup.

To use WhatsApp, you must create a Meta developer app, add WhatsApp to it, and set up a WhatsApp Business Account with a connected phone number. Then configure the credentials and webhook in n8n to connect WhatsApp to Junction. Your coding tool can guide you through setup, but you must complete account sign-ins and any required Meta approvals yourself.

Connected integrations are still a preview. Follow the [WhatsApp setup guide](https://github.com/rafiqinboxx/junction/blob/main/n8n/README.md) for configuration and current limits.

[Read the setup guide](https://github.com/rafiqinboxx/junction#readme)
