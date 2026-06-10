import { IntakeStepShell } from "../components/IntakeStepShell";
import { PlayerOnboardingForm } from "../components/PlayerOnboardingForm";

export default function HighlightsPage() {
  return (
    <IntakeStepShell
      step={4}
      eyebrow="Film + goals"
      title="Put your game on screen."
      description="Film answers questions fast. Add what you have now, then tell coach exactly what you want to unlock next."
    >
      <PlayerOnboardingForm step="highlights" />
    </IntakeStepShell>
  );
}
