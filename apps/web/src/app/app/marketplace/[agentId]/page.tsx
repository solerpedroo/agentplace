"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { getAgent } from "@/lib/fixtures/agents";
import { formatPercent } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function AgentDetailPage() {
  const params = useParams<{ agentId: string }>();
  const agent = getAgent(params.agentId);

  if (!agent) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <h1 className="font-display text-2xl">Agente não encontrado</h1>
        <Button asChild variant="outline">
          <Link href="/app/marketplace">Voltar ao catálogo</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline">Catálogo de exemplo</Badge>
          <Badge variant="outline">{agent.vendor}</Badge>
          <Badge variant="secondary">{agent.tier}</Badge>
        </div>
        <h1 className="mt-3 font-display text-3xl font-semibold">{agent.name}</h1>
        <p className="mt-2 text-muted-foreground">{agent.tagline}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Tarefa</CardTitle>
          <CardDescription>{agent.task}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 text-sm md:grid-cols-3">
          <div>
            <p className="text-muted-foreground">Preço</p>
            <p className="text-lg font-semibold">
              {agent.pricePerUnit.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
              <span className="text-sm font-normal text-muted-foreground">
                {" "}
                {agent.priceUnitLabel}
              </span>
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Estimativa mensal*</p>
            <p className="text-lg font-semibold">
              R$ {agent.monthlyEstimate.toLocaleString("pt-BR")}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Precisão declarada pelo fornecedor</p>
            <p className="text-lg font-semibold">
              {formatPercent(agent.accuracyClaim)}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Limites</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-2 pl-4 text-sm text-muted-foreground">
              {agent.limits.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Falhas conhecidas</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-2 pl-4 text-sm text-muted-foreground">
              {agent.knownFailureModes.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Compatibilidade</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {agent.compatibility.map((c) => (
            <Badge key={c} variant="outline">
              {c}
            </Badge>
          ))}
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-3">
        <Button size="lg" asChild>
          <Link href="/app/pulse/discovery">Avaliar minha rotina com o Pulse</Link>
        </Button>
        <Button size="lg" variant="outline" asChild>
          <Link href="/app/marketplace">Voltar ao catálogo</Link>
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        *Estimativa ilustrativa para cerca de 2.000 documentos por mês. O Pulse
        primeiro verifica a compatibilidade com a rotina, depois calcula a projeção
        com os dados do diagnóstico.
      </p>
    </div>
  );
}
