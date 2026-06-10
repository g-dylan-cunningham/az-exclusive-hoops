/**
 * AZ Exclusive Hoops CRM
 *
 * Deploy this Apps Script as a web app attached to the CRM Google Sheet.
 * Run setupWorkbook() once from the script editor to create/update sheet tabs.
 */

var SHEET_SCHEMAS = {
  Players: [
    "player_id",
    "name",
    "email",
    "phone",
    "instagram_handle",
    "facebook_handle",
    "location",
    "date_of_birth",
    "age",
    "height",
    "weight",
    "position",
    "playing_experience",
    "college_experience",
    "pro_experience",
    "passport_status",
    "willing_to_travel",
    "career_intentions",
    "highlight_video_url",
    "full_game_film_url",
    "availability",
    "goals",
    "status",
    "tags",
    "priority",
    "source",
    "last_contacted_at",
    "created_at",
    "updated_at"
  ],
  Events: [
    "event_id",
    "type",
    "format",
    "title",
    "date",
    "start_time",
    "end_time",
    "location",
    "capacity",
    "target_player_count",
    "team_count",
    "roster_size",
    "marketing_status",
    "invite_message",
    "public_signup_url",
    "status",
    "notes",
    "created_at",
    "updated_at"
  ],
  EventPlayers: [
    "event_player_id",
    "event_id",
    "player_id",
    "invite_status",
    "invite_channel",
    "invited_at",
    "response_status",
    "response_source",
    "responded_at",
    "paid_status",
    "attendance_status",
    "team_id",
    "roster_status",
    "jersey_number",
    "notes",
    "created_at",
    "updated_at"
  ],
  Teams: [
    "team_id",
    "event_id",
    "name",
    "color",
    "coach_name",
    "notes",
    "created_at",
    "updated_at"
  ],
  Notes: [
    "note_id",
    "player_id",
    "event_id",
    "note_type",
    "body",
    "created_by",
    "created_at"
  ],
  MessageTemplates: [
    "template_id",
    "name",
    "channel",
    "use_case",
    "body",
    "active",
    "created_at",
    "updated_at"
  ],
  RawSubmissions: [
    "submission_id",
    "player_id",
    "source",
    "payload_json",
    "received_at"
  ],
  GeneratedReports: [
    "report_id",
    "report_type",
    "related_event_id",
    "related_player_id",
    "title",
    "url",
    "created_at"
  ]
};

var PLAYER_REQUIRED_FIELDS = ["name", "email"];
var DEFAULT_PLAYER_STATUS = "New";

function doGet(e) {
  var action = e && e.parameter && e.parameter.action;

  if (action === "schema") {
    return json_({
      success: true,
      sheets: SHEET_SCHEMAS
    });
  }

  return json_({
    success: true,
    message: "AZ Exclusive Hoops CRM Apps Script is running."
  });
}

function doPost(e) {
  try {
    var data = parseJson_(e);
    var action = data.action || "submit_player_intake";

    if (action === "admin_snapshot") {
      return json_(handleAdminSnapshot_());
    }

    if (action === "submit_player_intake") {
      return json_(handlePlayerIntake_(data));
    }

    if (action === "upsert_player") {
      return json_(handleUpsertPlayer_(data));
    }

    if (action === "delete_player") {
      return json_(handleDelete_("Players", "player_id", data.player_id));
    }

    if (action === "create_event") {
      return json_(handleCreateEvent_(data));
    }

    if (action === "upsert_event") {
      return json_(handleUpsertEvent_(data));
    }

    if (action === "delete_event") {
      return json_(handleDelete_("Events", "event_id", data.event_id));
    }

    if (action === "upsert_team") {
      return json_(handleUpsertTeam_(data));
    }

    if (action === "delete_team") {
      return json_(handleDelete_("Teams", "team_id", data.team_id));
    }

    if (action === "invite_player_to_event") {
      return json_(handleInvitePlayerToEvent_(data));
    }

    if (action === "upsert_event_player") {
      return json_(handleUpsertEventPlayer_(data));
    }

    if (action === "delete_event_player") {
      return json_(handleDelete_("EventPlayers", "event_player_id", data.event_player_id));
    }

    if (action === "upsert_note") {
      return json_(handleUpsertNote_(data));
    }

    if (action === "delete_note") {
      return json_(handleDelete_("Notes", "note_id", data.note_id));
    }

    throw new Error("Unsupported action: " + action);
  } catch (error) {
    logError_("Error processing POST request", error);
    return json_({
      success: false,
      error: error.toString()
    });
  }
}

