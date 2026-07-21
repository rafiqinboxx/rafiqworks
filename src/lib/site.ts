// Central place for links + asset paths so copy/paths stay consistent.

export const LINKS = {
  email: "rafiq.inboxx@gmail.com",
  emailHref: "mailto:rafiq.inboxx@gmail.com",
  linkedin: "https://www.linkedin.com/in/syedrafiqahmed",
  clarityCircuit: "https://claritycircuit.com/",
  blueprintPdf: "/assets/blueprint.pdf",
} as const;

// Bump when character art is reprocessed, to bust the browser cache.
const V = "?v=2";

export const ASSETS = {
  character: "/assets/character.png" + V,
  hero: "/assets/character-hero.webp" + V,
  thinking: "/assets/character-thinking.png" + V,
  worldSpark: "/assets/world-spark.webp",
  worldSurge: "/assets/world-surge.webp",
  worldBuild: "/assets/world-build.webp",
  work01: "/assets/work-01-diagnostic.webp",
  work02: "/assets/work-02-blueprint.webp",
  work03: "/assets/work-03-ipac.webp",
  work04: "/assets/work-04-clarity-circuit.webp",
  photo: "/assets/photo.png",
  botFarewell: "/assets/bot-farewell.png",
} as const;

export const WORK = [
  {
    slug: "diagnostic",
    kicker: "01",
    title: "The diagnostic",
    teaser: "What 149 people revealed about how AI was really being used at work.",
  },
  {
    slug: "blueprint",
    kicker: "02",
    title: "The Blueprint",
    teaser: "A 54-page framework for using AI without losing judgment.",
  },
  {
    slug: "campaigns",
    kicker: "03",
    title: "The campaigns",
    teaser: "Reaching 7 crore people organically. Coordination under pressure.",
  },
] as const;

export const OVERLAY_PATHS = [
  "/work/diagnostic",
  "/work/blueprint",
  "/work/campaigns",
] as const;
