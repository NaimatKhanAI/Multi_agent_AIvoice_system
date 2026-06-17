import type { AgentName, AgentResult, ChatMessage, OrchestratorResponse } from "../types";
import { generateWithLLM } from "../services/llm";
import { MemoryAgent } from "./memory-agent";
import { PowerOutageAgent } from "./power-outage-agent";
import { ResearchAgent } from "./research-agent";

const memoryAgent = new MemoryAgent();
const researchAgent = new ResearchAgent();
const outageAgent = new PowerOutageAgent();

export class OrchestratorAgent {
  async handle(userId: string, messages: ChatMessage[]): Promise<OrchestratorResponse> {
    const latest = messages[messages.length - 1]?.content ?? "";
    const route = this.route(latest);
    const memoryContext = await memoryAgent.recall(userId, latest);
    const agentResults: AgentResult[] = [
      {
        agent: "memory" as const,
        title: "Memory Agent",
        content: memoryContext.length
          ? `Relevant memory:\n${memoryContext.map((item) => `- ${item}`).join("\n")}`
          : "No relevant memory found."
      }
    ];

    if (route.includes("research")) {
      agentResults.push(await researchAgent.run(latest));
    }

    if (route.includes("outage")) {
      agentResults.push(await outageAgent.analyze(latest));
    }

    const conversation = messages
      .slice(-8)
      .map((message) => `${message.role.toUpperCase()}: ${message.content}`)
      .join("\n");
    const agentContext = agentResults
      .map((result) => `${result.title}:\n${result.content}`)
      .join("\n\n");

    const answer =
      (await generateWithLLM(
        `Conversation:\n${conversation}\n\nAgent context:\n${agentContext}\n\nReply as a helpful voice assistant. Keep it direct, mention which agents helped, and include concrete next steps when relevant.`,
        {
          system:
            "You are the Orchestrator Agent. Route information from specialist agents into one natural response. Do not invent source URLs.",
          temperature: 0.35
        }
      )) || fallbackAnswer(route, agentResults);

    await memoryAgent.remember(userId, { role: "user", content: latest });
    await memoryAgent.remember(userId, { role: "assistant", content: answer });

    const recommendations = agentResults
      .flatMap((result) => {
        const metadata = result.metadata as { recommendations?: string[] } | undefined;
        return metadata?.recommendations ?? [];
      })
      .slice(0, 6);

    return {
      route: ["orchestrator", "memory", ...route],
      answer,
      agentResults,
      recommendations
    };
  }

  private route(input: string): AgentName[] {
    const lowered = input.toLowerCase();
    const agents: AgentName[] = ["llm"];

    if (
      /outage|power|grid|feeder|transformer|electric|blackout|failure|restore/.test(
        lowered
      )
    ) {
      agents.unshift("outage");
    }

    if (
      /research|search|latest|news|current|web|find|source|internet|today/.test(
        lowered
      )
    ) {
      agents.unshift("research");
    }

    return Array.from(new Set(agents));
  }
}

function fallbackAnswer(route: AgentName[], agentResults: { title: string; content: string }[]) {
  const used = route.filter((agent) => agent !== "llm").join(", ") || "general reasoning";
  const core = agentResults
    .filter((result) => result.title !== "Memory Agent")
    .map((result) => result.content)
    .join("\n\n");

  if (core) {
    return `I routed this through ${used}. ${core}`;
  }

  return "I am ready. Ask me to research a topic, remember a preference, or simulate and analyze a smart-city power outage.";
}
