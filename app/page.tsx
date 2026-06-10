import Image from "next/image";
import { PlayerIntakeForm } from "./components/PlayerIntakeForm";

export default function Home() {
  return (
    <main className="landing-page">
      <section className="landing-hero">
        <Image
          src="/eh-image.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="landing-hero-image"
        />
        <div className="landing-hero-overlay" />

        <header className="landing-nav">
          <div className="brand-lockup light">
            <span>EH</span>
            <strong>AZ Exclusive Hoops</strong>
          </div>
          <p>Runs. Exposure. Opportunity.</p>
        </header>

        <div className="landing-content">
          <div className="landing-copy">
            <p className="eyebrow">Phoenix basketball network</p>
            <h1>Get in the gym. Get your game seen.</h1>
            <p>
              Build one player profile for exclusive runs, showcases, film
              opportunities, and conversations about your next move.
            </p>
            <div className="landing-signals" aria-label="Player opportunities">
              <span>Competitive runs</span>
              <span>Player placement</span>
              <span>Real connections</span>
            </div>
          </div>

          <PlayerIntakeForm />
        </div>

        <div className="landing-next">
          <span>01</span>
          <p>Start your player profile</p>
        </div>
      </section>

      <section className="landing-proof">
        <p className="eyebrow">Built for players who want more</p>
        <div>
          <h2>Your game deserves more than a lost DM.</h2>
          <p>
            Put your experience, film, availability, and goals in one place so
            coach can evaluate your fit and reach out when the right opportunity
            opens.
          </p>
        </div>
      </section>
    </main>
  );
}
