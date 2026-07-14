import { cubicBezier, motion, useTransform, type MotionValue } from "framer-motion";
import { createContext, useContext, useEffect, useState } from "react";
import HeroScrub, {
  SCRUB_FRAMES_PLACEHOLDER,
  SCRUB_FRAMES_REAL,
  SCRUB_FRAMES_720,
  SCRUB_FRAMES_1080,
} from "./HeroScrub";

/* ==========================================================================
   THE HERO — the payoff of the journey and the anchor of the main site.
   TEXT-LED, PORTRAIT-GROUNDED: the words lead; the portrait is a real human
   presence grounded beside/behind them, never a billboard.

   One shared composition, driven by two scroll signals so the journey's
   scroll-composed arrival and the resting main-site Summit are pixel-identical
   (seamless handoff):
     - composeProgress 0..1 : assembly. 0 = nothing, 1 = fully formed at rest.
     - depth                : 2.5D parallax driver (0 = settled/neutral).
   Three depth planes, front-to-back: TEXT (moves least) -> PORTRAIT (mid) ->
   AMBIENT bg (moves most). Plus a barely-there ambient "breath" once settled.
   GPU transforms only (translate/scale/opacity). Honors reduced motion.
   ========================================================================== */

const HERO_SRC = "/assets/character-hero.png?v=2";
const EASE = cubicBezier(0.22, 1, 0.36, 1);

/** SCROLL-SCRUB HERO EXPERIMENT — flip to `true` to preview the frame-sequence
    scrub (HeroScrub canvas). `false` = the current static hero portrait,
    byte-identical behaviour. */
const USE_SCRUB: boolean = false;
/** Which frame set the scrub draws:
    "720"         = REAL clip, Seedance 2.0 Lite (accurate warm skin), WebP
    "1080"        = REAL clip, VAN 2.7 (sharper, skin color-corrected), WebP
    "real"        = transparent hero-cutout look-test (hero-frames-real/)
    "placeholder" = numbered opaque test cards (hero-frames/) */
export type ScrubSource = "720" | "1080" | "real" | "placeholder";
const SCRUB_SOURCE: ScrubSource = "720";
const SCRUB_FRAME_SETS: Record<ScrubSource, string[]> = {
  "720": SCRUB_FRAMES_720,
  "1080": SCRUB_FRAMES_1080,
  real: SCRUB_FRAMES_REAL,
  placeholder: SCRUB_FRAMES_PLACEHOLDER,
};

/** V2 HERO CONTEXT (production mechanism since the hero surgery).
    Route-scoped overrides for EVERY HeroStage under the provider, including
    the one inside the journey's HeroArrival — this is how the World-3 dissolve
    composes the v2 START state (typing frame, no text, flat meld) instead of
    the V1 static hero, without altering the journey's own animations. App.tsx
    provides it for the whole main route via <HeroV2Provider>. Explicit props
    always win over the context, and the context is neutralized entirely on
    narrow viewports (mobile lock: mobile is exactly V1). */
export const HeroExperimentContext = createContext<{
  forceScrub?: boolean;
  scrubSourceOverride?: ScrubSource;
  flatMeld?: boolean;
  scrubFallbackSrc?: string;
  textProgress?: MotionValue<number>;
} | null>(null);

/** px of translate per unit of `depth`, per plane. Front moves least. */
const PARALLAX = { text: 10, portrait: 40, bg: 82 };
/** Ambient breath once settled — tiny, slow, the difference between a frozen
    image and a living presence. */
const BREATH = { y: 6, rot: 0.5, period: 7.5 };

/** WARM GRADE LAYER — the worlds' warm painterly FINISH applied to the v2 hero.
    Lives HERE (not in PinnedHero) so it renders inside EVERY melded HeroStage —
    including the one in the journey's HeroArrival — which means the grade is
    present on the VERY FIRST painted frame of the hero (the World-3 dissolve),
    not a beat later when the pinned hero mounts. Only drawn when `meld` is on
    (the v2 flat-bg hero): mobile V1 and the resting static hero never get it.

    Brand tan #C9A88A (`rgb(201 168 138)`) clearly differs from the #F0E9D8
    baked bg, so it reads on the character too. A soft radial vignette (lighter
    center, warm edges) + a mild flat wash = the worlds' finish. Plain gradients
    only, NO backdrop-filter/blur (avoids a hairline).

    GRADE_STRENGTH scales the whole layer (0 = off, for A/B). REDUCED from the
    worlds-matched 1 to 0.5: in the worlds the TEXT anchors and the illustration
    is context, so a heavy wash is fine; in the HERO the character is a co-anchor
    and must NOT recede/whitewash. 0.5 keeps the warm family but lets the figure
    stay present. LIVE-TUNABLE: nudge GRADE_STRENGTH up/down (HMR). */
