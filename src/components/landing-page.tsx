"use client";

import {
  ArrowRight,
  Brain,
  Building2,
  Database,
  Headphones,
  Mic,
  Network,
  RadioTower,
  ShieldCheck,
  Sparkles,
  Waves,
  X,
  Zap
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const architectureGroups = [
  {
    title: "Voice Layer",
    icon: Mic,
    items: ["Browser voice input", "Whisper STT", "Piper TTS"],
    tone: "border-civic/40 bg-civic/10"
  },
  {
    title: "Agent Layer",
    icon: Network,
    items: ["Orchestrator routing", "Research reasoning", "Outage intelligence"],
    tone: "border-alert/50 bg-alert/10"
  },
  {
    title: "Data Layer",
    icon: Database,
    items: ["MySQL memory", "Outage reports", "Demo incident data"],
    tone: "border-signal/40 bg-signal/10"
  }
];

const flow = [
  "User speaks or types",
  "Whisper transcribes",
  "Orchestrator selects agents",
  "Groq LLM composes response",
  "MySQL stores memory",
  "Piper speaks answer"
];

export function LandingPage() {
  const [showArchitecture, setShowArchitecture] = useState(false);

  return (
    <main className="min-h-screen bg-[#edf3f2] text-ink dark:bg-[#0d1317] dark:text-slate-100">
      <section className="relative min-h-screen overflow-hidden">
        <CitySignalBackground />

        <div className="relative mx-auto flex min-h-screen max-w-[1440px] flex-col px-5 py-5">
          <nav className="flex items-center justify-between rounded-lg border border-slate-200 bg-white/80 px-4 py-3 shadow-soft backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-civic text-white">
                <Zap size={21} />
              </div>
              <div>
                <p className="text-base font-semibold">CivicVoice AI</p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Multi-agent smart-city voice assistant
                </p>
              </div>
            </div>
            <Link
              href="/dashboard"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-ink px-4 text-sm font-medium text-white dark:bg-civic"
            >
              Open Dashboard
              <ArrowRight size={16} />
            </Link>
          </nav>

          <div className="grid flex-1 items-center gap-8 py-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(520px,1.05fr)]">
            <div className="max-w-2xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-lg border border-civic/30 bg-white/80 px-3 py-2 text-sm font-medium text-civic shadow-soft dark:bg-slate-950/80">
                <Sparkles size={16} />
                Hackathon-ready civic operations AI
              </div>
              <h1 className="text-4xl font-semibold leading-tight tracking-normal text-ink dark:text-white md:text-6xl">
                CivicVoice AI
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-8 text-slate-700 dark:text-slate-300">
                An AI-powered multi-agent voice assistant that remembers users,
                reasons with a cloud LLM, and helps manage smart-city power
                outage events through natural conversations.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/dashboard"
                  className="inline-flex h-12 items-center gap-2 rounded-lg bg-civic px-5 text-sm font-semibold text-white shadow-soft"
                >
                  Open Dashboard
                  <ArrowRight size={17} />
                </Link>
                <button
                  className="inline-flex h-12 items-center gap-2 rounded-lg border border-slate-300 bg-white/85 px-5 text-sm font-semibold dark:border-slate-700 dark:bg-slate-950/80"
                  onClick={() => setShowArchitecture(true)}
                >
                  View Architecture
                  <Network size={17} />
                </button>
              </div>

              <div className="mt-8 grid grid-cols-3 gap-3 text-sm">
                <Metric value="3" label="Core agent groups" />
                <Metric value="Live" label="Voice + chat" />
                <Metric value="MySQL" label="Memory store" />
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white/90 p-4 shadow-soft backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">System Architecture</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Click Orchestrator for the full flow
                  </p>
                </div>
                <div className="inline-flex items-center gap-2 rounded-md bg-civic/10 px-2.5 py-1 text-xs font-semibold text-civic">
                  <ShieldCheck size={14} />
                  Ready
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-3">
                {architectureGroups.map((group) => (
                  <ArchitectureGroupCard key={group.title} group={group} />
                ))}
              </div>

              <button
                className="mt-4 w-full rounded-lg border border-slate-300 bg-ink px-4 py-4 text-left text-white transition hover:bg-civic dark:border-slate-700"
                onClick={() => setShowArchitecture(true)}
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="grid h-11 w-11 place-items-center rounded-lg bg-white/15">
                      <Building2 size={22} />
                    </div>
                    <div>
                      <p className="font-semibold">Orchestrator Agent</p>
                      <p className="text-sm text-slate-300">
                        Routes each request to voice, memory, research, outage, and LLM services.
                      </p>
                    </div>
                  </div>
                  <ArrowRight size={20} />
                </div>
              </button>

              <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
                <div className="grid grid-cols-2 gap-3 text-xs md:grid-cols-3">
                  {flow.map((step, index) => (
                    <div key={step} className="rounded-md bg-white p-3 dark:bg-slate-950">
                      <p className="text-slate-500 dark:text-slate-400">Step {index + 1}</p>
                      <p className="mt-1 font-medium">{step}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="relative mb-4 grid gap-3 md:grid-cols-4">
            <Capability icon={Headphones} title="Voice-first" text="Speak, transcribe, reply, and play audio." />
            <Capability icon={Brain} title="Memory" text="User context persists in MySQL." />
            <Capability icon={RadioTower} title="Outages" text="Simulate, score, and recommend actions." />
            <Capability icon={Waves} title="Streaming" text="Responses appear in real time." />
          </div>
        </div>
      </section>

      {showArchitecture ? (
        <ArchitectureModal onClose={() => setShowArchitecture(false)} />
      ) : null}
    </main>
  );
}

function CitySignalBackground() {
  const blocks = [
    "left-[4%] top-[18%] h-24 w-28",
    "left-[18%] top-[64%] h-32 w-36",
    "right-[8%] top-[15%] h-28 w-40",
    "right-[28%] bottom-[8%] h-24 w-32"
  ];
  const routes = [
    "left-[6%] top-[42%] h-px w-[32%]",
    "right-[10%] top-[52%] h-px w-[38%]",
    "left-[45%] top-[12%] h-[46%] w-px",
    "left-[30%] bottom-[8%] h-[34%] w-px"
  ];

  return (
    <div className="absolute inset-0 bg-[#edf3f2] dark:bg-[#0d1317]" aria-hidden="true">
      <div className="absolute inset-x-0 bottom-0 h-56 bg-[#d7e2e8] dark:bg-[#101820]" />
      {routes.map((route) => (
        <div key={route} className={`absolute bg-slate-300 dark:bg-slate-800 ${route}`} />
      ))}
      {blocks.map((block) => (
        <div
          key={block}
          className={`absolute rounded-lg border border-slate-300 bg-white/45 shadow-soft dark:border-slate-800 dark:bg-slate-950/45 ${block}`}
        />
      ))}
      <div className="absolute left-[52%] top-[42%] grid h-16 w-16 place-items-center rounded-lg border border-civic/40 bg-civic/20 text-civic shadow-soft">
        <Building2 size={28} />
      </div>
      <div className="absolute left-[11%] top-[40%] h-3 w-3 rounded-full bg-civic" />
      <div className="absolute right-[19%] top-[51%] h-3 w-3 rounded-full bg-alert" />
      <div className="absolute bottom-[19%] left-[30%] h-3 w-3 rounded-full bg-signal" />
    </div>
  );
}

function ArchitectureGroupCard({
  group
}: {
  group: (typeof architectureGroups)[number];
}) {
  const Icon = group.icon;

  return (
    <div className={`rounded-lg border p-4 ${group.tone}`}>
      <Icon className="h-6 w-6" />
      <h2 className="mt-3 text-sm font-semibold">{group.title}</h2>
      <div className="mt-3 space-y-2 text-xs leading-5 text-slate-700 dark:text-slate-300">
        {group.items.map((item) => (
          <p key={item}>{item}</p>
        ))}
      </div>
    </div>
  );
}

function Metric({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white/85 p-3 shadow-soft dark:border-slate-800 dark:bg-slate-950/80">
      <p className="text-xl font-semibold">{value}</p>
      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{label}</p>
    </div>
  );
}

function Capability({
  icon: Icon,
  title,
  text
}: {
  icon: typeof Mic;
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white/90 p-4 shadow-soft dark:border-slate-800 dark:bg-slate-950/90">
      <Icon className="h-5 w-5 text-civic" />
      <p className="mt-3 text-sm font-semibold">{title}</p>
      <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-400">{text}</p>
    </div>
  );
}

function ArchitectureModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 bg-ink/70 p-4 backdrop-blur">
      <div className="mx-auto max-h-[calc(100vh-2rem)] max-w-6xl overflow-y-auto rounded-lg border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-950">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-civic">Complete Architecture</p>
            <h2 className="mt-1 text-2xl font-semibold tracking-normal">
              Orchestrator-centered multi-agent flow
            </h2>
          </div>
          <button
            aria-label="Close architecture"
            className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 dark:border-slate-800"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_1.15fr_1fr]">
          <ArchitectureColumn
            title="Input and Voice"
            items={[
              "Browser microphone captures audio",
              "Whisper converts speech to text",
              "Text prompt enters chat API",
              "Piper or browser speech plays response"
            ]}
          />
          <div className="rounded-lg border border-civic/40 bg-civic/10 p-5">
            <div className="flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-lg bg-civic text-white">
                <Building2 size={24} />
              </div>
              <div>
                <h3 className="font-semibold">Orchestrator Agent</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Classifies intent, gathers specialist outputs, and streams one final answer.
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {[
                ["Memory Agent", "Reads and writes MySQL user context."],
                ["Research Agent", "Uses local fallback or optional web search."],
                ["Outage Agent", "Scores incidents and response priority."],
                ["LLM Provider", "Groq/OpenAI composes the final response."]
              ].map(([title, text]) => (
                <div
                  key={title}
                  className="rounded-md border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950"
                >
                  <p className="text-sm font-semibold">{title}</p>
                  <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-400">
                    {text}
                  </p>
                </div>
              ))}
            </div>
          </div>
          <ArchitectureColumn
            title="Storage and Output"
            items={[
              "MySQL stores memories and outage reports",
              "Demo outage data seeds the system",
              "SSE streams deltas back to UI",
              "Agent evidence panel shows routing trace"
            ]}
          />
        </div>

        <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="grid gap-3 md:grid-cols-6">
            {flow.map((step, index) => (
              <div
                key={step}
                className="rounded-md border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950"
              >
                <p className="text-xs text-civic">0{index + 1}</p>
                <p className="mt-1 text-xs font-semibold leading-5">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ArchitectureColumn({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900">
      <h3 className="font-semibold">{title}</h3>
      <div className="mt-4 space-y-3">
        {items.map((item) => (
          <div
            key={item}
            className="rounded-md border border-slate-200 bg-white p-3 text-sm leading-6 dark:border-slate-800 dark:bg-slate-950"
          >
            {item}
          </div>
        ))}
      </div>
    </div>
  );
}
