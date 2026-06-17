export type Role = "user" | "assistant" | "system";

export type ChatMessage = {
  id?: string;
  role: Role;
  content: string;
  createdAt?: string;
};

export type AgentName =
  | "orchestrator"
  | "research"
  | "memory"
  | "outage"
  | "llm";

export type AgentResult = {
  agent: AgentName;
  title: string;
  content: string;
  sources?: SearchResult[];
  metadata?: Record<string, unknown>;
};

export type OrchestratorResponse = {
  route: AgentName[];
  answer: string;
  agentResults: AgentResult[];
  recommendations?: string[];
};

export type SearchResult = {
  title: string;
  url: string;
  snippet: string;
};

export type MemoryRecord = {
  userId: string;
  role: Role;
  content: string;
  topic?: string;
  createdAt: Date;
};

export type OutageSeverity = "low" | "medium" | "high" | "critical";

export type OutageReport = {
  id: string;
  district: string;
  feeder: string;
  affectedCustomers: number;
  startedAt: string;
  estimatedRestoreMinutes: number;
  severity: OutageSeverity;
  cause: string;
  status: "simulated" | "reported" | "investigating" | "restoring" | "resolved";
  notes: string;
  coordinates: {
    lat: number;
    lng: number;
  };
};

export type OutageAnalysis = {
  report: OutageReport;
  riskScore: number;
  summary: string;
  recommendations: string[];
};
