import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";

/* ==========================================================================
   Placeholder case-study page for a Selected Work tile. Each tile routes to its
   OWN shareable URL (per the locked structure: dedicated pages, not in-page
   overlays). The real case studies are built one per later session; for now
   this stub makes every link resolve end to end.
   ========================================================================== */

const TITLES: Record<string, string> = {
  "/work/sprigsy": "Sprigsy",
  "/work/junction": "Junction",
  "/work/message-found": "Message Found",
  "/work/ai-diagnostic": "AI Usage Diagnostic",
  "/work/ipac-campaigns": "I-PAC Campaigns",
  "/work/healthcare-ai-blueprint": "Healthcare AI Blueprint",
  "/work/clarity-circuit": "Clarity Circuit",
};

export const CASE_STUDY_PATHS = Object.keys(TITLES);

export default function CaseStudyStub() {
  const { pathname } = useLocation();
  const title = TITLES[pathname] ?? "Case study";

  // Standalone page: start at the top, not wherever the grid was scrolled to.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <main className="min-h-screen bg-oatmeal">
      <div className="mx-auto flex min-h-screen w-full max-w-3xl flex-col px-6 py-14 sm:px-10 sm:py-20">
        <Link
          to="/"
          className="group inline-flex items-center gap-2 self-start text-sm font-medium uppercase tracking-[0.16em] text-teal transition-colors hover:text-ink"
        >
          <span className="transition-transform duration-300 group-hover:-translate-x-1">&larr;</span>
          Back
        </Link>

        <div className="flex flex-1 flex-col justify-center py-20">
          <p className="mb-5 flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.24em] text-teal">
            Selected Work
            <span className="rounded-full border border-brown/30 px-2.5 py-0.5 text-[10px] font-medium tracking-[0.12em] text-brown/70">
              Stub
            </span>
          </p>
          <h1 className="font-display text-hero font-medium text-ink">{title}</h1>
          <p className="mt-6 max-w-xl text-pretty text-xl leading-relaxed text-ink/70">
            The full case study lands here soon: the problem, the moves that mattered, and what
            shipped. For now this page is a placeholder so the link works end to end.
          </p>
        </div>
      </div>
    </main>
  );
}


