import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import Reveal from "./Reveal";
import { WORK } from "../lib/site";

export default function WorkTeasers() {
  const reduce = useReducedMotion();

  return (
    <section id="work" className="relative mx-auto w-full max-w-6xl px-6 py-28 sm:px-10 sm:py-36">
      <Reveal>
        <h2 className="font-display text-section font-medium text-balance text-ink">
          A few things I have researched, built, and shipped.
        </h2>
      </Reveal>

      <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {WORK.map((item, i) => (
          <Reveal key={item.slug} delay={i * 0.08} className="h-full">
            <motion.div
              whileHover={reduce ? undefined : { y: -8 }}
              transition={{ type: "spring", stiffness: 300, damping: 22 }}
              className="h-full"
            >
              <Link
                to={`/work/${item.slug}`}
                className="group flex h-full flex-col justify-between rounded-3xl border border-brown/15 bg-tan/15 p-7 transition-[box-shadow,border-color,background-color] duration-300 hover:border-sage hover:bg-tan/25 hover:shadow-sage focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
              >
                <div>
                  <span className="font-display text-3xl text-brown/50">{item.kicker}</span>
                  <h3 className="mt-4 font-display text-3xl font-medium text-ink">{item.title}</h3>
                  <p className="mt-3 text-pretty leading-relaxed text-ink/70">{item.teaser}</p>
                </div>
                <span className="mt-8 inline-flex items-center gap-2 text-sm font-medium uppercase tracking-[0.14em] text-teal">
                  Open
                  <span className="transition-transform duration-300 group-hover:translate-x-1">
                    &rarr;
                  </span>
                </span>
              </Link>
            </motion.div>
          </Reveal>
        ))}
      </div>

      <Reveal delay={0.1}>
        <div className="mt-10">
          <Link
            to="/about"
            className="group inline-flex items-center gap-2 text-base text-ink/60 underline decoration-brown/30 underline-offset-4 transition-colors hover:text-ink hover:decoration-sage"
          >
            and the rest
            <span className="transition-transform duration-300 group-hover:translate-x-1">&rarr;</span>
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
