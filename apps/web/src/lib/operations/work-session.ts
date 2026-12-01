import type { DiscoverySession, FleetAgentRecord, PulseReport, TrialCriteria } from "@/lib/types";
import type { PulseSnapshot } from "@/lib/store/pulse-persistence";

const DEMO_REPORT_IDS = new Set(["demo", "demo-ajustar", "demo-manter"]);

export function isDemoDiscovery(discovery: DiscoverySession | null | undefined) {
  return Boolean(discovery?.id.startsWith("disc_demo"));
}

export function isDemoReport(report: PulseReport | null | undefined) {
  if (!report) return false;
  if (DEMO_REPORT_IDS.has(report.id)) return true;
  if (report.id.startsWith("rep_demo")) return true;
  if (report.id.startsWith("rep_")) return false;
  return isDemoDiscovery({ id: report.discoveryId } as DiscoverySession);
}

export function isDemoFleetEntry(entry: FleetAgentRecord) {
  return isDemoReportId(entry.reportId);
}

export function workDiscovery(discovery: DiscoverySession | null) {
  return discovery && !isDemoDiscovery(discovery) ? discovery : null;
}

export function workReport(report: PulseReport | null) {
  return report && !isDemoReport(report) ? report : null;
}

export function workFleet(fleet: FleetAgentRecord[]) {
  return fleet.filter((entry) => !isDemoFleetEntry(entry));
}

export function hasActiveWorkSession(pulse: PulseSnapshot, fleet: FleetAgentRecord[], checkpoint?: unknown) {
  return Boolean(
    workDiscovery(pulse.discovery) ||
      workReport(pulse.report) ||
      workFleet(fleet).length ||
      checkpoint,
  );
}

export function isDemoPulseSnapshot(pulse: PulseSnapshot) {
  const discoveryDemo = isDemoDiscovery(pulse.discovery);
  const reportDemo = isDemoReport(pulse.report);
  if (discoveryDemo && reportDemo) return true;
  if (discoveryDemo && !pulse.report) return true;
  if (reportDemo && !workDiscovery(pulse.discovery)) return true;
  return false;
}

export function isDemoReportId(reportId: string | undefined) {
  if (!reportId) return false;
  return reportId.startsWith("rep_demo") || DEMO_REPORT_IDS.has(reportId);
}

export function resolveReportById(pulse: PulseSnapshot, reportId: string | undefined) {
  if (!reportId || isDemoReportId(reportId)) return null;
  const current = workReport(pulse.report);
  if (current?.id === reportId) return current;
  for (const cycle of Object.values(pulse.history)) {
    const found = workReport(cycle.report);
    if (found?.id === reportId) return found;
  }
  return null;
}

export function monthlyInvestmentEstimate(pulse: PulseSnapshot) {
  const report = workReport(pulse.report);
  if (report) return report.metrics.agentCost;
  const discovery = workDiscovery(pulse.discovery);
  if (discovery) {
    const recurring = discovery.economics.recurringMonthlyCost + discovery.agentPricePerUnit * discovery.monthlyVolume;
    const labor = (discovery.economics.humanMinutesPerCase * discovery.monthlyVolume) / 60;
    return labor * discovery.baselineHourlyCost + recurring;
  }
  return null;
}

export function monitoringBaselineAccuracy(
  monitoredAgentId: string,
  pulse: PulseSnapshot,
  fleetReport: PulseReport | null,
) {
  const candidates = [fleetReport, workReport(pulse.report)].filter(Boolean) as PulseReport[];
  const matched = candidates.find((entry) => entry.agentId === monitoredAgentId);
  return matched?.metrics.accuracy ?? 0.9;
}

export function monitoringCriteriaFromReport(report: PulseReport | null): TrialCriteria & { maxReviewRate: number } {
  const maxReviewRate = 0.2;
  if (!report) {
    return { minAccuracy: 0.85, maxCriticalErrors: 5, minMonthlyNetSavings: 0, maxReviewRate };
  }
  return { ...report.criteria, maxReviewRate };
}