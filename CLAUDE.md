# Rafiq Portfolio — Project Memory (Claude Code reads this first, every session)

## How to use this file
This is the source of truth for the project. Follow these rules and constraints in every session.
Update the "Section status" block whenever a section is finished. If anything here conflicts with a chat instruction, ask before proceeding.

## What this is
Premium, illustrated personal portfolio (Vite + React + TypeScript + Tailwind + Framer Motion).
Opens with a scroll-driven cinematic intro/journey, then resolves into a calm main site.
Guiding idea: "The intro is the experience; the main site is the proof."
STATUS: all 7 main-site sections are BUILT/DONE (see Section status). Remaining work is the
polish phase (see PENDING).

## FROZEN — never touch
The entire intro / entrance sequence is FINISHED, APPROVED, and OFF-LIMITS:
cold open, both questions (Q1 with the "Nobody lands here by mistake" gag; Q2),
all three wormhole tunnels (Spark/Surge/Build) with fragments + levitation,
and the scroll-composed hero arrival including its breath/levitation effect.
Do NOT refactor, restyle, or "improve" any intro/journey/tunnel/hero-composition code,
shared scroll controllers, or global animation utilities in ways that change intro behavior.
If a task seems to require touching frozen code, STOP and flag it first.

## Brand constraints (apply everywhere)
- Palette (warm; light by default): oatmeal #EDE6D9 (base) + a slightly deeper warm step
  oatmeal.deep #E5DAC6 (used for the alternating section bands), terracotta-tan #C9A88A,
  soft brown #8A6F5C, text-brown/ink #3A2E26. Primary ACCENT = sage #7C9A92. (The teal
  #5E8B86 accent experiment was reverted as the brand accent; teal still exists in the
  palette and is, as of now, still used in CODE for the light-section eyebrows — that teal
  usage is flagged to reconcile to sage in the polish phase, see PENDING.)
