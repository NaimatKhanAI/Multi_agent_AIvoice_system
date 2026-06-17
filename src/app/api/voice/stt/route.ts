import { NextRequest, NextResponse } from "next/server";
import { transcribeWithWhisper } from "@/lib/services/voice";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const audio = formData.get("audio");

  if (!(audio instanceof File)) {
    return NextResponse.json({ error: "Missing audio file" }, { status: 400 });
  }

  const extension = audio.name.split(".").pop() || "webm";
  const buffer = Buffer.from(await audio.arrayBuffer());
  const transcript = await transcribeWithWhisper(buffer, extension);

  return NextResponse.json({ transcript });
}