const GRADE_STRENGTH = 0.5;
const _gw = (a: number) => `rgb(201 168 138 / ${Math.min(1, a * GRADE_STRENGTH).toFixed(3)})`;
const HERO_GRADE_BG =
  `radial-gradient(118% 92% at 50% 36%, ${_gw(0.05)} 24%, ${_gw(0.34)} 100%),` +
  `linear-gradient(180deg, ${_gw(0.2)}, ${_gw(0.12)})`;

/** Apparent hero-portrait warmth control. The portrait was rendered
    semi-transparent, so the warm oatmeal + tan/sage glow behind it bled through
    and read warmer/yellower than the (essentially identical) source art — that
    bleed, NOT the file, was the difference from the fully-opaque "Who I am"
    portrait. Now set to 1 (fully opaque) so the hero matches "Who I am"'s truer,
    cooler color; the soft edge-mask still melds it into the oatmeal. Lower
    toward 0.6/0.92 to re-introduce warm bleed. */
const HERO_PORTRAIT_OPACITY = { mobile: 1, desktop: 1 };

export function useNarrow() {
  // Initialize SYNCHRONOUSLY from matchMedia so the very first render is
  // already correct on mobile. Critical for the v2 hero: if this started
  // `false` on a phone, the first render would mount the desktop pin (and its
  // HeroScrub would fire the 168-frame preload) before the effect corrected
  // it — loading v2 assets on mobile, which the mobile lock forbids.
  const [narrow, setNarrow] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 639px)").matches
  );
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const apply = () => setNarrow(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);
  return narrow;
}

