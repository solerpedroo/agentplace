import type { PulseReport } from "@/lib/types";
import { formatCurrency, formatPercent } from "@/lib/utils";

function csvEscape(value: string | number) {
  let text = String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  if (/[",\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

export function reportMetricsCsv(report: PulseReport, meta: { demo: boolean; datasetVersion?: string }) {
  const { metrics, premises, criteria, recommendation, financialModel, narrative } = report;
  const rows: string[][] = [
    ["field", "value"],
    ["report_id", report.id],
    ["agent_id", report.agentId],
    ["recommendation", recommendation],
    ["demo_scenario", meta.demo ? "yes" : "no"],
    ["dataset_version", meta.datasetVersion ?? ""],
    ["financial_model", financialModel],
    ["accuracy", String(metrics.accuracy)],
    ["accuracy_display", formatPercent(metrics.accuracy)],
    ["min_accuracy", String(criteria.minAccuracy)],
    ["critical_errors", String(metrics.criticalErrors)],
    ["max_critical_errors", String(criteria.maxCriticalErrors)],
    ["cases_total", String(metrics.casesTotal)],
    ["cases_matched", String(metrics.casesMatched)],
    ["net_monthly_savings", String(metrics.netMonthlySavings)],
    ["net_monthly_savings_display", formatCurrency(metrics.netMonthlySavings)],
    ["min_monthly_net_savings", String(criteria.minMonthlyNetSavings)],
    ["baseline_cost", String(metrics.baselineCost)],
    ["agent_cost", String(metrics.agentCost)],
    ["recurring_monthly_cost", String(metrics.recurringMonthlyCost)],
    ["initial_investment", String(metrics.initialInvestment)],
    ["annual_roi", metrics.annualRoi == null ? "" : String(metrics.annualRoi)],
    ["monthly_volume", String(premises.monthlyVolume)],
    ["baseline_minutes_per_case", String(premises.baselineMinutesPerCase)],
    ["agent_price_per_unit", String(premises.agentPricePerUnit)],
    ["limitations", "Projeção usa premissas declaradas; amostra sintética; não substitui auditoria contábil."],
    ["narrative", narrative],
  ];
  return rows.map((row) => row.map(csvEscape).join(",")).join("\n");
}

export function downloadTextFile(filename: string, content: string, mime = "text/csv;charset=utf-8") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function printReportSection(elementId: string) {
  const node = document.getElementById(elementId);
  if (!node) {
    window.print();
    return;
  }
  document.body.dataset.printTarget = elementId;
  window.print();
  delete document.body.dataset.printTarget;
}