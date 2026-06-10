import type { EventRecord } from "./types";

export function formatHandle(handle?: string) {
  return handle ? `@${handle.replace(/^@+/, "")}` : "";
}

export function renderInviteMessage(event: EventRecord) {
  return (event.invite_message || "")
    .replaceAll("{{event_title}}", event.title || "this run")
    .replaceAll("{{event_date}}", formatEventDateTime(event))
    .replaceAll("{{event_datetime}}", formatEventDateTime(event))
    .replaceAll("{{event_location}}", event.location || "the gym");
}

function formatEventDateTime(event: EventRecord) {
  const value = event.date || "";
  const hasTimeInDate = value.includes("T");
  const date = value
    ? new Date(hasTimeInDate ? value : `${value}T${event.start_time || "00:00"}:00`)
    : null;

  if (!date || Number.isNaN(date.getTime())) {
    return "the event date";
  }

  const dateText = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Phoenix",
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);

  if (!hasTimeInDate && !event.start_time) {
    return `${dateText} MST`;
  }

  const timeText = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Phoenix",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);

  return `${dateText} at ${timeText} MST`;
}
