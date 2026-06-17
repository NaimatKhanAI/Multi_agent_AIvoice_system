import { NextRequest, NextResponse } from "next/server";
import { PowerOutageAgent } from "@/lib/agents/power-outage-agent";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const outageAgent = new PowerOutageAgent();

export async function GET() {
  const reports = await outageAgent.listOutages();
  const analyses = reports.map((report) => outageAgent.analyzeReport(report));

  return NextResponse.json({
    reports,
    analyses,
    recommendations: Array.from(
      new Set(analyses.flatMap((analysis) => analysis.recommendations))
    ).slice(0, 6)
  });
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const result = await outageAgent.analyze(body.prompt ?? "simulate outage drill");
  return NextResponse.json(result);
}