function setupWorkbook() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheetNames = Object.keys(SHEET_SCHEMAS);

  sheetNames.forEach(function(sheetName) {
    var sheet = ss.getSheetByName(sheetName);

    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
    }

    ensureHeaders_(sheet, SHEET_SCHEMAS[sheetName]);
    freezeAndFormatHeader_(sheet);
  });

  seedMessageTemplates_();

  return {
    success: true,
    sheets: sheetNames
  };
}

function handleAdminSnapshot_() {
  return {
    success: true,
    players: getRows_("Players"),
    events: getRows_("Events"),
    eventPlayers: getRows_("EventPlayers"),
    notes: getRows_("Notes"),
    teams: getRows_("Teams"),
    messageTemplates: getRows_("MessageTemplates")
  };
}

function handlePlayerIntake_(data) {
  validateRequired_(data, PLAYER_REQUIRED_FIELDS);

  if (!data.email && !data.phone && !data.instagram_handle) {
    throw new Error("At least one contact method is required.");
  }

  var now = new Date();
  var playerId = data.player_id || createId_("player");
  var submissionId = data.submission_id || createId_("submission");

  appendObjectRow_("RawSubmissions", {
    submission_id: submissionId,
    player_id: playerId,
    source: data.source || "intake_form",
    payload_json: JSON.stringify(data),
    received_at: now
  });

  appendObjectRow_("Players", {
    player_id: playerId,
    name: cleanText_(data.name),
    email: cleanText_(data.email),
    phone: cleanText_(data.phone),
    instagram_handle: normalizeInstagramHandle_(data.instagram_handle),
    facebook_handle: cleanText_(data.facebook_handle),
    location: cleanText_(data.location),
    date_of_birth: cleanText_(data.date_of_birth),
    age: cleanText_(data.age),
    height: cleanText_(data.height),
    weight: cleanText_(data.weight),
    position: cleanText_(data.position),
    playing_experience: cleanText_(data.playing_experience || data.experience),
    college_experience: cleanText_(data.college_experience),
    pro_experience: cleanText_(data.pro_experience),
    passport_status: cleanText_(data.passport_status),
    willing_to_travel: cleanText_(data.willing_to_travel),
    career_intentions: cleanText_(data.career_intentions),
    highlight_video_url: cleanText_(data.highlight_video_url),
    full_game_film_url: cleanText_(data.full_game_film_url),
    availability: cleanText_(data.availability),
    goals: cleanText_(data.goals),
    status: data.status || DEFAULT_PLAYER_STATUS,
    tags: cleanText_(data.tags),
    priority: cleanText_(data.priority),
    source: data.source || "intake_form",
    last_contacted_at: "",
    created_at: now,
    updated_at: now
  });

  if (data.initial_note) {
    appendObjectRow_("Notes", {
      note_id: createId_("note"),
      player_id: playerId,
      event_id: "",
      note_type: "intake",
      body: cleanText_(data.initial_note),
      created_by: "system",
      created_at: now
    });
  }

  return {
    success: true,
    player_id: playerId,
    submission_id: submissionId,
    status: DEFAULT_PLAYER_STATUS,
    received_at: now.toISOString()
  };
}

function handleUpsertPlayer_(data) {
  validateRequired_(data, ["name", "instagram_handle"]);

  var now = new Date();
  var playerId = data.player_id || createId_("player");
  var existing = findRowObject_("Players", "player_id", playerId);

  upsertObjectRow_("Players", "player_id", playerId, {
    player_id: playerId,
    name: cleanText_(data.name),
    email: cleanText_(data.email),
    phone: cleanText_(data.phone),
    instagram_handle: normalizeInstagramHandle_(data.instagram_handle),
    facebook_handle: cleanText_(data.facebook_handle),
    location: cleanText_(data.location),
    date_of_birth: cleanText_(data.date_of_birth),
    age: cleanText_(data.age),
    height: cleanText_(data.height),
    weight: cleanText_(data.weight),
    position: cleanText_(data.position),
    playing_experience: cleanText_(data.playing_experience),
    college_experience: cleanText_(data.college_experience),
    pro_experience: cleanText_(data.pro_experience),
    passport_status: cleanText_(data.passport_status),
    willing_to_travel: cleanText_(data.willing_to_travel),
    career_intentions: cleanText_(data.career_intentions),
    highlight_video_url: cleanText_(data.highlight_video_url),
    full_game_film_url: cleanText_(data.full_game_film_url),
    availability: cleanText_(data.availability),
    goals: cleanText_(data.goals),
    status: data.status || DEFAULT_PLAYER_STATUS,
    tags: cleanText_(data.tags),
    priority: cleanText_(data.priority),
    source: data.source || "admin",
    last_contacted_at: cleanText_(data.last_contacted_at),
    created_at: existing ? existing.created_at : now,
    updated_at: now
  });

  return {
    success: true,
    player_id: playerId
  };
}

