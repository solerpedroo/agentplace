"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CATALOG_AGENTS } from "@/lib/fixtures/agents";
import { ROUTINES } from "@/lib/fixtures/routines";
import { usePulseStore } from "@/lib/store/pulse-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function DiscoveryPage() {
  const router = useRouter();
  const existing = usePulseStore((s) => s.discovery);
  const createDiscovery = usePulseStore((s) => s.createDiscovery);
  const startTrial = usePulseStore((s) => s.startTrial);

  const [step, setStep] = useState(0);
  const [routineId, setRoutineId] = useState(
    existing?.routineId ?? ROUTINES[0].id,
  );
  const routine = useMemo(
    () => ROUTINES.find((r) => r.id === routineId) ?? ROUTINES[0],
    [routineId],
  );
  const [agentId, setAgentId] = useState(
    existing?.agentId ?? "doc-triage-prime",
  );
  const [sampleSize, setSampleSize] = useState(existing?.sampleSize ?? 12);
  const [successCriteria, setSuccessCriteria] = useState(
    existing?.successCriteria ??
      "Acurácia ≥ 90% e zero erros críticos em documentos jurídicos sensíveis",
  );
  const [unacceptableError, setUnacceptableError] = useState(
    existing?.unacceptableError ??
      "Classificar contrato/procuração sensível sem flag de revisão humana",
  );
  const [baselineMinutes, setBaselineMinutes] = useState(
    existing?.baselineMinutesPerCase ?? routine.defaultBaselineMinutes,
  );
  const [hourlyCost, setHourlyCost] = useState(
    existing?.baselineHourlyCost ?? 75,
  );
  const [monthlyVolume, setMonthlyVolume] = useState(
    existing?.monthlyVolume ?? routine.defaultMonthlyVolume,
  );

  function freezeAndStart() {
    createDiscovery({
      routineId: routine.id,
      routineLabel: routine.label,
      agentId,
      sampleSize,
      successCriteria,
      unacceptableError,
      baselineMinutesPerCase: baselineMinutes,
      baselineHourlyCost: hourlyCost,
      monthlyVolume,
    });
    const trial = startTrial();
    if (!trial) {
      toast.error("Não foi possível iniciar o teste");
      return;
    }
    toast.success("Critérios salvos. Teste pronto para execução.");
    router.push(`/app/pulse/trials/${trial.id}`);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-brand">
          Pulse · Discovery
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold">
          Prepare o teste do agente
        </h1>
        <p className="mt-2 text-muted-foreground">
          Escolha uma rotina, defina como julgar as respostas e informe quanto a tarefa custa hoje.
        </p>
      </div>

      <ol aria-label="Preparação do teste" className="grid grid-cols-3 gap-2">
        {["Rotina", "Critérios", "Custo atual"].map((label, i) => (
          <li key={label} aria-current={step === i ? "step" : undefined}
            className={`rounded-lg border px-2 py-2 text-center text-sm ${step === i ? "border-brand bg-brand/10 font-semibold text-brand" : "bg-card text-muted-foreground"}`}>
            {i + 1}. {label}
          </li>
        ))}
      </ol>

      {step === 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Rotina e agente</CardTitle>
            <CardDescription>
              A demonstração usa casos fictícios de triagem e conferência documental.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm font-medium">Rotina</p>
              <div className="grid gap-2">
                {ROUTINES.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    aria-pressed={routineId === r.id}
                    onClick={() => {
                      setRoutineId(r.id);
                      setBaselineMinutes(r.defaultBaselineMinutes);
                      setMonthlyVolume(r.defaultMonthlyVolume);
                    }}
                    className={`rounded-xl border p-4 text-left transition-colors ${
                      routineId === r.id
                        ? "border-brand bg-brand/5"
                        : "border-border hover:bg-accent/40"
                    }`}
                  >
                    <p className="font-medium">{r.label}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {r.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium">Agente</p>
              <div className="grid gap-2">
                {CATALOG_AGENTS.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    aria-pressed={agentId === a.id}
                    onClick={() => setAgentId(a.id)}
                    className={`rounded-xl border p-3 text-left ${
                      agentId === a.id
                        ? "border-brand bg-brand/5"
                        : "border-border hover:bg-accent/40"
                    }`}
                  >
                    <p className="font-medium">{a.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {a.vendor} · R$ {a.pricePerUnit.toFixed(2)}/doc
                    </p>
                  </button>
                ))}
              </div>
            </div>
            <Button onClick={() => setStep(1)}>Definir critérios</Button>
          </CardContent>
        </Card>
      )}

      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Amostra e critérios</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="sample">Tamanho da amostra</Label>
              <Input
                id="sample"
                type="number"
                min={6}
                max={12}
                value={sampleSize}
                onChange={(e) => setSampleSize(Number(e.target.value))}
              />
              <p className="text-xs text-muted-foreground">
                Escolha entre 6 e 12 casos fictícios com respostas de referência.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="success">Critério de sucesso</Label>
              <Textarea
                id="success"
                value={successCriteria}
                onChange={(e) => setSuccessCriteria(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bad">Erro inaceitável</Label>
              <Textarea
                id="bad"
                value={unacceptableError}
                onChange={(e) => setUnacceptableError(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(0)}>
                Voltar
              </Button>
              <Button onClick={() => setStep(2)}>Informar custo atual</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle>Quanto custa a rotina atual?</CardTitle>
            <CardDescription>
              Esses valores servem de referência para estimar o ganho após o teste.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="mins">Minutos por caso</Label>
                <Input
                  id="mins"
                  type="number"
                  min={1}
                  value={baselineMinutes}
                  onChange={(e) => setBaselineMinutes(Number(e.target.value))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cost">Custo por hora (R$)</Label>
                <Input
                  id="cost"
                  type="number"
                  min={1}
                  value={hourlyCost}
                  onChange={(e) => setHourlyCost(Number(e.target.value))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="vol">Casos por mês</Label>
                <Input
                  id="vol"
                  type="number"
                  min={100}
                  value={monthlyVolume}
                  onChange={(e) => setMonthlyVolume(Number(e.target.value))}
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(1)}>
                Voltar
              </Button>
              <Button onClick={freezeAndStart}>
                Salvar critérios e abrir teste
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
