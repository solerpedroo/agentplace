import assert from "node:assert/strict";
import test from "node:test";
import { filterCatalog, sortCatalog } from "../src/lib/marketplace/query";

test("marketplace search and category filters narrow the catalog", () => {
  const all = filterCatalog({ query: "", category: "all", executionMode: "all", favoritesOnly: false, favoriteIds: new Set() });
  assert.ok(all.length >= 9);
  const finance = filterCatalog({ query: "", category: "finance_ops", executionMode: "all", favoritesOnly: false, favoriteIds: new Set() });
  assert.equal(finance.length, 1);
  const search = filterCatalog({ query: "triage", category: "all", executionMode: "all", favoritesOnly: false, favoriteIds: new Set() });
  assert.ok(search.length > 0);
});

test("marketplace sort orders by monthly estimate", () => {
  const sorted = sortCatalog(
    filterCatalog({ query: "", category: "all", executionMode: "all", favoritesOnly: false, favoriteIds: new Set() }),
    "cost_monthly",
  );
  for (let i = 1; i < sorted.length; i += 1) {
    assert.ok(sorted[i - 1].monthlyEstimate <= sorted[i].monthlyEstimate);
  }
});