function handleCreateEvent_(data) {
  validateRequired_(data, ["type", "title", "date"]);

  var now = new Date();
  var eventId = data.event_id || createId_("event");

  appendObjectRow_("Events", {
    event_id: eventId,
    type: cleanText_(data.type),
    format: cleanText_(data.format),
    title: cleanText_(data.title),
    date: cleanText_(data.date),
    start_time: cleanText_(data.start_time),
    end_time: cleanText_(data.end_time),
    location: cleanText_(data.location),
    capacity: cleanText_(data.capacity),
    target_player_count: cleanText_(data.target_player_count),
    team_count: cleanText_(data.team_count),
    roster_size: cleanText_(data.roster_size),
    marketing_status: data.marketing_status || "Draft",
    invite_message: cleanText_(data.invite_message),
    public_signup_url: cleanText_(data.public_signup_url),
    status: data.status || "Planned",
    notes: cleanText_(data.notes),
    created_at: now,
    updated_at: now
  });

  return {
    success: true,
    event_id: eventId
  };
}

function handleUpsertEvent_(data) {
  validateRequired_(data, ["type", "title", "date"]);

  var now = new Date();
  var eventId = data.event_id || createId_("event");
  var existing = findRowObject_("Events", "event_id", eventId);

  upsertObjectRow_("Events", "event_id", eventId, {
    event_id: eventId,
    type: cleanText_(data.type),
    format: cleanText_(data.format),
    title: cleanText_(data.title),
    date: cleanText_(data.date),
    start_time: cleanText_(data.start_time),
    end_time: cleanText_(data.end_time),
    location: cleanText_(data.location),
    capacity: cleanText_(data.capacity),
    target_player_count: cleanText_(data.target_player_count),
    team_count: cleanText_(data.team_count),
    roster_size: cleanText_(data.roster_size),
    marketing_status: data.marketing_status || "Draft",
    invite_message: cleanText_(data.invite_message),
    public_signup_url: cleanText_(data.public_signup_url),
    status: data.status || "Planned",
    notes: cleanText_(data.notes),
    created_at: existing ? existing.created_at : now,
    updated_at: now
  });

  return {
    success: true,
    event_id: eventId
  };
}

function handleUpsertTeam_(data) {
  validateRequired_(data, ["event_id", "name"]);

  var now = new Date();
  var teamId = data.team_id || createId_("team");
  var existing = findRowObject_("Teams", "team_id", teamId);

  upsertObjectRow_("Teams", "team_id", teamId, {
    team_id: teamId,
    event_id: cleanText_(data.event_id),
    name: cleanText_(data.name),
    color: cleanText_(data.color),
    coach_name: cleanText_(data.coach_name),
    notes: cleanText_(data.notes),
    created_at: existing ? existing.created_at : now,
    updated_at: now
  });

  return {
    success: true,
    team_id: teamId
  };
}

function handleInvitePlayerToEvent_(data) {
  validateRequired_(data, ["event_id", "player_id"]);

  var now = new Date();
  var eventPlayerId = data.event_player_id || createId_("event_player");

  appendObjectRow_("EventPlayers", {
    event_player_id: eventPlayerId,
    event_id: data.event_id,
    player_id: data.player_id,
    invite_status: data.invite_status || "Queued",
    invite_channel: data.invite_channel || "instagram_dm",
    invited_at: cleanText_(data.invited_at),
    response_status: data.response_status || "No reply",
    response_source: cleanText_(data.response_source),
    responded_at: cleanText_(data.responded_at),
    paid_status: data.paid_status || "Not paid",
    attendance_status: data.attendance_status || "Pending",
    team_id: cleanText_(data.team_id),
    roster_status: data.roster_status || "Unassigned",
    jersey_number: cleanText_(data.jersey_number),
    notes: cleanText_(data.notes),
    created_at: now,
    updated_at: now
  });

  return {
    success: true,
    event_player_id: eventPlayerId
  };
}

function handleUpsertEventPlayer_(data) {
  validateRequired_(data, ["event_id", "player_id"]);

  var now = new Date();
  var eventPlayerId = data.event_player_id || createId_("event_player");
  var existing = findRowObject_("EventPlayers", "event_player_id", eventPlayerId);

  upsertObjectRow_("EventPlayers", "event_player_id", eventPlayerId, {
    event_player_id: eventPlayerId,
    event_id: cleanText_(data.event_id),
    player_id: cleanText_(data.player_id),
    invite_status: data.invite_status || "Queued",
    invite_channel: data.invite_channel || "instagram_dm",
    invited_at: cleanText_(data.invited_at),
    response_status: data.response_status || "No reply",
    response_source: cleanText_(data.response_source),
    responded_at: cleanText_(data.responded_at),
    paid_status: data.paid_status || "Not paid",
    attendance_status: data.attendance_status || "Pending",
    team_id: cleanText_(data.team_id),
    roster_status: data.roster_status || (data.team_id ? "Assigned" : "Unassigned"),
    jersey_number: cleanText_(data.jersey_number),
    notes: cleanText_(data.notes),
    created_at: existing ? existing.created_at : now,
    updated_at: now
  });

  return {
    success: true,
    event_player_id: eventPlayerId
  };
}

