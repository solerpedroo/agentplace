import { test, expect } from "@playwright/test";

test.describe("integração demo vs trabalho", () => {
  test("demo story não exige sessão pulse", async ({ page }) => {
    await page.goto("/demo/story");
    await expect(page.getByRole("heading", { name: /Como a operação evolui/i })).toBeVisible();
    await page.getByRole("button", { name: /Experimentação/i }).click();
    await page.getByRole("link", { name: /Relatório de exemplo/i }).click();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("button", { name: /Exportar CSV/i })).toBeVisible();
  });

  test("dashboard operacional na área de trabalho", async ({ page }) => {
    await page.goto("/app");
    await expect(page.locator("#ops-dashboard")).toBeVisible({ timeout: 20_000 });
    await expect(page.locator('a[href="/demo/story"]')).not.toHaveCount(0);
  });

  test("relatório demo exporta CSV", async ({ page }) => {
    await page.goto("/app/pulse/reports/demo");
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: /Exportar CSV/i }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/demo-metrics\.csv$/);
  });
});