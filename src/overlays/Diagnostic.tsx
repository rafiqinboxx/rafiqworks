import OverlayShell from "./OverlayShell";
import { Hook, Body, Learned } from "./bits";

export default function Diagnostic() {
  return (
    <OverlayShell label="The diagnostic">
      <div className="space-y-10">
        <Hook>
          AI adoption was already happening. The real question was whether it was happening safely.
        </Hook>

        <Body>
          In healthcare, I ran a diagnostic across 4 teams to understand how people were actually
          using AI at work. The survey received 149 responses, a 53% response rate. The signal was
          clear: AI was not a future topic anymore. Around 97% of respondents had already adopted it,
          daily use was common, and teams were working across 8+ fragmented tools. The risk was not
          just tool usage. Sensitive data was being entered into free tools. Some AI-generated output
          was reaching clients without proper review. People were moving fast, but the system around
          them had not caught up. The work led to a practical governance roadmap: data-classification
          policy, output-review policy, tool consolidation, and verification-first training now
          rolling out to 250+ people.
        </Body>

        <Learned>
          Adoption is not the hard part. Uncontrolled adoption is. The real work is turning scattered
          usage into a system people can trust.
        </Learned>
      </div>
    </OverlayShell>
  );
}
