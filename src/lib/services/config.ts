const openaiApiKey = process.env.OPENAI_API_KEY ?? "";
const groqApiKey =
  process.env.GROQ_API_KEY || (openaiApiKey.startsWith("gsk_") ? openaiApiKey : "");
const detectedProvider =
  process.env.LLM_PROVIDER === "groq" || groqApiKey
    ? "groq"
    : process.env.LLM_PROVIDER ?? "openai";

export const config = {
  appName: process.env.NEXT_PUBLIC_APP_NAME ?? "CivicVoice AI",
  llmProvider: detectedProvider,
  openaiApiKey,
  openaiModel: process.env.OPENAI_MODEL ?? "gpt-5.4-mini",
  groqApiKey,
  groqModel: process.env.GROQ_MODEL ?? "llama-3.1-8b-instant",
  ollamaBaseUrl: process.env.OLLAMA_BASE_URL ?? "http://localhost:11434",
  ollamaModel: process.env.OLLAMA_MODEL ?? "qwen2.5:0.5b",
  searxngUrl: process.env.SEARXNG_URL ?? "http://localhost:8080/search",
  mysqlHost: process.env.MYSQL_HOST ?? "127.0.0.1",
  mysqlPort: Number(process.env.MYSQL_PORT ?? 3306),
  mysqlUser: process.env.MYSQL_USER ?? "root",
  mysqlPassword: process.env.MYSQL_PASSWORD ?? "",
  mysqlDatabase: process.env.MYSQL_DATABASE ?? "civicvoice",
  chromaUrl: process.env.CHROMA_URL ?? "http://localhost:8000",
  enableChroma: process.env.ENABLE_CHROMA === "true",
  enableWebSearch: process.env.ENABLE_WEB_SEARCH === "true",
  whisperCommand: process.env.WHISPER_COMMAND ?? "whisper",
  whisperModel: process.env.WHISPER_MODEL ?? "base",
  piperCommand: process.env.PIPER_COMMAND ?? "piper",
  piperVoicePath:
    process.env.PIPER_VOICE_PATH ?? "./voices/en_US-lessac-medium.onnx",
  enableLocalVoiceFallback: process.env.ENABLE_LOCAL_VOICE_FALLBACK !== "false"
};
