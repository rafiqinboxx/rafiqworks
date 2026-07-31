// Journey copy, used as written (line breaks adjusted for rhythm only).
// No em-dashes anywhere. The robot speaks in third person about Rafiq for the
// entire entrance; the voice flips to first person only at the summit.

export const COLD_OPEN_LINES = ["You want to know Rafiq?", "Good.", "Come in."] as const;

export const Q1 = {
  prompt: "First, the obvious one. Why are you here?",
  options: {
    know: "I want to know him.",
    scrolling: "Landed here by mistake.",
  },
  gagLine: "Nobody lands here by mistake.",
  gagButton: "Okay, fine. Continue.",
} as const;

export type Q2Key = "problem" | "looking";

export const Q2 = {
  prompt: "Fair enough. So what are you actually after?",
  options: {
    problem: "Got a problem to solve.",
    looking: "Just looking around.",
  } as Record<Q2Key, string>,
  // The last robot beat before the scroll narrative. It names the SHAPE of what
  // is ahead (three worlds, then the hero) instead of prompting a scroll.
  // WHY: how much lands per gesture depends on how hard the visitor pushes the
  // trackpad. A small-increment scroller finds the pacing good; a long-sweep
  // scroller finds it fast. That is INPUT VARIANCE, not a site defect, and the
  // timing is deliberately NOT tuned for it: any change helps one group and
  // harms the other. It also cannot be fixed by instruction, because it is
  // motor habit rather than a decision. Naming the shape lets the visitor
  // self-regulate, and the count doubles as a finish line for the separate
  // feedback that the site felt long.
  // ⚠️ DO NOT add copy telling the visitor to scroll slowly, gently or
  // carefully. That signals the experience is fragile; explicitly rejected.
  // "Keep scrolling." RETURNED 2026-07-27, and the earlier prohibition on the
  // word here is SUPERSEDED. That prohibition existed because the intro handoff
  // "Keep going" cue rendered directly beneath this card, so two scroll prompts
  // stacked. That cue is now REMOVED at every breakpoint, which makes this card
  // the only affordance on the screen, so it has to carry the prompt itself.
  // ⚠️ COUPLED: this line and the cue removal are one change. Reverting the cue
  // removal without also dropping this line recreates the stacked double-prompt;
  // dropping this line without restoring the cue leaves no affordance at all.
  // ⚠️ THE "\n" ARE LOAD-BEARING. CardLine is passed `preLine` for this card
  // only, which renders it with `whitespace-pre-line`, so these are HARD line
  // breaks. The grouping is deliberate: the reaction, then what lies ahead,
  // then the affordance.
  //     Good. He's solved plenty.
  //     Three worlds. Then him.
  //     Keep scrolling.
  // Without them the browser balanced line LENGTHS and split "Three / worlds"
  // and "Then / him" across breaks. Do not reflow these into one string.
  // A forced line that is too wide still WRAPS (pre-line, not nowrap), so very
  // narrow viewports degrade gracefully instead of overflowing.
  handoff: {
    problem: "Good. He's solved plenty.\nThree worlds. Then him.\nKeep scrolling.",
    looking: "Fair. Plenty to see.\nThree worlds. Then him.\nKeep scrolling.",
  } as Record<Q2Key, string>,
} as const;

// objectPosition: desktop framing. objectPositionMobile: framing for narrow
// portrait screens, where object-cover shows only a ~26% slice of the scene;
// these center that slice on the character's face so it never crops out.
export const WORLDS = [
  {
    src: "/assets/world-spark.webp",
    alt: "The Spark world",
    line: "First, he connected with people.",
    objectPosition: "78% center",
    objectPositionMobile: "73% center",
  },
  {
    src: "/assets/world-surge.webp",
    alt: "The Surge world",
    line: "Then, he reached millions.",
    objectPosition: "62% center",
    objectPositionMobile: "72% center",
  },
  {
    src: "/assets/world-build.webp",
    alt: "The Build world",
    line: "Now, he makes systems work.",
    objectPosition: "62% center",
    objectPositionMobile: "66% center",
  },
] as const;
