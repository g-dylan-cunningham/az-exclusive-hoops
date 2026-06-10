import type { EventRecord, EventStep, Note, Player, Snapshot } from "./types";

export const emptySnapshot: Snapshot = {
  players: [],
  events: [],
  eventPlayers: [],
  teams: [],
  notes: [],
};

export const emptyPlayer: Player = {
  name: "",
  instagram_handle: "",
  facebook_handle: "",
  email: "",
  phone: "",
  location: "",
  height: "",
  position: "",
  playing_experience: "",
  passport_status: "",
  willing_to_travel: "",
  career_intentions: "",
  highlight_video_url: "",
  goals: "",
  status: "New",
  tags: "",
  priority: "",
};

export const emptyEvent: EventRecord = {
  type: "run",
  format: "team_game",
  title: "",
  date: "",
  start_time: "",
  end_time: "",
  location: "",
  capacity: "",
  target_player_count: "20",
  team_count: "2",
  roster_size: "10",
  marketing_status: "Draft",
  invite_message:
    "AZ Exclusive Hoops is putting together {{event_title}} on {{event_datetime}} at {{event_location}}. Reply CONFIRMED if you want a spot. Bring dark and light gear.",
  public_signup_url: "",
  status: "Planned",
  notes: "",
};

export const emptyNote: Note = {
  player_id: "",
  event_id: "",
  note_type: "coach_note",
  body: "",
  created_by: "coach",
};

export const steps: Array<{ id: EventStep; label: string }> = [
  { id: "pick", label: "Pick Players" },
  { id: "send", label: "Send Invites" },
  { id: "replies", label: "Track Status" },
  { id: "teams", label: "Build Teams" },
  { id: "finalize", label: "Finalize" },
];

export const adminSessionKey = "azExclusiveHoopsAdminSession";
export const adminSessionHours = 12;
