import OverlayShell from "./OverlayShell";
import { Hook, Body } from "./bits";
import Reveal from "../components/Reveal";
import { ASSETS, LINKS } from "../lib/site";

const CREDENTIALS = [
  "Anthropic, AI Fluency: Framework & Foundations",
  "Anthropic, AI Capabilities & Limitations",
  "Google AI Professional Certificate",
  "PMP (in progress), Project Management Institute",
];

export default function About() {
  return (
    <OverlayShell label="About">
      <div className="space-y-10">
        <Hook>The longer version, for the curious.</Hook>

        <Body>
          I'm Rafiq. A project manager built for unclear problems. Give me ambiguity, moving parts,
          impatient stakeholders, and a deadline that arrived before the plan did. I'll find the
          shape, build the system, and ship. Most of my work lives in the gap between a good idea and
          a thing that actually runs.
        </Body>

        {/* The real me */}
        <Reveal mode="mount">
          <figure className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <img
              src={ASSETS.photo}
              alt="Rafiq, the real one"
              className="h-32 w-32 flex-none rounded-2xl object-cover shadow-lift sm:h-40 sm:w-40"
              loading="lazy"
            />
            <figcaption className="font-display text-xl italic text-brown/80">
              And the real me, for the record.
            </figcaption>
          </figure>
        </Reveal>

        {/* Credibility strip */}
        <div>
          <Reveal mode="mount">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-teal">
              Credentials
            </p>
          </Reveal>
          <ul className="grid gap-3 sm:grid-cols-2">
            {CREDENTIALS.map((c, i) => (
              <Reveal as="li" mode="mount" key={c} delay={i * 0.05}>
                <div className="h-full rounded-xl border border-brown/15 bg-tan/15 px-5 py-4 text-ink/85">
                  {c}
                </div>
              </Reveal>
            ))}
          </ul>
        </div>

        <Reveal mode="mount">
          <p className="text-pretty text-lg leading-relaxed text-ink/80">
            I also built{" "}
            <a
              href={LINKS.clarityCircuit}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-teal underline decoration-sage/50 underline-offset-4 transition-colors hover:text-ink"
            >
              Clarity Circuit
            </a>
            , an educational site that earned 40+ first-page Google rankings on organic SEO alone.
          </p>
        </Reveal>

        <Reveal mode="mount">
          <a
            href={LINKS.cv}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2 rounded-full border border-brown/30 px-7 py-3.5 text-base font-medium text-ink transition-colors duration-300 hover:border-teal hover:bg-teal hover:text-oatmeal"
          >
            Download CV
            <span className="transition-transform duration-300 group-hover:translate-y-0.5">
              &darr;
            </span>
          </a>
        </Reveal>
      </div>
    </OverlayShell>
  );
}
