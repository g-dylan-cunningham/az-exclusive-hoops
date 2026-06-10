import Link from "next/link";
import type { ReactNode } from "react";

const steps = [
  { number: 1, label: "Basics", href: "/" },
  { number: 2, label: "Your game", href: "/profile" },
  { number: 3, label: "Next move", href: "/career" },
  { number: 4, label: "Film + goals", href: "/highlights" },
];

export function IntakeStepShell(props: {
  step: number;
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="onboarding-page">
      <header className="onboarding-header">
        <Link className="brand-lockup" href="/">
          <span>EH</span>
          <strong>AZ Exclusive Hoops</strong>
        </Link>
        <p>Player profile</p>
      </header>

      <nav className="onboarding-progress" aria-label="Profile progress">
        {steps.map((item) => (
          <Link
            key={item.number}
            href={item.href}
            className={[
              item.number === props.step ? "active" : "",
              item.number < props.step ? "complete" : "",
            ].join(" ")}
            aria-current={item.number === props.step ? "step" : undefined}
          >
            <span>{item.number < props.step ? "✓" : item.number}</span>
            {item.label}
          </Link>
        ))}
      </nav>

      <section className="onboarding-layout">
        <div className="onboarding-intro">
          <p className="eyebrow">{props.eyebrow}</p>
          <h1>{props.title}</h1>
          <p>{props.description}</p>
        </div>
        <div className="onboarding-form-panel">{props.children}</div>
      </section>
    </main>
  );
}