function handleUpsertNote_(data) {
  validateRequired_(data, ["body"]);

  var now = new Date();
  var noteId = data.note_id || createId_("note");

  upsertObjectRow_("Notes", "note_id", noteId, {
    note_id: noteId,
    player_id: cleanText_(data.player_id),
    event_id: cleanText_(data.event_id),
    note_type: data.note_type || "coach_note",
    body: cleanText_(data.body),
    created_by: data.created_by || "coach",
    created_at: data.created_at || now
  });

  return {
    success: true,
    note_id: noteId
  };
}

function buildEventRosterReport(eventId) {
  if (!eventId) {
    throw new Error("eventId is required.");
  }

  var playersById = indexBy_(getRows_("Players"), "player_id");
  var eventRows = getRows_("EventPlayers").filter(function(row) {
    return row.event_id === eventId;
  });

  return eventRows.map(function(row) {
    var player = playersById[row.player_id] || {};

    return {
      player_id: row.player_id,
      name: player.name || "",
      instagram_handle: player.instagram_handle || "",
      position: player.position || "",
      height: player.height || "",
      invite_status: row.invite_status || "",
      attendance_status: row.attendance_status || "",
      team_id: row.team_id || "",
      notes: row.notes || ""
    };
  });
}

function appendObjectRow_(sheetName, object) {
  var sheet = getSheet_(sheetName);
  var headers = getHeaders_(sheet);
  var row = headers.map(function(header) {
    return object[header] !== undefined ? object[header] : "";
  });

  sheet.appendRow(row);
}

function upsertObjectRow_(sheetName, idKey, idValue, object) {
  var sheet = getSheet_(sheetName);
  var headers = getHeaders_(sheet);
  var rowNumber = findRowNumber_(sheet, idKey, idValue);
  var row = headers.map(function(header) {
    return object[header] !== undefined ? object[header] : "";
  });

  if (rowNumber) {
    sheet.getRange(rowNumber, 1, 1, row.length).setValues([row]);
  } else {
    sheet.appendRow(row);
  }
}

function handleDelete_(sheetName, idKey, idValue) {
  if (!idValue) {
    throw new Error(idKey + " is required.");
  }

  var sheet = getSheet_(sheetName);
  var rowNumber = findRowNumber_(sheet, idKey, idValue);

  if (!rowNumber) {
    throw new Error("Row not found for " + idKey + ": " + idValue);
  }

  sheet.deleteRow(rowNumber);

  return {
    success: true,
    deleted_id: idValue
  };
}

function getRows_(sheetName) {
  var sheet = getSheet_(sheetName);
  var values = sheet.getDataRange().getValues();

  if (values.length < 2) {
    return [];
  }

  var headers = values[0];

  return values.slice(1).map(function(row) {
    var object = {};

    headers.forEach(function(header, index) {
      object[header] = row[index];
    });

    return object;
  });
}

function findRowObject_(sheetName, idKey, idValue) {
  if (!idValue) {
    return null;
  }

  var rows = getRows_(sheetName);

  for (var index = 0; index < rows.length; index++) {
    if (String(rows[index][idKey]) === String(idValue)) {
      return rows[index];
    }
  }

  return null;
}

function findRowNumber_(sheet, idKey, idValue) {
  var values = sheet.getDataRange().getValues();

  if (values.length < 2) {
    return null;
  }

  var headers = values[0];
  var idColumnIndex = headers.indexOf(idKey);

  if (idColumnIndex === -1) {
    throw new Error("Column not found: " + idKey);
  }

  for (var rowIndex = 1; rowIndex < values.length; rowIndex++) {
    if (String(values[rowIndex][idColumnIndex]) === String(idValue)) {
      return rowIndex + 1;
    }
  }

  return null;
}

function indexBy_(rows, key) {
  return rows.reduce(function(index, row) {
    if (row[key]) {
      index[row[key]] = row;
    }

    return index;
  }, {});
}

function getSheet_(sheetName) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);

  if (!sheet) {
    throw new Error("Sheet not found: " + sheetName + ". Run setupWorkbook() first.");
  }

  return sheet;
}

