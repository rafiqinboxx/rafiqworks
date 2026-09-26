# Message Found: case study copy (final)

Source copy for the fifth case study on rafiqworks.in. Voice rules apply: first person, short sentences, no em-dashes, no superlatives.

---

## Homepage card

**Headline (two lines):**
After years of using AI,
I built my own product.

**Subline:**
An audience research tool that finds the experiences people describe online.

**Tag:**
WORKING MVP IN 45 DAYS

---

## Page body

### 1. My first AI product

I've spent years using AI and helping teams adopt it. Building an AI product of my own, from scratch, turned out to be a different thing entirely.

It started in August with a simple question: could NotebookLM turn large volumes of customer feedback into marketing insight? I tested it on what I had. I collected every public review of our company I could find, positive and negative, sorted them by platform, and gave them to NotebookLM. The patterns that came back were specific and useful.

But that only worked because the data already existed. I knew where every review lived and how to collect it. The real goal was bigger: an audience research tool that works for any topic, starting without a ready-made dataset. It would have to find the right conversations on its own, then decide which ones describe a real experience.

That's what I spent the next 45 days building.

### 2. What it does

Message Found is an audience research tool for marketers. Mention-tracking tools show what people are talking about. This one looks for what they have experienced.

You give it a company and a topic. It reads public conversations on YouTube and X, keeps only the ones where people describe their own experience, and finds the experiences that repeat. Each finding comes with the audience's exact words and the conversations behind it.

From there, a marketer can compare their current messaging against what the audience actually says, turn a finding into ad hooks, or generate a marketing brief grounded in the research.

**[DEMO VIDEO HERE]**

I'm not a coder. I built this with Codex and Claude Code. I defined the scope, designed the user journeys, set the evidence rules and tested the product.

### 3. Test first, build second

My first plan was a scraper I assumed could run inside ChatGPT. It couldn't, and working out why taught me how APIs and hosting actually fit together.

I also asked ChatGPT to teach me product management step by step while I built. So instead of starting with screens, I spent three days in mid-August running nine small experiments, each testing whether one step could work before anything was built around it. Four of them changed the product.

#### 1. Popular isn't the same as relevant

Of 986 YouTube videos that looked promising on engagement and format, 282 failed a relevance check. Now a source has to be on topic before its popularity counts at all.

#### 2. Real experiences are rare

Of 1,144 comments, the model judged only 77 to describe a problem the person had lived through. More data wasn't the answer. Deciding what counts was. So qualification became the core of the product: every conversation is checked against a written definition of a real experience, and only those that pass move on.

#### 3. The AI was too eager

I checked its labels against 149 comments labelled by hand. It caught 17 of the 18 real experiences. The problem was the 20 it flagged that weren't, reading experiences into comments that never stated them. A stricter definition, and a switch of model, cut those false alarms from 20 to 12 while still catching nearly all the real ones. That became a core rule: the comment itself has to state the experience. Context can explain it, but can't supply it.

#### 4. Guessing which sources would be rich didn't work

The AI could roughly separate promising sources from weak ones, but it ranked them poorly. The videos it expected to be best barely matched the ones that actually were. So collection now samples widely first, then goes deeper wherever real experiences turn up.

The product I had imagined collected conversations. The product I needed decided which ones counted.

### 4. Choosing the models

Choosing a model meant testing, not trusting reputations. I tested models from OpenAI, Google, Anthropic and xAI on the same job: collect 1,000 conversations on a topic and keep the real experiences.

My first two attempts at a fair comparison failed, once on technical errors and once because my laptop went to sleep mid-run. So I ran a clean one: one topic, three models, no interruptions.

| | Gemini 3.6 Flash | GPT-5.6 Terra | GPT-5.6 Sol |
|---|---|---|---|
| Conversations collected and read | 1,000 | 1,000 | 1,000 |
| Kept as real experiences | 220 | 145 | 232 |
| Time taken | 29m 19s | 12m 35s | 26m 41s |

Each model collected its own 1,000 conversations on the same topic, so these are single-run collection results, not accuracy scores.

On speed and cost alone, the answer was GPT-5.6 Terra. It took less than half the time of Sol and cost less than half as much. But the bigger question was which model could write the findings, and that needed a different test.

### 5. Can you trust the findings?

The original plan was to hand the collected evidence to NotebookLM and let it write the findings. Its reports were confident and its citations were real. Its counts were another matter. In one report, 7 of 8 recurring themes claimed more separate videos than there were comments behind them, which is impossible. Another merged three pairs of different channels into one. A third got 9 of its 10 counts right.

So I tested it. Three systems wrote findings from the same 232 conversations. A reviewer then checked every link between a finding and a conversation cited for it, with the systems' identities hidden.

| | NotebookLM | Gemini (direct) | Sol (direct) |
|---|---|---|---|
| Finding-to-conversation links checked | 51 | 85 | 104 |
| Clearly supported | 23 | 37 | 70 |
| Unclear | 22 | 33 | 27 |
| Not supported | 6 | 15 | 7 |
| Findings backed by at least 3 clearly supporting conversations | 5 of 9 | 7 of 9 | 12 of 12 |

