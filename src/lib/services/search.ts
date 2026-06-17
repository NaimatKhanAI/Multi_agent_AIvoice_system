import type { SearchResult } from "../types";
import { config } from "./config";

const fallbackResults: SearchResult[] = [
  {
    title: "Emergency grid operations playbook",
    url: "local://demo/grid-operations",
    snippet:
      "Prioritize hospitals, water pumping stations, and high-density residential feeders when outage risk is elevated."
  },
  {
    title: "Public outage communication guide",
    url: "local://demo/outage-comms",
    snippet:
      "Send concise restoration estimates, safety guidance, and shelter or cooling-center information every 30 minutes."
  }
];

export async function webSearch(query: string, limit = 5): Promise<SearchResult[]> {
  if (!config.enableWebSearch) {
    return fallbackResults.slice(0, Math.min(limit, fallbackResults.length));
  }

  const url = new URL(config.searxngUrl);
  url.searchParams.set("q", query);
  url.searchParams.set("format", "json");

  try {
    const response = await fetch(url, {
      headers: {
        Accept: "application/json"
      },
      signal: AbortSignal.timeout(4000),
      next: { revalidate: 0 }
    });

    if (!response.ok) {
      throw new Error(`Search failed with ${response.status}`);
    }

    const data = await response.json();
    const results = Array.isArray(data.results) ? data.results : [];

    return results.slice(0, limit).map((item: Record<string, string>) => ({
      title: item.title ?? "Untitled result",
      url: item.url ?? "",
      snippet: item.content ?? item.snippet ?? ""
    }));
  } catch {
    return fallbackResults.slice(0, Math.min(limit, fallbackResults.length));
  }
}