export default function HeroStage({
  composeProgress: c,
  depth,
  breath,
  reduce,
  scrubSourceOverride,
  forceScrub,
  scrubProgress,
  scrubVelocitySource,
  textProgress,
  flatMeld,
  scrubReducedProgress,
  scrubFallbackSrc,
  textWindows,
}: {
  composeProgress: MotionValue<number>;
  depth: MotionValue<number>;
  breath: boolean;
  reduce: boolean | null;
  /** EXPERIMENT ROUTES ONLY (/720, /1080, /compare): force a frame source for
      this instance. The main route never passes these — it follows the
      USE_SCRUB / SCRUB_SOURCE constants above. */
  scrubSourceOverride?: ScrubSource;
  forceScrub?: boolean;
  /** EXPERIMENT (/1080 pinned v2) opt-ins — the main route passes none of
      these, so its behaviour is byte-identical:
      - scrubProgress: drive the canvas frames from this MotionValue instead of
        `depth` (the pinned route's pin progress).
      - textProgress: drive the headline line reveals + KEEP GOING hint from
        this MotionValue instead of `composeProgress` (scroll-synced text).
      - flatMeld: the route bg is a flat colour matched to the clip's baked bg,
        so hide the ambient gradient blobs and drop the canvas mask +
        drop-shadow (an opaque rectangle would show both as a box edge).
      - scrubReducedProgress: forwarded to HeroScrub — which single frame the
        reduced-motion static canvas shows (pinned route wants the END frame). */
  scrubProgress?: MotionValue<number>;
  /** EXPERIMENT (/1080 pinned v2): raw (pre-motion-curve) scroll progress used
      ONLY as the velocity gate for HeroScrub's velocity-aware blend, so a slow
      scroll snaps to a crisp frame even where the motion curve is steep. */
  scrubVelocitySource?: MotionValue<number>;
  textProgress?: MotionValue<number>;
  flatMeld?: boolean;
  scrubReducedProgress?: number;
  /** EXPERIMENT (/1080 pinned v2): image shown while the frame set loads
      (and, under reduced motion, before the static frame paints). The pinned
      route passes the clip's own first frame (or end frame under reduced
      motion) so loading -> scrubbing has zero pose jump. Default = the
      original static hero, the main route's correct fallback. */
  scrubFallbackSrc?: string;
  /** EXPERIMENT (/1080 pinned v2): per-line reveal windows (fractions of the
      text-phase progress) for the three headline lines + the KEEP GOING hint.
      Default = the original tight overlapping cascade — UNCHANGED for the
      mobile V1 hero and the journey arrival, which pass nothing. The pinned
      hero passes SEPARATED windows so the lines reveal one-by-one. */
  textWindows?: {
    l1: [number, number];
    l2: [number, number];
    l3: [number, number];
    hint: [number, number];
  };
}) {
  const narrow = useNarrow();
  // MOBILE LOCK (all experiment routes): on narrow viewports the hero is the
  // V1 static portrait, always — no scrub, no experiment overrides. The
  // context is neutralized and useScrub is forced off below 640px, so even a
  // route that forces the scrub renders V1's exact mobile hero there.
  const rawCtx = useContext(HeroExperimentContext);
  const ctx = narrow ? null : rawCtx;
  // Merge order everywhere: explicit prop > experiment context > module default.
  const useScrub = !narrow && (forceScrub ?? ctx?.forceScrub ?? USE_SCRUB);
  const scrubFrames = SCRUB_FRAME_SETS[scrubSourceOverride ?? ctx?.scrubSourceOverride ?? SCRUB_SOURCE];
  const meld = !narrow && (flatMeld ?? ctx?.flatMeld);
  const fallbackSrc = scrubFallbackSrc ?? ctx?.scrubFallbackSrc ?? HERO_SRC;
  const pf = reduce ? 0 : narrow ? 0.5 : 1; // parallax strength

  // --- 2.5D parallax planes (translateY only) ---
  const bgParY = useTransform(depth, (v) => -v * PARALLAX.bg * pf);
  const portParY = useTransform(depth, (v) => -v * PARALLAX.portrait * pf);
  const textParY = useTransform(depth, (v) => -v * PARALLAX.text * pf);

  // --- Compose / assembly (also depth-on-the-way-in: portrait + bg travel
  //     more than the text, so it assembles with dimensionality) ---
  const bgOpacity = useTransform(c, [0, 0.4], [0, 1]);
  const bgScale = useTransform(c, [0, 0.6], [reduce ? 1 : 1.07, 1], { ease: EASE });

  const portOpacity = useTransform(c, [0.0, 0.5], [0, 1]);
  const portComposeY = useTransform(c, [0.0, 0.55], [reduce ? 0 : 72, 0], { ease: EASE });
  const portScale = useTransform(c, [0.0, 0.6], [reduce ? 1 : 0.93, 1], { ease: EASE });

  // Text driver: composeProgress by default; the pinned /1080 experiment
  // passes textProgress so the reveals ride the pin's scroll progress instead
  // (and /full's context pins the journey-arrival instance's text to 0).
  const t = textProgress ?? ctx?.textProgress ?? c;
  // Default = the original tight overlapping cascade (mobile V1 + arrival keep
  // this); the pinned hero passes SEPARATED windows via textWindows for a
  // clean line-by-line reveal, "I do both." landing last.
  const TW = textWindows ?? {
    l1: [0.28, 0.5] as [number, number],
    l2: [0.4, 0.62] as [number, number],
    l3: [0.54, 0.8] as [number, number],
    hint: [0.9, 1] as [number, number],
  };
  const l1Y = useTransform(t, TW.l1, [reduce ? "0%" : "115%", "0%"], { ease: EASE });
  const l1O = useTransform(t, TW.l1, [0, 1]);
  const l2Y = useTransform(t, TW.l2, [reduce ? "0%" : "115%", "0%"], { ease: EASE });
  const l2O = useTransform(t, TW.l2, [0, 1]);
  const l3Y = useTransform(t, TW.l3, [reduce ? "0%" : "115%", "0%"], { ease: EASE });
  const l3O = useTransform(t, TW.l3, [0, 1]);

  const hintOpacity = useTransform(t, TW.hint, [0, 1]);

  const doBreath = breath && !reduce;

  return (
    <>
      {/* BACK PLANE — soft warm ambient, furthest, moves most. Hidden under
          flatMeld: the experiment route's flat bg must stay perfectly flat so
          the clip's baked background is indistinguishable from the page. */}
      {!meld && (
        <motion.div style={{ y: bgParY }} className="pointer-events-none absolute inset-0">
          <motion.div style={{ opacity: bgOpacity, scale: bgScale }} className="absolute inset-0">
            <div className="absolute right-[6%] top-[8%] h-[52vmax] w-[52vmax] rounded-full bg-tan/35 blur-3xl" />
            <div className="absolute -left-[12%] bottom-[-6%] h-[40vmax] w-[40vmax] rounded-full bg-sage/25 blur-3xl" />
            <div className="absolute left-[40%] top-[28%] h-[26vmax] w-[26vmax] rounded-full bg-brown/10 blur-3xl" />
          </motion.div>
        </motion.div>
      )}

      {/* MID PLANE — the portrait, grounded. Desktop: tall on the right,
          rising from the floor, soft-masked so it melds into the oatmeal
          (a presence, not a billboard). Mobile: a crisp (unmasked) full-width
          figure grounded on the bottom edge, sitting below the headline. */}
      <motion.div style={{ y: portParY }} className="pointer-events-none absolute inset-0">
        <motion.div
          style={{ opacity: portOpacity, y: portComposeY, scale: portScale }}
          className="absolute inset-x-0 bottom-0 flex h-[54vh] max-h-[520px] justify-center will-change-transform sm:left-auto sm:right-[-5vw] sm:block sm:h-[90vh] sm:max-h-[860px] lg:right-[-2vw]"
        >
          {useScrub ? (
            <HeroScrub
              frames={scrubFrames}
              fallbackSrc={fallbackSrc}
              // Summit drives `depth` 0→1 as the page scrolls past the hero;
              // the journey's arrival drives it as a constant 0 (= frame 0),
              // so the intro→hero seam is untouched. The pinned /1080 route
              // overrides with its own pin progress via scrubProgress.
              progress={scrubProgress ?? depth}
              velocitySource={scrubVelocitySource}
              reduce={reduce}
              reducedProgress={scrubReducedProgress}
              // flatMeld: no mask and no drop-shadow — on the matched flat bg
              // both would draw the opaque canvas rectangle as a visible box.
              className={
                "h-full w-auto object-contain object-bottom" +
                (meld ? "" : " drop-shadow-[0_40px_70px_rgba(58,46,38,0.18)]")
              }
              style={{
                opacity: narrow ? HERO_PORTRAIT_OPACITY.mobile : HERO_PORTRAIT_OPACITY.desktop,
                ...(narrow || meld
                  ? null
                  : {
                      WebkitMaskImage:
                        "radial-gradient(120% 115% at 58% 32%, #000 42%, transparent 86%)",
                      maskImage:
                        "radial-gradient(120% 115% at 58% 32%, #000 42%, transparent 86%)",
                    }),
              }}
            />
          ) : (
          <motion.img
            src={HERO_SRC}
            alt=""
            animate={doBreath ? { y: [-BREATH.y, BREATH.y], rotate: [-BREATH.rot, BREATH.rot] } : undefined}
            transition={{ duration: BREATH.period, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" }}
            className="h-full w-auto object-contain object-bottom drop-shadow-[0_40px_70px_rgba(58,46,38,0.18)] will-change-transform"
            style={{
              opacity: narrow ? HERO_PORTRAIT_OPACITY.mobile : HERO_PORTRAIT_OPACITY.desktop,
              // Desktop keeps the soft radial mask so the figure melds into the
              // oatmeal (a presence, not a billboard). Mobile drops it entirely
              // so the figure renders crisp and grounds cleanly on the bottom edge.
              ...(narrow
                ? null
                : {
                    WebkitMaskImage:
                      "radial-gradient(120% 115% at 58% 32%, #000 42%, transparent 86%)",
                    maskImage: "radial-gradient(120% 115% at 58% 32%, #000 42%, transparent 86%)",
                  }),
            }}
            draggable={false}
            loading="eager"
          />
          )}
        </motion.div>
      </motion.div>

      {/* WARM GRADE over the whole melded hero (see HERO_GRADE_BG). Full-bleed
          (inset-x-0 -inset-y-[8%]; the sticky section / arrival container both
          overflow-hidden, so no internal edge/hairline). Rendered HERE so it is
          present on the very first painted frame — including the journey's
          arrival — not a beat later. Sits above the portrait mid-plane but below
          the z-10 text plane, like the worlds' scrim under their narration. */}
      {meld && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 -inset-y-[8%]"
          style={{ background: HERO_GRADE_BG }}
        />
      )}

      {/* FRONT PLANE — the words. The hero. Moves least. */}
      <motion.div
        style={{ y: textParY }}
        className="relative z-10 mx-auto w-full max-w-7xl px-6 pb-[54vh] sm:self-center sm:px-10 sm:pb-0"
      >
        <div className="mx-auto max-w-[34rem] text-center sm:mx-0 sm:max-w-[44rem] sm:text-left lg:max-w-[52rem]">
          <h1 className="font-display font-medium leading-[1.02] text-balance text-ink [text-shadow:0_1px_0_rgba(237,230,217,0.6)]">
            <span className="block overflow-hidden pb-[0.08em]">
              <motion.span
                style={{ y: l1Y, opacity: l1O }}
                className="block text-[clamp(2.5rem,5.6vw,4.3rem)]"
              >
                Vision without execution
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-[0.08em]">
              <motion.span
                style={{ y: l2Y, opacity: l2O }}
                className="block text-[clamp(2.5rem,5.6vw,4.3rem)]"
              >
                is hallucination.
              </motion.span>
            </span>
            <span className="mt-1 block overflow-hidden pb-[0.12em]">
              <motion.span
                style={{ y: l3Y, opacity: l3O }}
                className="block text-[clamp(2.7rem,6vw,4.6rem)] italic text-teal"
              >
                I do both.
              </motion.span>
            </span>
          </h1>

          <motion.span
            style={{ opacity: hintOpacity }}
            className="mt-10 hidden items-center gap-3 text-xs font-semibold uppercase tracking-[0.24em] text-ink/70 sm:text-sm lg:inline-flex"
          >
            Keep going
            <span className="inline-block animate-bounce text-lg">&darr;</span>
          </motion.span>
        </div>
      </motion.div>
    </>
  );
}
