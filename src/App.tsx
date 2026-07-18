import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useScrollLock } from "./lib/useScrollLock";
import Journey from "./journey/Journey";
import WhoIAm from "./components/WhoIAm";
import SelectedWork from "./components/SelectedWork";
import Thesis from "./components/Thesis";
import HowIWork from "./components/HowIWork";
import KindWords from "./components/KindWords";
import CaseStudyStub, { CASE_STUDY_PATHS } from "./components/CaseStudyStub";
import DiagnosticCaseStudy from "./components/DiagnosticCaseStudy";
import BlueprintCaseStudy from "./components/BlueprintCaseStudy";
import IpacCaseStudy from "./components/IpacCaseStudy";
import ClarityCaseStudy from "./components/ClarityCaseStudy";
import WritingThinking from "./components/WritingThinking";
import Contact from "./components/Contact";
// V2 HERO: the pinned scroll-scrub hero (desktop) + the provider that makes
// the journey's arrival compose the v2 start state (see PinnedHero.tsx).
import PinnedHero, { HeroV2Provider } from "./components/PinnedHero";
import Diagnostic from "./overlays/Diagnostic";
import Blueprint from "./overlays/Blueprint";
import Campaigns from "./overlays/Campaigns";
import About from "./overlays/About";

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

/** Maps an overlay route to its component (null = no overlay, show main only). */
function overlayFor(pathname: string) {
  switch (pathname) {
    case "/work/diagnostic":
      return <Diagnostic key="diagnostic" />;
    case "/work/blueprint":
      return <Blueprint key="blueprint" />;
    case "/work/campaigns":
      return <Campaigns key="campaigns" />;
    case "/about":
      return <About key="about" />;
    default:
      return null;
  }
}

function MainScroll({
  heroSettled,
  onHeroReverseOut,
}: {
  heroSettled: boolean;
  onHeroReverseOut?: () => void;
}) {
  return (
    <main>
      {/* V2 HERO SURGERY (sandbox, frozen-zone lift): the pinned scroll-scrub
          hero replaces the static Summit on desktop. PinnedHero itself renders
          the V1 <Summit /> below 640px (mobile lock), so the mobile site is
          exactly V1. settleNow: skipping the intro lands the hero settled.
          onReverseOut: reverse-scrolling past the scrub's frame 0 remounts the
          journey at World 3 (reverse handoff, pre-completion only). */}
      <PinnedHero settleNow={heroSettled} onReverseOut={onHeroReverseOut} />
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
  const overlay = overlayFor(location.pathname);
  // Standalone case-study pages (see the early return below) render alone and
  // never show an overlay, so they must never be scroll-locked. Guard against a
  // stale overlayFor() match on a shared path (e.g. /work/blueprint) locking the
  // body out from under a long, scrollable case-study page.
  const isCaseStudyPath = CASE_STUDY_PATHS.includes(location.pathname);
  useScrollLock(overlay !== null && !isCaseStudyPath);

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
  // REVERSE HANDOFF (R14): set when the reader reverse-scrolls past the hero
  // scrub's frame 0 (pre-completion). Remounts the journey in `resume` mode —
  // parked at the composed arrival, reversible back into World 3 — and clears
  // again when the journey finishes forward (the normal handoff). Repeatable
  // any number of times until the hero completes; the post-completion latch
  // never fires it (PinnedHero guards on latched).
  const [resumeJourney, setResumeJourney] = useState(false);

  // A reader returning from a case study has already passed the intro; replaying
  // it is a bad experience. The case-study "Back" links navigate to "/" with a
  // { skipIntro } nav-state flag (and a #work hash). Honour it in showJourney so
  // the journey never mounts (not even for one frame), and mark the session done
  // so any later "/" navigation stays skipped too.
  const skipIntro = (location.state as { skipIntro?: boolean } | null)?.skipIntro === true;
  const showJourney =
    (!journeyDone || resumeJourney) && !skipIntro && location.pathname === "/";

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

  // Selected Work tiles route to their OWN shareable case-study pages. These are
  // standalone pages, not overlays: render the page alone, with no journey and no
  // main scroll behind it. Card 01 has its real page built; the rest are stubs.
  if (CASE_STUDY_PATHS.includes(location.pathname)) {
    if (location.pathname === "/work/ai-diagnostic") return <DiagnosticCaseStudy />;
    if (location.pathname === "/work/blueprint") return <BlueprintCaseStudy />;
    if (location.pathname === "/work/ipac") return <IpacCaseStudy />;
    if (location.pathname === "/work/clarity") return <ClarityCaseStudy />;
    return <CaseStudyStub />;
  }

  return (
    // HeroV2Provider wraps the whole main route so the journey's HeroArrival
    // composes the v2 hero start state (typing frame, no text) — the World-3
    // dissolve hands off pixel-matched into the pinned hero. Mobile is immune:
    // HeroStage neutralizes the context below 640px.
    <HeroV2Provider>
      {/* Main scroll stays mounted across overlay routes so scroll position
          is preserved (overlay freezes the background, never unmounts it).
          The overlay renders directly off the route: it animates IN on mount
          and unmounts instantly on close, so it can never get stuck open. */}
      <MainScroll
        heroSettled={heroSettled}
        // Withheld while the journey overlay is mounted so the trigger can
        // never re-fire under it.
        onHeroReverseOut={showJourney ? undefined : () => setResumeJourney(true)}
      />
      {overlay}
      {showJourney && (
        <Journey
          resume={resumeJourney}
          onComplete={() => {
            rememberIntroSeen();
            setJourneyDone(true);
            setResumeJourney(false);
          }}
          onSkip={() => setHeroSettled(true)}
        />
      )}
    </HeroV2Provider>
  );
}
