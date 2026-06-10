import { NextResponse } from "next/server";

const passthroughActions = new Set([
  "admin_snapshot",
  "upsert_player",
  "delete_player",
  "upsert_event",
  "delete_event",
  "upsert_team",
  "delete_team",
  "upsert_event_player",
  "delete_event_player",
  "upsert_note",
  "delete_note",
]);

export async function POST(request: Request) {
  try {
    const gasApiUrl = process.env.GAS_API_URL;

    if (!gasApiUrl) {
      return NextResponse.json(
        { success: false, error: "GAS_API_URL is not configured." },
        { status: 500 },
      );
    }

    const payload = await request.json();

    if (!passthroughActions.has(payload.action)) {
      return NextResponse.json(
        { success: false, error: "Unsupported admin action." },
        { status: 400 },
      );
    }

    const gasResponse = await fetch(gasApiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    const text = await gasResponse.text();
    const result = parseJsonSafely(text);

    if (!gasResponse.ok || !result) {
      return NextResponse.json(
        { success: false, error: "Apps Script did not return JSON." },
        { status: 502 },
      );
    }

    return NextResponse.json(result, {
      status: result.success === false ? 400 : 200,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}

function parseJsonSafely(text: string) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
