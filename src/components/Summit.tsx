import {
  useScroll,
  useTransform,
  useReducedMotion,
  useMotionValue,
  useInView,
} from "framer-motion";
import { useRef } from "react";
import HeroStage, { type ScrubSource } from "./HeroStage";

/**
 * THE REVEAL / main-site hero. The journey's scroll-composed arrival resolves
 * INTO this exact composition (both render the shared <HeroStage>), so the
 * handoff is seamless. Here the hero is already composed; depth parallax is
 * driven by scrolling the page past it, and the ambient breath is always on.
 */
export default function Summit({
  scrubSourceOverride,
  forceScrub,
}: {
  /** EXPERIMENT ROUTES ONLY (/720, /1080, /compare) — forwarded to HeroStage.
      The main route renders a bare <Summit /> and follows the flags. */
  scrubSourceOverride?: ScrubSource;
  forceScrub?: boolean;
} = {}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);

  // Already composed at rest.
  const composed = useMotionValue(1);

  // 2.5D parallax driver: 0 while the hero is centered, ramping as the page
  // scrolls past it (planes drift by depth plane in HeroStage).
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const depth = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 1]);

  // Ambient breath only runs while the hero section is actually on screen.
  const inView = useInView(ref, { amount: 0.3 });

  return (
    <section
      ref={ref}
      className="relative flex min-h-[100svh] items-center overflow-hidden paper-veil"
    >
      <HeroStage
        composeProgress={composed}
        depth={depth}
        breath={inView}
        reduce={reduce}
        scrubSourceOverride={scrubSourceOverride}
        forceScrub={forceScrub}
      />
    </section>
  );
}
