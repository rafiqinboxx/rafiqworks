import { motion, useReducedMotion, type Variants } from "framer-motion";
import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
  delay?: number;
  /** vertical travel distance in px */
  y?: number;
  as?: "div" | "section" | "li" | "span";
  /**
   * "inView" (default): fire once when scrolled into view (main scroll).
   * "mount": fire on mount. Use inside overlays/modals, where IntersectionObserver
   * is unreliable for content rendered into a freshly-shown fixed container.
   */
  mode?: "inView" | "mount";
};

/**
 * Reveal wrapper. Honors prefers-reduced-motion by rendering content instantly.
 */
export default function Reveal({
  children,
  className,
  delay = 0,
  y = 24,
  as = "div",
  mode = "inView",
}: Props) {
  const reduce = useReducedMotion();

  const variants: Variants = {
    hidden: { opacity: 0, y: reduce ? 0 : y },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0 : 0.7, ease: [0.22, 1, 0.36, 1], delay: reduce ? 0 : delay },
    },
  };

  const MotionTag = motion[as];

  const trigger =
    mode === "mount"
      ? { animate: "show" as const }
      : { whileInView: "show" as const, viewport: { once: true, amount: 0.2, margin: "0px 0px -10% 0px" } };

  return (
    <MotionTag className={className} variants={variants} initial="hidden" {...trigger}>
      {children}
    </MotionTag>
  );
}
