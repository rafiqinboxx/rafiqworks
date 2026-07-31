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
  // ⚠️ THE \u00A0 ESCAPES ARE ALSO LOAD-BEARING (non-breaking spaces inside
  // "Three worlds." and "Then him."). At 320px the middle line does not fit and
  // has to wrap; without them the browser broke it as "Three worlds. Then / him.",
  // splitting the very phrase this change exists to keep together. Binding each
  // phrase means the only legal wrap point is the sentence boundary, so 320px
  // degrades to "Three worlds." / "Then him." instead of mid-phrase.
  // They are written as escapes, not literal NBSP characters, so they stay
  // visible to anyone reading or diffing this file.
  handoff: {
    problem:
      "Good. He's solved plenty.\nThree\u00A0worlds. Then\u00A0him.\nKeep scrolling.",
    looking: "Fair. Plenty to see.\nThree\u00A0worlds. Then\u00A0him.\nKeep scrolling.",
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
