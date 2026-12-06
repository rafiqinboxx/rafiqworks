import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useScrollLock } from "./lib/useScrollLock";
import Journey from "./journey/Journey";
import WhoIAm from "./components/WhoIAm";
import SelectedWork from "./components/SelectedWork";
import Thesis from "./components/Thesis";
import HowIWork from "./components/HowIWork";
import KindWords from "./components/KindWords";
import CaseStudyStub, { CASE_STUDY_PATHS } from "./components/CaseStudyStub";
import SprigsyCaseStudy from "./components/SprigsyCaseStudy";
import JunctionCaseStudy from "./components/JunctionCaseStudy";
import MessageFoundCaseStudy from "./components/MessageFoundCaseStudy";
import DiagnosticCaseStudy from "./components/DiagnosticCaseStudy";
import BlueprintCaseStudy from "./components/BlueprintCaseStudy";
import IpacCaseStudy from "./components/IpacCaseStudy";
import ClarityCaseStudy from "./components/ClarityCaseStudy";
import WritingThinking from "./components/WritingThinking";
import Contact from "./components/Contact";
// V2 HERO: the pinned scroll-scrub hero (desktop) + the provider that makes
// the journey's arrival compose the v2 start state (see PinnedHero.tsx).
import PinnedHero, { HeroV2Provider } from "./components/PinnedHero";

// Once-per-session intro memory. sessionStorage is per-tab and clears when the
// tab/window closes, so a refresh / back-nav / re-open in the SAME session skips
// the intro, but a genuinely new session plays it again. Wrapped in try/catch
// because storage can throw (private mode / disabled cookies).
const INTRO_SEEN_KEY = "introSeen";
function introSeen() {
  try {
    return sessionStorage.getItem(INTRO_SEEN_KEY) === "1";
  } catch {
    return false;
  }
}
function rememberIntroSeen() {
  try {
    sessionStorage.setItem(INTRO_SEEN_KEY, "1");
  } catch {
    /* storage unavailable — fall back to in-memory only for this load */
  }
}

/** Legacy overlay routes -> the real case-study pages that superseded them.
    The old in-page overlays (Diagnostic / Campaigns) duplicated the standalone
    case studies, and /work/blueprint's overlay was already unreachable (the
    CASE_STUDY_PATHS early return below caught that path first), so its case was
    pure dead code and is simply gone. /work/blueprint is now itself an alias in
    the map below, redirecting to the descriptive slug rather than rendering the
    page directly. Old links stay alive and land on the real page with the URL
    corrected. */
const LEGACY_ROUTE_REDIRECTS: Record<string, string> = {
  // The original overlay-era aliases.
  "/work/diagnostic": "/work/ai-diagnostic",
  "/work/campaigns": "/work/ipac-campaigns",
  // The short slugs the case studies shipped under before they were renamed to
  // descriptive paths. They only ever resolved for about an hour in production
  // (the server-side SPA fallback landed in 9543e15 and the rename followed), so
  // there is no index or link equity behind them, but they cost one map entry
  // each and keep any link copied during that window alive.
  "/work/blueprint": "/work/healthcare-ai-blueprint",
  "/work/ipac": "/work/ipac-campaigns",
  "/work/clarity": "/work/clarity-circuit",
};

function MainScroll({ heroSettled }: { heroSettled: boolean }) {
  return (
    <main>
      {/* V2 HERO SURGERY (sandbox, frozen-zone lift): the pinned scroll-scrub
          hero replaces the static Summit on desktop. PinnedHero itself renders
          the V1 <Summit /> below 640px (mobile lock), so the mobile site is
          exactly V1. settleNow: skipping the intro lands the hero settled.
          ONE-WAY BOUNDARY (R15): the journey -> hero handoff is one-way; the
          scrub reverses freely down to frame 0 and soft-stops there (page
          top). The R14 reverse handoff back into World 3 was removed — the
          worlds are code-animated DOM layers and the hero is a canvas scrub,
          and crossing that system boundary costs a visible seam in either
          direction, so the journey now flows forward only. */}
      <PinnedHero settleNow={heroSettled} />
      <WhoIAm />
      <SelectedWork />
      {/* Standalone thesis beat = a full section in the alternating rhythm, on
          the DEEPER tone. The downstream sections were re-cascaded so nothing
          collides: SelectedWork base / Thesis DEEPER / HowIWork base / KindWords
          DEEPER / Writing base / Contact dark. */}
      <Thesis />
      <HowIWork />
      <KindWords />
      <WritingThinking />
      <Contact />
    </main>
  );
}

