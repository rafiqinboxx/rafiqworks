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

/** VELOCITY-AWARE BLEND — kills the slow-scroll ghost. The cross-fade is only
    safe WHILE MOVING: when a reader parks BETWEEN two frames, the half-mixed
    N + N+1 shows as a doubled/blurry double-exposure (most visible on the
    hands). So the blend runs only when |scroll velocity| (progress units/sec)
    is at or above this floor; below it — a slow creep or a full stop — we SNAP
    to the nearest single frame, so a stationary/slow reader always sees ONE
    crisp frame. Fast scroll still cross-fades (motion masks it). Tune UP =
    snap sooner / crisper; DOWN = blend more / smoother. */
const BLEND_MIN_VELOCITY = 0.08;
/** After scrolling pauses, force a crisp snap this many ms later. An abrupt
    stop mid-blend (fast scroll then release) fires no further change event, so
    the velocity check never re-runs on its own; this timer guarantees the
    parked frame resolves to a single crisp frame. */
const SETTLE_MS = 80;

/** CHASE EASING (R10, hand-jitter mitigation) — the DISPLAYED position eases
    toward the target with this time constant (ms) instead of jumping to it.
    At slow scroll the velocity gate emits successive INTEGER frames; without
    easing each step is an instantaneous cut, and where adjacent frames differ
    a lot (the laptop-close hands) those cuts read as jitter. The chase turns
    every step into a ~100ms mini cross-fade through the fractional positions
    (drawn with the blend), then CONVERGES EXACTLY on the target — so a parked
    reader still ends on one crisp frame (frac -> 0), preserving the R9
    no-ghost contract. Up = softer/laggier, down = snappier/steppier; 0 would
    be R9's instant jumps. */
const CHASE_TAU = 70;

/** SECOND-RUN JITTER FIX — decode each frame ONCE into an ImageBitmap and keep
    it here, module-level, keyed by URL. Two reasons:
    1. drawImage(ImageBitmap) NEVER re-decodes on the main thread. A cold
       drawImage(HTMLImageElement) was measured at ~51ms spikes (a synchronous
       decode + GPU upload when the decoded bitmap isn't resident); ImageBitmap
       draws in <7ms. Those 51ms hitches WERE the start-jitter on re-entry.
    2. HTMLImageElement decoded bitmaps get EVICTED by Chrome when off-DOM, so
       a second run hit cold frames. A module-level cache survives component
       unmount/remount (SPA nav) and never evicts, so every entry is warm.
    Memory: 168 native (1046x1080) frames ≈ 760MB decoded. `DECODE_MAX_H` caps
    the decode height to bound that; lower it if memory is tight (softer). */
const DECODE_MAX_H = 1080;
const bitmapCache = new Map<string, ImageBitmap>();

export default function HeroScrub({
  frames,
  fallbackSrc,
  progress,
  velocitySource,
  reduce,
  reducedProgress = 0,
  className,
  style,
}: {
  /** Ordered frame image URLs; frame 0 shows at progress 0, the last at 1. */
  frames: string[];
  /** The existing static hero image, shown until every frame has decoded. */
  fallbackSrc: string;
  /** Scroll progress 0..1 across the hero section (drives which frame). */
  progress: MotionValue<number>;
  /** OPTIONAL velocity gate source for the velocity-aware blend. `progress` is
      often a NON-LINEAR remap of scroll (the motion curve), so its velocity
      spikes where the curve is steep even during a slow scroll. Pass the RAW
      linear scroll progress here so the blend/snap decision keys off how fast
      the READER is actually scrolling, not the curve. Defaults to `progress`. */
  velocitySource?: MotionValue<number>;
  reduce: boolean | null;
  /** Which progress the single static reduced-motion frame represents.
      Default 0 (frame 0, the main-route behaviour); the pinned /1080
      experiment passes 1 so reduced motion shows the SETTLED end frame. */
  reducedProgress?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<ImageBitmap[]>([]);
  const rafRef = useRef(0);
  const drawnRef = useRef(-1);
  const [ready, setReady] = useState(false);

  // Decode EVERY frame to a resident ImageBitmap before enabling the scrub, so
  // the first draw of each frame is already GPU-ready (no ~51ms cold-decode
  // hitch mid-scrub). `ready` is gated on ALL frames decoded — the fallback
  // still shows until then — so the scrub can never start on cold frames, on
  // the first visit OR any re-entry. Decoded bitmaps are cached module-level
  // (see bitmapCache) so a re-mount reuses them instantly.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const bmps: ImageBitmap[] = new Array(frames.length);
      const BATCH = 12; // bounded concurrency: fast, without a huge decode spike
      for (let i = 0; i < frames.length && !cancelled; i += BATCH) {
        const slice = frames.slice(i, i + BATCH);
        try {
          const decoded = await Promise.all(
            slice.map(async (src) => {
              const cached = bitmapCache.get(src);
              if (cached) return cached;
              const blob = await (await fetch(src)).blob();
              // createImageBitmap decodes off the main thread; resizeHeight
              // caps memory. Native height passes through unchanged.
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
            console.warn("[HeroScrub] a frame failed to decode; keeping the static hero fallback.");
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

  // Paint on scroll: subscribe to the MotionValue, coalesce into rAF, redraw
  // only when the frame index changes.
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
      canvas.dataset.frac = frac.toFixed(3); // 0 = crisp single frame, >0 = blend
    };

    // Velocity-aware target: blend (fractional pos) only while the READER is
    // scrolling fast enough to mask a mid-blend; otherwise snap to the nearest
    // single frame. Gate on the RAW scroll velocity (velocitySource), so the
    // motion curve's steep regions don't force a blend during a slow scroll.
    const velSrc = velocitySource ?? progress;
    const targetFor = (p: number) => {
      if (!SMOOTH_BLEND) return indexFor(p);
      return Math.abs(velSrc.getVelocity()) >= BLEND_MIN_VELOCITY ? posFor(p) : indexFor(p);
    };
    // CHASE loop: `display` eases toward `target` (see CHASE_TAU). dt-corrected
    // so the feel is frame-rate independent; quantized to 1/16 frame for cheap
    // repaints; converges EXACTLY on the target so rest is always crisp.
    let target = reduce ? indexFor(reducedProgress) : targetFor(progress.get());
    let display = target;
    let chasing = false;
    let lastT = 0;
    const stepChase = (now: number) => {
      const dt = lastT ? Math.min(64, now - lastT) : 16.7;
      lastT = now;
      const gap = target - display;
      if (Math.abs(gap) < 0.03) {
        display = target;
        chasing = false;
        lastT = 0;
        draw(display);
        return;
      }
      display += gap * (1 - Math.exp(-dt / CHASE_TAU));
      draw(Math.round(display * 16) / 16);
      rafRef.current = requestAnimationFrame(stepChase);
    };
    const paint = (pos: number) => {
      target = pos;
      if (chasing) return;
      chasing = true;
      lastT = 0;
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(stepChase);
    };

    draw(display); // initial paint straight at the target (no chase-in)
    if (reduce) return; // reduced motion: one static frame, no scrubbing

    let settleTimer = 0;
    const unsubscribe = progress.on("change", (p: number) => {
      paint(targetFor(p));
      // Guarantee a crisp resolve once motion stops (an abrupt stop mid-blend
      // fires no further change events for the velocity check to catch).
      clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => paint(indexFor(progress.get())), SETTLE_MS);
    });
    return () => {
      unsubscribe();
      clearTimeout(settleTimer);
      cancelAnimationFrame(rafRef.current);
    };
  }, [ready, reduce, progress, velocitySource, reducedProgress]);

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
