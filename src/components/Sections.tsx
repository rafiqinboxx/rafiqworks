import { motion, useReducedMotion } from "framer-motion";
import Reveal from "./Reveal";
import { useParallaxPointer } from "../lib/useParallaxPointer";
import { ASSETS, LINKS } from "../lib/site";
import { useTransform } from "framer-motion";

/* ------------------------------------------------------------------ */
/* WHO YOU ARE                                                         */
/* ------------------------------------------------------------------ */
export function WhoYouAre() {
  const reduce = useReducedMotion();
  const pointer = useParallaxPointer();
  const driftX = useTransform(pointer.x, [-1, 1], [reduce ? 0 : -10, reduce ? 0 : 10]);
  const driftY = useTransform(pointer.y, [-1, 1], [reduce ? 0 : -8, reduce ? 0 : 8]);

  return (
    <section id="who" className="relative mx-auto w-full max-w-6xl px-6 py-28 sm:px-10 sm:py-36">
      <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Reveal>
            <p className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-teal">
              Who you are
            </p>
          </Reveal>
          <Reveal delay={0.05}>
            <p className="font-display text-section font-medium leading-[1.12] text-balance text-ink">
              I'm Rafiq. A project manager built for unclear problems. Give me ambiguity, moving
              parts, impatient stakeholders, and a deadline that arrived before the plan did. I'll
              find the shape, build the system, and ship.
            </p>
          </Reveal>
        </div>

        <div className="flex justify-center lg:col-span-5">
          <Reveal delay={0.1}>
            <motion.img
              src={ASSETS.thinking}
              alt="Rafiq, mid-thought"
              style={{ x: driftX, y: driftY }}
              className="w-[60%] max-w-xs drop-shadow-[0_24px_50px_rgba(58,46,38,0.2)] sm:w-[50%] lg:w-[85%]"
              loading="lazy"
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* QUIRKS / KNOWN FOR                                                  */
/* ------------------------------------------------------------------ */
const QUIRKS = [
  "Turning chaos into trackers",
  "Asking the annoying useful question",
  "Shipping before the perfect playbook arrives",
  "Making founders feel slightly less surrounded by fire",
];

export function Quirks() {
  return (
    <section className="relative overflow-hidden bg-brown/[0.06] py-28 sm:py-36">
      <div className="mx-auto w-full max-w-6xl px-6 sm:px-10">
        <Reveal>
          <p className="mb-12 text-sm font-semibold uppercase tracking-[0.2em] text-teal">
            Known for
          </p>
        </Reveal>
        <ul className="divide-y divide-brown/15 border-y border-brown/15">
          {QUIRKS.map((q, i) => (
            <Reveal as="li" key={q} delay={i * 0.06}>
              <div className="group flex items-baseline gap-6 py-6 sm:py-8">
                <span className="font-display text-2xl text-brown/40 sm:text-3xl">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-display text-2xl leading-tight text-ink transition-colors duration-300 group-hover:text-teal sm:text-4xl">
                  {q}
                </span>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* THINKING TEASER                                                     */
/* ------------------------------------------------------------------ */
const POSTS = [
  "Adoption is not the hard part. Uncontrolled adoption is.",
  "Output is a draft, never a decision.",
];

export function Thinking() {
  return (
    <section className="relative mx-auto w-full max-w-6xl px-6 py-24 sm:px-10 sm:py-32">
      <div className="rounded-3xl border border-sage/30 bg-sage/[0.08] p-8 sm:p-12">
        <Reveal>
          <p className="mb-6 text-sm font-semibold uppercase tracking-[0.24em] text-teal">
            I think out loud about this
          </p>
        </Reveal>
        <ul className="space-y-4">
          {POSTS.map((p, i) => (
            <Reveal as="li" key={p} delay={i * 0.06}>
              <p className="font-display text-2xl italic leading-snug text-ink/85 sm:text-3xl">
                &ldquo;{p}&rdquo;
              </p>
            </Reveal>
          ))}
        </ul>
        <Reveal delay={0.12}>
          <a
            href={LINKS.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-8 inline-flex items-center gap-2 text-base font-medium text-teal transition-colors hover:text-ink"
          >
            see more on LinkedIn
            <span className="transition-transform duration-300 group-hover:translate-x-1">&rarr;</span>
          </a>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* CONTACT                                                             */
/* ------------------------------------------------------------------ */
export function Contact() {
  const reduce = useReducedMotion();
  const pointer = useParallaxPointer();
  const driftX = useTransform(pointer.x, [-1, 1], [reduce ? 0 : 8, reduce ? 0 : -8]);

  return (
    <section
      id="contact"
      className="relative overflow-hidden bg-brown/[0.06] py-32 sm:py-44 paper-veil"
    >
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-6 sm:px-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <Reveal>
            <h2 className="font-display text-hero font-medium text-ink">Say hi.</h2>
          </Reveal>
          <Reveal delay={0.06}>
            <p className="mt-6 max-w-xl text-pretty text-xl leading-relaxed text-ink/75">
              If something here resonates, or you have a problem that doesn't fit in a box, reach out.
            </p>
          </Reveal>
          <Reveal delay={0.12}>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <a
                href={LINKS.emailHref}
                className="group inline-flex items-center gap-2 rounded-full bg-teal px-8 py-4 text-base font-medium text-oatmeal shadow-lift transition-colors duration-300 hover:bg-ink"
              >
                {LINKS.email}
                <span className="transition-transform duration-300 group-hover:translate-x-1">
                  &rarr;
                </span>
              </a>
              <a
                href={LINKS.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-brown/30 px-8 py-4 text-base font-medium text-ink transition-colors duration-300 hover:border-teal hover:text-teal"
              >
                LinkedIn
              </a>
            </div>
          </Reveal>
        </div>

        <div className="hidden justify-center lg:flex lg:col-span-4">
          <Reveal delay={0.1}>
            <motion.img
              src={ASSETS.guide}
              alt="Rafiq, gesturing your way"
              style={{ x: driftX }}
              className="w-[80%] drop-shadow-[0_24px_50px_rgba(58,46,38,0.2)]"
              loading="lazy"
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* FOOTER                                                              */
/* ------------------------------------------------------------------ */
export function Footer() {
  return (
    <footer className="border-t border-brown/15 px-6 py-10 sm:px-10">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-4 text-sm text-ink/60 sm:flex-row sm:items-center">
        <span>Rafiq &copy; 2026</span>
        <div className="flex items-center gap-6">
          <a href={LINKS.emailHref} className="transition-colors hover:text-ink">
            {LINKS.email}
          </a>
          <a
            href={LINKS.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-ink"
          >
            LinkedIn
          </a>
        </div>
      </div>
    </footer>
  );
}
