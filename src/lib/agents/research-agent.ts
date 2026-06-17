import type { AgentResult } from "../types";
import { generateWithLLM } from "../services/llm";
import { webSearch } from "../services/search";

export class ResearchAgent {
  async run(query: string): Promise<AgentResult> {
    const sources = await webSearch(query, 5);
    const sourceBlock = sources
      .map((source, index) => `${index + 1}. ${source.title}\n${source.snippet}\n${source.url}`)
      .join("\n\n");

    const summary =
      (await generateWithLLM(
        `Research this user request using the search results below. Be concise, cite source titles inline, and focus on practical facts.\n\nRequest: ${query}\n\nSearch results:\n${sourceBlock}`,
        {
          system:
            "You are a research agent for a multi-agent voice assistant. Summarize only what is supported by the provided sources.",
          temperature: 0.2
        }
      )) ||
      `I found ${sources.length} relevant open web result(s). Key signal: ${sources
        .map((source) => source.snippet)
        .filter(Boolean)
        .join(" ")}`;

    return {
      agent: "research",
      title: "Research Agent",
      content: summary,
      sources
    };
  }
}
