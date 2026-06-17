import { demoMemories } from "../demo-data";
import type { ChatMessage, MemoryRecord } from "../types";
import { addMemoryVector, queryMemoryVectors } from "../services/chroma";
import { insertMemory, searchMemories } from "../services/mysql";

export class MemoryAgent {
  async remember(userId: string, message: ChatMessage) {
    const record: MemoryRecord = {
      userId,
      role: message.role,
      content: message.content,
      topic: inferTopic(message.content),
      createdAt: new Date()
    };

    try {
      const id = await insertMemory(record);
      await addMemoryVector(id, message.content, {
        userId,
        role: message.role,
        topic: record.topic ?? "general"
      });
      return id;
    } catch {
      return null;
    }
  }

  async recall(userId: string, query: string, limit = 5) {
    const memories = new Set<string>();

    try {
      const vectorMatches = await queryMemoryVectors(query, limit);
      for (const match of vectorMatches) {
        if (!match.metadata?.userId || match.metadata.userId === userId) {
          memories.add(match.document);
        }
      }
    } catch {
      // SQL fallback below still gives the agent useful memory.
    }

    try {
      const records = await searchMemories(userId, query, limit);

      for (const record of records) {
        memories.add(record.content);
      }
    } catch {
      for (const memory of demoMemories) {
        memories.add(memory);
      }
    }

    if (memories.size === 0) {
      for (const memory of demoMemories.slice(0, 2)) {
        memories.add(memory);
      }
    }

    return Array.from(memories).slice(0, limit);
  }
}

function inferTopic(content: string) {
  const lowered = content.toLowerCase();
  if (lowered.includes("outage") || lowered.includes("power")) {
    return "power-outage";
  }
  if (lowered.includes("research") || lowered.includes("latest")) {
    return "research";
  }
  if (lowered.includes("remember") || lowered.includes("preference")) {
    return "preference";
  }
  return "general";
}
