export type Player = {
  player_id?: string;
  name?: string;
  email?: string;
  phone?: string;
  instagram_handle?: string;
  facebook_handle?: string;
  location?: string;
  height?: string;
  position?: string;
  playing_experience?: string;
  passport_status?: string;
  willing_to_travel?: string;
  career_intentions?: string;
  highlight_video_url?: string;
  goals?: string;
  status?: string;
  tags?: string;
  priority?: string;
};

export type EventRecord = {
  event_id?: string;
  type?: string;
  format?: string;
  title?: string;
  date?: string;
  start_time?: string;
  end_time?: string;
  location?: string;
  capacity?: string;
  target_player_count?: string;
  team_count?: string;
  roster_size?: string;
  marketing_status?: string;
  invite_message?: string;
  public_signup_url?: string;
  status?: string;
  notes?: string;
};

export type EventPlayer = {
  event_player_id?: string;
  event_id?: string;
  player_id?: string;
  invite_status?: string;
  invite_channel?: string;
  invited_at?: string;
  response_status?: string;
  response_source?: string;
  responded_at?: string;
  paid_status?: string;
  attendance_status?: string;
  team_id?: string;
  roster_status?: string;
  jersey_number?: string;
  notes?: string;
};

export type Team = {
  team_id?: string;
  event_id?: string;
  name?: string;
  color?: string;
  coach_name?: string;
  notes?: string;
};

export type Note = {
  note_id?: string;
  player_id?: string;
  event_id?: string;
  note_type?: string;
  body?: string;
  created_by?: string;
};

export type Snapshot = {
  players: Player[];
  events: EventRecord[];
  eventPlayers: EventPlayer[];
  teams: Team[];
  notes: Note[];
};

export type Tab = "players" | "events" | "roster" | "notes";
export type EventStep = "pick" | "send" | "replies" | "teams" | "finalize";
