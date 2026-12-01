import { test, expect } from "@playwright/test";

test.describe.configure({ mode: "serial", timeout: 180_000 });

test.describe("ciclo operacional completo · UI", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
      localStorage.setItem("agentplace-workspace-onboarding-v1", "done");
    });
  });

  test("Discovery → pausa · desktop e mobile", async ({ page }, testInfo) => {
    const isMobile = testInfo.project.name === "mobile";

    await page.goto("/app/pulse/discovery");
    await expect(page.getByRole("heading", { name: /Pulse Discovery/i })).toBeVisible();

    await page.getByRole("button", { name: /Preencher exemplo sintético/i }).click();
    await page.getByRole("button", { name: /Analisar operação/i }).click();
    await expect(page.getByRole("heading", { name: /Diagnóstico da operação/i })).toBeVisible({ timeout: 15_000 });

    await page.getByRole("button", { name: /Aprovar diagnóstico/i }).click();
    await expect(page.getByText(/Aprovado pelo gestor/i)).toBeVisible();

    await page.getByRole("button", { name: /Configurar teste/i }).first().click();
    await page.getByLabel(/Casos na amostra/i).fill("6");
    await page.getByLabel(/Acurácia mínima/i).fill("75");
    await page.getByLabel(/Tempo liberado convertível em economia/i).fill("100");
    await page.getByLabel(/Outros custos recorrentes mensais/i).fill("0");
    await page.getByRole("button", { name: /Iniciar teste supervisionado/i }).click();

    await expect(page).toHaveURL(/\/app\/pulse\/trials\//, { timeout: 20_000 });
    await expect(page.getByText(/Experimentação supervisionada/i)).toBeVisible();
    await page.getByRole("button", { name: /Executar triagem/i }).click();
    await expect(page.getByText(/Aguardando revisão/i)).toBeVisible({ timeout: 45_000 });
    await expect(page.getByRole("heading", { name: /Revise as classificações/i })).toBeVisible();

    let pending = await page.getByRole("button", { name: /^Confirmar revisão$/i }).count();
    expect(pending).toBeGreaterThan(0);
    while (pending > 0) {
      const card = page
        .locator("article")
        .filter({ has: page.getByRole("button", { name: /^Confirmar revisão$/i }) })
        .first();
      await card.scrollIntoViewIfNeeded();
      const note = card.locator('input[id$="-note"]');
      if (await note.isVisible()) await note.fill("Revisão humana automatizada (e2e).");
      const before = pending;
      await card.getByRole("button", { name: /^Confirmar revisão$/i }).click();
      await expect
        .poll(async () => page.getByRole("button", { name: /^Confirmar revisão$/i }).count())
        .toBeLessThan(before);
      pending = await page.getByRole("button", { name: /^Confirmar revisão$/i }).count();
    }

    const finishReview = page.getByRole("button", { name: /Concluir revisão e abrir relatório/i });
    await expect(finishReview).toBeEnabled({ timeout: 10_000 });
    await finishReview.click();
    await expect(page).toHaveURL(/\/app\/pulse\/reports\//, { timeout: 20_000 });
    await expect(page.getByRole("heading", { level: 2, name: /Contratar em piloto supervisionado/i })).toBeVisible();

    await page.getByRole("link", { name: /Registrar intenção de contratação/i }).click();
    await page.getByRole("button", { name: /Confirmar intenção/i }).click();
    await expect(page.getByText(/Solicitação registrada/i)).toBeVisible();

    await page.goto("/app/agents");
    if (isMobile) {
      await page.getByRole("button", { name: /Abrir menu de navegação/i }).click();
      await page.getByRole("link", { name: "Meus agentes" }).click();
    }
    await page.getByRole("button", { name: /Ativar demo/i }).click();
    await expect(page.getByRole("button", { name: /^Pausar$/i })).toBeVisible();

    await page.goto("/app/pulse/monitoring?scenario=degrading");
    await expect(page.getByRole("heading", { name: /Acompanhamento operacional/i })).toBeVisible();
    await expect(page.getByText(/Pulse Recalibration/i)).toBeVisible();
    await expect(page.getByText(/Requer aprovação humana/i).first()).toBeVisible();

    await page.goto("/app/agents");
    await page.getByRole("button", { name: /^Pausar$/i }).click();
    await expect(page.locator("li").filter({ hasText: /Pausado/ }).first()).toBeVisible();

    await page.goto("/app");
    await expect(page.locator("#ops-dashboard")).toBeVisible();
    await expect(page.getByText(/Nenhum ciclo ativo/i)).not.toBeVisible();
    await expect(page.getByText(/pausados/i)).toBeVisible();

    if (isMobile) {
      await page.getByRole("button", { name: /Abrir menu de navegação/i }).click();
      await expect(page.getByRole("link", { name: "Relatório" })).toBeVisible();
    }
    await page.reload();
    await expect(page.locator("#ops-dashboard")).toBeVisible();
    await expect(page.getByText(/pausados/i)).toBeVisible();

    await page.goto("/app/pulse/reports/demo");
    await expect(page.getByText(/Exemplo público com dados sintéticos/i)).toBeVisible();
    await page.goto("/app");
    await expect(page.getByText(/Nenhum ciclo ativo/i)).not.toBeVisible();
  });
});