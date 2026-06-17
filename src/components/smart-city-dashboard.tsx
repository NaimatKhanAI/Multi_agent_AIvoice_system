"use client";

import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Bot,
  Brain,
  Building2,
  Gauge,
  Headphones,
  Loader2,
  RadioTower,
  RefreshCw,
  Send,
  ShieldCheck,
  Siren,
  Zap
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ChatApp } from "./chat-app";
import type { OutageAnalysis } from "@/lib/types";

type HealthServices = Record<string, unknown>;

const agentTimeline = [
  {
    title: "Voice Interface",
    detail: "Accepts spoken or typed requests",
    icon: Headphones
  },
  {
    title: "Orchestrator Agent",
    detail: "Routes intent to memory, LLM, and outage intelligence",
    icon: Bot
  },
  {
    title: "Memory Agent",
    detail: "Reads user context from MySQL",
    icon: Brain
  },
  {
    title: "Outage Agent",
    detail: "Scores incidents and generates response actions",
    icon: RadioTower
  }
];

const zoneLayout = [
  "North Grid",
  "Central Market",
  "East Medical Zone",
  "Harbor District",
  "Civic Center",
  "South Residential",
  "Industrial Loop",
  "Airport Corridor",
  "West Transit"
];

export function SmartCityDashboard() {
  const [showDemo, setShowDemo] = useState(false);
  const [health, setHealth] = useState<HealthServices>({});
  const [outages, setOutages] = useState<OutageAnalysis[]>([]);
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [simulating, setSimulating] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [healthResponse, outageResponse] = await Promise.all([
        fetch("/api/health", { cache: "no-store" }),
        fetch("/api/outages", { cache: "no-store" })
      ]);
      const healthData = await healthResponse.json();
      const outageData = await outageResponse.json();
      setHealth(healthData.services ?? {});
      setOutages(outageData.analyses ?? []);
      setRecommendations(outageData.recommendations ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  async function simulateIncident() {
    setSimulating(true);
    try {
      await fetch("/api/outages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt:
            "simulate a multi-zone evening load spike with one medical corridor risk"
        })
      });
      await refresh();
    } finally {
      setSimulating(false);
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      refresh();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [refresh]);

  const metrics = useMemo(() => {
    const affected = outages.reduce(
      (sum, item) => sum + item.report.affectedCustomers,
      0
    );
    const critical = outages.filter(
      (item) => item.report.severity === "critical" || item.riskScore >= 85
    ).length;
    const averageRisk =
      outages.length === 0
        ? 0
        : Math.round(
            outages.reduce((sum, item) => sum + item.riskScore, 0) /
              outages.length
          );
    const activeFeeders = new Set(outages.map((item) => item.report.feeder)).size;

    return {
      affected,
      critical,
      averageRisk,
      activeFeeders
    };
  }, [outages]);

  const highestRisk = useMemo(
    () => outages.slice().sort((a, b) => b.riskScore - a.riskScore)[0],
    [outages]
  );

  if (showDemo) {
    return <ChatApp />;
  }

  return (
    <main className="min-h-screen bg-[#edf3f2] text-ink dark:bg-[#0d1317] dark:text-slate-100">
      <div className="mx-auto max-w-[1500px] px-4 py-4">
        <header className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white/90 p-4 shadow-soft dark:border-slate-800 dark:bg-slate-950/90 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-lg bg-civic text-white">
              <Building2 size={23} />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-normal">
                Smart City Ops Dashboard
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Live incident intelligence for the CivicVoice AI demo.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-medium dark:border-slate-800"
            >
              <ArrowLeft size={16} />
              Landing
            </Link>
            <button
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-civic px-3 text-sm font-semibold text-white"
              onClick={() => setShowDemo(true)}
            >
              <Send size={16} />
              Launch Demo
            </button>
            <button
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-medium dark:border-slate-800"
              onClick={refresh}
            >
              {loading ? <Loader2 className="animate-spin" size={16} /> : <RefreshCw size={16} />}
              Refresh
            </button>
            <button
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-signal px-3 text-sm font-semibold text-white disabled:opacity-60"
              disabled={simulating}
              onClick={simulateIncident}
            >
              {simulating ? <Loader2 className="animate-spin" size={16} /> : <Siren size={16} />}
              Simulate Drill
            </button>
          </div>
        </header>

        <section className="mt-4 grid gap-4 md:grid-cols-4">
          <MetricCard
            icon={Zap}
            label="Affected Users"
            value={metrics.affected.toLocaleString()}
            detail="Across active feeder reports"
          />
          <MetricCard
            icon={AlertTriangle}
            label="Critical Incidents"
            value={String(metrics.critical)}
            detail="Risk score 85 or critical severity"
          />
          <MetricCard
            icon={Gauge}
            label="Average Risk"
            value={String(metrics.averageRisk)}
            detail="Weighted by severity and duration"
          />
          <MetricCard
            icon={RadioTower}
            label="Active Feeders"
            value={String(metrics.activeFeeders)}
            detail="Unique grid feeders in scope"
          />
        </section>

        <section className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_360px]">
          <div className="rounded-lg border border-slate-200 bg-white/90 p-4 shadow-soft dark:border-slate-800 dark:bg-slate-950/90">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold">City Zone Monitor</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Mock operational map powered by outage reports.
                </p>
              </div>
              <span className="rounded-md bg-civic/10 px-2.5 py-1 text-xs font-semibold text-civic">
                MySQL Live
              </span>
            </div>

            <div className="grid min-h-[380px] grid-cols-3 gap-3">
              {zoneLayout.map((zone) => {
                const outage = outages.find((item) => item.report.district === zone);
                const risk = outage?.riskScore ?? 0;
                return (
                  <div
                    key={zone}
                    className={`flex min-h-28 flex-col justify-between rounded-lg border p-3 ${
                      risk >= 85
                        ? "border-signal bg-signal/10"
                        : risk >= 65
                          ? "border-alert bg-alert/10"
                          : risk > 0
                            ? "border-civic bg-civic/10"
                            : "border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold">{zone}</p>
                      <span className="rounded-md bg-white px-2 py-1 text-xs font-bold text-ink dark:bg-slate-950 dark:text-slate-100">
                        {risk || "OK"}
                      </span>
                    </div>
                    <p className="text-xs leading-5 text-slate-600 dark:text-slate-400">
                      {outage
                        ? `${outage.report.feeder} affects ${outage.report.affectedCustomers.toLocaleString()} users`
                        : "No active report"}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <aside className="space-y-4">
            <div className="rounded-lg border border-slate-200 bg-white/90 p-4 shadow-soft dark:border-slate-800 dark:bg-slate-950/90">
              <h2 className="text-base font-semibold">Service Status</h2>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {Object.entries(health).map(([name, value]) => (
                  <div
                    key={name}
                    className="rounded-md border border-slate-200 p-3 dark:border-slate-800"
                  >
                    <p className="text-xs capitalize text-slate-500 dark:text-slate-400">
                      {name}
                    </p>
                    <p className="mt-1 text-sm font-semibold">
                      {value === true ? "Ready" : value === false ? "Offline" : String(value)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white/90 p-4 shadow-soft dark:border-slate-800 dark:bg-slate-950/90">
              <h2 className="text-base font-semibold">Highest Risk</h2>
              {highestRisk ? (
                <div className="mt-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold">{highestRisk.report.district}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {highestRisk.report.feeder} feeder
                      </p>
                    </div>
                    <div className="grid h-14 w-14 place-items-center rounded-lg bg-signal text-lg font-bold text-white">
                      {highestRisk.riskScore}
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">
                    {highestRisk.summary}
                  </p>
                </div>
              ) : (
                <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                  No active outage reports.
                </p>
              )}
            </div>
          </aside>
        </section>

        <section className="mt-4 grid gap-4 lg:grid-cols-[360px_minmax(0,1fr)]">
          <div className="rounded-lg border border-slate-200 bg-white/90 p-4 shadow-soft dark:border-slate-800 dark:bg-slate-950/90">
            <div className="flex items-center gap-2">
              <Activity size={18} className="text-civic" />
              <h2 className="font-semibold">Agent Activity Timeline</h2>
            </div>
            <div className="mt-4 space-y-3">
              {agentTimeline.map((item) => (
                <div
                  key={item.title}
                  className="flex gap-3 rounded-md border border-slate-200 p-3 dark:border-slate-800"
                >
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-civic/10 text-civic">
                    <item.icon size={17} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{item.title}</p>
                    <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-400">
                      {item.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white/90 p-4 shadow-soft dark:border-slate-800 dark:bg-slate-950/90">
            <div className="flex items-center gap-2">
              <ShieldCheck size={18} className="text-civic" />
              <h2 className="font-semibold">Recommended Actions</h2>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {recommendations.slice(0, 6).map((item) => (
                <div
                  key={item}
                  className="rounded-md border border-slate-200 p-3 text-sm leading-6 dark:border-slate-800"
                >
                  {item}
                </div>
              ))}
              {recommendations.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Recommendations will appear after outage analysis.
                </p>
              ) : null}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
  detail
}: {
  icon: typeof Zap;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white/90 p-4 shadow-soft dark:border-slate-800 dark:bg-slate-950/90">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
          <p className="mt-2 text-2xl font-semibold tracking-normal">{value}</p>
        </div>
        <div className="grid h-10 w-10 place-items-center rounded-lg bg-civic/10 text-civic">
          <Icon size={20} />
        </div>
      </div>
      <p className="mt-3 text-xs leading-5 text-slate-600 dark:text-slate-400">
        {detail}
      </p>
    </div>
  );
}
