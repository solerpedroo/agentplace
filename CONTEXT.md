# AgentPlace · Missões 03–04 (finalização)

## 1. Visão geral
AgentPlace · Sebrae Supernova 2026. Produto integrado: Discovery → marketplace → trial → relatório → hire/frota → monitoring → recalibragem + demonstração Contabilis Prime.

## 2. Branch
`feat/product-mission-03-04` (publicada no remote).

## 3. Entregue (rodada finalização)
- **P0:** Painel operacional em `/app` (`lib/operations/dashboard-snapshot.ts`, `OperationalDashboard`).
- **P1:** `/demo/story` (7 momentos, rápida vs exploratória, motores reais linkados).
- **P3:** Onboarding workspace; relatório com imprimir/PDF e CSV alinhado a métricas.
- **P4:** 56 testes unitários; E2E smoke + journey; build OK.

## 4. Parcial
- **P2:** Revisão visual Premium em todas as telas (incremental apenas onde houve gap; sem redesign massivo).
- Playwright screenshots de catálogo completo (somente journey + smoke automatizados).
- Validação RLS/Auth em ambiente sem secrets.

## 5. Real vs simulado
| Real | Simulado |
|------|----------|
| Discovery, trial, ROI, fleet transitions, monitoring/recalibration engines | Preços fornecedor, séries monitoring, narrativa Contabilis Prime |
| Export CSV = campos do relatório calculado | Contrato/cobrança |

## 6. Demonstração
- **Rápida:** `/demo/story` → modo banca → relatório `demo` → `/app` painel.
- **Exploratória:** 7 botões na story + Discovery/Marketplace/Frota/Monitoring reais.

## 7. Testes (2026-12-01)
`npm test` 56/56 · `npm run build` OK · `npx playwright test` (validar após pull).

## 8. Próximo passo (opcional)
- Vault ADR marketplace/monitoring se promoção a accepted.
- CI e2e no pipeline.
- `.env.local` para validar Groq em staging.