"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, FileText } from "lucide-react";
import { CATALOG_AGENTS } from "@/lib/fixtures/agents";
import { formatPercent } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AgentCompareChart } from "@/components/charts/agent-compare-chart";

const priceFormat = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export default function MarketplacePage() {
  const [sort, setSort] = useState("default");
  const agents = [...CATALOG_AGENTS];
  if (sort === "price") agents.sort((a, b) => a.pricePerUnit - b.pricePerUnit);
  if (sort === "accuracy") agents.sort((a, b) => b.accuracyClaim - a.accuracyClaim);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="space-y-3">
        <Badge variant="outline">Catálogo de demonstração</Badge>
        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Agentes para triagem documental</h1>
        <p className="max-w-2xl text-muted-foreground">
          Confira o preço por documento e as limitações de cada agente. A precisão declarada vem do fornecedor. Use o Pulse para avaliar o desempenho na rotina do teste.
        </p>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <p className="text-sm text-muted-foreground">{agents.length} agentes de exemplo</p>
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="catalog-order" className="text-sm font-medium">Ordenar por</label>
          <select id="catalog-order" value={sort} onChange={(event) => setSort(event.target.value)}
            className="min-h-10 rounded-lg border border-input bg-card px-3 text-sm focus-visible:outline-2 focus-visible:outline-ring">
            <option value="default">Ordem do catálogo</option>
            <option value="price">Menor preço</option>
            <option value="accuracy">Maior precisão declarada</option>
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {agents.map((agent) => (
          <article key={agent.id} className="flex min-w-0 flex-col rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div className="rounded-lg bg-brand/10 p-2.5 text-brand"><FileText className="size-5" aria-hidden="true" /></div>
              {agent.recommended && <Badge variant="secondary">Agente da demo Pulse</Badge>}
            </div>
            <p className="mt-4 text-xs font-medium text-muted-foreground">{agent.vendor}</p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight">{agent.name}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{agent.task}</p>
            <dl className="my-4 grid grid-cols-2 gap-3 rounded-xl bg-muted/60 p-3">
              <div><dt className="text-xs text-muted-foreground">Por documento</dt><dd className="mt-1 text-lg font-semibold tabular-nums">{priceFormat.format(agent.pricePerUnit)}</dd></div>
              <div><dt className="text-xs text-muted-foreground">Precisão declarada</dt><dd className="mt-1 text-lg font-semibold tabular-nums">{formatPercent(agent.accuracyClaim, 0)}</dd></div>
            </dl>
            <p className="mb-5 text-sm text-muted-foreground"><strong className="font-medium text-foreground">Limite conhecido</strong><br />{agent.knownFailureModes[0]}</p>
            <Button asChild variant="outline" className="mt-auto w-full justify-between">
              <Link href={`/app/marketplace/${agent.id}`} aria-label={`Ver ficha de ${agent.name}`}>
                Ver ficha do agente <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </article>
        ))}
      </div>

      <details className="group rounded-2xl border border-border bg-card">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-5 py-3 font-semibold focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
          Ver gráfico comparativo <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>
        <div className="border-t border-border p-5">
          <p className="text-sm text-muted-foreground">Comparação entre a precisão declarada e o preço por documento, em centavos.</p>
          <div className="mt-4 h-72"><AgentCompareChart /></div>
        </div>
      </details>
    </div>
  );
}
