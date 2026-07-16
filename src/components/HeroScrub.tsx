import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { MotionValue } from "framer-motion";

/* ==========================================================================
   HERO SCROLL-SCRUB — CLEAN REBUILD (R11).

   History: successive rounds had layered FOUR interacting smoothing systems
   onto this component (fractional cross-fade, velocity-gated snapping, chase
   easing, and a per-frame motion curve upstream). Each patched the previous
   complaint; together they fought and the result was worse than the early
   builds. This is the deliberate rebuild with clean fundamentals:

   - Frames preloaded and decoded to RESIDENT ImageBitmaps before the scrub
     enables (module-level cache, survives remount). This is asset residency,
     not smoothing — without it a cold drawImage costs ~51ms (measured) and
     the first pass jitters no matter how the mapping behaves.
   - LINEAR scroll -> frame position mapping. No motion curve: the frame set
     is trimmed to start at the laptop close, so the clip is real motion
     nearly wall to wall and needs no per-frame re-pacing.
   - requestAnimationFrame-coalesced painting; repaint only when the drawn
     position actually changes.
   - ONE smoothing mechanism (SCRUB_BLEND below), added only after the raw
     integer-frame version measurably stepped at slow scroll. Nothing else.

   Reduced motion: paints one static frame (reducedProgress) and never scrubs.
   ========================================================================== */

const FRAME_COUNT = 30;
/** Numbered opaque test cards (scripts/gen-hero-frames.cjs). */
export const SCRUB_FRAMES_PLACEHOLDER: string[] = Array.from(
  { length: FRAME_COUNT },
  (_, i) => `/assets/hero-frames/frame-${String(i).padStart(3, "0")}.png`
);
/** Real-art look-test: the transparent hero cutout with a small per-frame
    drift/rotation, alpha preserved (scripts/gen-hero-frames-real.cjs). */
export const SCRUB_FRAMES_REAL: string[] = Array.from(
  { length: FRAME_COUNT },
  (_, i) => `/assets/hero-frames-real/frame-${String(i).padStart(3, "0")}.png`
);
/** REAL clip, 720p Seedance render (97 frames @ 12fps) — retired, kept for
    the internal fallback map only. */
export const SCRUB_FRAMES_720: string[] = Array.from(
  { length: 97 },
  (_, i) => `/assets/hero-frames-720/frame-${String(i).padStart(3, "0")}.webp`
);
/** THE PRODUCTION SET (R11): the 1080 VAN clip re-trimmed to start at the
    LAPTOP CLOSE — the opening typing is cut entirely (he arrives already
    holding the laptop; the sequence is close -> lower -> turn -> fold arms ->
    settle). Frames are byte-identical copies of the prior graded extraction
    (same crop, skin pass v5, baked alpha feather — NO re-encode), re-trimmed
    to source-native frames 102..239 = 138 frames @ 30fps, WebP q82, 6.1MB. */
export const SCRUB_FRAMES_1080: string[] = Array.from(
  { length: 138 },
  (_, i) => `/assets/hero-frames-1080-close/frame-${String(i).padStart(3, "0")}.webp`
);

/** THE ONE SMOOTHING MECHANISM — fractional cross-fade. The canvas draws
    frame floor(pos) fully and frame floor(pos)+1 at alpha frac(pos), so the
    scrub interpolates BETWEEN frames instead of cutting frame-to-frame.
    Earned its place: with it OFF, slow scroll advances in whole-frame cuts
    (~1.0-frame steps, reads as low-fps stepping — measured, and the same
    complaint that was documented against the original 12fps set). Flip OFF
    to A/B the raw integer stepping. */
export const SCRUB_BLEND = true;
/** The blend's at-rest resolve: when scrolling stops, settle the canvas onto
    the NEAREST WHOLE frame after this pause, so a reader parked between two
    frames sees one crisp image, never a frozen half-blend (the one real
    artifact a fractional blend has). This is the blend's completion rule, not
    a second mechanism — it only acts when nothing is moving. */
const REST_SNAP_MS = 150;

/** Decode each frame ONCE into a resident ImageBitmap, cached module-level by
    URL. drawImage(ImageBitmap) never re-decodes on the main thread (a cold
    drawImage(HTMLImageElement) was measured at ~51ms; bitmaps draw <7ms), and
    the cache survives unmount/remount so re-entry is warm. `DECODE_MAX_H`
    caps decode height to bound memory (138 native 1046x1080 frames ≈ 620MB
    decoded); lower it if memory is tight (softer). */
