import { useState } from "react";
import { useLocation } from "react-router-dom";
import { useScrollLock } from "./lib/useScrollLock";
import Journey from "./journey/Journey";
import Summit from "./components/Summit";
import WhoIAm from "./components/WhoIAm";
import WorkTeasers from "./components/WorkTeasers";
import { Quirks, Thinking, Contact, Footer } from "./components/Sections";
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
      <Quirks />
      <WorkTeasers />
      <Thinking />
      <Contact />
      <Footer />
    </main>
  );
}

export default function App() {
  const location = useLocation();
  const overlay = overlayFor(location.pathname);
  useScrollLock(overlay !== null);

  // The journey plays in front of the main site on every visit (no skip-memory
  // yet). It only mounts at "/", so deep links to overlays bypass it. On
  // complete (or skip) it unmounts and the existing main scroll takes over.
  // The journey's own scroll-driven hero compose ends in a state matching the
  // summit at rest, so the unmount swap is seamless.
  const [journeyDone, setJourneyDone] = useState(false);
  const showJourney = !journeyDone && location.pathname === "/";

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
