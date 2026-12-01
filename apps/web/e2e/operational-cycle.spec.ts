import { test, expect } from "@playwright/test";

test.describe("isolamento demo e persistência", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
  });

  test("demo story persiste modo rápido após recarregar", async ({ page }) => {
    await page.goto("/demo/story");
    await page.getByRole("button", { name: /Rápida para banca/i }).click();
    await page.getByRole("button", { name: /Próximo momento/i }).click();
    await page.reload();
    await expect(page.getByRole("button", { name: /Rápida para banca/i })).toHaveAttribute("class", /secondary/);
    await expect(page.getByText(/Experimentação e ROI/i)).toBeVisible();
  });

  test("relatório demo não contamina painel operacional", async ({ page }) => {
    await page.goto("/app/pulse/reports/demo");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.goto("/app");
    await expect(page.locator("#ops-dashboard")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText(/Nenhum ciclo ativo/i)).toBeVisible();
    await expect(page.getByRole("link", { name: /Abrir demonstração/i })).toBeVisible();
  });

  test("ciclo discovery acessível e isolado da demo", async ({ page }) => {
    await page.goto("/demo/story");
    await page.getByRole("button", { name: /Rápida para banca/i }).click();
    await page.goto("/app/pulse/discovery");
    await expect(page.getByRole("heading", { name: /Pulse Discovery/i })).toBeVisible();
    await page.goto("/app");
    await expect(page.getByText(/Nenhum ciclo ativo/i)).toBeVisible();
  });
});