import { config } from "./config";
import { embedText } from "./embedding";

const collectionName = "civicvoice_memory";
let collectionId: string | null = null;

async function chromaFetch(path: string, init?: RequestInit) {
  const response = await fetch(`${config.chromaUrl}${path}`, {
    ...init,
    signal: AbortSignal.timeout(1800),
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {})
    }
  });

  if (!response.ok) {
    throw new Error(`Chroma request failed: ${response.status}`);
  }

  return response.json();
}

async function ensureCollection() {
  if (collectionId) {
    return collectionId;
  }

  try {
    const list = await chromaFetch("/api/v1/collections");
    const existing = Array.isArray(list)
      ? list.find((item) => item.name === collectionName)
      : null;

    if (existing?.id) {
      collectionId = existing.id;
      return collectionId;
    }

    const created = await chromaFetch("/api/v1/collections", {
      method: "POST",
      body: JSON.stringify({ name: collectionName })
    });
    collectionId = created.id;
    return collectionId;
  } catch {
    return null;
  }
}

export async function addMemoryVector(id: string, text: string, metadata: object) {
  if (!config.enableChroma) {
    return false;
  }

  const idForCollection = await ensureCollection();
  if (!idForCollection) {
    return false;
  }

  try {
    await chromaFetch(`/api/v1/collections/${idForCollection}/add`, {
      method: "POST",
      body: JSON.stringify({
        ids: [id],
        embeddings: [embedText(text)],
        documents: [text],
        metadatas: [metadata]
      })
    });
    return true;
  } catch {
    return false;
  }
}

export async function queryMemoryVectors(query: string, limit = 4) {
  if (!config.enableChroma) {
    return [];
  }

  const idForCollection = await ensureCollection();
  if (!idForCollection) {
    return [];
  }

  try {
    const result = await chromaFetch(`/api/v1/collections/${idForCollection}/query`, {
      method: "POST",
      body: JSON.stringify({
        query_embeddings: [embedText(query)],
        n_results: limit
      })
    });

    const documents = result.documents?.[0] ?? [];
    const metadatas = result.metadatas?.[0] ?? [];
    return documents.map((document: string, index: number) => ({
      document,
      metadata: metadatas[index] ?? {}
    }));
  } catch {
    return [];
  }
}

export async function pingChroma() {
  if (!config.enableChroma) {
    return false;
  }

  const response = await fetch(`${config.chromaUrl}/api/v1/heartbeat`, {
    signal: AbortSignal.timeout(1800)
  });
  return response.ok;
}