const DECODE_MAX_H = 1080;
const bitmapCache = new Map<string, ImageBitmap>();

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
  /** Image shown until every frame has decoded (and if any fails). */
  fallbackSrc: string;
  /** Scroll progress 0..1 across the hero; maps LINEARLY to frame position. */
  progress: MotionValue<number>;
  reduce: boolean | null;
  /** Which progress the single static reduced-motion frame represents
      (0 = first frame; the pinned hero passes 1 = the settled end frame). */
  reducedProgress?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<ImageBitmap[]>([]);
  const rafRef = useRef(0);
  const drawnRef = useRef(-1);
  const [ready, setReady] = useState(false);

  // Preload: decode every frame to a resident bitmap before enabling the
  // scrub. `ready` flips only when ALL frames decoded (fallback shows until
  // then), so the scrub can never start on cold frames.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const bmps: ImageBitmap[] = new Array(frames.length);
      const BATCH = 12; // bounded concurrency: fast, no huge decode spike
      for (let i = 0; i < frames.length && !cancelled; i += BATCH) {
        const slice = frames.slice(i, i + BATCH);
        try {
          const decoded = await Promise.all(
            slice.map(async (src) => {
              const cached = bitmapCache.get(src);
              if (cached) return cached;
              const blob = await (await fetch(src)).blob();
              const bmp = await createImageBitmap(blob, {
                resizeHeight: DECODE_MAX_H,
                resizeQuality: "high",
              });
              bitmapCache.set(src, bmp);
              return bmp;
            })
          );
          decoded.forEach((b, j) => (bmps[i + j] = b));
        } catch {
          if (!cancelled)
            console.warn("[HeroScrub] a frame failed to decode; keeping the static fallback.");
          return; // keep fallback
        }
      }
      if (cancelled) return;
      imagesRef.current = bmps;
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [frames]);

  // Paint: subscribe to the MotionValue, coalesce into rAF, redraw only when
  // the drawn position changes.
  useEffect(() => {
    if (!ready) return;
    const canvas = canvasRef.current;
    const imgs = imagesRef.current;
    if (!canvas || imgs.length === 0) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = imgs[0].width;
    canvas.height = imgs[0].height;
    drawnRef.current = -1;

    // Linear scroll -> fractional frame position, quantized to 1/16 frame so
    // we only repaint on perceptible changes.
    const posFor = (p: number) => {
      const raw = Math.min(imgs.length - 1, Math.max(0, p * (imgs.length - 1)));
      return Math.round(raw * 16) / 16;
    };
    const target = (p: number) => (SCRUB_BLEND ? posFor(p) : Math.round(posFor(p)));

    const draw = (pos: number) => {
      if (pos === drawnRef.current) return;
      drawnRef.current = pos;
      const i = Math.min(imgs.length - 1, Math.floor(pos));
      const frac = Math.min(1, Math.max(0, pos - i));
      // Clear first: frames carry a baked alpha feather, so the previous
      // frame must never show through the transparent edges.
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = 1;
      ctx.drawImage(imgs[i], 0, 0);
      if (frac > 0 && i + 1 < imgs.length) {
        ctx.globalAlpha = frac;
        ctx.drawImage(imgs[i + 1], 0, 0);
        ctx.globalAlpha = 1;
      }
      canvas.dataset.frame = String(Math.round(pos)); // verification hooks
      canvas.dataset.frac = frac.toFixed(3);
    };
    const paint = (pos: number) => {
      if (pos === drawnRef.current) return;
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => draw(pos));
    };

    draw(reduce ? Math.round(posFor(reducedProgress)) : target(progress.get()));
    if (reduce) return; // reduced motion: one static frame, no scrubbing

    let restTimer = 0;
    const unsubscribe = progress.on("change", (p: number) => {
      paint(target(p));
      if (SCRUB_BLEND) {
        // At-rest resolve: settle onto the nearest whole frame once scrolling
        // pauses, so a parked reader never holds a half-blend.
        clearTimeout(restTimer);
        restTimer = window.setTimeout(
          () => paint(Math.round(posFor(progress.get()))),
          REST_SNAP_MS
        );
      }
    });
    return () => {
      unsubscribe();
      clearTimeout(restTimer);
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
