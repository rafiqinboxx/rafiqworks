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
  handoff: {
    problem: "Good. He's solved plenty. Keep scrolling.",
    looking: "Fair. Plenty to see. Keep scrolling.",
  } as Record<Q2Key, string>,
} as const;

// objectPosition: desktop framing. objectPositionMobile: framing for narrow
// portrait screens, where object-cover shows only a ~26% slice of the scene;
// these center that slice on the character's face so it never crops out.
export const WORLDS = [
  {
    src: "/assets/world-spark.png",
    alt: "The Spark world",
    line: "First, he learned to move people.",
    objectPosition: "78% center",
    objectPositionMobile: "73% center",
  },
  {
    src: "/assets/world-surge.png",
    alt: "The Surge world",
    line: "Then he moved millions of them.",
    objectPosition: "62% center",
    objectPositionMobile: "72% center",
  },
  {
    src: "/assets/world-build.png",
    alt: "The Build world",
    line: "Now he builds the systems that put AI to work.",
    objectPosition: "62% center",
    objectPositionMobile: "66% center",
  },
] as const;
