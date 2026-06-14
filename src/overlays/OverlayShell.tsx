import { motion, useReducedMotion } from "framer-motion";
import { useEffect, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";

type Props = {
  children: ReactNode;
  label: string;
};

/**
 * Fixed full-screen overlay rendered ON TOP of the main scroll.
 * Background is frozen with overflow:hidden (this preserves the exact
 * scrollY automatically, no position:fixed jump), and restored on unmount.
 * The overlay has its own internal scroll.
 */
export default function OverlayShell({ children, label }: Props) {
  const navigate = useNavigate();
  const reduce = useReducedMotion();

  const close = () => navigate("/", { state: { fromOverlay: true } });

  // Background scroll-lock is owned by App (route-driven). Here we only handle
  // Escape-to-close.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <motion.div
      className="fixed inset-0 z-50 overflow-y-auto bg-oatmeal paper-veil"
      role="dialog"
      aria-modal="true"
      aria-label={label}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduce ? 0 : 0.3, ease: "easeOut" }}
    >
      {/* Sticky close bar */}
      <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 sm:px-10">
        <button
          onClick={close}
          className="group flex items-center gap-2 rounded-full border border-brown/25 bg-oatmeal/70 px-4 py-2 text-sm font-medium text-ink/80 backdrop-blur transition-colors duration-300 hover:border-sage hover:text-ink"
        >
          <span className="text-base leading-none transition-transform duration-300 group-hover:-translate-x-0.5">
            &larr;
          </span>
          Back
        </button>
        <span className="font-display text-lg italic text-brown/70">{label}</span>
      </div>

      <motion.div
        className="mx-auto w-full max-w-3xl px-6 pb-32 pt-6 sm:px-10"
        initial={{ opacity: 0, y: reduce ? 0 : 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduce ? 0 : 0.5, delay: reduce ? 0 : 0.08, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
