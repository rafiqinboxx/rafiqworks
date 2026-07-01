import { useState } from "react";
import { useLocation } from "react-router-dom";
import { useScrollLock } from "./lib/useScrollLock";
import Journey from "./journey/Journey";
import Summit from "./components/Summit";
import WhoIAm from "./components/WhoIAm";
import SelectedWork from "./components/SelectedWork";
import Thesis from "./components/Thesis";
import HowIWork from "./components/HowIWork";
import KindWords from "./components/KindWords";
import CaseStudyStub, { CASE_STUDY_PATHS } from "./components/CaseStudyStub";
import DiagnosticCaseStudy from "./components/DiagnosticCaseStudy";
import BlueprintCaseStudy from "./components/BlueprintCaseStudy";
import WritingThinking from "./components/WritingThinking";
import Contact from "./components/Contact";
import Diagnostic from "./overlays/Diagnostic";
import Blueprint from "./overlays/Blueprint";
import Campaigns from "./overlays/Campaigns";
import About from "./overlays/About";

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

function MainScroll() {
  return (
    <main>
      <Summit />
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
  const [journeyDone, setJourneyDone] = useState(false);
  const showJourney = !journeyDone && location.pathname === "/";

  // Selected Work tiles route to their OWN shareable case-study pages. These are
  // standalone pages, not overlays: render the page alone, with no journey and no
  // main scroll behind it. Card 01 has its real page built; the rest are stubs.
  if (CASE_STUDY_PATHS.includes(location.pathname)) {
    if (location.pathname === "/work/ai-diagnostic") return <DiagnosticCaseStudy />;
    if (location.pathname === "/work/blueprint") return <BlueprintCaseStudy />;
    return <CaseStudyStub />;
  }

  return (
    <>
      {/* Main scroll stays mounted across overlay routes so scroll position
          is preserved (overlay freezes the background, never unmounts it).
          The overlay renders directly off the route: it animates IN on mount
          and unmounts instantly on close, so it can never get stuck open. */}
      <MainScroll />
      {overlay}
      {showJourney && <Journey onComplete={() => setJourneyDone(true)} />}
    </>
  );
}
