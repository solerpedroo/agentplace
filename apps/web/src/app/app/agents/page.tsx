"use client";

import Link from "next/link";
import { usePulseStore } from "@/lib/store/pulse-store";
import { useFleetStore } from "@/lib/store/fleet-store";
import { getAgent } from "@/lib/fixtures/agents";
import { AGENT_CATEGORIES, type FleetStatus } from "@/lib/types";
import { canTransitionFleet } from "@/lib/fleet/transitions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";

const statusLabel: Record<FleetStatus, string> = {
  evaluating: "Em avaliação",
  hire_requested: "Contratação solicitada (demo)",
  active_demo: "Ativo · demonstração",
  paused: "Pausado",
  cancelled: "Encerrado",
};

export default function FleetPage() {
  const discovery = usePulseStore((s) => s.discovery);
  const agents = useFleetStore((s) => s.agents);
  const transition = useFleetStore((s) => s.transition);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="space-y-2">
        <Badge variant="outline">Gestão demonstrativa</Badge>
        <h1 className="font-display text-3xl font-semibold">Meus agentes</h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Acompanhe solicitações e ativações de exemplo neste navegador. Não representa contrato ou cobrança real.
        </p>
      </header>

      {!agents.length && (
        <div className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">
          Nenhum agente registrado. Conclua um relatório com recomendação de contratação ou inicie um experimento no Pulse.
          <Button asChild variant="outline" className="mt-4"><Link href="/app/pulse/discovery">Abrir Discovery</Link></Button>
        </div>
      )}

      <ul className="space-y-4">
        {agents.map((record) => {
          const agent = getAgent(record.agentId);
          if (!agent) return null;
          const actions = (["active_demo", "paused", "cancelled"] as const).filter((status) => canTransitionFleet(record.status, status));
          return (
            <li key={record.id} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-muted-foreground">{AGENT_CATEGORIES[agent.category]}</p>
                  <h2 className="text-xl font-semibold">{agent.name}</h2>
                  <p className="text-sm text-muted-foreground">{record.routineLabel}</p>
                </div>
                <Badge>{statusLabel[record.status]}</Badge>
              </div>
              <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-3">
                <div><dt className="text-muted-foreground">Custo mensal estimado</dt><dd className="font-semibold">{formatCurrency(record.monthlyEstimate)}</dd></div>
                <div><dt className="text-muted-foreground">Atualizado</dt><dd>{new Date(record.updatedAt).toLocaleString("pt-BR")}</dd></div>
                <div><dt className="text-muted-foreground">Modo</dt><dd>{agent.executionMode.replace(/_/g, " ")}</dd></div>
              </dl>
              <details className="mt-3 text-sm text-muted-foreground">
                <summary className="cursor-pointer font-medium text-foreground">Histórico de eventos</summary>
                <ol className="mt-2 space-y-1">
                  {record.events.map((event) => (
                    <li key={`${event.at}-${event.status}`}>{new Date(event.at).toLocaleString("pt-BR")} · {statusLabel[event.status]} — {event.detail}</li>
                  ))}
                </ol>
              </details>
              {actions.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {actions.map((status) => (
                    <Button key={status} type="button" variant="outline" size="sm"
                      onClick={() => transition(record.id, status, `Gestor alterou o estado para ${statusLabel[status]}.`)}>
                      {status === "active_demo" ? "Ativar demo" : status === "paused" ? "Pausar" : "Encerrar"}
                    </Button>
                  ))}
                  <Button asChild variant="ghost" size="sm"><Link href={`/app/pulse/monitoring?agent=${agent.id}`}>Monitorar</Link></Button>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {discovery && !agents.length && (
        <p className="text-sm text-muted-foreground">Experimento em andamento: {discovery.routineLabel}. Conclua o relatório para registrar contratação demonstrativa.</p>
      )}
    </div>
  );
}