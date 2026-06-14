import OverlayShell from "./OverlayShell";
import { Hook, Body, Learned } from "./bits";

export default function Campaigns() {
  return (
    <OverlayShell label="The campaigns">
      <div className="space-y-10">
        <Hook>Before AI systems, there was campaign chaos. Same muscle, different battlefield.</Hook>

        <Body>
          In campaign work, I helped execute at serious scale without depending on ad spend. The work
          reached 7 crore people organically. A 1M-download app was relaunched. A campaign song
          became the most-watched campaign song of its kind. Volunteer networks were built from
          scratch. The work was rated A, in the top 1 to 3%. This was not neat work. It involved
          speed, persuasion, coordination, ambiguity, and constant pressure. The kind of work where
          the plan changes, people move, stakes rise, and execution decides whether the idea survives
          contact with reality.
        </Body>

        <Learned>
          Scale is not magic. It is coordination under pressure. If you can move people, systems,
          content, and timelines when everything is live, you can execute in almost any messy
          environment.
        </Learned>
      </div>
    </OverlayShell>
  );
}
