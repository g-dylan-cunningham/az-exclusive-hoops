import { NextResponse } from "next/server";

type IntakePayload = {
  name?: string;
  email?: string;
  phone?: string;
  instagram_handle?: string;
  facebook_handle?: string;
  location?: string;
  age?: string;
  height?: string;
  weight?: string;
  position?: string;
  playing_experience?: string;
  college_experience?: string;
  pro_experience?: string;
  passport_status?: string;
  willing_to_travel?: string;
  career_intentions?: string;
  highlight_video_url?: string;
  full_game_film_url?: string;
  availability?: string;
  goals?: string;
};

const requiredFields: Array<keyof IntakePayload> = ["name", "email"];

export async function POST(request: Request) {
  try {
    const gasApiUrl = process.env.GAS_API_URL;

    if (!gasApiUrl) {
      return NextResponse.json(
        { success: false, error: "GAS_API_URL is not configured." },
        { status: 500 },
      );
    }

    const body = (await request.json()) as IntakePayload;
    const missingFields = requiredFields.filter((field) => !body[field]?.trim());

    if (missingFields.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Missing required fields: ${missingFields.join(", ")}`,
        },
        { status: 400 },
      );
    }

    const now = new Date().toISOString();
    const playerId = `player_${crypto.randomUUID()}`;
    const submissionId = `submission_${crypto.randomUUID()}`;

    const payload = {
      action: "submit_player_intake",
      player_id: playerId,
      submission_id: submissionId,
      source: "nextjs_intake_form",
      ...normalizePayload(body),
      submitted_at: now,
    };

    const gasResponse = await fetch(gasApiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    const gasText = await gasResponse.text();
    const gasResult = parseJsonSafely(gasText);

    if (!gasResponse.ok || gasResult?.success === false) {
      return NextResponse.json(
        {
          success: false,
          error: gasResult?.error || "Failed to submit intake.",
        },
        { status: 502 },
      );
    }

    return NextResponse.json({
      success: true,
      player_id: gasResult?.player_id || playerId,
      submission_id: gasResult?.submission_id || submissionId,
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

function normalizePayload(body: IntakePayload) {
  return Object.fromEntries(
    Object.entries(body).map(([key, value]) => [
      key,
      typeof value === "string" ? value.trim() : value,
    ]),
  );
}

function parseJsonSafely(text: string) {
  try {
    return JSON.parse(text) as {
      success?: boolean;
      error?: string;
      player_id?: string;
      submission_id?: string;
    };
  } catch {
    return null;
  }
}
