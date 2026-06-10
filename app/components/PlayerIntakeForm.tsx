"use client";

import { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useIntakeDraft } from "./intake-draft";

export function PlayerIntakeForm() {
  const router = useRouter();
  const { draft, updateDraft } = useIntakeDraft();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push("/profile");
  }

  return (
    <form className="landing-signup" onSubmit={handleSubmit}>
      <div className="signup-heading">
        <p className="eyebrow">Build your player profile</p>
        <h2>Start with the basics.</h2>
        <p>Two required fields. The rest takes about three minutes.</p>
      </div>

      <div className="signup-fields">
        <label>
          <span>Full name</span>
          <input
            required
            autoComplete="name"
            value={draft.name}
            onChange={(event) => updateDraft({ name: event.target.value })}
            placeholder="Your name"
          />
        </label>
        <label>
          <span>Email</span>
          <input
            required
            type="email"
            autoComplete="email"
            value={draft.email}
            onChange={(event) => updateDraft({ email: event.target.value })}
            placeholder="you@example.com"
          />
        </label>
        <label>
          <span>Instagram <small>Optional</small></span>
          <input
            value={draft.instagram_handle}
            onChange={(event) =>
              updateDraft({ instagram_handle: event.target.value })
            }
            placeholder="@yourhandle"
          />
        </label>
        <label>
          <span>Facebook <small>Optional</small></span>
          <input
            value={draft.facebook_handle}
            onChange={(event) =>
              updateDraft({ facebook_handle: event.target.value })
            }
            placeholder="Profile name or link"
          />
        </label>
      </div>

      <button className="primary-cta" type="submit">
        Start my profile
        <span aria-hidden="true">→</span>
      </button>
    </form>
  );
}
