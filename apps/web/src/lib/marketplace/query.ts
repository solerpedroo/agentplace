import { CATALOG_AGENTS } from "@/lib/fixtures/agents";
import { AGENT_CATEGORIES, type AgentCategory, type AgentExecutionMode, type CatalogAgent } from "@/lib/types";

export type CatalogSort = "featured" | "price_asc" | "price_desc" | "accuracy_desc" | "cost_monthly";

export type CatalogFilters = {
  query: string;
  category: AgentCategory | "all";
  executionMode: AgentExecutionMode | "all";
  maxMonthly?: number;
  favoritesOnly: boolean;
  favoriteIds: Set<string>;
};

const FAVORITES_KEY = "agentplace-marketplace-favorites";

export function loadFavoriteIds(): Set<string> {
  if (typeof localStorage === "undefined") return new Set();
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return new Set();
    const list = JSON.parse(raw) as string[];
    return new Set(list.filter((id) => CATALOG_AGENTS.some((agent) => agent.id === id)));
  } catch {
    return new Set();
  }
}

export function toggleFavorite(id: string): Set<string> {
  const next = loadFavoriteIds();
  if (next.has(id)) next.delete(id);
  else next.add(id);
  localStorage.setItem(FAVORITES_KEY, JSON.stringify([...next]));
  return next;
}

export function filterCatalog(filters: CatalogFilters): CatalogAgent[] {
  const q = filters.query.trim().toLowerCase();
  return CATALOG_AGENTS.filter((agent) => {
    if (filters.favoritesOnly && !filters.favoriteIds.has(agent.id)) return false;
    if (filters.category !== "all" && agent.category !== filters.category) return false;
    if (filters.executionMode !== "all" && agent.executionMode !== filters.executionMode) return false;
    if (filters.maxMonthly !== undefined && agent.monthlyEstimate > filters.maxMonthly) return false;
    if (!q) return true;
    const haystack = [
      agent.name,
      agent.vendor,
      agent.task,
      agent.tagline,
      AGENT_CATEGORIES[agent.category],
      ...agent.integrations,
    ].join(" ").toLowerCase();
    return haystack.includes(q);
  });
}

export function sortCatalog(agents: CatalogAgent[], sort: CatalogSort): CatalogAgent[] {
  const list = [...agents];
  switch (sort) {
    case "price_asc":
      return list.sort((a, b) => a.pricePerUnit - b.pricePerUnit);
    case "price_desc":
      return list.sort((a, b) => b.pricePerUnit - a.pricePerUnit);
    case "accuracy_desc":
      return list.sort((a, b) => b.accuracyClaim - a.accuracyClaim);
    case "cost_monthly":
      return list.sort((a, b) => a.monthlyEstimate - b.monthlyEstimate);
    default:
      return list.sort((a, b) => Number(b.recommended) - Number(a.recommended) || a.monthlyEstimate - b.monthlyEstimate);
  }
}