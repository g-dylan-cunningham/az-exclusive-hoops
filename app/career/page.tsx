import { IntakeStepShell } from "../components/IntakeStepShell";
import { PlayerOnboardingForm } from "../components/PlayerOnboardingForm";

export default function CareerPage() {
  return (
    <IntakeStepShell
      step={3}
      eyebrow="Your next move"
      title="How serious are you about the next level?"
      description="Opportunities move fast. Let coach know where you can go, when you can move, and what kind of basketball future you are working toward."
    >
      <PlayerOnboardingForm step="career" />
    </IntakeStepShell>
  );
}
