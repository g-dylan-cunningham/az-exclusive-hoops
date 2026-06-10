# Google Sheets CRM Schema

The MVP uses one Google Spreadsheet as the lightweight database. Each tab is treated like a table, and Apps Script reads/writes by column header name.

Run `setupWorkbook()` in Apps Script once after pasting `apps-script/Code.gs`. It will create missing tabs, write header rows, freeze the first row, and seed starter message templates.

## ID Strategy

The preferred production flow is:

1. Next.js generates IDs before POSTing to Apps Script, using `crypto.randomUUID()` or an equivalent UUID library.
2. Apps Script accepts those IDs.
3. Apps Script generates fallback IDs with `Utilities.getUuid()` if an ID is missing.

This keeps the browser/server app in control while still making manual Apps Script tests work.

ID prefixes:

- `player_`
- `event_`
- `event_player_`
- `team_`
- `note_`
- `template_`
- `submission_`
- `report_`

## Sheets

### Players

One row per player.

| Column | Notes |
| --- | --- |
| `player_id` | Primary ID. |
| `name` | Required for intake. |
| `email` | Required contact method for intake. |
| `phone` | Optional contact method. |
| `instagram_handle` | Optional social profile. Store without `@`. |
| `facebook_handle` | Optional Facebook profile name or URL. |
| `location` | City/state or region. |
| `date_of_birth` | Optional; use if age needs verification. |
| `age` | Optional intake field. |
| `height` | Free text for MVP, e.g. `6'2`. |
| `weight` | Free text for MVP. |
| `position` | Free text or comma-separated positions. |
| `playing_experience` | General background. |
| `college_experience` | School/level details. |
| `pro_experience` | Pro/minor league/international details. |
| `passport_status` | Example: `Has passport`, `Needs passport`, `Unknown`. |
| `willing_to_travel` | Example: `Yes`, `No`, `Depends`. |
| `career_intentions` | The level, placement, exposure, or opportunity the player is pursuing. |
| `highlight_video_url` | Link to highlights. |
| `full_game_film_url` | Link to full game film. |
| `availability` | Schedule notes. |
| `goals` | Player goals. |
| `status` | Suggested values: `New`, `Contacted`, `Invited`, `Active`, `Placed`, `Not a fit`. |
| `tags` | Comma-separated tags, e.g. `PG, Shooter, Passport ready`. |
| `priority` | Optional coach-defined priority/fit score. |
| `source` | Example: `intake_form`, `instagram_dm`, `script_test`. |
| `last_contacted_at` | Admin-managed. |
| `created_at` | Timestamp. |
| `updated_at` | Timestamp. |

### Events

One row per run, game, showcase, camp, or tournament.

| Column | Notes |
| --- | --- |
| `event_id` | Primary ID. |
| `type` | Suggested values: `run`, `game`, `showcase`, `tournament`, `practice`. |
| `format` | Suggested values: `team_game`, `open_run`, `showcase`, `mini_tournament`. |
| `title` | Human-readable event name. |
| `date` | Event date. |
| `start_time` | Optional. |
| `end_time` | Optional. |
| `location` | Gym/location. |
| `capacity` | Optional roster cap. |
| `target_player_count` | Goal for confirmed players. |
| `team_count` | Number of teams to create. |
| `roster_size` | Target players per team. |
| `marketing_status` | Suggested values: `Draft`, `Ready`, `Sent`, `Closed`. |
| `invite_message` | Manual DM/email invite copy with placeholders like `{{event_title}}`, `{{event_datetime}}`, `{{event_date}}`, and `{{event_location}}`. Dates/times display in Arizona time in the admin UI. |
| `public_signup_url` | Optional future public signup link. |
| `status` | Suggested values: `Planned`, `Open`, `Full`, `Completed`, `Canceled`. |
| `notes` | Internal event notes. |
| `created_at` | Timestamp. |
| `updated_at` | Timestamp. |

### EventPlayers

Join tab connecting players to events.

