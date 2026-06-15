import { cubicBezier, motion, useTransform, type MotionValue } from "framer-motion";
import { useEffect, useState } from "react";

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

/** px of translate per unit of `depth`, per plane. Front moves least. */
const PARALLAX = { text: 10, portrait: 40, bg: 82 };
/** Ambient breath once settled — tiny, slow, the difference between a frozen
    image and a living presence. */
const BREATH = { y: 6, rot: 0.5, period: 7.5 };

/** Apparent hero-portrait warmth control. The portrait was rendered
    semi-transparent, so the warm oatmeal + tan/sage glow behind it bled through
    and read warmer/yellower than the (essentially identical) source art — that
    bleed, NOT the file, was the difference from the fully-opaque "Who I am"
    portrait. Now set to 1 (fully opaque) so the hero matches "Who I am"'s truer,
    cooler color; the soft edge-mask still melds it into the oatmeal. Lower
    toward 0.6/0.92 to re-introduce warm bleed. */
const HERO_PORTRAIT_OPACITY = { mobile: 1, desktop: 1 };

function useNarrow() {
  const [narrow, setNarrow] = useState(false);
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
}: {
  composeProgress: MotionValue<number>;
  depth: MotionValue<number>;
  breath: boolean;
  reduce: boolean | null;
}) {
  const narrow = useNarrow();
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

  const kickerOpacity = useTransform(c, [0.16, 0.36], [0, 1]);
  const kickerY = useTransform(c, [0.16, 0.36], [reduce ? 0 : 16, 0], { ease: EASE });

  const l1Y = useTransform(c, [0.28, 0.5], [reduce ? "0%" : "115%", "0%"], { ease: EASE });
  const l1O = useTransform(c, [0.28, 0.5], [0, 1]);
  const l2Y = useTransform(c, [0.4, 0.62], [reduce ? "0%" : "115%", "0%"], { ease: EASE });
  const l2O = useTransform(c, [0.4, 0.62], [0, 1]);
  const l3Y = useTransform(c, [0.54, 0.8], [reduce ? "0%" : "115%", "0%"], { ease: EASE });
  const l3O = useTransform(c, [0.54, 0.8], [0, 1]);

  const leadOpacity = useTransform(c, [0.78, 0.92], [0, 1]);
  const leadY = useTransform(c, [0.78, 0.92], [reduce ? 0 : 14, 0], { ease: EASE });
  const hintOpacity = useTransform(c, [0.9, 1], [0, 1]);

  const doBreath = breath && !reduce;

  return (
    <>
      {/* BACK PLANE — soft warm ambient, furthest, moves most */}
      <motion.div style={{ y: bgParY }} className="pointer-events-none absolute inset-0">
        <motion.div style={{ opacity: bgOpacity, scale: bgScale }} className="absolute inset-0">
          <div className="absolute right-[6%] top-[8%] h-[52vmax] w-[52vmax] rounded-full bg-tan/35 blur-3xl" />
          <div className="absolute -left-[12%] bottom-[-6%] h-[40vmax] w-[40vmax] rounded-full bg-sage/25 blur-3xl" />
          <div className="absolute left-[40%] top-[28%] h-[26vmax] w-[26vmax] rounded-full bg-brown/10 blur-3xl" />
        </motion.div>
      </motion.div>

      {/* MID PLANE — the portrait, grounded. Desktop: tall on the right,
          rising from the floor, soft-masked so it melds into the oatmeal
          (a presence, not a billboard). Mobile: centered behind the text. */}
      <motion.div style={{ y: portParY }} className="pointer-events-none absolute inset-0">
        <motion.div
          style={{ opacity: portOpacity, y: portComposeY, scale: portScale }}
          className="absolute bottom-0 left-1/2 h-[56vh] max-h-[540px] -translate-x-1/2 will-change-transform sm:left-auto sm:right-[-5vw] sm:h-[90vh] sm:max-h-[860px] sm:translate-x-0 lg:right-[-2vw]"
        >
          <motion.img
            src={HERO_SRC}
            alt=""
            animate={doBreath ? { y: [-BREATH.y, BREATH.y], rotate: [-BREATH.rot, BREATH.rot] } : undefined}
            transition={{ duration: BREATH.period, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" }}
            className="h-full w-auto object-contain object-bottom drop-shadow-[0_40px_70px_rgba(58,46,38,0.18)] will-change-transform"
            style={{
              opacity: narrow ? HERO_PORTRAIT_OPACITY.mobile : HERO_PORTRAIT_OPACITY.desktop,
              WebkitMaskImage:
                "radial-gradient(120% 115% at 58% 32%, #000 42%, transparent 86%)",
              maskImage: "radial-gradient(120% 115% at 58% 32%, #000 42%, transparent 86%)",
            }}
            draggable={false}
            loading="eager"
          />
        </motion.div>
      </motion.div>

      {/* FRONT PLANE — the words. The hero. Moves least. */}
      <motion.div
        style={{ y: textParY }}
        className="relative z-10 mx-auto w-full max-w-7xl px-6 sm:px-10"
      >
        <div className="mx-auto max-w-[34rem] text-center sm:mx-0 sm:max-w-[44rem] sm:text-left lg:max-w-[52rem]">
          <motion.p
            style={{ opacity: kickerOpacity, y: kickerY }}
            className="mb-5 text-xs font-semibold uppercase tracking-[0.32em] text-teal sm:mb-7 sm:text-sm"
          >
            Rafiq
          </motion.p>

          <h1 className="font-display font-medium leading-[1.02] text-balance text-ink [text-shadow:0_1px_0_rgba(237,230,217,0.6)]">
            <span className="block overflow-hidden pb-[0.08em]">
              <motion.span
                style={{ y: l1Y, opacity: l1O }}
                className="block text-[clamp(2.5rem,6.4vw,5.1rem)]"
              >
                Vision without execution
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-[0.08em]">
              <motion.span
                style={{ y: l2Y, opacity: l2O }}
                className="block text-[clamp(2.5rem,6.4vw,5.1rem)]"
              >
                is hallucination.
              </motion.span>
            </span>
            <span className="mt-1 block overflow-hidden pb-[0.12em]">
              <motion.span
                style={{ y: l3Y, opacity: l3O }}
                className="block text-[clamp(2.7rem,6.9vw,5.45rem)] italic text-teal"
              >
                I do both.
              </motion.span>
            </span>
          </h1>

          <motion.p
            style={{ opacity: leadOpacity, y: leadY }}
            className="mx-auto mt-8 max-w-sm text-base text-ink/65 sm:mx-0 sm:text-lg"
          >
            That is the whole thesis.
          </motion.p>

          <motion.span
            style={{ opacity: hintOpacity }}
            className="mt-10 inline-flex items-center gap-3 text-xs font-medium uppercase tracking-[0.2em] text-ink/55 sm:text-sm"
          >
            Keep going
            <span className="inline-block animate-bounce text-base">&darr;</span>
          </motion.span>
        </div>
      </motion.div>
    </>
  );
}
