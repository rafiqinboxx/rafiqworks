import OverlayShell from "./OverlayShell";
import { Hook, Body, Learned, Note, CtaLink } from "./bits";
import Reveal from "../components/Reveal";
import { LINKS } from "../lib/site";

const IDEAS = [
  "Orchestrate, don't consolidate",
  "Output is a draft, never a decision",
  "Train for judgment before tools",
  "Data is the asset, AI is the renderer",
  "The cost is real and hidden",
  "Adoption fails on trust, not capability",
  "Govern from day one",
];

export default function Blueprint() {
  return (
    <OverlayShell label="The Blueprint">
      <div className="space-y-10">
        <Hook>A 54-page framework for using AI without losing judgment.</Hook>

        <Body>
          I built a vendor-neutral AI Blueprint for healthcare, synthesized from public research and
          designed as a practical operating framework. The goal was not to chase tools. It was to
          clarify how AI should be used responsibly in a high-context, high-trust environment.
        </Body>

        <div>
          <Reveal mode="mount">
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.18em] text-teal">
              Seven ideas
            </p>
          </Reveal>
          <ol className="space-y-3">
            {IDEAS.map((idea, i) => (
              <Reveal as="li" mode="mount" key={idea} delay={i * 0.05}>
                <div className="flex items-baseline gap-4 rounded-xl border border-brown/15 bg-tan/15 px-5 py-4 transition-colors duration-300 hover:border-sage/50">
                  <span className="font-display text-2xl leading-none text-brown/70">{i + 1}</span>
                  <span className="text-lg text-ink/85">{idea}</span>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>

        <Note>
          This is not based on internal data. It is a public-research-based framework built to help
          leaders think clearly about adoption, governance, training, trust, and cost before they
          scale AI usage.
        </Note>

        <Learned>
          AI strategy gets weak when it starts with tools. It gets useful when it starts with
          judgment, data, trust, and operating discipline.
        </Learned>

        <CtaLink href={LINKS.blueprintPdf}>Read the full 54-page framework</CtaLink>
      </div>
    </OverlayShell>
  );
}