| Column | Notes |
| --- | --- |
| `event_player_id` | Primary ID for this invitation/attendance row. |
| `event_id` | Links to `Events.event_id`. |
| `player_id` | Links to `Players.player_id`. |
| `invite_status` | Suggested values: `Queued`, `Sent`, `Followed up`, `Removed`. |
| `invite_channel` | Suggested values: `instagram_dm`, `email`, `sms`, `manual`. |
| `invited_at` | Timestamp when invite was marked sent. |
| `response_status` | Suggested values: `No reply`, `Declined`, `Maybe`, `Confirmed`. Default: `No reply`. |
| `response_source` | Where the response came from, e.g. `instagram_dm`. |
| `responded_at` | Timestamp when response was recorded. |
| `paid_status` | Suggested values: `Not paid`, `Paid`. Default: `Not paid`. |
| `attendance_status` | Suggested values: `Pending`, `Attended`, `No-show`, `Canceled`. |
| `team_id` | Optional link to `Teams.team_id`. |
| `roster_status` | Suggested values: `Unassigned`, `Assigned`. |
| `jersey_number` | Optional. |
| `notes` | Event-specific player notes. |
| `created_at` | Timestamp. |
| `updated_at` | Timestamp. |

### Teams

Optional teams inside an event.

| Column | Notes |
| --- | --- |
| `team_id` | Primary ID. |
| `event_id` | Links to `Events.event_id`. |
| `name` | Team name. |
| `color` | Optional. |
| `coach_name` | Optional. |
| `notes` | Optional. |
| `created_at` | Timestamp. |
| `updated_at` | Timestamp. |

### Notes

Meaningful notes only. Avoid turning this into a high-volume audit log.

| Column | Notes |
| --- | --- |
| `note_id` | Primary ID. |
| `player_id` | Optional link to `Players.player_id`. |
| `event_id` | Optional link to `Events.event_id`. |
| `note_type` | Example: `intake`, `follow_up`, `evaluation`, `coach_note`. |
| `body` | Note text. |
| `created_by` | Example: `coach`, `system`. |
| `created_at` | Timestamp. |

### MessageTemplates

Manual DM/email templates for the coach.

| Column | Notes |
| --- | --- |
| `template_id` | Primary ID. |
| `name` | Template name. |
| `channel` | Example: `instagram_dm`, `sms`, `email`. |
| `use_case` | Example: `new_player_interest`, `event_invite`. |
| `body` | Template content. |
| `active` | `TRUE` or `FALSE`. |
| `created_at` | Timestamp. |
| `updated_at` | Timestamp. |

### RawSubmissions

Debug/archive tab for intake payloads.

| Column | Notes |
| --- | --- |
| `submission_id` | Primary ID. |
| `player_id` | Links to normalized player row. |
| `source` | Example: `intake_form`. |
| `payload_json` | Original POST body as JSON. |
| `received_at` | Timestamp. |

### GeneratedReports

Tracks generated Docs, PDFs, or report links.

| Column | Notes |
| --- | --- |
| `report_id` | Primary ID. |
| `report_type` | Example: `event_roster`, `agent_packet`, `player_profile`. |
| `related_event_id` | Optional event link. |
| `related_player_id` | Optional player link. |
| `title` | Report title. |
| `url` | Google Doc/PDF/Drive URL. |
| `created_at` | Timestamp. |

## Programmatic Setup

Yes, Apps Script can generate the sheet structure programmatically. The included `setupWorkbook()` function:

- creates any missing tabs by name
- writes the expected header row
- preserves extra existing columns by appending them after known columns
- freezes and formats the header row
- seeds starter DM templates

It intentionally does not delete tabs, delete columns, or reorder unknown custom columns.

## Initial Web App Actions

POST payloads can use an `action` field.

| Action | Purpose |
| --- | --- |
| `submit_player_intake` | Default action. Writes to `RawSubmissions` and `Players`. |
| `create_event` | Creates a row in `Events`. |
| `invite_player_to_event` | Creates a row in `EventPlayers`. |
| `admin_snapshot` | Returns players, events, event players, teams, and notes for the admin UI. |
| `upsert_player` / `delete_player` | Creates, updates, or deletes player rows. |
| `upsert_event` / `delete_event` | Creates, updates, or deletes event rows. |
| `upsert_team` / `delete_team` | Creates, updates, or deletes teams. |
| `upsert_event_player` / `delete_event_player` | Creates, updates, or deletes event invite/roster rows. |
| `upsert_note` / `delete_note` | Creates, updates, or deletes notes. |

GET with `?action=schema` returns the sheet schema as JSON.

After updating Apps Script with new columns, run `setupWorkbook()` again. It will add missing headers while preserving existing data.

## Mock Data

The Apps Script includes `seedMockData()` for local demo/testing.

Run order from the Apps Script editor:

1. `setupWorkbook()`
2. `seedMockData()`

The seed creates:

- 12 realistic player records
- 1 showcase event
- 2 teams
- 10 event invite/response rows
- 3 notes

It skips automatically if it finds players with `source` set to `mock_seed`, so it is safe to run once without duplicating the demo dataset.
