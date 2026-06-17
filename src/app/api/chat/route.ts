import { NextRequest } from "next/server";
import { z } from "zod";
import { OrchestratorAgent } from "@/lib/agents/orchestrator-agent";
import type { ChatMessage } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  userId: z.string().min(1).default("demo-user"),
  messages: z.array(
    z.object({
      role: z.enum(["user", "assistant", "system"]),
      content: z.string().min(1)
    })
  )
});

const orchestrator = new OrchestratorAgent();

export async function POST(request: NextRequest) {
  const body = schema.parse(await request.json());
  const result = await orchestrator.handle(body.userId, body.messages as ChatMessage[]);
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      controller.enqueue(encoder.encode(`event: meta\ndata: ${JSON.stringify({
        route: result.route,
        agentResults: result.agentResults,
        recommendations: result.recommendations ?? []
      })}\n\n`));

      const chunks = result.answer.match(/.{1,42}(\s|$)/g) ?? [result.answer];
      for (const chunk of chunks) {
        controller.enqueue(
          encoder.encode(`event: delta\ndata: ${JSON.stringify({ text: chunk })}\n\n`)
        );
        await new Promise((resolve) => setTimeout(resolve, 35));
      }

      controller.enqueue(encoder.encode("event: done\ndata: {}\n\n"));
      controller.close();
    }
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive"
    }
  });
}
