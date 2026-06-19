# Rafiq Portfolio — Project Memory (Claude Code reads this first, every session)

## How to use this file
This is the source of truth for the project. Follow these rules and constraints in every session.
Update the "Section status" block whenever a section is finished. If anything here conflicts with a chat instruction, ask before proceeding.

## What this is
Premium, illustrated personal portfolio (Vite + React + TypeScript + Tailwind + Framer Motion).
Opens with a scroll-driven cinematic intro/journey, then resolves into a calm main site.
Guiding idea: "The intro is the experience; the main site is the proof."

## FROZEN — never touch
The entire intro / entrance sequence is FINISHED, APPROVED, and OFF-LIMITS:
cold open, both questions (Q1 with the "Nobody lands here by mistake" gag; Q2),
all three wormhole tunnels (Spark/Surge/Build) with fragments + levitation,
and the scroll-composed hero arrival including its breath/levitation effect.
Do NOT refactor, restyle, or "improve" any intro/journey/tunnel/hero-composition code,
shared scroll controllers, or global animation utilities in ways that change intro behavior.
If a task seems to require touching frozen code, STOP and flag it first.

## Brand constraints (apply everywhere)
- Palette (warm, NEVER dark): oatmeal #EDE6D9 (base), terracotta-tan #C9A88A,
  soft brown #8A6F5C, sage/teal #7C9A92 and #5E8B86, text-brown #3A2E26.
- Fonts: Cormorant Garamond (display serif), Inter (body).
- NO em-dashes in any copy, anywhere.
- Never name the current employer — say "a healthcare company".
- GPU-friendly transforms only, 60fps, honor prefers-reduced-motion, test mobile at 375px.

## Main-site philosophy
Mostly calm and content-first. Exactly TWO sanctioned "wow" moments (Hero, Selected Work).
Filter for every animation: "does this build understanding/trust, or just look cool?"
Cut anything merely cool except the two sanctioned wows.
2.5D scroll choreography (parallax/reveals with flat illustrations), NOT full 3D.

## Build method
Section by section. Never mega-prompts (they cause drift).
Every session: build one section → commit → /clear → next section.
Commit after each working section so there's always a recovery point.
Every main-site prompt opens with a scope lock protecting the frozen intro.

