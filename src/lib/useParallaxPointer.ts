import { useEffect } from "react";
import { useMotionValue, useSpring, useReducedMotion, type MotionValue } from "framer-motion";

type Pointer = {
  /** -1..1 relative to viewport center */
  x: MotionValue<number>;
  y: MotionValue<number>;
};

/**
 * Subtle cursor-reactive ambient motion (desktop). On touch / reduced-motion
 * it stays at rest, and callers can layer scroll/tilt instead.
 * Spring-smoothed so nothing feels jittery.
 */
export function useParallaxPointer(): Pointer {
  const reduce = useReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 60, damping: 18, mass: 0.6 });
  const y = useSpring(rawY, { stiffness: 60, damping: 18, mass: 0.6 });

  useEffect(() => {
    if (reduce) return;
    // Only engage for fine pointers (mouse/trackpad).
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const onMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      rawX.set(nx);
      rawY.set(ny);
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, [reduce, rawX, rawY]);

  return { x, y };
}
