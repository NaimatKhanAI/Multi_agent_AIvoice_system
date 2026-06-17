"use client";

import {
  Activity,
  Bot,
  Brain,
  Building2,
  Gauge,
  History,
  Loader2,
  Mic,
  Moon,
  RadioTower,
  Search,
  Send,
  Siren,
  Sparkles,
  Sun,
  Volume2,
  Zap
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AgentResult, ChatMessage, OutageAnalysis } from "@/lib/types";

type UiMessage = ChatMessage & {
  id: string;
};

const starterMessages: UiMessage[] = [
  {
    id: "welcome",
    role: "assistant",
    content:
      "CivicVoice AI is online. Ask me to research a live topic, remember a preference, or simulate a smart-city power outage.",
    createdAt: new Date().toISOString()
  }
];

export function ChatApp() {
  const [messages, setMessages] = useState<UiMessage[]>(starterMessages);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const [route, setRoute] = useState<string[]>(["orchestrator", "memory"]);
  const [agentResults, setAgentResults] = useState<AgentResult[]>([]);
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [outages, setOutages] = useState<OutageAnalysis[]>([]);
  const [health, setHealth] = useState<Record<string, unknown>>({});
  const [userId] = useState("hackathon-demo-user");
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const refreshOutages = useCallback(async () => {
    fetch("/api/outages")
      .then((response) => response.json())
      .then((data) => {
        setOutages(data.analyses ?? []);
        setRecommendations((current) =>
          current.length > 0 ? current : data.recommendations ?? []
        );
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  useEffect(() => {
    window.setTimeout(() => {
      const saved = localStorage.getItem("civicvoice.messages");
      if (saved) {
        setMessages(JSON.parse(saved));
      }
    }, 0);
  }, []);

  useEffect(() => {
    localStorage.setItem("civicvoice.messages", JSON.stringify(messages.slice(-30)));
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    refreshOutages();
    fetch("/api/health")
      .then((response) => response.json())
      .then((data) => setHealth(data.services ?? {}))
      .catch(() => setHealth({ app: true }));
  }, [refreshOutages]);

  const activeOutage = useMemo(
    () => outages.slice().sort((a, b) => b.riskScore - a.riskScore)[0],
    [outages]
  );

  async function sendMessage(content = input.trim()) {
    if (!content || isSending) {
      return;
    }

    const userMessage: UiMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content,
      createdAt: new Date().toISOString()
    };
    const assistantId = crypto.randomUUID();
    const assistantMessage: UiMessage = {
      id: assistantId,
      role: "assistant",
      content: "",
      createdAt: new Date().toISOString()
    };

    const nextMessages = [...messages, userMessage, assistantMessage];
    setMessages(nextMessages);
    setInput("");
    setIsSending(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          messages: nextMessages
            .filter((message) => message.content)
            .map(({ role, content }) => ({ role, content }))
        })
      });

      if (!response.body) {
        throw new Error("No response body");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) {
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split("\n\n");
        buffer = events.pop() ?? "";

        for (const event of events) {
          handleServerEvent(event, assistantId);
        }
      }
    } catch {
      setMessages((current) =>
        current.map((message) =>
          message.id === assistantId
            ? {
                ...message,
                content:
                  "I could not reach the orchestrator API. Check Docker services and try again."
              }
            : message
        )
      );
    } finally {
      setIsSending(false);
      refreshOutages();
    }
  }

  function handleServerEvent(raw: string, assistantId: string) {
    const event = raw
      .split("\n")
      .find((line) => line.startsWith("event:"))
      ?.replace("event:", "")
      .trim();
    const dataLine = raw
      .split("\n")
      .find((line) => line.startsWith("data:"))
      ?.replace("data:", "")
      .trim();
    const data = dataLine ? JSON.parse(dataLine) : {};

    if (event === "meta") {
      setRoute(data.route ?? []);
      setAgentResults(data.agentResults ?? []);
      setRecommendations(data.recommendations ?? []);
    }

    if (event === "delta") {
      setMessages((current) =>
        current.map((message) =>
          message.id === assistantId
            ? { ...message, content: `${message.content}${data.text}` }
            : message
        )
      );
    }
  }

  async function simulateOutage() {
    setIsSending(true);
    try {
      const response = await fetch("/api/outages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: "simulate a peak demand transformer failure near medical and traffic corridors"
        })
      });
      const data = await response.json();
      setAgentResults((current) => [data, ...current].slice(0, 4));
      setRecommendations(data.metadata?.recommendations ?? []);
      await refreshOutages();
    } finally {
      setIsSending(false);
    }
  }

  async function toggleRecording() {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      return;
    }

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream);
    audioChunksRef.current = [];
    mediaRecorderRef.current = recorder;

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        audioChunksRef.current.push(event.data);
      }
    };

    recorder.onstop = async () => {
      stream.getTracks().forEach((track) => track.stop());
      const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
      const formData = new FormData();
      formData.append("audio", blob, "voice.webm");
      const response = await fetch("/api/voice/stt", {
        method: "POST",
        body: formData
      });
      const data = await response.json();
      setInput(data.transcript ?? "");
    };

    recorder.start();
    setIsRecording(true);
  }

  async function speak(text: string) {
    try {
      const response = await fetch("/api/voice/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text })
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        await audio.play();
        return;
      }
    } catch {
      // Browser speech synthesis fallback below.
    }

    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
    }
  }

  return (
    <main className="min-h-screen bg-[#edf3f2] text-ink transition-colors dark:bg-[#0d1317] dark:text-slate-100">
      <div className="mx-auto grid min-h-screen max-w-[1500px] grid-cols-1 gap-4 px-4 py-4 lg:grid-cols-[300px_minmax(0,1fr)_360px]">
        <aside className="flex flex-col gap-4">
          <section className="rounded-lg border border-slate-200 bg-white/85 p-4 shadow-soft dark:border-slate-800 dark:bg-slate-950/80">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-semibold tracking-normal">CivicVoice AI</h1>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  Multi-agent voice ops console
                </p>
              </div>
              <button
                aria-label="Toggle dark mode"
                className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                onClick={() => setIsDark((value) => !value)}
              >
                {isDark ? <Sun size={18} /> : <Moon size={18} />}
              </button>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
              {Object.entries(health).map(([name, value]) => (
                <div
                  key={name}
                  className="rounded-md border border-slate-200 px-2 py-2 dark:border-slate-800"
                >
                  <div className="capitalize text-slate-500 dark:text-slate-400">{name}</div>
                  <div className="mt-1 font-medium">
                    {value === true ? "Ready" : value === false ? "Offline" : String(value)}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white/85 p-4 shadow-soft dark:border-slate-800 dark:bg-slate-950/80">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
              <Activity size={18} className="text-civic" />
              Routing
            </div>
            <div className="flex flex-wrap gap-2">
              {route.map((agent) => (
                <span
                  key={agent}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium capitalize dark:border-slate-800"
                >
                  {agentIcon(agent)}
                  {agent}
                </span>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white/85 p-4 shadow-soft dark:border-slate-800 dark:bg-slate-950/80">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
              <History size={18} className="text-alert" />
              Agent Evidence
            </div>
            <div className="space-y-3">
              {agentResults.slice(0, 3).map((result) => (
                <article
                  key={`${result.agent}-${result.title}`}
                  className="rounded-md border border-slate-200 p-3 dark:border-slate-800"
                >
                  <h2 className="text-sm font-semibold">{result.title}</h2>
                  <p className="mt-1 line-clamp-5 text-xs leading-5 text-slate-600 dark:text-slate-400">
                    {result.content}
                  </p>
                </article>
              ))}
            </div>
          </section>
        </aside>

        <section className="flex min-h-[calc(100vh-2rem)] flex-col rounded-lg border border-slate-200 bg-white shadow-soft dark:border-slate-800 dark:bg-slate-950">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-civic text-white">
                <Bot size={22} />
              </div>
              <div>
                <h2 className="font-semibold">Live Assistant</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Whisper STT, Piper TTS, OpenAI reasoning
                </p>
              </div>
            </div>
            <button
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm dark:border-slate-800"
              onClick={() => setMessages(starterMessages)}
            >
              <History size={16} />
              Reset
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-4">
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[82%] rounded-lg px-4 py-3 text-sm leading-6 ${
                      message.role === "user"
                        ? "bg-ink text-white dark:bg-civic"
                        : "border border-slate-200 bg-slate-50 text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{message.content || "Thinking..."}</p>
                    {message.role === "assistant" && message.content ? (
                      <button
                        aria-label="Speak response"
                        className="mt-2 inline-grid h-8 w-8 place-items-center rounded-md border border-slate-200 dark:border-slate-700"
                        onClick={() => speak(message.content)}
                      >
                        <Volume2 size={15} />
                      </button>
                    ) : null}
                  </div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>
          </div>

          <div className="border-t border-slate-200 p-4 dark:border-slate-800">
            <div className="flex gap-2">
              <button
                aria-label={isRecording ? "Stop recording" : "Start recording"}
                className={`grid h-12 w-12 shrink-0 place-items-center rounded-lg border ${
                  isRecording
                    ? "border-signal bg-signal text-white"
                    : "border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900"
                }`}
                onClick={toggleRecording}
              >
                <Mic size={20} />
              </button>
              <textarea
                className="min-h-12 flex-1 resize-none rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none transition focus:border-civic dark:border-slate-800 dark:bg-slate-900"
                placeholder="Ask for research, memory, or outage simulation..."
                rows={1}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    sendMessage();
                  }
                }}
              />
              <button
                aria-label="Send message"
                className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-civic text-white disabled:opacity-60"
                disabled={isSending}
                onClick={() => sendMessage()}
              >
                {isSending ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
              </button>
            </div>
          </div>
        </section>

        <aside className="flex flex-col gap-4">
          <section className="rounded-lg border border-slate-200 bg-white/85 p-4 shadow-soft dark:border-slate-800 dark:bg-slate-950/80">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Zap size={18} className="text-signal" />
                Smart City Outages
              </div>
              <button
                className="inline-flex h-9 items-center gap-2 rounded-lg bg-ink px-3 text-xs font-medium text-white dark:bg-civic"
                onClick={simulateOutage}
              >
                <Siren size={15} />
                Simulate
              </button>
            </div>

            {activeOutage ? (
              <div className="mt-4 rounded-md border border-slate-200 p-3 dark:border-slate-800">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase text-slate-500 dark:text-slate-400">
                      Highest risk
                    </p>
                    <h2 className="mt-1 font-semibold">{activeOutage.report.district}</h2>
                  </div>
                  <div className="grid h-14 w-14 place-items-center rounded-lg bg-signal text-lg font-bold text-white">
                    {activeOutage.riskScore}
                  </div>
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">
                  {activeOutage.summary}
                </p>
              </div>
            ) : null}

            <div className="mt-4 space-y-2">
              {outages.slice(0, 4).map((analysis) => (
                <article
                  key={analysis.report.id}
                  className="rounded-md border border-slate-200 p-3 dark:border-slate-800"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold">
                        {analysis.report.feeder} · {analysis.report.district}
                      </h3>
                      <p className="text-xs capitalize text-slate-500 dark:text-slate-400">
                        {analysis.report.severity} · {analysis.report.status}
                      </p>
                    </div>
                    <span className="rounded-md bg-alert px-2 py-1 text-xs font-bold text-ink">
                      {analysis.riskScore}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white/85 p-4 shadow-soft dark:border-slate-800 dark:bg-slate-950/80">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
              <Gauge size={18} className="text-civic" />
              Recommendations
            </div>
            <div className="space-y-2">
              {recommendations.slice(0, 5).map((item) => (
                <div
                  key={item}
                  className="rounded-md border border-slate-200 px-3 py-2 text-xs leading-5 dark:border-slate-800"
                >
                  {item}
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}

function agentIcon(agent: string) {
  const className = "h-3.5 w-3.5";
  if (agent === "research") {
    return <Search className={className} />;
  }
  if (agent === "memory") {
    return <Brain className={className} />;
  }
  if (agent === "outage") {
    return <RadioTower className={className} />;
  }
  if (agent === "orchestrator") {
    return <Building2 className={className} />;
  }
  return <Sparkles className={className} />;
}
