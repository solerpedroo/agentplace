import { test, expect } from "@playwright/test";

const ROUTES = [
  { name: "landing", path: "/" },
  { name: "workspace-dashboard", path: "/app" },
  { name: "discovery", path: "/app/pulse/discovery" },
  { name: "marketplace", path: "/app/marketplace" },
  { name: "report-demo", path: "/app/pulse/reports/demo" },
  { name: "monitoring", path: "/app/pulse/monitoring?scenario=degrading" },
  { name: "agents", path: "/app/agents" },
  { name: "demo-story", path: "/demo/story" },
  { name: "methodology", path: "/methodology" },
] as const;

for (const route of ROUTES) {
  test(`visual · ${route.name}`, async ({ page }, testInfo) => {
    await page.goto(route.path);
    await page.waitForLoadState("networkidle");
    await expect(page.locator("body")).toBeVisible();
    const slug = `${testInfo.project.name}-${route.name}`;
    await page.screenshot({
      path: testInfo.outputPath(`${slug}.png`),
      fullPage: true,
    });
  });
}