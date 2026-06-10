import type { EventPlayer, EventRecord, EventStep, Player, Team } from "./types";
import { steps } from "./constants";
import { CheckItem, Metric, Spinner, TextBlock } from "./shared";
import { formatHandle, renderInviteMessage } from "./utils";

export function EventSummary(props: {
  event: EventRecord;
  invited: number;
  confirmed: number;
  need: number;
  unassigned: number;
  teams: number;
}) {
  const next =
    props.invited === 0
      ? "Next: pick players to invite."
      : props.confirmed < Number(props.event.target_player_count || 0)
        ? `Next: need ${props.need} more confirmed player${props.need === 1 ? "" : "s"}.`
        : props.unassigned > 0
          ? `Next: assign ${props.unassigned} confirmed player${props.unassigned === 1 ? "" : "s"} to teams.`
          : "Next: review and finalize the event.";

  return (
    <section className="readiness-panel">
      <div>
        <p className="eyebrow">Event command center</p>
        <h2>{props.event.title}</h2>
        <p>
          {[props.event.date, props.event.location, props.event.type]
            .filter(Boolean)
            .join(" | ")}
        </p>
      </div>
      <div className="next-action">{next}</div>
      <div className="summary-strip">
        <Metric label="Target" value={Number(props.event.target_player_count || 0)} />
        <Metric label="Invited" value={props.invited} />
        <Metric label="Confirmed" value={props.confirmed} />
        <Metric label="Teams" value={props.teams} />
      </div>
    </section>
  );
}

export function ProgressTracker(props: {
  activeStep: EventStep;
  onChange: (step: EventStep) => void;
  eventRows: EventPlayer[];
  confirmedRows: EventPlayer[];
  teams: Team[];
  event: EventRecord;
}) {
  const target = Number(props.event.target_player_count || 0);
  const complete: Record<EventStep, boolean> = {
    pick: props.eventRows.length > 0,
    send: props.eventRows.some((row) => row.invite_status === "Sent"),
    replies: props.confirmedRows.length > 0,
    teams: props.teams.length > 0 && props.confirmedRows.every((row) => row.team_id),
    finalize: props.event.status === "Finalized" || props.confirmedRows.length >= target,
  };

  return (
    <nav className="progress-tracker" aria-label="Event setup steps">
      {steps.map((step, index) => (
        <button
          key={step.id}
          type="button"
          className={[
            props.activeStep === step.id ? "active" : "",
            complete[step.id] ? "done" : "",
          ].join(" ")}
          onClick={() => props.onChange(step.id)}
        >
          <span>{index + 1}</span>
          {step.label}
        </button>
      ))}
    </nav>
  );
}

