"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, FileText, Search, Star } from "lucide-react";
import { AgentCompareChart } from "@/components/charts/agent-compare-chart";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AGENT_CATEGORIES, type AgentCategory, type CatalogAgent } from "@/lib/types";
import { filterCatalog, loadFavoriteIds, sortCatalog, toggleFavorite, type CatalogSort } from "@/lib/marketplace/query";
import { formatPercent } from "@/lib/utils";

const price = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

const executionLabels = {
  local_trial: "Trial local",
  demo_only: "Ficha demonstrativa",
  integration_required: "Integração necessária",
} as const;

export default function MarketplacePage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<AgentCategory | "all">("all");
  const [sort, setSort] = useState<CatalogSort>("featured");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState(() => loadFavoriteIds());
  const [compare, setCompare] = useState<string[]>([]);

  const agents = useMemo(() => {
    const filtered = filterCatalog({ query, category, executionMode: "all", favoritesOnly, favoriteIds });
    return sortCatalog(filtered, sort);
  }, [query, category, sort, favoritesOnly, favoriteIds]);

  function toggleCompare(id: string) {
    setCompare((current) => (current.includes(id) ? current.filter((item) => item !== id) : current.length < 3 ? [...current, id] : current));
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="space-y-3">
        <Badge variant="outline">Catálogo de demonstração</Badge>
        <h1 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">Marketplace de agentes</h1>
        <p className="max-w-2xl text-muted-foreground">
          Fornecedores fictícios com fichas completas. Somente agentes de triagem textual possuem executor local no Pulse; as demais entradas são demonstrativas ou exigem integração.
        </p>
      </header>

      <div className="grid gap-3 rounded-2xl border border-border bg-card p-4 md:grid-cols-4">
        <label className="md:col-span-2 space-y-1.5 text-sm">
          <span className="font-medium">Buscar</span>
          <span className="relative block">
            <Search className="pointer-events-none absolute left-3 top-2.5 size-4 text-muted-foreground" aria-hidden="true" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Nome, tarefa ou integração"
              className="h-10 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm" />
          </span>
        </label>
        <label className="space-y-1.5 text-sm">
          <span className="font-medium">Categoria</span>
          <select value={category} onChange={(e) => setCategory(e.target.value as AgentCategory | "all")}
            className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm">
            <option value="all">Todas</option>
            {Object.entries(AGENT_CATEGORIES).map(([key, label]) => (<option key={key} value={key}>{label}</option>))}
          </select>
        </label>
        <label className="space-y-1.5 text-sm">
          <span className="font-medium">Ordenar</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as CatalogSort)}
            className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm">
            <option value="featured">Destaques</option>
            <option value="price_asc">Menor preço unitário</option>
            <option value="cost_monthly">Menor custo mensal estimado</option>
            <option value="accuracy_desc">Maior precisão declarada</option>
          </select>
        </label>
      </div>

      <FiltersRow>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={favoritesOnly} onChange={(e) => setFavoritesOnly(e.target.checked)} className="size-4 accent-primary" />
          Somente favoritos ({favoriteIds.size})
        </label>
        <span className="text-sm text-muted-foreground">{agents.length} agente(s)</span>
      </FiltersRow>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {agents.map((agent) => (
          <AgentCard key={agent.id} agent={agent} favorite={favoriteIds.has(agent.id)} selected={compare.includes(agent.id)}
            onFavorite={() => setFavoriteIds(toggleFavorite(agent.id))} onCompare={() => toggleCompare(agent.id)} />
        ))}
      </div>

      {compare.length > 1 && (
        <section className="rounded-2xl border border-border bg-card p-5" aria-label="Comparação selecionada">
          <h2 className="font-semibold">Comparação ({compare.length}/3)</h2>
          <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
            {compare.map((id) => {
              const agent = agents.find((entry) => entry.id === id);
              if (!agent) return null;
              return (
                <li key={id} className="rounded-lg bg-muted/50 p-3">
                  <p className="font-medium">{agent.name}</p>
                  <p>{price.format(agent.pricePerUnit)} · {formatPercent(agent.accuracyClaim, 0)} declarada</p>
                  <p className="text-muted-foreground">{executionLabels[agent.executionMode]}</p>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <details className="rounded-2xl border border-border bg-card">
        <summary className="cursor-pointer px-5 py-4 font-semibold">Gráfico comparativo</summary>
        <div className="h-72 border-t border-border p-5"><AgentCompareChart agentIds={compare.length ? compare : undefined} /></div>
      </details>
    </div>
  );
}

function FiltersRow({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-3">{children}</div>;
}

function AgentCard({ agent, favorite, selected, onFavorite, onCompare }: {
  agent: CatalogAgent; favorite: boolean; selected: boolean; onFavorite: () => void; onCompare: () => void;
}) {
  return (
    <article className="flex min-w-0 flex-col rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div className="rounded-lg bg-brand/10 p-2.5 text-brand"><FileText className="size-5" aria-hidden="true" /></div>
        <Button type="button" variant="ghost" size="icon" aria-pressed={favorite} aria-label="Alternar favorito" onClick={onFavorite}>
          <Star className={favorite ? "size-4 fill-current" : "size-4"} />
        </Button>
      </div>
      <p className="mt-4 text-xs font-medium text-muted-foreground">{agent.vendor} · {AGENT_CATEGORIES[agent.category]}</p>
      <h2 className="mt-1 text-xl font-semibold tracking-tight">{agent.name}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{agent.tagline}</p>
      <Badge variant="secondary" className="mt-3 w-fit">{executionLabels[agent.executionMode]}</Badge>
      <dl className="my-4 grid grid-cols-2 gap-3 rounded-xl bg-muted/60 p-3">
        <div><dt className="text-xs text-muted-foreground">Unitário</dt><dd className="mt-1 text-lg font-semibold tabular-nums">{price.format(agent.pricePerUnit)}</dd></div>
        <div><dt className="text-xs text-muted-foreground">Mensal estimado</dt><dd className="mt-1 text-lg font-semibold tabular-nums">{price.format(agent.monthlyEstimate)}</dd></div>
      </dl>
      <CardActions>
        <Button type="button" variant={selected ? "secondary" : "outline"} onClick={onCompare}>{selected ? "Na comparação" : "Comparar"}</Button>
        <Button asChild variant="outline" className="w-full justify-between">
          <Link href={`/app/marketplace/${agent.id}`}>Ver ficha <ArrowRight className="size-4" aria-hidden="true" /></Link>
        </Button>
      </CardActions>
    </article>
  );
}

function CardActions({ children }: { children: ReactNode }) {
  return <div className="mt-auto flex flex-col gap-2">{children}</div>;
}