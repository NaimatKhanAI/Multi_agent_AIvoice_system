import { demoOutages } from "../demo-data";
import type { AgentResult, OutageAnalysis, OutageReport, OutageSeverity } from "../types";
import { insertOutageReports, listOutageReports } from "../services/mysql";

const severityWeight: Record<OutageSeverity, number> = {
  low: 20,
  medium: 42,
  high: 68,
  critical: 86
};

export class PowerOutageAgent {
  async listOutages() {
    try {
      const reports = await listOutageReports(12);

      return reports.length > 0 ? reports : demoOutages;
    } catch {
      return demoOutages;
    }
  }

  async simulate(prompt = ""): Promise<OutageAnalysis[]> {
    const reports = demoOutages.map((outage, index) => ({
      ...outage,
      id: `SIM-${Date.now()}-${index + 1}`,
      startedAt: new Date(Date.now() - (index + 1) * 11 * 60 * 1000).toISOString(),
      status: "simulated" as const,
      notes: prompt ? `${outage.notes} Scenario note: ${prompt}` : outage.notes
    }));

    try {
      await insertOutageReports(reports);
    } catch {
      // Demo data still returns even if MySQL is unavailable.
    }

    return reports.map((report) => this.analyzeReport(report));
  }

  async analyze(input: string): Promise<AgentResult> {
    const needsSimulation = /simulate|scenario|failure|drill/i.test(input);
    const analyses = needsSimulation
      ? await this.simulate(input)
      : (await this.listOutages()).map((report) => this.analyzeReport(report));

    const critical = analyses.filter((item) => item.report.severity === "critical");
    const totalAffected = analyses.reduce(
      (sum, item) => sum + item.report.affectedCustomers,
      0
    );
    const recommendations = Array.from(
      new Set(analyses.flatMap((item) => item.recommendations))
    ).slice(0, 6);

    return {
      agent: "outage",
      title: "Smart City Power Outage Agent",
      content: [
        `${needsSimulation ? "Simulated" : "Analyzed"} ${analyses.length} outage event(s), affecting about ${totalAffected.toLocaleString()} customers.`,
        critical.length
          ? `${critical.length} critical event(s) need immediate dispatch coordination.`
          : "No critical event is active, but restoration and public updates should continue.",
        `Top affected zone: ${analyses[0]?.report.district ?? "unknown"}.`
      ].join(" "),
      metadata: { analyses, recommendations },
      sources: [
        {
          title: "Demo smart-grid telemetry",
          url: "local://demo/outages",
          snippet: "Synthetic feeder, severity, and customer impact records for hackathon demo use."
        }
      ]
    };
  }

  analyzeReport(report: OutageReport): OutageAnalysis {
    const durationMinutes = Math.max(
      1,
      Math.round((Date.now() - new Date(report.startedAt).getTime()) / 60000)
    );
    const impactScore = Math.min(100, report.affectedCustomers / 35);
    const durationScore = Math.min(30, durationMinutes / 3);
    const riskScore = Math.min(
      100,
      Math.round(severityWeight[report.severity] + impactScore + durationScore)
    );

    const recommendations = [
      report.severity === "critical" || riskScore > 85
        ? "Dispatch the nearest high-voltage crew and notify emergency management."
        : "Keep restoration crew assigned and verify feeder isolation status.",
      report.affectedCustomers > 1000
        ? "Send public SMS updates with estimated restoration windows every 30 minutes."
        : "Post localized app and web updates for affected blocks.",
      /hospital|clinic|medical/i.test(`${report.district} ${report.notes}`)
        ? "Confirm backup generation status for medical facilities and water pumps."
        : "Check backup power for traffic signals and priority civic assets.",
      "Prepare a post-restoration root cause note for city operations."
    ];

    return {
      report,
      riskScore,
      summary: `${report.district} feeder ${report.feeder} is ${report.status}; estimated restoration is ${report.estimatedRestoreMinutes} minutes.`,
      recommendations
    };
  }
}
