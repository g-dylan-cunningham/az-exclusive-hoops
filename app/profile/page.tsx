import { IntakeStepShell } from "../components/IntakeStepShell";
import { PlayerOnboardingForm } from "../components/PlayerOnboardingForm";

export default function ProfilePage() {
  return (
    <IntakeStepShell
      step={2}
      eyebrow="Your game"
      title="Show us how you hoop."
      description="Build a quick snapshot of the player you are right now. Give coach enough context to understand your level, your role, and what you bring to a run."
    >
      <PlayerOnboardingForm step="profile" />
    </IntakeStepShell>
  );
}
