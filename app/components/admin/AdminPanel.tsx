"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  adminSessionKey,
  emptyEvent,
  emptyNote,
  emptyPlayer,
  emptySnapshot,
} from "./constants";
import { adminAction } from "./api";
import { hasValidAdminSession, writeAdminSession } from "./session";
import type {
  EventPlayer,
  EventRecord,
  EventStep,
  Note,
  Player,
  Snapshot,
  Tab,
  Team,
} from "./types";
import { EventForm, NoteForm, PlayerForm } from "./forms";
import { PlayerList } from "./PlayerList";
import { RecordList, Field, Metric, Spinner } from "./shared";
import { EventSummary, FinalizeStep, PickPlayersStep, ProgressTracker, RepliesStep, SendInvitesStep, TeamsStep } from "./EventWorkflow";

export function AdminPanel() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [sessionChecked, setSessionChecked] = useState(false);
  const [login, setLogin] = useState({ username: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [activeTab, setActiveTab] = useState<Tab>("events");
  const [eventStep, setEventStep] = useState<EventStep>("pick");
  const [snapshot, setSnapshot] = useState<Snapshot>(emptySnapshot);
  const [hasLoadedSnapshot, setHasLoadedSnapshot] = useState(false);
  const [busyActionKeys, setBusyActionKeys] = useState<Set<string>>(() => new Set());
  const [message, setMessage] = useState("");
  const [playerQuery, setPlayerQuery] = useState("");
  const [eventQuery, setEventQuery] = useState("");
  const [eventFilter, setEventFilter] = useState<"active" | "pending" | "past" | "all">("active");
  const [selectedEventId, setSelectedEventId] = useState("");
  const [selectedInvitees, setSelectedInvitees] = useState<string[]>([]);
  const [playerForm, setPlayerForm] = useState<Player>(emptyPlayer);
  const [eventForm, setEventForm] = useState<EventRecord>(emptyEvent);
  const [noteForm, setNoteForm] = useState<Note>(emptyNote);

  useEffect(() => {
    // The server cannot read localStorage; wait until after mount to restore it.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoggedIn(hasValidAdminSession());
    setSessionChecked(true);
  }, []);

  useEffect(() => {
    if (loggedIn) void loadSnapshot("initial-load");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loggedIn]);

  const playersById = useMemo(
    () =>
      Object.fromEntries(
        snapshot.players
          .filter((player) => player.player_id)
          .map((player) => [player.player_id as string, player]),
      ) as Record<string, Player>,
    [snapshot.players],
  );

  const teamsById = useMemo(
    () =>
      Object.fromEntries(
        snapshot.teams
          .filter((team) => team.team_id)
          .map((team) => [team.team_id as string, team]),
      ) as Record<string, Team>,
    [snapshot.teams],
  );

  const selectedEvent = snapshot.events.find(
    (event) => event.event_id === selectedEventId,
  );
  const eventRows = snapshot.eventPlayers.filter(
    (row) => row.event_id === selectedEventId,
  );
  const eventTeams = snapshot.teams.filter((team) => team.event_id === selectedEventId);
  const invitedPlayerIds = new Set(eventRows.map((row) => row.player_id));
  const confirmedRows = eventRows.filter(
    (row) => row.response_status === "Confirmed",
  );
  const targetCount = Number(selectedEvent?.target_player_count || selectedEvent?.capacity || 0);
  const needCount = Math.max(targetCount - confirmedRows.length, 0);
  const unassignedConfirmed = confirmedRows.filter((row) => !row.team_id);
  const isInitialDashboardLoading = loggedIn && !hasLoadedSnapshot;
  const isBusy = (key: string) => busyActionKeys.has(key);

  const filteredPlayers = snapshot.players.filter((player) =>
    [player.name, player.instagram_handle, player.position, player.status, player.tags]
      .join(" ")
      .toLowerCase()
      .includes(playerQuery.toLowerCase()),
  );

  const candidatePlayers = filteredPlayers.filter(
    (player) => !invitedPlayerIds.has(player.player_id),
  );

  const filteredEvents = snapshot.events
    .filter((event) => matchesEventFilter(event, eventFilter))
    .filter((event) =>
      [event.title, event.type, event.location, event.status]
        .join(" ")
        .toLowerCase()
        .includes(eventQuery.toLowerCase()),
    );

  function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (login.username === "admin" && login.password === "hoops") {
      writeAdminSession();
      setLoggedIn(true);
      setLoginError("");
      return;
    }
    setLoginError("Invalid username or password.");
  }

  async function fetchSnapshot() {
    const result = await adminAction({ action: "admin_snapshot" });
    const events = result.events || [];
    setSnapshot({
      players: result.players || [],
      events,
      eventPlayers: result.eventPlayers || [],
      teams: result.teams || [],
      notes: result.notes || [],
    });
    setHasLoadedSnapshot(true);
    if (!selectedEventId && events[0]?.event_id) {
      setSelectedEventId(events[0].event_id);
    }
  }

  function startAction(key: string) {
    setBusyActionKeys((current) => new Set(current).add(key));
  }

  function finishAction(key: string) {
    setBusyActionKeys((current) => {
      const next = new Set(current);
      next.delete(key);
      return next;
    });
  }

  async function loadSnapshot(key = "refresh-dashboard") {
    startAction(key);
    setMessage("");
    try {
      await fetchSnapshot();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to load admin data.");
    } finally {
      finishAction(key);
    }
  }

  async function saveAndRefresh(
    payload: Record<string, unknown>,
    success: string,
    key = "save-record",
  ) {
    startAction(key);
    setMessage("");
    try {
      await adminAction(payload);
      await fetchSnapshot();
      setMessage(success);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Action failed.");
    } finally {
      finishAction(key);
    }
  }

  async function saveMany(
    payloads: Array<Record<string, unknown>>,
    success: string,
    key = "save-records",
  ) {
    startAction(key);
    setMessage("");
    try {
      for (const payload of payloads) {
        await adminAction(payload);
      }
      setSelectedInvitees([]);
      await fetchSnapshot();
      setMessage(success);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Action failed.");
    } finally {
      finishAction(key);
    }
  }

  async function submitPlayer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await saveAndRefresh({ action: "upsert_player", ...playerForm }, "Player saved.", "save-player");
    setPlayerForm(emptyPlayer);
  }

  async function submitEvent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload = { action: "upsert_event", ...eventForm };
    await saveAndRefresh(payload, "Event saved.", "save-event");
    if (!eventForm.event_id) setEventStep("pick");
    setEventForm(emptyEvent);
  }

  async function submitNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await saveAndRefresh({ action: "upsert_note", ...noteForm }, "Note saved.", "save-note");
    setNoteForm(emptyNote);
  }

  async function addSelectedInvitees() {
    if (!selectedEventId || selectedInvitees.length === 0) return;

    await saveMany(
      selectedInvitees.map((playerId) => ({
        action: "upsert_event_player",
        event_id: selectedEventId,
        player_id: playerId,
        invite_status: "Queued",
        invite_channel: "",
        response_status: "No reply",
        paid_status: "Not paid",
        attendance_status: "Pending",
        roster_status: "Unassigned",
      })),
      "Players added to invite list.",
      "add-invitees",
    );
  }

  async function markInvitesSent() {
    const now = new Date().toISOString();
    await saveMany(
      eventRows
        .filter((row) => row.invite_status !== "Sent")
        .map((row) => ({
          action: "upsert_event_player",
          ...row,
          invite_status: "Sent",
          invited_at: row.invited_at || now,
        })),
      "Invites marked as sent.",
      "mark-invites-sent",
    );
  }

  async function updateEventRow(
    row: EventPlayer,
    updates: Partial<EventPlayer>,
    key = `event-row-${row.event_player_id}`,
  ) {
    await saveAndRefresh(
      {
        action: "upsert_event_player",
        ...row,
        ...updates,
      },
      "Event player updated.",
      key,
    );
  }

  async function createDefaultTeams() {
    if (!selectedEventId) return;
    const count = Math.max(Number(selectedEvent?.team_count || 2), 2);
    const names = ["Team Black", "Team White", "Team Red", "Team Gold"];
    await saveMany(
      Array.from({ length: count }, (_, index) => ({
        action: "upsert_team",
        event_id: selectedEventId,
        name: names[index] || `Team ${index + 1}`,
        color: names[index]?.replace("Team ", "") || "",
      })),
      "Teams created.",
      "create-default-teams",
    );
  }

  async function finalizeEvent() {
    if (!selectedEvent) return;
    await saveAndRefresh(
      {
        action: "upsert_event",
        ...selectedEvent,
        status: "Finalized",
        marketing_status: "Closed",
      },
      "Event finalized.",
      "finalize-event",
    );
  }

  function toggleInvitee(playerId?: string) {
    if (!playerId) return;
    setSelectedInvitees((current) =>
      current.includes(playerId)
        ? current.filter((id) => id !== playerId)
        : [...current, playerId],
    );
  }

  function toggleAllInvitees(checked: boolean, playerIds: string[]) {
    setSelectedInvitees((current) => {
      if (checked) {
        return Array.from(new Set([...current, ...playerIds]));
      }

      const playerIdSet = new Set(playerIds);
      return current.filter((id) => !playerIdSet.has(id));
    });
  }

  if (!sessionChecked) {
    return (
      <main className="admin-login-shell">
        <div className="login-panel">
          <p className="eyebrow">AZ Exclusive Hoops</p>
          <h1>Admin</h1>
        </div>
      </main>
    );
  }

  if (!loggedIn) {
    return (
      <main className="admin-login-shell">
        <form className="login-panel" onSubmit={handleLogin}>
          <div>
            <p className="eyebrow">AZ Exclusive Hoops</p>
            <h1>Admin login</h1>
          </div>
          <Field
            label="Username"
            value={login.username}
            onChange={(username) => setLogin((current) => ({ ...current, username }))}
          />
          <Field
            label="Password"
            type="password"
            value={login.password}
            onChange={(password) => setLogin((current) => ({ ...current, password }))}
          />
          <button type="submit">Log in</button>
          {loginError ? <p className="form-error">{loginError}</p> : null}
        </form>
      </main>
    );
  }

  return (
    <main className="admin-shell">
      <header className="admin-header">
        <div>
          <p className="eyebrow">AZ Exclusive Hoops</p>
          <h1>Admin Dashboard</h1>
        </div>
        <div className="admin-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={() => loadSnapshot("refresh-dashboard")}
            disabled={isBusy("refresh-dashboard") || isBusy("initial-load")}
          >
            {isBusy("refresh-dashboard") ? <Spinner /> : null}
            <span>Refresh</span>
          </button>
          <button
            type="button"
            className="secondary-button"
            onClick={() => {
              window.localStorage.removeItem(adminSessionKey);
              setLoggedIn(false);
            }}
          >
            Log out
          </button>
        </div>
      </header>

      <nav className="admin-main-nav" aria-label="Admin sections">
        {(["events", "players", "roster", "notes"] as Tab[]).map((tab) => (
          <button
            key={tab}
            type="button"
            className={activeTab === tab ? "active" : ""}
            onClick={() => setActiveTab(tab)}
          >
              {tab}
          </button>
        ))}
      </nav>

      {message ? <p className="admin-message">{message}</p> : null}

      {activeTab === "events" ? (
        <section className="event-workspace">
          <div className="event-sidebar">
            {isInitialDashboardLoading ? (
              <div className="event-loading-panel">
                <Spinner />
                <span>Loading events</span>
              </div>
            ) : (
              <>
                <div className="sidebar-info-box">
                  <Metric label="Players" value={snapshot.players.length} />
                  <Metric label="Events" value={snapshot.events.length} />
                  <Metric label="Invited" value={eventRows.length} />
                  <Metric label="Confirmed" value={confirmedRows.length} />
                </div>

                <div className="event-list-panel">
                  <div className="list-header stacked">
                    <h2>Event list</h2>
                    <input
                      value={eventQuery}
                      onChange={(event) => setEventQuery(event.target.value)}
                      placeholder="Search events"
                    />
                    <div className="segmented-control" aria-label="Event filters">
                      {(["active", "pending", "past", "all"] as const).map((filter) => (
                        <button
                          key={filter}
                          type="button"
                          className={eventFilter === filter ? "active" : ""}
                          onClick={() => setEventFilter(filter)}
                        >
                          {filter}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="event-list">
                    {filteredEvents.map((event) => (
                      <button
                        key={event.event_id}
                        type="button"
                        className={selectedEventId === event.event_id ? "event-card active" : "event-card"}
                        onClick={() => {
                          setSelectedEventId(event.event_id || "");
                          setEventForm({ ...emptyEvent, ...event });
                        }}
                      >
                        <strong>{event.title || "Untitled event"}</strong>
                        <span>{[event.date, event.location].filter(Boolean).join(" | ")}</span>
                        <small>{event.status || "No status"}</small>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="event-form-panel">
                  <EventForm
                    form={eventForm}
                    onChange={setEventForm}
                    onSubmit={submitEvent}
                    onReset={() => setEventForm(emptyEvent)}
                    isSubmitting={isBusy("save-event")}
                    isDeleting={isBusy("delete-event")}
                    onDelete={
                      eventForm.event_id
                        ? () =>
                            saveAndRefresh(
                              { action: "delete_event", event_id: eventForm.event_id },
                              "Event deleted.",
                              "delete-event",
                            )
                        : undefined
                    }
                  />
                </div>
              </>
            )}
          </div>

          <div className="event-command">
            {isInitialDashboardLoading ? (
              <div className="empty-state loading-state">
                <Spinner />
                <h2>Loading events</h2>
              </div>
            ) : selectedEvent ? (
              <>
                <EventSummary
                  event={selectedEvent}
                  invited={eventRows.length}
                  confirmed={confirmedRows.length}
                  need={needCount}
                  unassigned={unassignedConfirmed.length}
                  teams={eventTeams.length}
                />
                <ProgressTracker
                  activeStep={eventStep}
                  onChange={setEventStep}
                  eventRows={eventRows}
                  confirmedRows={confirmedRows}
                  teams={eventTeams}
                  event={selectedEvent}
                />

                {eventStep === "pick" ? (
                  <PickPlayersStep
                    players={candidatePlayers}
                    selectedInvitees={selectedInvitees}
                    playerQuery={playerQuery}
                    isAdding={isBusy("add-invitees")}
                    onQueryChange={setPlayerQuery}
                    onToggle={toggleInvitee}
                    onToggleAll={toggleAllInvitees}
                    onAdd={addSelectedInvitees}
                  />
                ) : null}

                {eventStep === "send" ? (
                  <SendInvitesStep
                    event={selectedEvent}
                    rows={eventRows}
                    playersById={playersById}
                    onMarkSent={markInvitesSent}
                    onUpdate={updateEventRow}
                    busyActionKeys={busyActionKeys}
                  />
                ) : null}

                {eventStep === "replies" ? (
                  <RepliesStep
                    rows={eventRows}
                    playersById={playersById}
                    onUpdate={updateEventRow}
                    busyActionKeys={busyActionKeys}
                  />
                ) : null}

                {eventStep === "teams" ? (
                  <TeamsStep
                    rows={confirmedRows}
                    teams={eventTeams}
                    playersById={playersById}
                    teamsById={teamsById}
                    onCreateTeams={createDefaultTeams}
                    onAssign={updateEventRow}
                    busyActionKeys={busyActionKeys}
                  />
                ) : null}

                {eventStep === "finalize" ? (
                  <FinalizeStep
                    event={selectedEvent}
                    rows={eventRows}
                    teams={eventTeams}
                    playersById={playersById}
                    teamsById={teamsById}
                    targetCount={targetCount}
                    onFinalize={finalizeEvent}
                    isFinalizing={isBusy("finalize-event")}
                  />
                ) : null}
              </>
            ) : (
              <div className="empty-state">
                <h2>Create an event to start.</h2>
                <p>
                  Add the title, date, location, and target player count. Then use
                  the guided steps to invite players and build teams.
                </p>
              </div>
            )}
          </div>
        </section>
      ) : null}

      {activeTab === "players" ? (
        <section className="admin-grid">
          <PlayerList
            players={filteredPlayers}
            query={playerQuery}
            onQuery={setPlayerQuery}
            onEdit={(player) => setPlayerForm({ ...emptyPlayer, ...player })}
          />
          <PlayerForm
            form={playerForm}
            onChange={setPlayerForm}
            onSubmit={submitPlayer}
            onReset={() => setPlayerForm(emptyPlayer)}
            isSubmitting={isBusy("save-player")}
            isDeleting={isBusy("delete-player")}
            onDelete={
              playerForm.player_id
                ? () =>
                    saveAndRefresh(
                      { action: "delete_player", player_id: playerForm.player_id },
                      "Player deleted.",
                      "delete-player",
                    )
                : undefined
            }
          />
        </section>
      ) : null}

      {activeTab === "roster" ? (
        <section className="stacked-page">
          <div className="admin-help-panel">
            <h2>Roster ledger</h2>
            <p>
              This is the raw invite and roster record across every event. Use an
              individual event&apos;s guided workflow to pick players, track status,
              and build teams. This view is for checking all event-player rows in one
              place.
            </p>
          </div>
          <RecordList
            title="All event invite / roster rows"
            headers={["Event", "Player", "Invite", "Reply", "Paid", "Team"]}
            rows={snapshot.eventPlayers.map((row) => ({
              id: row.event_player_id || "",
              cells: [
                snapshot.events.find((event) => event.event_id === row.event_id)?.title ||
                  row.event_id,
                playersById[row.player_id || ""]?.name || row.player_id,
                row.invite_status,
                row.response_status,
                row.paid_status || "Not paid",
                teamsById[row.team_id || ""]?.name || row.team_id,
              ],
            }))}
          />
        </section>
      ) : null}

      {activeTab === "notes" ? (
        <section className="admin-grid">
          <RecordList
            title="Notes"
            headers={["Type", "Player", "Event", "Body"]}
            rows={snapshot.notes.map((note) => ({
              id: note.note_id || "",
              cells: [
                note.note_type,
                playersById[note.player_id || ""]?.name || note.player_id,
                snapshot.events.find((event) => event.event_id === note.event_id)?.title ||
                  note.event_id,
                note.body,
              ],
            }))}
          />
          <NoteForm
            form={noteForm}
            players={snapshot.players}
            events={snapshot.events}
            onChange={setNoteForm}
            onSubmit={submitNote}
            onReset={() => setNoteForm(emptyNote)}
            isSubmitting={isBusy("save-note")}
          />
        </section>
      ) : null}
    </main>
  );
}

function matchesEventFilter(
  event: EventRecord,
  filter: "active" | "pending" | "past" | "all",
) {
  if (filter === "all") return true;

  const status = (event.status || "").toLowerCase();
  const eventTime = event.date ? new Date(`${event.date}T23:59:59`).getTime() : null;
  const isPastDate = eventTime !== null && eventTime < Date.now();
  const isClosed = ["completed", "canceled", "cancelled", "finalized"].includes(status);

  if (filter === "past") return isPastDate || isClosed;
  if (filter === "pending") return ["planned", "draft"].includes(status);

  return !isPastDate && !isClosed && !["planned", "draft"].includes(status);
}
