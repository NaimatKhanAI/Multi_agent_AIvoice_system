import { NextResponse } from "next/server";
import { config } from "@/lib/services/config";
import { pingLLM } from "@/lib/services/llm";
import { pingMySql } from "@/lib/services/mysql";
import { getVoiceReadiness } from "@/lib/services/runtime-health";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const [mysql, llm, voice] = await Promise.allSettled([
    pingMySql(),
    pingLLM(),
    getVoiceReadiness()
  ]);
  const voiceStatus =
    voice.status === "fulfilled"
      ? voice.value
      : {
          whisper: false,
          piper: false,
          piperCommand: false,
          piperVoice: false
        };

  const services: Record<string, unknown> = {
    app: true,
    mysql: mysql.status === "fulfilled",
    llmProvider: config.llmProvider,
    llm: llm.status === "fulfilled" && llm.value,
    whisper: voiceStatus.whisper,
    piper: voiceStatus.piper,
    piperVoice: voiceStatus.piperVoice
  };

  if (config.enableChroma) {
    services.chromadb = "enabled";
  }

  if (config.enableWebSearch) {
    services.searxng = "checked on demand";
  }

  return NextResponse.json({
    status: "ok",
    mode: "mysql-only",
    services
  });
}