function getHeaders_(sheet) {
  return sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
}

function ensureHeaders_(sheet, headers) {
  var existingLastColumn = Math.max(sheet.getLastColumn(), 1);
  var existingHeaders = sheet.getRange(1, 1, 1, existingLastColumn).getValues()[0];
  var finalHeaders = headers.slice();

  existingHeaders.forEach(function(header) {
    if (header && finalHeaders.indexOf(header) === -1) {
      finalHeaders.push(header);
    }
  });

  sheet.getRange(1, 1, 1, finalHeaders.length).setValues([finalHeaders]);
}

function freezeAndFormatHeader_(sheet) {
  sheet.setFrozenRows(1);

  var lastColumn = sheet.getLastColumn();
  var headerRange = sheet.getRange(1, 1, 1, lastColumn);

  headerRange
    .setFontWeight("bold")
    .setBackground("#111827")
    .setFontColor("#ffffff");

  sheet.autoResizeColumns(1, lastColumn);
}

function seedMessageTemplates_() {
  var rows = getRows_("MessageTemplates");

  if (rows.length > 0) {
    return;
  }

  var now = new Date();

  appendObjectRow_("MessageTemplates", {
    template_id: createId_("template"),
    name: "Intake Link",
    channel: "instagram_dm",
    use_case: "new_player_interest",
    body: "Appreciate you reaching out. Fill this out so we can get your info, film, position, availability, and goals in one place: {{intake_url}}",
    active: "TRUE",
    created_at: now,
    updated_at: now
  });

  appendObjectRow_("MessageTemplates", {
    template_id: createId_("template"),
    name: "Event Invite",
    channel: "instagram_dm",
    use_case: "event_invite",
    body: "AZ Exclusive Hoops is putting together {{event_title}} on {{event_datetime}} at {{event_location}}. Reply CONFIRMED if you want a spot. Bring dark and light gear.",
    active: "TRUE",
    created_at: now,
    updated_at: now
  });
}

function parseJson_(e) {
  if (!e || !e.postData || !e.postData.contents) {
    throw new Error("No POST data received.");
  }

  return JSON.parse(e.postData.contents);
}

function validateRequired_(data, fields) {
  var missing = fields.filter(function(field) {
    return !data[field];
  });

  if (missing.length > 0) {
    throw new Error("Missing required fields: " + missing.join(", "));
  }
}

function createId_(prefix) {
  var uuid = "";

  if (typeof Utilities !== "undefined" && Utilities.getUuid) {
    uuid = Utilities.getUuid();
  } else {
    uuid = new Date().getTime() + "-" + Math.floor(Math.random() * 1000000);
  }

  return prefix + "_" + uuid;
}

function cleanText_(value) {
  if (value === null || value === undefined) {
    return "";
  }

  return String(value).trim();
}

function normalizeInstagramHandle_(value) {
  return cleanText_(value).replace(/^@+/, "");
}