export default function App() {
  const location = useLocation();
  // No route renders an in-page overlay any more (the legacy overlays were
  // superseded by the standalone case-study pages), so nothing ever scroll-locks
  // the body. Kept as an explicit false so the lock's teardown still runs.
  useScrollLock(false);

  // The journey plays in front of the main site on every visit (no skip-memory
  // yet). It only mounts at "/", so deep links to overlays bypass it. On
  // complete (or skip) it unmounts and the existing main scroll takes over.
  // The journey's own scroll-driven hero compose ends in a state matching the
  // summit at rest, so the unmount swap is seamless.
  // Initialise from session memory: if the intro was already seen this session,
  // start done so the visitor lands straight on the main site (no intro, no flash).
  const [journeyDone, setJourneyDone] = useState(introSeen);
  // Set when the reader SKIPS the intro: the hero then latches to its settled
  // end state (arms crossed, full text, pin released) instead of starting an
  // animation. Natural intro completion leaves this false — the World-3
  // dissolve hands off into the playable scrub, which is the core experience.
  const [heroSettled, setHeroSettled] = useState(false);

  // A reader returning from a case study has already passed the intro; replaying
  // it is a bad experience. The case-study "Back" links navigate to "/" with a
  // { skipIntro } nav-state flag (and a #work hash). Honour it in showJourney so
  // the journey never mounts (not even for one frame), and mark the session done
  // so any later "/" navigation stays skipped too.
  const skipIntro = (location.state as { skipIntro?: boolean } | null)?.skipIntro === true;
  const showJourney = !journeyDone && !skipIntro && location.pathname === "/";

  // On such a return, land the reader on the Selected Work section rather than
  // the hero. MainScroll renders synchronously (journey suppressed), so the
  // #work anchor exists by the next frame. Re-run the scroll a few times over
  // ~0.7s because the hero/about images above #work load after this navigation
  // and shift layout as they arrive; a single scroll would drift. Bail out the
  // moment the reader scrolls so we never fight their input.
  useEffect(() => {
    if (!skipIntro) return;
    rememberIntroSeen();
    setJourneyDone(true);
    if (location.pathname !== "/" || location.hash !== "#work") return;

    let active = true;
    const toWork = () => {
      if (active) document.getElementById("work")?.scrollIntoView({ block: "start" });
    };
    const stop = () => {
      active = false;
    };
    window.addEventListener("wheel", stop, { once: true, passive: true });
    window.addEventListener("touchstart", stop, { once: true, passive: true });

    const raf = requestAnimationFrame(toWork);
    const timers = [120, 350, 700].map((d) => window.setTimeout(toWork, d));

    return () => {
      active = false;
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
    };
  }, [skipIntro, location.pathname, location.hash]);

  // The /about overlay was REMOVED (it duplicated the in-scroll Who-I-Am section).
  // Without this, /about fell through to the main render and served the homepage
  // under a stale URL. Redirect instead, so an old link lands on "/" with the
  // address bar corrected. `replace` keeps it out of history, so Back does not
  // bounce the reader between /about and /.
  if (location.pathname === "/about") return <Navigate to="/" replace />;

  // Legacy overlay routes -> their real case-study pages (see the map above).
  // `replace` so Back does not bounce between the old and new URL.
  const legacyTarget = LEGACY_ROUTE_REDIRECTS[location.pathname];
  if (legacyTarget) return <Navigate to={legacyTarget} replace />;

  // Selected Work tiles route to their OWN shareable case-study pages. These are
  // standalone pages, not overlays: render the page alone, with no journey and no
  // main scroll behind it. Card 01 has its real page built; the rest are stubs.
  if (CASE_STUDY_PATHS.includes(location.pathname)) {
    if (location.pathname === "/work/sprigsy") return <SprigsyCaseStudy />;
    if (location.pathname === "/work/junction") return <JunctionCaseStudy />;
    if (location.pathname === "/work/message-found") return <MessageFoundCaseStudy />;
    if (location.pathname === "/work/ai-diagnostic") return <DiagnosticCaseStudy />;
    if (location.pathname === "/work/healthcare-ai-blueprint") return <BlueprintCaseStudy />;
    if (location.pathname === "/work/ipac-campaigns") return <IpacCaseStudy />;
    if (location.pathname === "/work/clarity-circuit") return <ClarityCaseStudy />;
    return <CaseStudyStub />;
  }

  // CATCH-ALL. Anything not matched above is not a real page. Without this it
  // fell through and served the FULL HOMEPAGE under the junk URL at HTTP 200 —
  // so /work/nonexistent (or any typo) rendered the whole site at a stale
  // address, which is duplicate content for crawlers and confusing to a reader.
  // Redirect home and correct the address bar. `replace` (not push) so Back
  // does not bounce the reader onto the junk URL again.
  if (location.pathname !== "/") return <Navigate to="/" replace />;

  return (
    // HeroV2Provider wraps the whole main route so the journey's HeroArrival
    // composes the v2 hero start state (typing frame, no text) — the World-3
    // dissolve hands off pixel-matched into the pinned hero. Mobile is immune:
    // HeroStage neutralizes the context below 640px.
    <HeroV2Provider>
      <MainScroll heroSettled={heroSettled} />
      {showJourney && (
        <Journey
          onComplete={() => {
            rememberIntroSeen();
            setJourneyDone(true);
          }}
          onSkip={() => setHeroSettled(true)}
        />
      )}
    </HeroV2Provider>
  );
}


