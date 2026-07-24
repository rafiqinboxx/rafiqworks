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

// REMOVED 2026-07-21 (their files were deleted as confirmed-dead, so these keys
// would have pointed at 404s): `thinking` -> character-thinking.png,
// `botFarewell` -> bot-farewell.png, and `photo` -> photo.png (whose file had
// already been gone since the 2026-07-20 cleanup — a dangling key).
// ⚠️ `character` and `hero` ALSO have 0 consumers here, but do not treat "0
// consumers = orphan": character-hero.webp is the mobile V1 hero (referenced by
// the HERO_SRC literal in HeroStage.tsx). character.png is NO LONGER the favicon
// (2026-07-24 the favicon became the R monogram mark in public/ — favicon.ico /
// favicon.svg / the PNG set, wired in index.html); the file is retained per
// instruction, not deleted.
export const ASSETS = {
  character: "/assets/character.png" + V,
  hero: "/assets/character-hero.webp" + V,
  worldSpark: "/assets/world-spark.webp",
  worldSurge: "/assets/world-surge.webp",
  worldBuild: "/assets/world-build.webp",
  work01: "/assets/work-01-diagnostic.webp",
  work02: "/assets/work-02-blueprint.webp",
  work03: "/assets/work-03-ipac.webp",
  work04: "/assets/work-04-clarity-circuit.webp",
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
