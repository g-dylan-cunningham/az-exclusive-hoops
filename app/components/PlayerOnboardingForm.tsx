"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { useIntakeDraft } from "./intake-draft";

type Step = "profile" | "career" | "highlights";
type SubmissionState = "idle" | "submitting" | "success" | "error";

const stepRoutes: Record<Exclude<Step, "highlights">, string> = {
  profile: "/career",
  career: "/highlights",
};

export function PlayerOnboardingForm({ step }: { step: Step }) {
  const router = useRouter();
  const { draft, updateDraft, clearDraft } = useIntakeDraft();
  const [state, setState] = useState<SubmissionState>("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (step !== "highlights") {
      router.push(stepRoutes[step]);
      return;
    }

    setState("submitting");
    setMessage("");

    try {
      const response = await fetch("/api/player-intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Submission failed.");
      }

      setState("success");
      setMessage("Profile sent. Coach has your info and can take it from here.");
      clearDraft();
    } catch (error) {
      setState("error");
      setMessage(
        error instanceof Error ? error.message : "Something went wrong. Try again.",
      );
    }
  }

  if (state === "success") {
    return (
      <div className="submission-success">
        <span aria-hidden="true">✓</span>
        <h2>You&apos;re on the board.</h2>
        <p>{message}</p>
        <button type="button" onClick={() => router.push("/")}>
          Back to home
        </button>
      </div>
    );
  }

  return (
    <form className="step-form" onSubmit={handleSubmit}>
      {step === "profile" ? (
        <>
          <div className="form-grid three-column">
            <Field label="Age" value={draft.age} onChange={(age) => updateDraft({ age })} placeholder="21" />
            <Field label="Height" value={draft.height} onChange={(height) => updateDraft({ height })} placeholder={"6'3\""} />
            <Field label="Weight" value={draft.weight} onChange={(weight) => updateDraft({ weight })} placeholder="190 lbs" />
          </div>
          <div className="form-grid">
            <Field label="Primary position" value={draft.position} onChange={(position) => updateDraft({ position })} placeholder="PG, wing, big..." />
            <Field label="Home base" value={draft.location} onChange={(location) => updateDraft({ location })} placeholder="Phoenix, AZ" />
          </div>
          <TextArea
            label="Tell us about your game"
            value={draft.playing_experience}
            onChange={(playing_experience) => updateDraft({ playing_experience })}
            placeholder="Your style, strengths, current team, level of competition, and what separates you."
          />
          <div className="form-grid">
            <Field label="College experience" value={draft.college_experience} onChange={(college_experience) => updateDraft({ college_experience })} placeholder="School, level, seasons" />
            <Field label="Pro experience" value={draft.pro_experience} onChange={(pro_experience) => updateDraft({ pro_experience })} placeholder="Team, league, country" />
          </div>
        </>
      ) : null}

      {step === "career" ? (
        <>
          <div className="choice-section">
            <span className="field-label">Passport status</span>
            <div className="choice-grid">
              {["Passport ready", "In progress", "Need one", "Not sure yet"].map((option) => (
                <Choice
                  key={option}
                  selected={draft.passport_status === option}
                  onClick={() => updateDraft({ passport_status: option })}
                >
                  {option}
                </Choice>
              ))}
            </div>
          </div>
          <div className="choice-section">
            <span className="field-label">How far are you willing to go?</span>
            <div className="choice-grid">
              {["Local only", "Anywhere in the U.S.", "Open to overseas", "Depends on the opportunity"].map((option) => (
                <Choice
                  key={option}
                  selected={draft.willing_to_travel === option}
                  onClick={() => updateDraft({ willing_to_travel: option })}
                >
                  {option}
                </Choice>
              ))}
            </div>
          </div>
          <Field label="Current availability" value={draft.availability} onChange={(availability) => updateDraft({ availability })} placeholder="Ready now, after the season, weekends only..." />
          <TextArea
            label="What opportunity are you chasing?"
            value={draft.career_intentions}
            onChange={(career_intentions) => updateDraft({ career_intentions })}
            placeholder="Overseas placement, better runs, exposure, college looks, film, representation..."
          />
        </>
      ) : null}

      {step === "highlights" ? (
        <>
          <div className="film-placeholder-grid">
            <FilmField
              title="Highlight reel"
              description="Your best 2–5 minutes. YouTube, Hudl, Vimeo, or Drive."
              value={draft.highlight_video_url}
              onChange={(highlight_video_url) => updateDraft({ highlight_video_url })}
            />
            <FilmField
              title="Full game"
              description="Let coach see reads, pace, defense, and how you impact winning."
              value={draft.full_game_film_url}
              onChange={(full_game_film_url) => updateDraft({ full_game_film_url })}
            />
          </div>
          <TextArea
            label="Message the coach"
            value={draft.goals}
            onChange={(goals) => updateDraft({ goals })}
            placeholder="What should coach know about you, and what do you want help with next?"
          />
          <p className="privacy-note">
            Your profile goes directly to AZ Exclusive Hoops and is used to evaluate runs, showcases, and basketball opportunities.
          </p>
        </>
      ) : null}

      <div className="step-actions">
        <button
          className="secondary-action"
          type="button"
          onClick={() => router.back()}
        >
          Back
        </button>
        <button
          className="primary-cta"
          disabled={state === "submitting"}
          type="submit"
        >
          {state === "submitting"
            ? "Sending profile..."
            : step === "highlights"
              ? "Send my profile"
              : "Keep building"}
          {state !== "submitting" ? <span aria-hidden="true">→</span> : null}
        </button>
      </div>
      {message ? <p className="form-error">{message}</p> : null}
    </form>
  );
}

function Field(props: {
  label: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
}) {
  return (
    <label>
      <span>{props.label}</span>
      <input
        value={props.value}
        onChange={(event) => props.onChange(event.target.value)}
        placeholder={props.placeholder}
      />
    </label>
  );
}

function TextArea(props: {
  label: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
}) {
  return (
    <label>
      <span>{props.label}</span>
      <textarea
        value={props.value}
        onChange={(event) => props.onChange(event.target.value)}
        placeholder={props.placeholder}
      />
    </label>
  );
}

function Choice(props: {
  selected: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      className={props.selected ? "choice-button selected" : "choice-button"}
      type="button"
      aria-pressed={props.selected}
      onClick={props.onClick}
    >
      <span className="choice-mark" aria-hidden="true">
        {props.selected ? "✓" : ""}
      </span>
      {props.children}
    </button>
  );
}

function FilmField(props: {
  title: string;
  description: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="film-field">
      <span className="film-icon" aria-hidden="true">▶</span>
      <strong>{props.title}</strong>
      <small>{props.description}</small>
      <input
        type="url"
        value={props.value}
        onChange={(event) => props.onChange(event.target.value)}
        placeholder="Paste a video link"
      />
    </label>
  );
}