The reviewer was Claude, an AI model, not a human panel. It checked one set of conversations, which Sol had picked out earlier and which may have favoured it. So the result points in a direction; it doesn't settle a universal ranking.

The review method mattered too. An earlier check, with Gemini as the reviewer, passed 54 of Gemini's 85 links. The later blind review by Claude passed 37. Both the reviewer and the method had changed.

My original bar was 85% of links clearly supported. No system reached it. Sol came closest, and fell short in both reviews. That shaped two decisions.

**I chose Sol.** Its findings were the best supported by their evidence, which meant it could replace NotebookLM entirely. No more exporting evidence, uploading it, downloading a report and bringing it back. Sol was slower than Terra at collecting conversations, but faster than Gemini at writing findings: 56 seconds against 86. Research costs more to run, but a marketer never has to leave the product.

**I built rules that make inventing hard and checking easy.** They can't stop a model misreading the evidence, but they limit what it can get away with:

- **The post must say it.** A comment counts only if the experience is stated in its own text, not inferred from context.
- **Quotes must be real.** Every quoted line is checked, word for word, against the original post.
- **One vivid quote is not a pattern.** A finding needs at least three conversations from at least two separate places. A dozen comments under one video count as one place.
- **Code does the counting.** After NotebookLM's impossible numbers, every count is calculated from stored records, never written by the AI.
- **Every claim can be checked.** Each finding opens onto the conversations behind it.

One more rule came from an expensive mistake. An early experiment failed partway and lost about 20 batches of work that had already been paid for. Now progress is saved after every paid batch.

### 6. What's in it, and why

**How much to screen.** The first design promised a set number of real experiences. A test run screened 116 conversations to find 8, and projected a 258-minute wait to reach its target. So the user now chooses how many conversations to screen, 500, 1,000 or 2,000, and the product is upfront that the yield varies.

**Two sources, one pool.** YouTube comments react to a video. X adds posts people write on their own, along with replies. Each is collected its own way, then pooled so a pattern can show up across both.

**Evidence, in three views.** What the findings used, everything that qualified, and everything screened, all downloadable as Excel. Rejected conversations stay available to review, but they never feed a finding.

**Messaging Gap, Hooks and Marketing Brief.** Each turns the research into something a team can use. Messaging Gap compares up to five of the brand's real messages with what the audience says, and suggests rewrites. Early rewrites drifted from what the company actually sells, so they are now instructed to keep the original message's intent. Hooks turns one finding into five or ten ad hooks, with the marketer setting what to include and avoid. The Marketing Brief packages the research into a PDF for a specific campaign. Hooks are deliberately kept out of the brief, so the strategy is never built on its own ad copy.

**Company context is not evidence.** The product builds its understanding of the company from its website or a search, but nothing from the company ever counts as proof of what the audience experiences.

**Region filtering, removed.** I built a way to focus research on one country. It didn't work reliably, so I took it out rather than ship something half-working.

**Saved projects.** Research is saved, so reopening it never means paying to run it again.

### 7. Where it landed

Message Found works end to end. Give it a company and a topic, and it comes back with evidence-backed findings, a messaging gap analysis, ad hooks and a marketing brief.

What building it taught me, and what I'd bring to the next one:

- **Validate before you build.** A few days of cheap experiments decided what the product should be, before any real engineering time was spent.
- **Give code the jobs code can do.** Counting, IDs, checks and rules run in code; the model only makes the judgment calls. That makes a system cheaper to run and easier to trust.
- **Choose models on evidence, task by task.** Reputation is a hypothesis. And the fastest, cheapest model isn't always the cheapest product once you count the manual steps it leaves behind.
- **Design for failure, because paid runs fail.** Save progress after every paid step and keep every result, so a crash doesn't mean paying for the same work twice.
- **Check the output, not just the citations.** An answer can cite real sources and still not be supported by them. Evaluation has to test that, and the checker needs checking too.
- **Budget honestly.** A $20 subscription is where the bill for an AI product starts, not where it ends.

Using AI and building with it turn out to be different skills. In August, I thought a scraper could run inside ChatGPT. By September, I had built a working AI product.

---

## Implementation notes

- **Video:** self-hosted at `public/assets/message-found-demo.mp4`, remuxed for faststart. Use a native `<video controls preload="none" playsinline>` with a poster image, placed in section 2 after the product description and before the paragraph about Codex and Claude Code. No autoplay, no mute, no loop. Nothing downloads until the viewer presses play.
- **Poster:** the Message Found logo image, padded to 16:9 on its original cool grey background, so it matches the product UI shown in the video.
- **Card cover:** the logo re-canvased to 1200x1000 on the warm tan of the blueprint card, logo colours unchanged, fully visible at both the desktop and stacked-mode crops.
- **Tables:** build natively in the page, not as images, so they stay sharp and readable on mobile.
- **The paragraph under each table must stay with its table.** The caveats are part of the claim.
- **Section 3's four findings are numbered subheadings,** not bold inline labels.
- **Never add:** dollar figures for spend, the employer's name, the founder, internal review data, model or comparison counts, company examples other than Duolingo, development failure counts, a list of pending or unproven work, or run-level results in the conclusion.
