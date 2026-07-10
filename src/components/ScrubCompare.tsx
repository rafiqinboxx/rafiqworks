import Summit from "./Summit";
import type { ScrubSource } from "./HeroStage";

/* ==========================================================================
   EXPERIMENT ROUTES — DELETE BEFORE ANY MERGE.

   Dev-only pages for judging the two REAL clip renders inside the actual hero
   composition (text plane + scrub canvas, exactly as the main site renders
   them). Wired in App.tsx as /720, /1080 and /compare. They are additive: the
   main route "/" is untouched and still follows the USE_SCRUB / SCRUB_SOURCE
   flags in HeroStage.tsx (default = static hero).

   /720 and /1080 render the full hero forced to that frame source, plus scroll
   room below so the whole scrub range is reachable. /compare renders both side
   by side in one viewport; the two Summits sit in the same scroll flow, so the
   single page scroll drives both depth MotionValues identically = frame-synced
   scrubbing for free.
   ========================================================================== */

/** Corner badge so screenshots/tabs are unambiguous about which render shows. */
function Label({ text }: { text: string }) {
  return (
    <div className="pointer-events-none absolute left-4 top-4 z-20 rounded-full bg-ink px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] text-oatmeal">
      {text}
    </div>
  );
}

/** Spacer below the hero so the page can scroll through the full scrub range
    (the hero maps its own height of scroll to frames 0..N). */
function ScrollRoom() {
  return (
    <div className="flex h-[120vh] items-start justify-center bg-oatmeal pt-24">
      <p className="text-sm uppercase tracking-[0.2em] text-ink/40">
        Scroll room — scrub runs while the hero leaves the viewport
      </p>
    </div>
  );
}

export function ScrubPreview({ source }: { source: ScrubSource }) {
  return (
    <main className="bg-oatmeal">
      <div className="relative">
        <Label text={`Source: ${source}`} />
        <Summit forceScrub scrubSourceOverride={source} />
      </div>
      <ScrollRoom />
    </main>
  );
}

export function ScrubCompareSideBySide() {
  return (
    <main className="bg-oatmeal">
      <div className="flex">
        <div className="relative w-1/2 overflow-hidden border-r border-ink/10">
          <Label text="720 Seedance" />
          <Summit forceScrub scrubSourceOverride="720" />
        </div>
        <div className="relative w-1/2 overflow-hidden">
          <Label text="1080 VAN (corrected)" />
          <Summit forceScrub scrubSourceOverride="1080" />
        </div>
      </div>
      <ScrollRoom />
    </main>
  );
}