## Section status
1. Hero/Summit — DONE (WOW #1). Headline locked to 3-line wrap; portrait grounded on bottom edge.
2. Who I am — DONE. Calm, first-person voice-flip; character-about.png grounded on bottom edge, text opposite.
3. Selected Work — DONE (WOW #2). Vertical card-stack with a light, self-contained pin: four wide landscape tiles (AI Usage Diagnostic, I-PAC Campaigns, Healthcare AI Blueprint, Clarity Circuit) slide-stack one over the next on scroll, equal per-card pacing, clean release; mobile/reduced-motion fall back to a plain vertical list. Each tile routes to its own stub case-study page (/work/ai-diagnostic, /work/ipac, /work/blueprint, /work/clarity). Placeholder copy + placeholder abstract images for now; real copy, images, and the case-study pages come in later sessions.
4. How I work — DONE. Calm, STATIC, typography-led (no illustration, no motion, no reveals/pin). Editorial offset column with three BARE single statements (no support text), each a hanging index number (01/02/03) + a confident Cormorant line, separated by thin sage hairline rules; all three sit in one compact screen with generous space; responsive to 375px. Lives in src/components/HowIWork.tsx; replaced the leftover "Known for" (Quirks) scaffolding slot in App.tsx (Quirks was not in the planned section list). Placeholder copy; real "research-driven execution" copy comes later.
5. Kind words — DONE. Calm social proof. Two REAL quotes (Tamanna Sakhala, Srobona Choudhury) as EQUAL peers, side by side (md:grid-cols-2), stacking full-width on mobile. Treatment = subtle card (chosen over a no-box "Voices" alternative in a comparison pass): each quote in a restrained card with soft rounded corners (rounded-[1.75rem]), barely-there warm fill (bg-brown/5), faint lift, NO heavy border. Deliberately LIGHTER/smaller/quieter than the Selected Work image-cards so the two card styles never read alike. Upright Cormorant quotes; understated name-only caption (muted Inter) inside each; soft sage opening-quote glyph (sage/25) top-right. No photos, no titles, no logos, no stars. Gentle Reveal fade/rise on entry, honors reduced-motion. Lives in src/components/KindWords.tsx; wired into App.tsx between HowIWork and Thinking. Label keeps a "Placeholder copy" marker pending the site-wide copy pass, but the quotes themselves are real/verbatim. NOTE: this step also normalized all section eyebrows site-wide to one treatment (text-sm font-semibold uppercase tracking-[0.24em] text-teal) — Selected Work was the size outlier; kept teal (not sage) to stay consistent with the frozen hero eyebrow.
6. Writing & Thinking — DONE. The lightest section: a calm outbound off-ramp. Three full-width text BANDS stacked vertically, separated by full-width sage hairline rules (no boxes/cards). Each band is the outbound link (new tab, rel=noopener) with a Spectral name + muted Hanken descriptor + outbound arrow (↗). Three items: Clarity Circuit (claritycircuit.com), What If (LinkedIn newsletter), LinkedIn (recent-activity feed). No X/Twitter link. Substance comes from generous vertical padding + the hairline rules, NOT oversized type; name tuned to clamp(1.7rem,3.2vw,2.5rem) so it stays confident but does not overflow on mobile at 375px. Standardized "WRITING & THINKING" + "Placeholder copy" eyebrow; descriptors are placeholder pending the copy pass. Lives in src/components/WritingThinking.tsx. NOTE: logos NOT used here — a logo-tile variant was built and rejected (square logos didn't fit, and the tiles pushed mobile-scroll length too long); kept deliberately text-only. Deliberately distinct from How I Work (full-width bands + larger names vs How I Work's centered numbered statement stack).
7. Contact — DONE. The final beat and the ONLY fully-dark section: warm-dark petrol teal (#243B37, never cold) with oatmeal text (strong contrast). Eyebrow "CONTACT" (sage) + "Placeholder copy" marker; Spectral headline "Got a problem worth solving?" (intro Q2 callback); muted Hanken sub-line (placeholder). Actions: prominent oatmeal email button (mailto) + quieter outlined LinkedIn (new tab, rel=noopener noreferrer). NO contact form, NO CV/resume button (deliberate). Layout = a single CENTERED column (eyebrow, headline, sub-line, and email + LinkedIn buttons all centered in a max-w-2xl mx-auto text-center column); content carries the dark close on its own, balanced by generous space. The robot cameo (bot-farewell.png) was REMOVED: it read as if the visitor was contacting the robot/an assistant rather than Rafiq. (bot-farewell.png + bot-farewell-original.png + scripts/key-bot-farewell.cjs remain in the repo but are now unused; ASSETS.botFarewell in site.ts is unused.) Only a gentle Reveal fade/rise on entry; no pinning; honors reduced-motion. Lives in src/components/Contact.tsx (its own file; replaced the old light placeholder Contact in Sections.tsx, now an unused export). Footer still comes from Sections.tsx. Eyebrow + sub-line copy are placeholder pending the site-wide copy pass.

## Consistency standards (site-wide, applied in the consistency pass)
- Section eyebrows: one treatment everywhere: text-sm font-semibold uppercase tracking-[0.24em], color text-teal on light sections; Contact uses text-sage ONLY because teal is illegible on the dark petrol bg (contrast necessity, not drift).
- Eyebrow left margin: aligned to one vertical line (max-w-6xl with px-6 sm:px-10 on the OUTER element, max-w-6xl mx-auto inner, no px on the inner) for Selected Work, Kind Words, Writing, Contact. Who I Am (hero-mirror right column) and How I Work (editorial offset column) deliberately keep their offsets per explicit user choice; they are intentional exceptions to the vertical line.
- Section vertical padding (normal content sections): py-28 sm:py-36 lg:py-40 (How I Work, Kind Words, Writing, Contact). Who I Am (grounded portrait, lg:py-0 + min-h) and Selected Work (pinned/sticky) are structural exceptions.
- Eyebrow-to-content distance: eyebrow->headline = mt-6 (or mb-6); eyebrow->content-block = mt-12 sm:mt-14.
- Alternating background tones (natural section dividers): TWO warm tones only, base oatmeal #EDE6D9 and a subtle deeper warm step (token oatmeal.deep = #E5DAC6 in tailwind.config.js; single source of truth, tweak that one value). Pattern, no two adjacent alike: Hero (untouched gradient) / Who I Am DEEPER / Selected Work base / How I Work DEEPER / Kind Words base / Writing DEEPER / Contact (untouched dark petrol). Who I Am has no bg of its own (centered section over body oatmeal), so its deeper band is a full-bleed wrapper div added inside WhoIAm.tsx (background fill only; section layout + portrait grounding unchanged).

## Polish-pass revisit
- Test whether Who I Am should be text-only — face may appear too often in the first stretch (hero + Who I am).

## Key assets
- character-hero.png — hero portrait (frozen hero). Slight warm tint vs character-about; deferred polish item, do not chase further in code.
- character-about.png — locked About portrait, waist-up, true-cool color.
- Robot cameo illustration — TO CREATE (me + the bot together; placement Contact close or Who I am).
- Mascot/world/fragment assets all belong to the frozen intro.

## Voice / positioning
First person on the main site. Research-driven execution. ~8 years: persuasion → scale → AI.
~70% AI adoption/governance, with room for broader program/project management.
NOT a narrow AI-only specialist, NOT a dev portfolio, NOT an influencer page.
Serious operator tone (for AI governance / PM roles). Never reads as desperate-for-hire.

## Contact details (for the main site)
Email rafiq.inboxx@gmail.com. LinkedIn linkedin.com/in/syedrafiqahmed. Clarity Circuit claritycircuit.com. No X/Twitter on the site.

## Positioning (applies to ALL main-site copy)
The site is about the person — name, work, judgment, vision — NOT a job title or designation.
Do NOT use job titles or role labels anywhere in main-site copy (no "Project Manager",
"Program Manager", "Campaign Manager", "AI specialist", etc.). Frame every piece of work as:
a messy/undefined problem → the move made → the result. Let range across domains speak for itself;
do not pre-sort the reader into a bracket. Show vision through the caliber and coherence of the work,
never by claiming it. Mystery through restraint (show strong work fully, narrate sparingly),
never through thinness. Note: the live "Who I am" placeholder opens with "project manager" —
replace that label at the real-copy pass while keeping the "turns unclear problems into systems that ship" energy.

## Selected Work (Section 3) — locked structure
Four tiles only, label-free, each framed as problem -> move -> result (no job titles):
1. AI Usage Diagnostic — governance proof.
2. Healthcare AI Blueprint — depth proof.
3. I-PAC Campaigns — nation-scale proof. ONE tile only. Opens to a curated world (overview page + best campaigns across Tamil Nadu / West Bengal / Meghalaya), built in later sessions from source PDFs. Contain I-PAC's depth behind this one tile; never spread it across the main grid (its weight would crowd out the AI work).
4. Clarity Circuit — independent end-to-end build proof. Frame as "built and ranked a product end to end, alone," NOT as a blog/content site.
Depth model: each tile opens its own dedicated case-study page (separate route, shareable URL), not an in-page overlay. I-PAC is the one place we go three levels deep (tile -> overview -> per-state pages); everything else is two levels.
Reserved for elsewhere (NOT Selected Work tiles):
- Notion Press (team-building + Rs 1 crore revenue) -> Who I am / How I work narrative.
- "What If?" newsletter (speculative thinking) -> Writing/Thinking section.
Build order: build the Level 1 grid (four tiles) first this session; case-study pages come one per later session.
