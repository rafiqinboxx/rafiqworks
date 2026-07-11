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

   Four frame sets exist (see SCRUB_SOURCE in HeroStage.tsx): two throwaway
   test sets (numbered cards, transparent-cutout look-test) and the two REAL
   AI-generated clip sets (720 Seedance / 1080 VAN, processed from the mp4s in
   assets-src/ — cropped to the portrait slot, 1080 color-corrected, WebP).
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
/** REAL clip, 720p Seedance 2.0 Lite render (accurate warm skin tones).
    97 frames @ 12fps, cropped 619x720 portrait window, baked oatmeal bg. */
export const SCRUB_FRAMES_720: string[] = Array.from(
  { length: 97 },
  (_, i) => `/assets/hero-frames-720/frame-${String(i).padStart(3, "0")}.webp`
);
/** REAL clip, 1080p VAN 2.7 render — THE WINNER (v2). FULL NATIVE DENSITY:
    every source frame of the trimmed range (30fps source frames f-072..f-239)
    = 168 frames ≈ 5.6s, so each frame holds ~1.9svh of the 320svh pin (was
    ~3.8 at 12fps — the flipbook stepping). Skin pass v5 (huesaturation sat
    -0.08 / intensity +0.2 on r+y = a LIGHTENING pass toward the reference's
    fair tone). Cropped 1046x1080 with the BAKED ALPHA FEATHER on the outer
    edges (48px left/right, 16px top; bottom hard = grounded). WebP q82,
    7.3MB total. */
export const SCRUB_FRAMES_1080: string[] = Array.from(
  { length: 168 },
  (_, i) => `/assets/hero-frames-1080/frame-${String(i).padStart(3, "0")}.webp`
);

/** Cross-fade interpolation between adjacent frames: the canvas draws frame N
    fully and frame N+1 at the fractional scroll position's alpha, so motion
    reads continuous like video rather than stepped frames. Flip OFF to A/B
    raw frame stepping. */
export const SMOOTH_BLEND = true;

export default function HeroScrub({
  frames,
  fallbackSrc,
  progress,
  reduce,
  reducedProgress = 0,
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
  /** Which progress the single static reduced-motion frame represents.
      Default 0 (frame 0, the main-route behaviour); the pinned /1080
      experiment passes 1 so reduced motion shows the SETTLED end frame. */
  reducedProgress?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const rafRef = useRef(0);
  const drawnRef = useRef(-1);
  const [ready, setReady] = useState(false);

  // Preload every frame before enabling the scrub. Loading is awaited via
  // load/error events (reliable at any frame count); decode() is only a
  // best-effort warmup afterwards, run in small batches with a timeout guard,
  // because firing ~100 concurrent decode() calls can leave promises pending
  // forever in Chrome (observed with the 97-frame real-clip sets — the 2d
  // context will lazily decode any frame the warmup missed).
  useEffect(() => {
    let cancelled = false;
    const imgs = frames.map((src) => {
      const img = new Image();
      img.decoding = "async";
      img.src = src;
      return img;
    });
    const loaded = (img: HTMLImageElement) =>
      new Promise<boolean>((resolve) => {
        if (img.complete) return resolve(img.naturalWidth > 0);
        img.onload = () => resolve(img.naturalWidth > 0);
        img.onerror = () => resolve(false);
      });
    (async () => {
      const oks = await Promise.all(imgs.map(loaded));
      if (cancelled) return;
      if (!oks.every(Boolean)) {
        console.warn("[HeroScrub] some frames failed to load; keeping the static hero fallback.");
        return;
      }
      for (let i = 0; i < imgs.length && !cancelled; i += 8) {
        const batch = imgs.slice(i, i + 8).map((img) => img.decode().catch(() => undefined));
        await Promise.race([Promise.all(batch), new Promise((r) => setTimeout(r, 1500))]);
      }
      if (cancelled) return;
      imagesRef.current = imgs;
      setReady(true);
    })();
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
    // Fractional frame position, quantized to 1/16th of a frame so we repaint
    // only on perceptible sub-frame changes (SMOOTH_BLEND path).
    const posFor = (p: number) => {
      const raw = Math.min(imgs.length - 1, Math.max(0, p * (imgs.length - 1)));
      return Math.round(raw * 16) / 16;
    };
    const draw = (pos: number) => {
      if (pos === drawnRef.current) return;
      drawnRef.current = pos;
      const i = Math.min(imgs.length - 1, Math.floor(pos));
      const frac = Math.min(1, Math.max(0, pos - i));
      // Clear first: frames can be transparent cutouts (alpha PNGs), so the
      // previous frame must never show through. The canvas itself stays
      // transparent and composites over the oatmeal exactly like an <img>.
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = 1;
      ctx.drawImage(imgs[i], 0, 0);
      if (SMOOTH_BLEND && frac > 0 && i + 1 < imgs.length) {
        // Cross-fade: next frame on top at the fractional position's alpha —
        // adjacent full-density frames differ so little that this reads as
        // continuous motion, not ghosting.
        ctx.globalAlpha = frac;
        ctx.drawImage(imgs[i + 1], 0, 0);
        ctx.globalAlpha = 1;
      }
      canvas.dataset.frame = String(Math.round(pos)); // debug/verification hook
    };

    draw(reduce ? indexFor(reducedProgress) : SMOOTH_BLEND ? posFor(progress.get()) : indexFor(progress.get()));
    if (reduce) return; // reduced motion: one static frame, no scrubbing

    const unsubscribe = progress.on("change", (p: number) => {
      const pos = SMOOTH_BLEND ? posFor(p) : indexFor(p);
      if (pos === drawnRef.current) return;
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => draw(pos));
    });
    return () => {
      unsubscribe();
      cancelAnimationFrame(rafRef.current);
    };
  }, [ready, reduce, progress, reducedProgress]);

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
