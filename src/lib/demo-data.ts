import type { OutageReport } from "./types";

export const demoOutages: OutageReport[] = [
  {
    id: "OUT-1024",
    district: "North Grid",
    feeder: "NG-14",
    affectedCustomers: 1280,
    startedAt: new Date(Date.now() - 42 * 60 * 1000).toISOString(),
    estimatedRestoreMinutes: 75,
    severity: "high",
    cause: "Transformer overload after peak demand spike",
    status: "investigating",
    notes: "Two schools and one clinic are inside the feeder boundary.",
    coordinates: { lat: 24.918, lng: 67.097 }
  },
  {
    id: "OUT-2048",
    district: "Harbor District",
    feeder: "HD-03",
    affectedCustomers: 410,
    startedAt: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
    estimatedRestoreMinutes: 35,
    severity: "medium",
    cause: "Underground cable fault",
    status: "restoring",
    notes: "Traffic signal backup batteries are active at two intersections.",
    coordinates: { lat: 24.844, lng: 67.025 }
  },
  {
    id: "OUT-4096",
    district: "East Medical Zone",
    feeder: "EM-07",
    affectedCustomers: 220,
    startedAt: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
    estimatedRestoreMinutes: 25,
    severity: "critical",
    cause: "Substation relay trip near hospital corridor",
    status: "reported",
    notes: "Hospital backup generation is running; dispatch crew required immediately.",
    coordinates: { lat: 24.899, lng: 67.138 }
  }
];

export const demoMemories = [
  "The user prefers concise operational summaries with action items.",
  "CivicVoice AI demo city has priority assets: hospitals, water pumps, schools, and major traffic corridors.",
  "For smart-city incidents, recommend citizen messaging, crew dispatch priority, and backup-power checks."
];
