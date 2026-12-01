# AgentPlace · Missões 03–04 (em andamento)

## 1. Visão geral
AgentPlace · Sebrae Supernova 2026. Plataforma de inteligência operacional: Discovery → recomendação → experimentação → contratação demonstrativa → monitoring → recalibragem.

## 2. Branch
`feat/product-mission-03-04` (base: `feat/pulse-mission-02` / `e601606`).

## 3. Entregue nesta sessão (viável)
- **Fase A:** `materializeWorkspaceCheckpoint` + persistência sem `opportunities`/`recommendations` forjadas; SQL `202612010003`; GET BFF rematerializa.
- **Marketplace:** 9 agentes em 8 categorias; busca, filtros, favoritos, comparação; `executionMode` explícito.
- **Meus agentes:** frota local com máquina de estados (`fleet-store`) integrada ao hire.
- **Monitoring + Recalibration:** motores determinísticos + UI `/app/pulse/monitoring` (cenários sintéticos).
- **Playwright:** `e2e/smoke.spec.ts` — 4/4 (desktop 1280 + mobile 390) após `npx playwright install chromium`.
- **Testes:** 54 unitários + build OK.

## 4. Parcial / pendente P1–P2
- Dashboard `/app` ainda não consolidou monitoring/frota em KPIs centrais.
- Jornada demo integrada (7 momentos) — usar `/demo` + runbook; página story dedicada não criada.
- Exportação PDF/CSV de relatórios.
- Refino visual amplo (P2).
- Playwright: executar após `npm run build && npx playwright test` no ambiente local.

## 5. Real vs simulado
| Real | Simulado |
|------|----------|
| Regras discovery, trial, ROI, catalog fit, monitoring/recalibration | Fornecedores, preços declarados, séries temporais monitoring |
| Fleet hire states (localStorage) | Contrato/cobrança/pagamento |
| local_trial (2 agentes) | Integrações ERP/CRM |

## 6. Bloqueios
- Groq real: sem `apps/web/.env.local`.
- Push/CI: não executado (sem autorização).

## 7. Testes (2026-11-30)
`npm test` 54/54 · `npm run build` OK · SQL `003` aplicável no Docker local · E2E: rodar `npm run test:e2e` após build.

## 8. Próximo passo
1. Evoluir dashboard operacional com frota + monitoring.
2. Página `/demo/story` narrativa contábil.
3. Export relatório (print/CSS).
4. Commits seletivos + vault ADR marketplace/monitoring.