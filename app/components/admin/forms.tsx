import type { FormEvent } from "react";
import type { EventRecord, Note, Player } from "./types";
import { Field, FormTitle, Select, SubmitRow, TextArea } from "./shared";

export function PlayerForm(props: {
  form: Player;
  onChange: (form: Player) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onReset: () => void;
  onDelete?: () => void;
  isSubmitting?: boolean;
  isDeleting?: boolean;
}) {
  const { form, onChange } = props;
  return (
    <form className="admin-form" onSubmit={props.onSubmit}>
      <FormTitle title={form.player_id ? "Edit player" : "Add player"} onReset={props.onReset} />
      <Field label="Name" value={form.name} onChange={(name) => onChange({ ...form, name })} required />
      <Field label="Instagram" value={form.instagram_handle} onChange={(instagram_handle) => onChange({ ...form, instagram_handle })} required />
      <div className="field-grid compact">
        <Field label="Email" value={form.email} onChange={(email) => onChange({ ...form, email })} />
        <Field label="Phone" value={form.phone} onChange={(phone) => onChange({ ...form, phone })} />
        <Field label="Position" value={form.position} onChange={(position) => onChange({ ...form, position })} />
        <Select label="Status" value={form.status} options={["New", "Contacted", "Invited", "Active", "Placed", "Not a fit"]} onChange={(status) => onChange({ ...form, status })} />
        <Field label="Location" value={form.location} onChange={(location) => onChange({ ...form, location })} />
        <Field label="Height" value={form.height} onChange={(height) => onChange({ ...form, height })} />
        <Field label="Tags" value={form.tags} onChange={(tags) => onChange({ ...form, tags })} />
        <Field label="Priority" value={form.priority} onChange={(priority) => onChange({ ...form, priority })} />
      </div>
      <TextArea label="Goals" value={form.goals} onChange={(goals) => onChange({ ...form, goals })} />
      <TextArea label="Playing experience" value={form.playing_experience} onChange={(playing_experience) => onChange({ ...form, playing_experience })} />
      <SubmitRow
        label="Save player"
        onDelete={props.onDelete}
        isSubmitting={props.isSubmitting}
        isDeleting={props.isDeleting}
      />
    </form>
  );
}

export function EventForm(props: {
  form: EventRecord;
  onChange: (form: EventRecord) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onReset: () => void;
  onDelete?: () => void;
  isSubmitting?: boolean;
  isDeleting?: boolean;
}) {
  const { form, onChange } = props;
  return (
    <form className="admin-form compact-form" onSubmit={props.onSubmit}>
      <FormTitle title={form.event_id ? "Edit event" : "Create event"} onReset={props.onReset} />
      <Field label="Title" value={form.title} onChange={(title) => onChange({ ...form, title })} required />
      <div className="field-grid compact">
        <Select label="Type" value={form.type} options={["run", "game", "showcase", "tournament", "practice"]} onChange={(type) => onChange({ ...form, type })} />
        <Select label="Format" value={form.format} options={["team_game", "open_run", "showcase", "mini_tournament"]} onChange={(format) => onChange({ ...form, format })} />
        <Field label="Date" type="date" value={form.date} onChange={(date) => onChange({ ...form, date })} required />
        <Field label="Start" type="time" value={form.start_time} onChange={(start_time) => onChange({ ...form, start_time })} />
        <Field label="Location" value={form.location} onChange={(location) => onChange({ ...form, location })} />
        <Field label="Target" value={form.target_player_count} onChange={(target_player_count) => onChange({ ...form, target_player_count })} />
        <Field label="Teams" value={form.team_count} onChange={(team_count) => onChange({ ...form, team_count })} />
        <Field label="Roster size" value={form.roster_size} onChange={(roster_size) => onChange({ ...form, roster_size })} />
      </div>
      <TextArea label="Invite message" value={form.invite_message} onChange={(invite_message) => onChange({ ...form, invite_message })} />
      <SubmitRow
        label="Save event"
        onDelete={props.onDelete}
        isSubmitting={props.isSubmitting}
        isDeleting={props.isDeleting}
      />
    </form>
  );
}

export function NoteForm(props: {
  form: Note;
  players: Player[];
  events: EventRecord[];
  onChange: (form: Note) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onReset: () => void;
  isSubmitting?: boolean;
}) {
  const { form, onChange } = props;
  return (
    <form className="admin-form" onSubmit={props.onSubmit}>
      <FormTitle title="Add note" onReset={props.onReset} />
      <Select label="Player" value={form.player_id} options={["", ...props.players.map((player) => player.player_id || "")]} optionLabels={Object.fromEntries(props.players.map((player) => [player.player_id, player.name || player.player_id]))} onChange={(player_id) => onChange({ ...form, player_id })} />
      <Select label="Event" value={form.event_id} options={["", ...props.events.map((event) => event.event_id || "")]} optionLabels={Object.fromEntries(props.events.map((event) => [event.event_id, event.title || event.event_id]))} onChange={(event_id) => onChange({ ...form, event_id })} />
      <Field label="Type" value={form.note_type} onChange={(note_type) => onChange({ ...form, note_type })} />
      <TextArea label="Body" value={form.body} onChange={(body) => onChange({ ...form, body })} required />
      <SubmitRow label="Save note" isSubmitting={props.isSubmitting} />
    </form>
  );
}
