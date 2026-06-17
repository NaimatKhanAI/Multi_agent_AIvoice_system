import { NextRequest, NextResponse } from "next/server";
import { synthesizeWithPiper } from "@/lib/services/voice";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const { text } = await request.json();

  if (!text || typeof text !== "string") {
    return NextResponse.json({ error: "Missing text" }, { status: 400 });
  }

  try {
    const audio = await synthesizeWithPiper(text.slice(0, 1200));
    return new Response(audio, {
      headers: {
        "Content-Type": "audio/wav",
        "Cache-Control": "no-store"
      }
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Piper is not available in this environment.",
        detail: error instanceof Error ? error.message : "Unknown Piper error"
      },
      { status: 503 }
    );
  }
}