- The Contact closing section is the ONE sanctioned dark area (warm petrol teal #243B37);
  the rest of the site stays warm and light.
- Fonts: Spectral (display serif) + Hanken Grotesk (body). [Older notes said Cormorant
  Garamond / Inter; the actual build uses Spectral + Hanken Grotesk. Spectral + Hanken is
  current and correct.]
- NO em-dashes in any copy, anywhere.
- Never name the current employer; say "a healthcare company".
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

## Section status (all 7 DONE)
1. Hero/Summit — DONE (WOW #1). Headline locked to 3-line wrap; portrait grounded on bottom edge.
2. Who I am — DONE. Calm, first-person voice-flip; character-about.png grounded on bottom edge, text opposite. Sits on the DEEPER warm tone (oatmeal.deep) via a full-bleed wrapper div in WhoIAm.tsx; its eyebrow keeps the intentional hero-mirror right-column offset (NOT on the shared left line).
3. Selected Work — DONE (WOW #2). Vertical card-stack with a light, self-contained pin: four wide landscape tiles (AI Usage Diagnostic, I-PAC Campaigns, Healthcare AI Blueprint, Clarity Circuit) slide-stack one over the next on scroll, equal per-card pacing, clean release; mobile/reduced-motion fall back to a plain vertical list. Each tile routes to its own stub case-study page (/work/ai-diagnostic, /work/ipac, /work/blueprint, /work/clarity). Background = base oatmeal. Placeholder copy + placeholder abstract images for now; real copy, images, and the case-study pages come in later sessions.
4. How I work — DONE. Calm, STATIC, typography-led (no illustration, no motion, no reveals/pin). Editorial offset column with three BARE single statements (no support text), each a hanging index number (01/02/03) + a confident display line, separated by thin sage hairline rules; all three sit in one compact screen with generous space; responsive to 375px. Lives in src/components/HowIWork.tsx; replaced the leftover "Known for" (Quirks) scaffolding slot in App.tsx (Quirks was not in the planned section list). Sits on the DEEPER warm tone; its eyebrow keeps the intentional editorial offset (NOT on the shared left line). Placeholder copy; real "research-driven execution" copy comes later.
5. Kind words — DONE. Calm social proof. Two REAL quotes (Tamanna Sakhala, Srobona Choudhury) as EQUAL peers, side by side (md:grid-cols-2), stacking full-width on mobile. Treatment = subtle card (chosen over a no-box "Voices" alternative in a comparison pass): each quote in a restrained card with soft rounded corners (rounded-[1.75rem]), barely-there warm fill (bg-brown/5), faint lift, NO heavy border. Deliberately LIGHTER/smaller/quieter than the Selected Work image-cards so the two card styles never read alike. Upright display quotes; understated name-only caption (muted body font) inside each; soft sage opening-quote glyph (sage/25) top-right. No photos, no titles, no logos, no stars. Gentle Reveal fade/rise on entry, honors reduced-motion. Background = base oatmeal. Lives in src/components/KindWords.tsx; wired into App.tsx. Label keeps a "Placeholder copy" marker pending the site-wide copy pass, but the quotes themselves are real/verbatim. NOTE: this step originally normalized all section eyebrows to one treatment and (at the time) kept teal; the brand accent decision is now sage (see Brand constraints / PENDING reconciliation).
6. Writing & Thinking — DONE. The lightest section: a calm outbound off-ramp. Three full-width text BANDS stacked vertically, separated by full-width sage hairline rules (no boxes/cards). Each band is the outbound link (new tab, rel=noopener) with a display name + muted body descriptor + outbound arrow (↗). Three items: Clarity Circuit (claritycircuit.com), What If (LinkedIn newsletter), LinkedIn (recent-activity feed). No X/Twitter link. Substance comes from generous vertical padding + the hairline rules, NOT oversized type; name tuned to clamp(1.7rem,3.2vw,2.5rem) so it stays confident but does not overflow on mobile at 375px. Standardized "WRITING & THINKING" + "Placeholder copy" eyebrow; descriptors are placeholder pending the copy pass. Sits on the DEEPER warm tone. Lives in src/components/WritingThinking.tsx. NOTE: logos NOT used here — a logo-tile variant was built and rejected (square logos didn't fit, and the tiles pushed mobile-scroll length too long); kept deliberately text-only. Deliberately distinct from How I Work.
7. Contact — DONE. The final beat and the ONLY fully-dark section: warm-dark petrol teal (#243B37, never cold) with oatmeal text (strong contrast). CENTER-aligned: one centered column (eyebrow "CONTACT" + "Placeholder copy" marker, display headline "Got a problem worth solving?" = intro Q2 callback, muted body sub-line, then the actions), all centered in a max-w-2xl mx-auto text-center column, balanced by generous space. Actions = prominent oatmeal email button (mailto) + quieter outlined LinkedIn (new tab, rel=noopener noreferrer), centered together. Email + LinkedIn ONLY. NO contact form, NO CV/resume button (deliberate). NO robot: the bot-farewell cameo was REMOVED because it read as if the visitor was contacting the robot/an assistant rather than Rafiq. (bot-farewell.png + bot-farewell-original.png + scripts/key-bot-farewell.cjs remain in the repo but are now UNUSED; ASSETS.botFarewell in site.ts is unused.) Contact eyebrow uses text-sage (not teal) because teal is illegible on the dark petrol bg. Only a gentle Reveal fade/rise on entry; no pinning; honors reduced-motion. Lives in src/components/Contact.tsx (its own file; replaced the old light placeholder Contact in Sections.tsx, now an unused export). Footer still comes from Sections.tsx. Eyebrow + sub-line copy are placeholder pending the site-wide copy pass.

## Consistency standards (site-wide, applied in the consistency pass)
- Section eyebrows: one treatment everywhere: text-sm font-semibold uppercase tracking-[0.24em]. Color in CODE is currently text-teal on light sections and text-sage on Contact (teal is illegible on the dark petrol bg). NOTE: brand accent decision is now sage; the light-section eyebrow teal is flagged to reconcile to sage in the polish phase (see PENDING).
- Eyebrow left margin: aligned to one vertical line (max-w-6xl with px-6 sm:px-10 on the OUTER element, max-w-6xl mx-auto inner, no px on the inner) for Selected Work, Kind Words, Writing, Contact. Who I Am (hero-mirror right column) and How I Work (editorial offset column) deliberately keep their offsets per explicit user choice; they are intentional, documented exceptions to the vertical line.
- Section vertical padding (normal content sections): py-28 sm:py-36 lg:py-40 (How I Work, Kind Words, Writing, Contact). Who I Am (grounded portrait, lg:py-0 + min-h) and Selected Work (pinned/sticky) are structural exceptions.
- Eyebrow-to-content distance: eyebrow->headline = mt-6 (or mb-6); eyebrow->content-block = mt-12 sm:mt-14.
- Alternating background tones (natural section dividers): TWO warm tones only, base oatmeal #EDE6D9 and a subtle deeper warm step (token oatmeal.deep = #E5DAC6 in tailwind.config.js; single source of truth, tweak that one value). Pattern, no two adjacent alike (re-cascaded after the Thesis beat was inserted as a full section): Hero (untouched gradient) / Who I Am DEEPER / Selected Work base / Thesis DEEPER / How I Work base / Kind Words DEEPER / Writing base / Contact (untouched dark petrol). Hero and Contact sit OUTSIDE the alternation. Who I Am has no bg of its own (centered section over body oatmeal), so its deeper band is a full-bleed wrapper div added inside WhoIAm.tsx (background fill only; section layout + portrait grounding unchanged).

## PENDING (polish phase)
1. Colour scheme: RESOLVED — KEEP original oatmeal #EDE6D9 + sage #7C9A92. Explored alternatives
   in a temporary /palette-compare page (navy-ink on off-white, navy alternating bands, and a
   paper + structural deep-teal band derived from the character illustration). All rejected: the
   alternatives were not decisively better and changing would compromise for change's sake. Do NOT
   reopen the palette question without new external reason. (The eyebrow teal->sage reconciliation
   still stands as a separate light-section eyebrow cleanup, independent of this decision.)
2. Selected Work case-study pages (one per later session): Healthcare AI Blueprint (run a
   confidentiality check before publishing anything from it), I-PAC subpages built from the
   source PDFs (tile -> overview -> per-state: Tamil Nadu / West Bengal / Meghalaya), and
   Clarity Circuit real content. Real copy + real work images replace placeholders.
3. Replace ALL placeholder copy with real words site-wide (every section still shows a
   "Placeholder copy" marker; the "Who I am" line still opens with the literal label
   "project manager" — replace per the Positioning rules while keeping the "turns unclear
   problems into systems that ship" energy). Quotes in Kind Words are already real.
4. Intro pacing fix: make the intro feel shorter via a clearer/earlier SKIP affordance and/or
   a shorter intro. EXPLICITLY DECIDED AGAINST adding more illustrations to fix pacing.
5. OUT OF SCOPE / v2 only: full-3D hero character (the site is intentionally 2.5D, not full 3D).
- Also revisit: whether Who I Am should be text-only (the face may appear too often in the
  first stretch: hero + Who I am).

## Key assets
- character-hero.png — hero portrait (frozen hero). Slight warm tint vs character-about; deferred polish item, do not chase further in code.
- character-about.png — locked About portrait, waist-up, true-cool color. (Has baked near-oatmeal background; faintly more visible on the deeper Who I Am band — de-checkerboard is a deferred asset chore, not chased in this pass.)
- character-about-clean.png — cleaned transparent cutout of the About portrait (fixed arm-torso negative space + top-of-head rim); now the production Who I Am portrait. Original character-about.png retained for rollback only.
- bot-farewell.png — robot farewell pose; was used in Contact, now REMOVED. The robot/mascot is used ONLY in the intro now (not in Contact, not in Who I am). bot-farewell.png, bot-farewell-original.png, and scripts/key-bot-farewell.cjs remain in the repo but are currently unused.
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

## SESSION LOG — 2026-07-01: Card 01 case-study page built + reusable case-study pattern

### Card 01 (AI Usage Diagnostic) — DONE
- Standalone case-study page: `src/components/DiagnosticCaseStudy.tsx`. Route `/work/ai-diagnostic`, wired in `src/App.tsx` inside the `CASE_STUDY_PATHS.includes(location.pathname)` block: `if (location.pathname === "/work/ai-diagnostic") return <DiagnosticCaseStudy />; return <CaseStudyStub />;`. The card and its `route` in `SelectedWork.tsx` are unchanged.
- Copy is FINAL (verbatim, first person). Do NOT modify unless explicitly asked.
- Four images load from `/assets/` — files live in `public/assets/` (same folder as every other site image; component const `IMG = "/assets"`): `questionnaire-intro.png`, `org-snapshot.png`, `team-snapshot.png`, `roadmap.png`. (These were moved here from the repo root during this session; `questionnaire-intro` had a stray double `.png` extension that was fixed.)
- Layout is a standalone page (NOT an in-page overlay): `<main className="min-h-screen bg-oatmeal">`, `window.scrollTo(0,0)` on mount; top back link → opening (eyebrow + headline + sub) → alternating prose beats and framed images with captions → close block (no eyebrow) → bottom back link.

### Reusable case-study page pattern — MATCH THIS for cards 02-04
Rendered standalone via an `App.tsx` early-return for the card's `/work/*` path (add a branch like card 01's). Only existing tokens — no raw hex, no `tailwind.config` changes. Wrap blocks in the shared `<Reveal>` (default inView mode) for entrance.
- Page shell: `<main className="min-h-screen bg-oatmeal">`; every block is centered `mx-auto w-full ... px-6 sm:px-10`.
- Prose column width: `max-w-3xl`.
- Back links (top + bottom), styled exactly like `CaseStudyStub`'s: `group inline-flex items-center gap-2 text-sm font-medium uppercase tracking-[0.16em] text-teal transition-colors hover:text-ink`, with a leading `←` that nudges on hover. Top label "Back" (top wrapper `pt-14 sm:pt-20`); bottom label "Back to work".
- Opening: eyebrow "Some of my work / NN" + `<h1 className="mt-6 font-display text-section font-bold leading-[1.1] text-balance text-ink">` + sub `<p className="mt-6 max-w-2xl text-pretty text-xl leading-relaxed text-ink/70">`.
- Section eyebrow labels (current FINAL style): `text-sm font-bold uppercase tracking-[0.24em] text-teal`. NOTE the weight is `font-bold` here — deliberately heavier than the main-site sections' `font-semibold` eyebrows — so labels read as clear section markers on a long page.
- Within-section spacing (leave as-is): each section's body is `<div className="mt-4 space-y-5 text-lg leading-relaxed text-ink/80">` — eyebrow→first paragraph = `mt-4`; paragraph→paragraph = `space-y-5`.
- Between-section rhythm: each section (and the close block, and the bottom back-link wrapper) carries top margin `mt-7 sm:mt-8` (28px mobile / 32px desktop) — this is the gap from one section's end to the next eyebrow. Deliberately tightened.
- Framed images (artifacts): each in a `<Reveal>` at `mt-8 sm:mt-10` from its beat, width `max-w-3xl`. Frame = `<div className="overflow-hidden rounded-2xl border border-ink/10 bg-oatmeal-deep p-3 shadow-lift sm:p-4">` (oatmeal-deep mat, soft `border-ink/10`, `rounded-2xl`, `shadow-lift`). Image = `block h-auto w-full rounded-xl`, `loading="lazy"`, `alt=""`. Caption = `<figcaption className="mt-4 text-center text-sm italic text-ink/55">`. NO duotone / no filter — images render clean.
  - Exception for a near-square image sitting among wide (~1.8:1) slides: pass it `narrow`, which swaps the figure to `max-w-md` (instead of `max-w-3xl`) so its rendered height roughly matches the wide slides and it does not dominate. Aspect ratio untouched (still `w-full h-auto`, no crop). Card 01 uses this for `questionnaire-intro.png` only.
- Close: final paragraphs with NO eyebrow (same `space-y-5 text-lg leading-relaxed text-ink/80` block), then the bottom back link.

### Remaining case-study pages — NOT yet built
`/work/blueprint`, `/work/ipac`, `/work/clarity` still render the placeholder `CaseStudyStub` (`src/components/CaseStudyStub.tsx`; its `TITLES` map defines `CASE_STUDY_PATHS`). Build each as its own page per the pattern above and add an `App.tsx` branch like card 01. Per the locked Selected Work structure, I-PAC (`/work/ipac`) is the one that eventually goes three levels deep (overview + per-state pages, from the source PDFs); the others are single case-study pages. Run the confidentiality check before publishing anything from the Healthcare AI Blueprint.

### Other load-bearing notes for a fresh session
- Card → route mapping lives in `SelectedWork.tsx` `WORKS[].route` (`/work/ai-diagnostic`, `/work/blueprint`, `/work/ipac`, `/work/clarity`) — do not change these routes.
- The stale `overlayFor` switch in `App.tsx` still lists old `/work/diagnostic` etc. overlay routes; those are NOT the card routes and are unrelated to the case-study pages — leave them alone.
- Preview screenshots of the MAIN scroll are blocked by the frozen intro overlay at `/`; case-study pages render standalone (no journey), so they screenshot fine at their `/work/*` URL.

## SESSION LOG — 2026-07-02: Cards 02 + 03 built; cross-page case-study refinements

### Card 02 (AI Blueprint) — DONE
- Standalone page `src/components/BlueprintCaseStudy.tsx`, route `/work/blueprint`, wired in `App.tsx` (`if (location.pathname === "/work/blueprint") return <BlueprintCaseStudy />;`). Copy is FINAL/verbatim (first person). `/work/ipac` and `/work/clarity` branches sit alongside it.
- Four framed images load from `/assets/` (const `IMG = "/assets"`): `blueprint-orchestration.png` (wide), `blueprint-readiness.png` (near-square), `blueprint-approval-matrix.png` (wide), `blueprint-deployment.png` (wide). All in `public/assets/`.
- PDF download button in the "What's in the full document" section: a solid-teal pill `<a href="/assets/Blueprint.pdf" download="Blueprint.pdf" className="group inline-flex items-center justify-center gap-2 rounded-full bg-teal px-8 py-4 text-base font-semibold text-oatmeal shadow-lift transition-transform duration-300 hover:-translate-y-0.5">` (label "Download the full blueprint (PDF)"). Direct download, NO form/gate. `Blueprint.pdf` lives in `public/assets/`. NOTE: the Vite DEV server serves generic binary extensions (`.pdf`, `.bin`) as the SPA fallback (text/html) — a dev-only quirk; the production build copies `public/assets/Blueprint.pdf` verbatim and a static host serves it as `application/pdf` (verified). The download works in prod.
- PLANNED but NOT built: a soft email-registration gate before the PDF download (capture an email, then release the file). Currently it is a plain direct download. Build this later; do not assume it exists.
- Post-build refinements applied: the near-square readiness image is height-tamed by capping its frame width via a `narrow` prop → `max-w-[38rem]` (~608px, a middle size; the other three stay `max-w-3xl`), aspect untouched, no crop. Both "54 pages" references were removed (prose now "The document is the depth: foundations, tools, ..."; button label is "(PDF)" only). Back-link behaviour = the cross-page skip-intro fix below. Section spacing matches card 01 exactly.

### Card 03 (I-PAC Campaigns) — DONE
- Standalone page `src/components/IpacCaseStudy.tsx`, route `/work/ipac`, wired in `App.tsx`. Copy is FINAL/verbatim (first person). This is the ONE nation-scale tile. The earlier locked idea of going three levels deep (tile -> overview -> per-state pages) was DROPPED by choice: I-PAC is intentionally built as ONE consolidated case-study page (five campaign sections on a single page). This is the finished, deliberate structure, not an unfinished stub — there is no pending overview/per-state work.
- Five campaign sections, each a `Beat` + images: Community (Tamil Nadu), Makkalin Kural (Tamil Nadu), WE Card (Meghalaya), Didir Doot (West Bengal), Trinamoole Nabo Jowar (West Bengal), then a "What it actually taught me" close (this close DOES carry a heading, unlike cards 01/02 whose close has none).
- Nine images in `public/assets/` (two source files were `.jpeg`, normalized to `.jpg`): `ipac-community-leading/-team`, `ipac-makkalinkural-interview/-proof`, `ipac-wecard-creative/-proof`, `ipac-didirdoot-install/-tasks`, `ipac-trinamool-proof`. Four sections have a pair, one (Trinamool) has a single.
- Image layout: paired images STACK VERTICALLY (not side by side) — `FigurePair` just renders two single `<Figure>`s, so every image (paired or single) shares the same prose-column width `max-w-3xl` and lines up on both edges. Height follows each image's own aspect ratio; no forced height, no crop.
- Tall/portrait screenshots are height-capped (see cross-page rule). The three capped here: `ipac-makkalinkural-proof` (FB post, ~0.93), `ipac-wecard-proof` (YouTube square, 1.0), `ipac-didirdoot-install` (Play Store, ~1.21) — each carries `tall: true`. The landscape photos are untouched.
- Two long headings were shortened so they sit better: "...WE Card, Meghalaya" → "I made a flagship programme land: WE Card"; "...Trinamoole Nabo Jowar, West Bengal" → "And then I led at full scale: Trinamoole Nabo Jowar". The other three I-PAC headings are unchanged.

### Cross-page refinements applied to ALL case-study pages (01, 02, 03)
1. Back-link returns to the main site WITHOUT replaying the intro. `BackLink` now uses `to="/#work" state={{ skipIntro: true }}` (top label "Back", bottom "Back to work"); link styling unchanged (`group inline-flex items-center gap-2 text-sm font-medium uppercase tracking-[0.16em] text-teal transition-colors hover:text-ink`). In `App.tsx`: the intro is gated only by in-memory `journeyDone` + `pathname === "/"` (no persistence). It now reads `const skipIntro = (location.state as { skipIntro?: boolean } | null)?.skipIntro === true;` and `showJourney = !journeyDone && !skipIntro && location.pathname === "/";` (the `!skipIntro` prevents even a one-frame flash). An effect sets `journeyDone` for the session and scrolls to `#work` (`document.getElementById("work")?.scrollIntoView({ block: "start" })`), re-running the scroll at 120/350/700ms to correct for hero/about image reflow, and bailing on the first `wheel`/`touchstart` so it never fights the reader. `<section id="work">` lives in `SelectedWork.tsx`. Normal "/" visits (no nav-state) still play the intro.
2. Section headings STRENGTHENED. The `Beat` eyebrow changed from the small teal label to a proper display sub-heading: `font-display text-2xl font-bold leading-tight text-pretty text-ink sm:text-3xl` (24px mobile / 30px desktop, Spectral, ink #3A2E26, sentence case, wraps cleanly with no clipping at any width). Applied identically in all three files. IMPORTANT: only the `Beat` heading changed — the opening kicker "Some of my work / NN" KEEPS the small label style `text-sm font-bold uppercase tracking-[0.24em] text-teal`. So the hierarchy is kicker (small teal) → h1 (`text-section`) → section heading (display) → body.
3. Tall images height-capped. Rule: portrait/square screenshots that would tower at full column width get a `tall` flag → image class `mx-auto block h-auto max-h-96 w-auto max-w-full rounded-xl` (cap 384px ≈ a landscape image's rendered height), frame becomes `inline-block max-w-full`, figure gets `text-center`, so the frame hugs the shrunk image and centres in the column. Aspect preserved, no crop. Currently only I-PAC uses this; the helper pattern is reusable for card 04.

### Four-card status
- 01 AI Diagnostic — DONE (`/work/ai-diagnostic`, `DiagnosticCaseStudy.tsx`).
- 02 AI Blueprint — DONE (`/work/blueprint`, `BlueprintCaseStudy.tsx`). (Email-gate before PDF still PLANNED.)
- 03 I-PAC Campaigns — DONE (`/work/ipac`, `IpacCaseStudy.tsx`). (Single consolidated page by design; no pending per-state work.)
- 04 Clarity Circuit — NOT built. `/work/clarity` still renders `CaseStudyStub` (from `src/components/CaseStudyStub.tsx`; its `TITLES` map defines `CASE_STUDY_PATHS`). Frame as "built and ranked a product end to end, alone." Add an `App.tsx` branch when built.

### Reusable case-study page pattern — CURRENT (match this for card 04)
- Shell: `<main className="min-h-screen bg-oatmeal">`, `window.scrollTo(0,0)` on mount. Every block is centred `mx-auto w-full max-w-3xl px-6 sm:px-10`.
- Back links top + bottom, styled/behaving as in cross-page refinement 1 (`to="/#work" state={{ skipIntro: true }}`). Top wrapper `pt-14 sm:pt-20`, label "Back"; bottom label "Back to work".
- Opening: kicker `<p className="text-sm font-bold uppercase tracking-[0.24em] text-teal">Some of my work / NN</p>` + `<h1 className="mt-6 font-display text-section font-bold leading-[1.1] text-balance text-ink">` + sub `<p className="mt-6 max-w-2xl text-pretty text-xl leading-relaxed text-ink/70">`.
- Section `Beat`: `<Reveal className="mx-auto mt-7 w-full max-w-3xl px-6 sm:mt-8 sm:px-10">` → strengthened heading `<p className="font-display text-2xl font-bold leading-tight text-pretty text-ink sm:text-3xl">` → body `<div className="mt-4 space-y-5 text-lg leading-relaxed text-ink/80">`.
- Between-section rhythm: each `Beat`/close/bottom-link carries `mt-7 sm:mt-8`. Images carry `mt-8 sm:mt-10`.
- Framed image (`Frame`): figure → `<div className="overflow-hidden rounded-2xl border border-ink/10 bg-oatmeal-deep p-3 shadow-lift sm:p-4">` → `<img className="block h-auto w-full rounded-xl" loading="lazy" alt="" draggable={false} />` → `<figcaption className="mt-4 text-center text-sm italic text-ink/55">`. NO duotone/filter. For a near-square-among-wide single image, cap frame WIDTH with a `narrow` prop → `max-w-[38rem]` (card 02). For a portrait/square screenshot that would tower, cap HEIGHT with a `tall` prop → `max-h-96 w-auto` + `inline-block` frame + centred (card 03). Both preserve aspect, never crop.
- Close: final paragraph(s). Cards 01/02 close with NO heading; card 03's close has a heading — either is fine.
- Wrap entrance blocks in the shared `<Reveal>`. Use only existing tokens (the one exception in use is the arbitrary `max-w-[38rem]` and `max-h-96`, both standard Tailwind utilities, no config change).

### Other load-bearing details
- All case-study images (and the Blueprint PDF) load from `/assets/`, i.e. `public/assets/`, the same folder as every other site image. New assets go there.
- Routes are fixed in `SelectedWork.tsx` `WORKS[].route`; do not change them. The stale `overlayFor` switch in `App.tsx` (old `/work/diagnostic` etc.) is unrelated to these pages — leave it.
- Preview quirks observed: `preview_screenshot`/`preview_eval` can reset scroll between calls and the pinned SelectedWork section (uses `perspective:1400px`) does not always capture cleanly in screenshots — trust DOM measurements. Case-study pages screenshot fine at their `/work/*` URL.