function json_(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function logError_(message, error) {
  console.error(message + ": " + error.toString());

  if (error.stack) {
    console.error("Stack trace: " + error.stack);
  }
}

function seedMockData() {
  setupWorkbook();

  var existingPlayers = getRows_("Players").filter(function(row) {
    return row.source === "mock_seed";
  });

  if (existingPlayers.length > 0) {
    console.log("Mock data already exists. No rows added.");
    return {
      success: true,
      skipped: true,
      message: "Mock data already exists. No rows added."
    };
  }

  var now = new Date();
  var players = [
    {
      player_id: "player_mock_darius_carter",
      name: "Darius Carter",
      email: "darius.carter@example.com",
      phone: "602-555-0142",
      instagram_handle: "dcarterhoops",
      location: "Phoenix, AZ",
      age: "24",
      height: "6'2",
      weight: "185",
      position: "PG",
      playing_experience: "NCAA D2 starter, current pro-am guard",
      college_experience: "Western New Mexico, 2020-2024",
      pro_experience: "",
      passport_status: "Has passport",
      willing_to_travel: "Yes",
      highlight_video_url: "https://youtu.be/mock-darius-highlights",
      full_game_film_url: "https://youtu.be/mock-darius-game",
      availability: "Weeknights and weekends",
      goals: "Overseas point guard opportunity",
      status: "Active",
      tags: "PG, Ball handler, Passport ready, Local",
      priority: "High"
    },
    {
      player_id: "player_mock_malik_johnson",
      name: "Malik Johnson",
      email: "malik.johnson@example.com",
      phone: "480-555-0188",
      instagram_handle: "malikj_wing",
      location: "Tempe, AZ",
      age: "26",
      height: "6'6",
      weight: "210",
      position: "Wing",
      playing_experience: "NAIA all-conference wing, ABA experience",
      college_experience: "Arizona Christian, 2018-2022",
      pro_experience: "ABA Phoenix Valley Outlaws",
      passport_status: "Has passport",
      willing_to_travel: "Depends on opportunity",
      highlight_video_url: "https://youtu.be/mock-malik-highlights",
      full_game_film_url: "",
      availability: "Saturday runs, weekday evenings",
      goals: "Showcase reps and international looks",
      status: "Active",
      tags: "Wing, Defender, Slasher, Overseas ready",
      priority: "High"
    },
    {
      player_id: "player_mock_isaiah_reed",
      name: "Isaiah Reed",
      email: "isaiah.reed@example.com",
      phone: "623-555-0121",
      instagram_handle: "zayreed_shoots",
      location: "Glendale, AZ",
      age: "23",
      height: "6'4",
      weight: "195",
      position: "SG",
      playing_experience: "JUCO scoring guard, local showcase regular",
      college_experience: "Mesa CC, 2021-2023",
      pro_experience: "",
      passport_status: "Needs passport",
      willing_to_travel: "Yes",
      highlight_video_url: "https://youtu.be/mock-isaiah-highlights",
      full_game_film_url: "",
      availability: "Open weekends",
      goals: "Needs film and exposure",
      status: "Contacted",
      tags: "Shooter, SG, Needs film, Local",
      priority: "Medium"
    },
    {
      player_id: "player_mock_trevor_banks",
      name: "Trevor Banks",
      email: "trevor.banks@example.com",
      phone: "602-555-0174",
      instagram_handle: "tbanks_big",
      location: "Scottsdale, AZ",
      age: "27",
      height: "6'9",
      weight: "235",
      position: "Big",
      playing_experience: "D1 practice player, Mexico CIBACOPA workouts",
      college_experience: "Grand Canyon walk-on, 2017-2021",
      pro_experience: "Mexico workouts, unsigned",
      passport_status: "Has passport",
      willing_to_travel: "Yes",
      highlight_video_url: "https://youtu.be/mock-trevor-highlights",
      full_game_film_url: "https://youtu.be/mock-trevor-game",
      availability: "Flexible",
      goals: "Find a minor league or Mexico opportunity",
      status: "Active",
      tags: "Big, Rebounder, Passport ready, Overseas ready",
      priority: "High"
    },
    {
      player_id: "player_mock_jalen_morris",
      name: "Jalen Morris",
      email: "jalen.morris@example.com",
      phone: "520-555-0169",
      instagram_handle: "jmorris.combo",
      location: "Chandler, AZ",
      age: "25",
      height: "6'1",
      weight: "178",
      position: "PG/SG",
      playing_experience: "Semi-pro combo guard, strong local run player",
      college_experience: "Pima CC, 2019-2021",
      pro_experience: "TBL training camp invite",
      passport_status: "In progress",
      willing_to_travel: "Yes",
      highlight_video_url: "https://youtu.be/mock-jalen-highlights",
      full_game_film_url: "",
      availability: "Weekends only",
      goals: "Get evaluated for next showcase",
      status: "Invited",
      tags: "Combo guard, Shooter, Local",
      priority: "Medium"
    },
    {
      player_id: "player_mock_chris_evans",
      name: "Chris Evans",
      email: "chris.evans@example.com",
      phone: "480-555-0107",
      instagram_handle: "chrisevans_hoops",
      location: "Mesa, AZ",
      age: "22",
      height: "6'7",
      weight: "215",
      position: "Forward",
      playing_experience: "Former prep forward, high motor defender",
      college_experience: "",
      pro_experience: "",
      passport_status: "Needs passport",
      willing_to_travel: "Depends on opportunity",
      highlight_video_url: "",
      full_game_film_url: "",
      availability: "Needs advance notice",
      goals: "Build film and get consistent competition",
      status: "New",
      tags: "Forward, Defender, Needs film",
      priority: "Medium"
    },
    {
      player_id: "player_mock_antoine_price",
      name: "Antoine Price",
      email: "antoine.price@example.com",
      phone: "602-555-0133",
      instagram_handle: "aprice_bucket",
      location: "Phoenix, AZ",
      age: "28",
      height: "6'5",
      weight: "205",
      position: "SG/Wing",
      playing_experience: "Former TBL guard, elite shot maker",
      college_experience: "Cal State LA, 2016-2020",
      pro_experience: "TBL, PBA Canada summer event",
      passport_status: "Has passport",
      willing_to_travel: "Yes",
      highlight_video_url: "https://youtu.be/mock-antoine-highlights",
      full_game_film_url: "https://youtu.be/mock-antoine-game",
      availability: "Flexible",
      goals: "Agent packet and overseas placement",
      status: "Active",
      tags: "Scorer, Wing, Passport ready, Overseas ready",
      priority: "High"
    },
    {
      player_id: "player_mock_noah_santos",
      name: "Noah Santos",
      email: "noah.santos@example.com",
      phone: "602-555-0190",
      instagram_handle: "noahsantos_pg",
      location: "Gilbert, AZ",
      age: "21",
      height: "5'11",
      weight: "170",
      position: "PG",
      playing_experience: "JUCO freshman, quick guard, strong defender",
      college_experience: "Scottsdale CC",
      pro_experience: "",
      passport_status: "Unknown",
      willing_to_travel: "No",
      highlight_video_url: "https://youtu.be/mock-noah-highlights",
      full_game_film_url: "",
      availability: "Local only",
      goals: "Local runs and development",
      status: "Contacted",
      tags: "PG, Defender, Local",
      priority: "Low"
    },
    {
      player_id: "player_mock_elijah_walker",
      name: "Elijah Walker",
      email: "elijah.walker@example.com",
      phone: "623-555-0115",
      instagram_handle: "ewalker_lob",
      location: "Avondale, AZ",
      age: "24",
      height: "6'8",
      weight: "225",
      position: "Big",
      playing_experience: "JUCO big, rim runner, shot blocker",
      college_experience: "South Mountain CC",
      pro_experience: "",
      passport_status: "Has passport",
      willing_to_travel: "Yes",
      highlight_video_url: "https://youtu.be/mock-elijah-highlights",
      full_game_film_url: "",
      availability: "Weekends",
      goals: "Overseas exposure",
      status: "Invited",
      tags: "Big, Rim runner, Passport ready",
      priority: "Medium"
    },
    {
      player_id: "player_mock_omar_bennett",
      name: "Omar Bennett",
      email: "omar.bennett@example.com",
      phone: "480-555-0156",
      instagram_handle: "omar_bennett3",
      location: "Phoenix, AZ",
      age: "29",
      height: "6'3",
      weight: "200",
      position: "SG",
      playing_experience: "Veteran local guard, high-IQ shooter",
      college_experience: "D3 graduate",
      pro_experience: "Minor league, 2 seasons",
      passport_status: "Expired passport",
      willing_to_travel: "Depends on opportunity",
      highlight_video_url: "https://youtu.be/mock-omar-highlights",
      full_game_film_url: "",
      availability: "Evenings",
      goals: "Showcase and networking",
      status: "Active",
      tags: "Shooter, Veteran, Local",
      priority: "Medium"
    },
    {
      player_id: "player_mock_camden_lee",
      name: "Camden Lee",
      email: "camden.lee@example.com",
      phone: "602-555-0181",
      instagram_handle: "camlee_wing",
      location: "Surprise, AZ",
      age: "20",
      height: "6'6",
      weight: "198",
      position: "Wing",
      playing_experience: "Prep/post-grad wing, athletic finisher",
      college_experience: "",
      pro_experience: "",
      passport_status: "Needs passport",
      willing_to_travel: "Yes",
      highlight_video_url: "",
      full_game_film_url: "",
      availability: "Open",
      goals: "Needs film and college/pro exposure",
      status: "New",
      tags: "Wing, Athlete, Needs film",
      priority: "Medium"
    },
    {
      player_id: "player_mock_sergio_martinez",
      name: "Sergio Martinez",
      email: "sergio.martinez@example.com",
      phone: "520-555-0149",
      instagram_handle: "sergio.martinez4",
      location: "Tucson, AZ",
      age: "25",
      height: "6'0",
      weight: "176",
      position: "PG",
      playing_experience: "Mexico Liga ABE guard, bilingual floor general",
      college_experience: "Universidad de Sonora",
      pro_experience: "Mexico regional league",
      passport_status: "Has passport",
      willing_to_travel: "Yes",
      highlight_video_url: "https://youtu.be/mock-sergio-highlights",
      full_game_film_url: "https://youtu.be/mock-sergio-game",
      availability: "Can travel from Tucson",
      goals: "Mexico or Latin America opportunity",
      status: "Active",
      tags: "PG, Bilingual, Passport ready, Overseas ready",
      priority: "High"
    }
  ];

  players.forEach(function(player) {
    appendObjectRow_("Players", Object.assign({}, player, {
      source: "mock_seed",
      last_contacted_at: "",
      created_at: now,
      updated_at: now
    }));
  });

  var eventId = "event_mock_summer_showcase";
  appendObjectRow_("Events", {
    event_id: eventId,
    type: "showcase",
    format: "team_game",
    title: "AZ Exclusive Summer Showcase Run",
    date: "2026-06-14",
    start_time: "18:30",
    end_time: "21:00",
    location: "Ability360 Sports & Fitness Center",
    capacity: "20",
    target_player_count: "20",
    team_count: "2",
    roster_size: "10",
    marketing_status: "Sent",
    invite_message: "AZ Exclusive Hoops is putting together {{event_title}} on {{event_datetime}} at {{event_location}}. Reply CONFIRMED if you want a spot. Bring dark and light gear.",
    public_signup_url: "",
    status: "Open",
    notes: "Mock event for testing the invite and team workflow.",
    created_at: now,
    updated_at: now
  });

  var teams = [
    { team_id: "team_mock_black", event_id: eventId, name: "Team Black", color: "Black", coach_name: "Coach Rob", notes: "Primary squad" },
    { team_id: "team_mock_white", event_id: eventId, name: "Team White", color: "White", coach_name: "Coach Mike", notes: "Secondary squad" }
  ];

  teams.forEach(function(team) {
    appendObjectRow_("Teams", Object.assign({}, team, {
      created_at: now,
      updated_at: now
    }));
  });

  var eventPlayers = [
    ["event_player_mock_1", "player_mock_darius_carter", "Sent", "Confirmed", "Paid", "team_mock_black", "Assigned", "2"],
    ["event_player_mock_2", "player_mock_malik_johnson", "Sent", "Confirmed", "Paid", "team_mock_white", "Assigned", "8"],
    ["event_player_mock_3", "player_mock_isaiah_reed", "Sent", "Maybe", "Not paid", "", "Unassigned", ""],
    ["event_player_mock_4", "player_mock_trevor_banks", "Sent", "Confirmed", "Paid", "team_mock_black", "Assigned", "34"],
    ["event_player_mock_5", "player_mock_jalen_morris", "Sent", "Confirmed", "Paid", "team_mock_white", "Assigned", "4"],
    ["event_player_mock_6", "player_mock_chris_evans", "Queued", "No reply", "Not paid", "", "Unassigned", ""],
    ["event_player_mock_7", "player_mock_antoine_price", "Sent", "Confirmed", "Paid", "team_mock_black", "Assigned", "11"],
    ["event_player_mock_8", "player_mock_noah_santos", "Sent", "Declined", "Not paid", "", "Unassigned", ""],
    ["event_player_mock_9", "player_mock_elijah_walker", "Sent", "Confirmed", "Paid", "team_mock_white", "Assigned", "21"],
    ["event_player_mock_10", "player_mock_omar_bennett", "Sent", "No reply", "Not paid", "", "Unassigned", ""]
  ];

  eventPlayers.forEach(function(row) {
    appendObjectRow_("EventPlayers", {
      event_player_id: row[0],
      event_id: eventId,
      player_id: row[1],
      invite_status: row[2],
      invite_channel: "instagram_dm",
      invited_at: row[2] === "Sent" ? now : "",
      response_status: row[3],
      response_source: row[3] === "No reply" ? "" : "instagram_dm",
      responded_at: row[3] === "No reply" ? "" : now,
      paid_status: row[4],
      attendance_status: "Pending",
      team_id: row[5],
      roster_status: row[6],
      jersey_number: row[7],
      notes: "Mock invite row",
      created_at: now,
      updated_at: now
    });
  });

  var notes = [
    ["note_mock_1", "player_mock_darius_carter", eventId, "evaluation", "Strong lead guard. Good fit for overseas packet."],
    ["note_mock_2", "player_mock_trevor_banks", eventId, "coach_note", "Prioritize matching him against other true bigs."],
    ["note_mock_3", "player_mock_isaiah_reed", eventId, "follow_up", "Needs full game film before agent packet."]
  ];

  notes.forEach(function(note) {
    appendObjectRow_("Notes", {
      note_id: note[0],
      player_id: note[1],
      event_id: note[2],
      note_type: note[3],
      body: note[4],
      created_by: "mock_seed",
      created_at: now
    });
  });

  console.log("Mock data seeded.");
  return {
    success: true,
    players: players.length,
    events: 1,
    teams: teams.length,
    eventPlayers: eventPlayers.length,
    notes: notes.length
  };
}

function testPlayerIntake() {
  var response = handlePlayerIntake_({
    name: "Test Player",
    email: "test@example.com",
    phone: "555-555-5555",
    instagram_handle: "@testplayer",
    location: "Phoenix, AZ",
    height: "6'2",
    position: "PG",
    playing_experience: "College",
    passport_status: "Has passport",
    willing_to_travel: "Yes",
    highlight_video_url: "https://example.com/highlights",
    goals: "Find overseas opportunities",
    source: "script_test",
    initial_note: "Created from testPlayerIntake()."
  });

  console.log(JSON.stringify(response));
}