export function PickPlayersStep(props: {
  players: Player[];
  selectedInvitees: string[];
  playerQuery: string;
  isAdding: boolean;
  onQueryChange: (query: string) => void;
  onToggle: (playerId?: string) => void;
  onToggleAll: (checked: boolean, playerIds: string[]) => void;
  onAdd: () => void;
}) {
  const playerIds = props.players
    .map((player) => player.player_id)
    .filter((playerId): playerId is string => Boolean(playerId));
  const allSelected =
    playerIds.length > 0 &&
    playerIds.every((playerId) => props.selectedInvitees.includes(playerId));

  return (
    <section className="workflow-panel">
      <div className="list-header">
        <div>
          <h2>Pick players</h2>
          <p>Select players, then add them to this event invite list.</p>
        </div>
        <input
          value={props.playerQuery}
          onChange={(event) => props.onQueryChange(event.target.value)}
          placeholder="Search name, position, tags"
        />
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th className="select-all-cell">
                <label>
                  <input
                    type="checkbox"
                    checked={allSelected}
                    disabled={playerIds.length === 0}
                    onChange={(event) =>
                      props.onToggleAll(event.target.checked, playerIds)
                    }
                  />
                  <span>Select all</span>
                </label>
              </th>
              <th>Name</th>
              <th>IG</th>
              <th>Position</th>
              <th>Tags</th>
            </tr>
          </thead>
          <tbody>
            {props.players.map((player) => (
              <tr key={player.player_id}>
                <td>
                  <input
                    type="checkbox"
                    checked={props.selectedInvitees.includes(player.player_id || "")}
                    onChange={() => props.onToggle(player.player_id)}
                  />
                </td>
                <td>{player.name}</td>
                <td>{formatHandle(player.instagram_handle)}</td>
                <td>{player.position}</td>
                <td>{player.tags}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="submit-row">
        <button
          type="button"
          disabled={props.selectedInvitees.length === 0 || props.isAdding}
          onClick={props.onAdd}
        >
          {props.isAdding ? <Spinner /> : null}
          <span>Add {props.selectedInvitees.length} to invite list</span>
        </button>
      </div>
    </section>
  );
}

export function SendInvitesStep(props: {
  event: EventRecord;
  rows: EventPlayer[];
  playersById: Record<string, Player>;
  onMarkSent: () => void;
  onUpdate: (row: EventPlayer, updates: Partial<EventPlayer>, actionKey: string) => void;
  busyActionKeys: ReadonlySet<string>;
}) {
  const handles = props.rows
    .map((row) => props.playersById[row.player_id || ""]?.instagram_handle)
    .filter(Boolean)
    .map(formatHandle)
    .join(" ");
  const emails = props.rows
    .map((row) => props.playersById[row.player_id || ""]?.email)
    .filter(Boolean)
    .join(", ");

  return (
    <section className="workflow-panel">
      <div className="list-header">
        <div>
          <h2>Send invites</h2>
          <p>Mark how each invite was sent so follow-up stays organized.</p>
        </div>
        <button
          type="button"
          onClick={props.onMarkSent}
          disabled={props.busyActionKeys.has("mark-invites-sent")}
        >
          {props.busyActionKeys.has("mark-invites-sent") ? <Spinner /> : null}
          <span>Mark invites sent</span>
        </button>
      </div>
      <TextBlock title="Invite message" value={renderInviteMessage(props.event)} />
      <div className="send-list">
        {props.rows.map((row) => {
          const player = props.playersById[row.player_id || ""];
          const selectedChannels = parseInviteChannels(row.invite_channel);
          const isNotSent = row.invite_status !== "Sent" || selectedChannels.length === 0;
          const methods = [
            { label: "Instagram", channel: "instagram_dm" },
            { label: "Email", channel: "email" },
            { label: "Text", channel: "sms" },
            { label: "Other", channel: "manual" },
          ];
          const notSentKey = `send-${row.event_player_id}-not-sent`;

          return (
            <div className="send-row" key={row.event_player_id}>
              <div>
                <strong>{player?.name || row.player_id}</strong>
                <span>
                  {[formatHandle(player?.instagram_handle), player?.email, player?.phone]
                    .filter(Boolean)
                    .join(" | ")}
                </span>
              </div>
              <button
                type="button"
                className={isNotSent ? "active" : ""}
                disabled={props.busyActionKeys.has(notSentKey)}
                onClick={() =>
                  props.onUpdate(
                    row,
                    {
                      invite_status: "Queued",
                      invite_channel: "",
                      invited_at: "",
                    },
                    notSentKey,
                  )
                }
              >
                {props.busyActionKeys.has(notSentKey) ? <Spinner /> : null}
                <span>Not sent</span>
              </button>
              {methods.map((option) => {
                const actionKey = `send-${row.event_player_id}-${option.channel}`;

                return (
                  <button
                    key={option.label}
                    type="button"
                    className={selectedChannels.includes(option.channel) ? "active" : ""}
                    disabled={props.busyActionKeys.has(actionKey)}
                    onClick={() => {
                      const nextChannels = toggleInviteChannel(
                        selectedChannels,
                        option.channel,
                      );

                      props.onUpdate(
                        row,
                        {
                          invite_status: nextChannels.length > 0 ? "Sent" : "Queued",
                          invite_channel: nextChannels.join(","),
                          invited_at:
                            nextChannels.length > 0
                              ? row.invited_at || new Date().toISOString()
                              : "",
                        },
                        actionKey,
                      );
                    }}
                  >
                    {props.busyActionKeys.has(actionKey) ? <Spinner /> : null}
                    <span>{option.label}</span>
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
      <TextBlock title="Instagram handles" value={handles || "No handles yet."} />
      <TextBlock title="Email list" value={emails || "No emails yet."} />
    </section>
  );
}

function parseInviteChannels(value?: string) {
  return (value || "")
    .split(",")
    .map((channel) => channel.trim())
    .filter(Boolean);
}

function toggleInviteChannel(channels: string[], channel: string) {
  if (channels.includes(channel)) {
    return channels.filter((item) => item !== channel);
  }

  return [...channels, channel];
}

export function RepliesStep(props: {
  rows: EventPlayer[];
  playersById: Record<string, Player>;
  onUpdate: (row: EventPlayer, updates: Partial<EventPlayer>, actionKey: string) => void;
  busyActionKeys: ReadonlySet<string>;
}) {
  return (
    <section className="workflow-panel">
      <div className="list-header stacked">
        <h2>Track status</h2>
        <p>Update reply status and mark paid players as payments come in.</p>
      </div>
      <div className="reply-list">
        {props.rows.map((row) => {
          const player = props.playersById[row.player_id || ""];
          const paidActionKey = `paid-${row.event_player_id}`;
          const isPaid = row.paid_status === "Paid";

          return (
            <div className="reply-row" key={row.event_player_id}>
              <div>
                <strong>{player?.name || row.player_id}</strong>
                <span>{formatHandle(player?.instagram_handle)}</span>
              </div>
              {["No reply", "Declined", "Maybe", "Confirmed"].map((status) => {
                const actionKey = `reply-${row.event_player_id}-${status}`;

                return (
                  <button
                    key={status}
                    type="button"
                    className={row.response_status === status ? "active" : ""}
                    disabled={props.busyActionKeys.has(actionKey)}
                    onClick={() =>
                      props.onUpdate(
                        row,
                        {
                          response_status: status,
                          responded_at:
                            status === "No reply" ? "" : new Date().toISOString(),
                        },
                        actionKey,
                      )
                    }
                  >
                    {props.busyActionKeys.has(actionKey) ? <Spinner /> : null}
                    <span>{status}</span>
                  </button>
                );
              })}
              <button
                type="button"
                className={isPaid ? "active paid-toggle" : "paid-toggle"}
                disabled={props.busyActionKeys.has(paidActionKey)}
                onClick={() =>
                  props.onUpdate(
                    row,
                    {
                      paid_status: isPaid ? "Not paid" : "Paid",
                    },
                    paidActionKey,
                  )
                }
              >
                {props.busyActionKeys.has(paidActionKey) ? (
                  <Spinner />
                ) : (
                  <span className="checkbox-mark" aria-hidden="true">
                    {isPaid ? "✓" : ""}
                  </span>
                )}
                <span>Paid</span>
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function TeamsStep(props: {
  rows: EventPlayer[];
  teams: Team[];
  playersById: Record<string, Player>;
  teamsById: Record<string, Team>;
  onCreateTeams: () => void;
  onAssign: (row: EventPlayer, updates: Partial<EventPlayer>, actionKey: string) => void;
  busyActionKeys: ReadonlySet<string>;
}) {
  return (
    <section className="workflow-panel">
      <div className="list-header">
        <div>
          <h2>Build teams</h2>
          <p>Assign confirmed players to teams. Keep it manual and obvious.</p>
        </div>
        <button
          type="button"
          onClick={props.onCreateTeams}
          disabled={props.busyActionKeys.has("create-default-teams")}
        >
          {props.busyActionKeys.has("create-default-teams") ? <Spinner /> : null}
          <span>Create teams</span>
        </button>
      </div>
      <div className="team-board">
        <div className="team-column">
          <h3>Confirmed players</h3>
          {props.rows.map((row) => {
            const player = props.playersById[row.player_id || ""];
            const actionKey = `assign-${row.event_player_id}`;
            return (
              <div className="assignment-row" key={row.event_player_id}>
                <div>
                  <strong>{player?.name || row.player_id}</strong>
                  <span>
                    {[player?.position, player?.height, props.teamsById[row.team_id || ""]?.name]
                      .filter(Boolean)
                      .join(" | ")}
                  </span>
                </div>
                <select
                  value={row.team_id || ""}
                  disabled={props.busyActionKeys.has(actionKey)}
                  onChange={(event) =>
                    props.onAssign(
                      row,
                      {
                        team_id: event.target.value,
                        roster_status: event.target.value ? "Assigned" : "Unassigned",
                      },
                      actionKey,
                    )
                  }
                >
                  <option value="">Unassigned</option>
                  {props.teams.map((team) => (
                    <option key={team.team_id} value={team.team_id}>
                      {team.name}
                    </option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>
        <div className="team-stack">
          {props.teams.map((team) => {
            const teamRows = props.rows.filter((row) => row.team_id === team.team_id);
            return (
              <div className="team-column" key={team.team_id}>
                <h3>{team.name}</h3>
                <p>{teamRows.length} players</p>
                {teamRows.map((row) => (
                  <span className="pill" key={row.event_player_id}>
                    {props.playersById[row.player_id || ""]?.name || row.player_id}
                  </span>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function FinalizeStep(props: {
  event: EventRecord;
  rows: EventPlayer[];
  teams: Team[];
  playersById: Record<string, Player>;
  teamsById: Record<string, Team>;
  targetCount: number;
  onFinalize: () => void;
  isFinalizing: boolean;
}) {
  const confirmed = props.rows.filter((row) => row.response_status === "Confirmed");
  const allAssigned = confirmed.every((row) => row.team_id);
  const enoughPlayers = confirmed.length >= props.targetCount;
  const roster = confirmed
    .map((row) => {
      const player = props.playersById[row.player_id || ""];
      const team = props.teamsById[row.team_id || ""];
      return `${team?.name || "Unassigned"} - ${player?.name || row.player_id} ${
        player?.position || ""
      } ${formatHandle(player?.instagram_handle)}`;
    })
    .join("\n");

  return (
    <section className="workflow-panel">
      <div className="list-header">
        <div>
          <h2>Finalize event</h2>
          <p>Review the checklist before locking the event as finalized.</p>
        </div>
        <button type="button" onClick={props.onFinalize} disabled={props.isFinalizing}>
          {props.isFinalizing ? <Spinner /> : null}
          <span>Mark finalized</span>
        </button>
      </div>
      <div className="checklist">
        <CheckItem done={props.rows.length > 0} label="Invite list created" />
        <CheckItem done={props.rows.some((row) => row.invite_status === "Sent")} label="Invites sent" />
        <CheckItem done={enoughPlayers} label="Enough players confirmed" />
        <CheckItem done={props.teams.length > 0} label="Teams created" />
        <CheckItem done={allAssigned} label="Confirmed players assigned" />
      </div>
      <TextBlock title="Final roster" value={roster || "No confirmed roster yet."} />
    </section>
  );
}
