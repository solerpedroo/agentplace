"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion } from "motion/react";
import { toast } from "sonner";
import { CheckCircle2, AlertTriangle } from "lucide-react";
import { SAMPLE_CASES } from "@/lib/fixtures/sample-cases";
import { getAgent } from "@/lib/fixtures/agents";
import { usePulseStore } from "@/lib/store/pulse-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { KpiStat } from "@/components/charts/kpi-stat";
import { CaseOutcomePie } from "@/components/charts/roi-overview";
import { formatPercent } from "@/lib/utils";
import { trialStatusLabel } from "@/lib/utils";

export default function TrialJobPage() {
  const params = useParams<{ trialId: string }>();
  const router = useRouter();
  const trial = usePulseStore((s) => s.trial);
  const discovery = usePulseStore((s) => s.discovery);
  const report = usePulseStore((s) => s.report);
  const advance = usePulseStore((s) => s.advanceTrialRunning);
  const markReviewed = usePulseStore((s) => s.markCaseReviewed);
  const completeReview = usePulseStore((s) => s.completeHumanReview);

  useEffect(() => {
    if (!trial || trial.id !== params.trialId) return;
    if (trial.status === "queued") {
      const t = setTimeout(() => advance(), 600);
      return () => clearTimeout(t);
    }
    if (trial.status === "running") {
      const t = setTimeout(() => advance(), 1100);
      return () => clearTimeout(t);
    }
  }, [trial, params.trialId, advance]);

  const agent = trial ? getAgent(trial.agentId) : null;
  const reviewedCount = trial?.results.filter((r) => r.reviewed).length ?? 0;
  const progress = trial
    ? trial.status === "queued"
      ? 10
      : trial.status === "running"
        ? 55
        : trial.status === "needs_review"
          ? 55 + (reviewedCount / trial.results.length) * 40
          : 100
    : 0;

  const liveStats = useMemo(() => {
    if (!trial) return null;
    const matched = trial.results.filter((r) => r.matched).length;
    const critical = trial.results.filter((r) => r.criticalError).length;
    return {
      accuracy: matched / trial.results.length,
      critical,
      matched,
      total: trial.results.length,
    };
  }, [trial]);

  const cases = useMemo(() => {
    if (!trial) return [];
    return trial.results.map((r) => {
      const sample = SAMPLE_CASES.find((s) => s.id === r.caseId)!;
      return { ...r, sample };
    });
  }, [trial]);

  if (!trial || trial.id !== params.trialId) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <h1 className="font-display text-2xl">Trial não encontrado</h1>
        <p className="text-muted-foreground">
          Inicie pelo Discovery ou carregue o modo demo.
        </p>
        <Button asChild>
          <Link href="/app/pulse/discovery">Preparar teste</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-brand">
            Teste supervisionado
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold">
            {agent?.name ?? "Agente"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {discovery?.routineLabel} · {trial.results.length} casos
          </p>
        </div>
        <Badge
          variant={
            trial.status === "completed"
              ? "success"
              : trial.status === "needs_review"
                ? "warning"
                : "secondary"
          }
        >
          {trialStatusLabel[trial.status]}
        </Badge>
      </div>

      <div className="panel-glass rounded-3xl p-5">
        <div className="mb-3 flex items-center justify-between text-sm">
          <p className="font-medium">Progresso do teste</p>
          <p className="text-muted-foreground">{Math.round(progress)}%</p>
        </div>
        <Progress value={progress} />
        <p className="mt-2 text-xs text-muted-foreground">
          O relatório fica disponível depois que todos os casos forem revisados.
        </p>
      </div>

      {liveStats && trial.status !== "queued" && (
        <div className="grid gap-4 lg:grid-cols-5">
          <div className="grid gap-4 sm:grid-cols-3 lg:col-span-3 lg:grid-cols-3">
            <KpiStat
              label="Casos corretos"
              value={formatPercent(liveStats.accuracy)}
              hint={`${liveStats.matched}/${liveStats.total}`}
              tone="brand"
            />
            <KpiStat
              label="Críticos"
              value={String(liveStats.critical)}
              tone={liveStats.critical ? "danger" : "success"}
              delay={0.05}
            />
            <KpiStat
              label="Revisão humana"
              value={`${reviewedCount}/${liveStats.total}`}
              delay={0.1}
            />
          </div>
          <div className="panel-glass rounded-3xl p-4 lg:col-span-2">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">
              Desfechos
            </p>
            <div className="h-40">
              <CaseOutcomePie results={trial.results} />
            </div>
          </div>
        </div>
      )}

      {(trial.status === "needs_review" || trial.status === "completed") && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold">
              Casos · esperado vs obtido
            </h2>
            <p className="text-sm text-muted-foreground">
              Revisados {reviewedCount}/{trial.results.length}
            </p>
          </div>

          {cases.map(({ sample, ...result }, i) => (
            <motion.div
              key={result.caseId}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.03, 0.3) }}
              className="panel-glass flex flex-col gap-3 rounded-2xl p-4 md:flex-row md:items-center md:justify-between"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium">{sample.title}</p>
                  {result.criticalError && (
                    <Badge variant="danger">
                      <AlertTriangle className="mr-1 h-3 w-3" />
                      erro crítico
                    </Badge>
                  )}
                  {result.matched ? (
                    <Badge variant="success">Correto</Badge>
                  ) : (
                    <Badge variant="warning">Divergência</Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  Esperado: <strong>{sample.expectedLabel}</strong>
                  {sample.expectedCritical ? " (crítico)" : ""} · Obtido:{" "}
                  <strong>{result.predictedLabel}</strong>
                </p>
              </div>
              {trial.status === "needs_review" && (
                <Button
                  size="sm"
                  variant={result.reviewed ? "secondary" : "outline"}
                  disabled={result.reviewed}
                  onClick={() => {
                    markReviewed(result.caseId, "ok");
                    toast.message(`Caso ${result.caseId} revisado`);
                  }}
                >
                  {result.reviewed ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" /> Revisado
                    </>
                  ) : (
                    "Marcar revisão"
                  )}
                </Button>
              )}
            </motion.div>
          ))}

          {trial.status === "needs_review" && (
            <Button
              size="lg"
              disabled={reviewedCount < trial.results.length}
              onClick={() => {
                const next = completeReview();
                if (!next) {
                  toast.error("Revise todos os casos antes de concluir");
                  return;
                }
                toast.success("Revisão concluída. Relatório disponível.");
                router.push(`/app/pulse/reports/${next.id}`);
              }}
            >
              Concluir revisão humana
            </Button>
          )}

          {trial.status === "completed" && report && (
            <Button asChild size="lg">
              <Link href={`/app/pulse/reports/${report.id}`}>
                Abrir relatório
              </Link>
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
