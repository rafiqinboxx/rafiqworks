import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

const SITE = "https://rafiqworks.in";

/* ==========================================================================
   PER-ROUTE <head> AT BUILD TIME

   WHY: every URL is served the same index.html, whose <head> carries the
   HOMEPAGE's title/description/og/twitter tags. Social scrapers (WhatsApp,
   LinkedIn, X, Slack) do not execute JavaScript, so sharing any case study
   previewed as the homepage, and no route had a canonical of its own.

   ⚠️ THIS IS NOT PRERENDERING. SSG was considered and rejected in an earlier
   round and that decision stands. This plugin copies the FINAL built
   index.html and swaps <head> tags only. The <body>, every script and every
   stylesheet tag (hashed filenames included) stay byte-identical, so the SPA
   boots and renders exactly as it does from index.html.

   ⚠️ FILE LAYOUT IS LOAD-BEARING. Output is FLAT files in dist/_routes/,
   a folder no route uses. NEVER write dist/work/<slug>/index.html: an actual
   directory makes the server append a trailing slash, the trailing-slash 301
   strips it again, and that is a redirect loop. And never create dist/work/
   at all, or /work would resolve as a directory instead of hard-404ing.

   ⚠️ THE COPY BELOW MUST MATCH WORKS[] in src/components/SelectedWork.tsx
   and TITLES in src/components/CaseStudyStub.tsx. It is duplicated rather
   than imported on purpose: WORKS[] lives inside a .tsx that pulls in React,
   framer-motion and the asset map, and importing that into the Vite config
   would drag the whole component tree into the build's Node context. A small
   duplicated map is the cheaper trade. Adding a case study means adding an
   entry here too.
   ========================================================================== */
type RoutePreview = {
  /** the /work/<slug> segment; also names the generated file */
  slug: string;
  /** page name, from CaseStudyStub TITLES */
  name: string;
  /** card headline, from WORKS[].headline */
  headline: string;
  /** card subline, from WORKS[].support */
  subline: string;
  /** Absolute og:image URL. THE RULE: every case study uses its homepage card
      cover reframed to 1200x630, JPEG, at /og/<slug>.jpg. JPEG because not every
      scraper accepts WebP, and under 300KB SERVED because WhatsApp will not
      render a preview much above that. No text is baked into the image; social
      apps print og:title directly beneath it. */
  image: string;
};

const ROUTE_PREVIEWS: RoutePreview[] = [
  {
    slug: "sprigsy",
    name: "Sprigsy",
    headline: "I wanted health to feel simpler. That became Sprigsy.",
    subline: "Sprigsy brings everyday questions, food checks and guided routines into one private iPhone MVP.",
    image: `${SITE}/og/sprigsy-companion-v2.jpg`,
  },
  {
    slug: "junction",
    name: "Junction",
    headline: "I built Junction to bring my conversations, daily tasks and tools together.",
    subline: "ChatGPT conversations become tasks and projects in one dashboard, connected to Gmail, Google Calendar and WhatsApp.",
    image: `${SITE}/og/junction.jpg`,
  },
  {
    slug: "message-found",
    name: "Message Found",
    headline: "After years of using AI, I built my own product.",
    subline: "An audience research tool that finds the experiences people describe online.",
    image: `${SITE}/og/message-found.jpg`,
  },
  {
    slug: "ai-diagnostic",
    name: "AI Usage Diagnostic",
    headline: "Before the AI strategy, I mapped real usage.",
    subline:
      "A company-wide diagnostic across four teams showed the real uses, the risks, and the gaps a policy had to address.",
    image: `${SITE}/og/ai-diagnostic.jpg`,
  },
  {
    slug: "healthcare-ai-blueprint",
    name: "Healthcare AI Blueprint",
    headline: "AI in Healthcare needed a clear plan. I built the blueprint for that.",
    subline:
      "The tools, risks, costs, and controls in one reference, instead of a team piecing it together from vendor pages.",
    image: `${SITE}/og/healthcare-ai-blueprint.jpg`,
  },
  {
    slug: "ipac-campaigns",
    name: "I-PAC Campaigns",
    headline: "Three states. 7+ crore people. I learned what scale feels like.",
    subline:
      "I led digital and content strategy across campaigns: social media, volunteer networks, app adoption, and digital funnels.",
    image: `${SITE}/og/ipac-campaigns.jpg`,
  },
  {
    slug: "clarity-circuit",
    name: "Clarity Circuit",
    headline: "I founded Clarity Circuit to make complex topics easier to understand.",
    subline:
      "I turned a clear user problem into a live education platform, owning the product, the content system, and how it got discovered.",
    image: `${SITE}/og/clarity-circuit.jpg`,
  },
];

const escapeAttr = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** Replace a meta tag by its identifying attribute, or append it before
    </head> if index.html ever stops carrying it. Matches the whole tag
    regardless of attribute order or whitespace, because the built HTML has
    been through Vite's html transform and is not formatted like the source. */
function setMeta(html: string, attr: "name" | "property", key: string, content: string): string {
  const pattern = new RegExp(`<meta\\b[^>]*\\b${attr}=["']${key}["'][^>]*>`, "i");
  const tag = `<meta ${attr}="${key}" content="${escapeAttr(content)}">`;
  return pattern.test(html) ? html.replace(pattern, tag) : html.replace("</head>", `${tag}</head>`);
}

function buildRouteHtml(indexHtml: string, route: RoutePreview): string {
  const url = `${SITE}/work/${route.slug}`;
  let html = indexHtml;

  html = html.replace(
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapeAttr(`${route.name} | Syed Rafiq Ahmed`)}</title>`
  );

  html = setMeta(html, "name", "description", route.subline);
  html = setMeta(html, "property", "og:title", route.headline);
  html = setMeta(html, "property", "og:description", route.subline);
  html = setMeta(html, "property", "og:url", url);
  html = setMeta(html, "property", "og:image", route.image);
  html = setMeta(html, "property", "og:image:width", "1200");
  html = setMeta(html, "property", "og:image:height", "630");
  html = setMeta(html, "name", "twitter:title", route.headline);
  html = setMeta(html, "name", "twitter:description", route.subline);
  html = setMeta(html, "name", "twitter:image", route.image);

  // Self-referencing canonical. Any existing one is dropped first so a rebuild
  // can never stack two.
  html = html.replace(/<link\b[^>]*\brel=["']canonical["'][^>]*>/gi, "");
  html = html.replace("</head>", `<link rel="canonical" href="${escapeAttr(url)}"></head>`);

  return html;
}

function perRouteHeads(): Plugin {
  return {
    name: "per-route-heads",
    apply: "build",
    // post so this runs after Vite's own html plugin has put the finished
    // index.html (hashed script + stylesheet tags included) into the bundle.
    enforce: "post",
    generateBundle(_options, bundle) {
      const entry = bundle["index.html"];
      if (!entry || entry.type !== "asset") {
        throw new Error(
          "per-route-heads: index.html was not in the bundle at generateBundle. " +
            "Vite's html plugin ordering changed; this plugin needs the built HTML."
        );
      }
      const indexHtml =
        typeof entry.source === "string" ? entry.source : new TextDecoder().decode(entry.source);

      for (const route of ROUTE_PREVIEWS) {
        this.emitFile({
          type: "asset",
          fileName: `_routes/work-${route.slug}.html`,
          source: buildRouteHtml(indexHtml, route),
        });
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), perRouteHeads()],
  server: {
    host: true,
    port: 5173,
  },
});



