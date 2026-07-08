import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { MotionValue } from "framer-motion";

/* ==========================================================================
   HERO SCROLL-SCRUB (EXPERIMENT) — the "Apple product page" technique.
   A short clip exploded into an ordered image-frame sequence; scroll progress
   through the hero maps to which frame is painted on a <canvas>.

   Self-contained and TOGGLEABLE: HeroStage renders this in place of the static
   portrait <motion.img> only when its USE_SCRUB flag is on. It slots into the
   same mid-plane wrapper, so all compose/parallax transforms (and the
   intro→hero seam) are untouched — during the journey's arrival the driving
   MotionValue is a constant 0, so the scrub just sits on frame 0.

   Behaviour:
   - Preloads + decodes ALL frames first; until every frame is ready (or if any
     fails), it renders the existing static hero image as the fallback.
   - Frame index = round(progress * (frames-1)), painted inside
     requestAnimationFrame and only when the index actually changes (cheap,
     GPU-composited canvas, no layout work per scroll tick).
   - prefers-reduced-motion (the `reduce` prop): paints frame 0 once and never
     scrubs.

   Current frames are locally-generated THROWAWAY placeholders
   (public/assets/hero-frames/, via scripts/gen-hero-frames.cjs). Real video
   frames are not generated yet.
   ========================================================================== */

const FRAME_COUNT = 30;
/** Numbered opaque test cards (scripts/gen-hero-frames.cjs). */
export const SCRUB_FRAMES_PLACEHOLDER: string[] = Array.from(
  { length: FRAME_COUNT },
  (_, i) => `/assets/hero-frames/frame-${String(i).padStart(3, "0")}.png`
);
/** Real-art look-test: the transparent hero cutout with a small per-frame
    drift/rotation, alpha preserved (scripts/gen-hero-frames-real.cjs).
    Frame 0 is the untransformed cutout = matches the static hero at rest. */
export const SCRUB_FRAMES_REAL: string[] = Array.from(
  { length: FRAME_COUNT },
  (_, i) => `/assets/hero-frames-real/frame-${String(i).padStart(3, "0")}.png`
);

export default function HeroScrub({
  frames,
  fallbackSrc,
  progress,
  reduce,
  className,
  style,
}: {
  /** Ordered frame image URLs; frame 0 shows at progress 0, the last at 1. */
  frames: string[];
  /** The existing static hero image, shown until every frame has decoded. */
  fallbackSrc: string;
  /** Scroll progress 0..1 across the hero section. */
  progress: MotionValue<number>;
  reduce: boolean | null;
  className?: string;
  style?: CSSProperties;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const rafRef = useRef(0);
  const drawnRef = useRef(-1);
  const [ready, setReady] = useState(false);

  // Preload + decode every frame before enabling the scrub.
  useEffect(() => {
    let cancelled = false;
    const imgs = frames.map((src) => {
      const img = new Image();
      img.decoding = "async";
      img.src = src;
      return img;
    });
    Promise.all(
      imgs.map(
        (img) =>
          new Promise<boolean>((resolve) => {
            img
              .decode()
              .then(() => resolve(true))
              // decode() can reject spuriously; trust the load state instead.
              .catch(() => resolve(img.complete && img.naturalWidth > 0));
          })
      )
    ).then((oks) => {
      if (cancelled) return;
      if (oks.every(Boolean)) {
        imagesRef.current = imgs;
        setReady(true);
      } else {
        console.warn("[HeroScrub] some frames failed to load; keeping the static hero fallback.");
      }
    });
    return () => {
      cancelled = true;
    };
  }, [frames]);

  // Paint on scroll: subscribe to the MotionValue, coalesce into rAF, redraw
  // only when the frame index changes.
  useEffect(() => {
    if (!ready) return;
    const canvas = canvasRef.current;
    const imgs = imagesRef.current;
    if (!canvas || imgs.length === 0) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = imgs[0].naturalWidth;
    canvas.height = imgs[0].naturalHeight;
    drawnRef.current = -1;

    const indexFor = (p: number) =>
      Math.min(imgs.length - 1, Math.max(0, Math.round(p * (imgs.length - 1))));
    const draw = (idx: number) => {
      if (idx === drawnRef.current) return;
      drawnRef.current = idx;
      // Clear first: frames can be transparent cutouts (alpha PNGs), so the
      // previous frame must never show through. The canvas itself stays
      // transparent and composites over the oatmeal exactly like an <img>.
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(imgs[idx], 0, 0);
      canvas.dataset.frame = String(idx); // debug/verification hook
    };

    draw(reduce ? 0 : indexFor(progress.get()));
    if (reduce) return; // reduced motion: one static frame, no scrubbing

    const unsubscribe = progress.on("change", (p: number) => {
      const idx = indexFor(p);
      if (idx === drawnRef.current) return;
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => draw(idx));
    });
    return () => {
      unsubscribe();
      cancelAnimationFrame(rafRef.current);
    };
  }, [ready, reduce, progress]);

  if (!ready) {
    return (
      <img
        src={fallbackSrc}
        alt=""
        className={className}
        style={style}
        draggable={false}
        loading="eager"
      />
    );
  }
  return <canvas ref={canvasRef} className={className} style={style} aria-hidden="true" />;
}
