import { config } from "./config";

type GenerateOptions = {
  system?: string;
  temperature?: number;
};

export async function generateWithLLM(prompt: string, options: GenerateOptions = {}) {
  if (config.llmProvider === "openai") {
    return generateWithOpenAI(prompt, options);
  }

  if (config.llmProvider === "groq") {
    return generateWithGroq(prompt, options);
  }

  return generateWithOllama(prompt, options);
}

export async function pingLLM() {
  if (config.llmProvider === "openai") {
    return pingOpenAI();
  }

  if (config.llmProvider === "groq") {
    return pingGroq();
  }

  return pingOllama();
}

async function generateWithOllama(prompt: string, options: GenerateOptions = {}) {
  try {
    const response = await fetch(`${config.ollamaBaseUrl}/api/generate`, {
      method: "POST",
      signal: AbortSignal.timeout(20000),
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: config.ollamaModel,
        prompt,
        system: options.system,
        stream: false,
        options: {
          temperature: options.temperature ?? 0.3
        }
      })
    });

    if (!response.ok) {
      throw new Error(`Ollama failed with ${response.status}`);
    }

    const data = (await response.json()) as { response?: string };
    return data.response?.trim() ?? "";
  } catch {
    return "";
  }
}

async function pingOllama() {
  const response = await fetch(`${config.ollamaBaseUrl}/api/tags`, {
    signal: AbortSignal.timeout(1800)
  });
  return response.ok;
}

async function pingOpenAI() {
  if (!config.openaiApiKey) {
    return false;
  }

  const response = await fetch("https://api.openai.com/v1/models", {
    headers: {
      Authorization: `Bearer ${config.openaiApiKey}`
    },
    signal: AbortSignal.timeout(3000)
  });

  return response.ok;
}

async function pingGroq() {
  if (!config.groqApiKey) {
    return false;
  }

  const response = await fetch("https://api.groq.com/openai/v1/models", {
    headers: {
      Authorization: `Bearer ${config.groqApiKey}`
    },
    signal: AbortSignal.timeout(3000)
  });

  return response.ok;
}

async function generateWithOpenAI(prompt: string, options: GenerateOptions = {}) {
  if (!config.openaiApiKey) {
    return "";
  }

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.openaiApiKey}`
      },
      body: JSON.stringify({
        model: config.openaiModel,
        instructions: options.system,
        input: prompt,
        temperature: options.temperature ?? 0.3
      }),
      signal: AbortSignal.timeout(30000)
    });

    if (!response.ok) {
      throw new Error(`OpenAI failed with ${response.status}`);
    }

    const data = await response.json();
    const outputText =
      data.output_text ??
      data.output
        ?.flatMap((item: { content?: Array<{ text?: string }> }) => item.content ?? [])
        .map((item: { text?: string }) => item.text ?? "")
        .join("")
        .trim();

    return outputText ?? "";
  } catch {
    return "";
  }
}

async function generateWithGroq(prompt: string, options: GenerateOptions = {}) {
  if (!config.groqApiKey) {
    return "";
  }

  try {
    const messages = [
      ...(options.system ? [{ role: "system", content: options.system }] : []),
      { role: "user", content: prompt }
    ];
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.groqApiKey}`
      },
      body: JSON.stringify({
        model: config.groqModel,
        messages,
        temperature: options.temperature ?? 0.3
      }),
      signal: AbortSignal.timeout(30000)
    });

    if (!response.ok) {
      throw new Error(`Groq failed with ${response.status}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content?.trim() ?? "";
  } catch {
    return "";
  }
}
