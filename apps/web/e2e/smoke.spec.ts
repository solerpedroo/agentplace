import { test, expect } from "@playwright/test";

test("marketplace loads search and discovery link", async ({ page }) => {
  await page.goto("/app/marketplace");
  await expect(page.getByRole("heading", { name: /Marketplace de agentes/i })).toBeVisible();
  await expect(page.getByPlaceholder(/Nome, tarefa/i)).toBeVisible();
  await page.getByRole("link", { name: /Ver ficha/i }).first().click();
  await expect(page.getByRole("link", { name: /Pulse/i })).toBeVisible();
});

test("pulse discovery stepper is reachable", async ({ page }) => {
  await page.goto("/app/pulse/discovery");
  await expect(page.getByRole("heading", { name: /Pulse Discovery/i })).toBeVisible();
  await expect(page.getByLabel(/Etapas do Pulse Discovery/i)).toBeVisible();
});