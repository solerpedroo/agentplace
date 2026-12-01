# AgentPlace · Mission 06 — Release Candidate

## 1. Visão geral
Consolidação final do MVP Supernova: excelência visual pontual, jornada E2E completa, demo Contabilis Prime reforçada, kit RC e validação reproduzível.

## 2. Branch
`feat/product-mission-06` (base `8f029b6` · Missão 05).

## 3. Entregue
- **P0:** Tipografia hero (`font-display`), sidebar “Acompanhamento”, demo story com visual de gargalos (momento 3).
- **P2:** Demo `DemoProcessCompare` nos momentos 1 e 3 (antes/gargalos); modos rápido/exploratório preservados.
- **P3:** `e2e/full-journey-cycle.spec.ts` — Discovery → diagnóstico → trial → revisão → relatório → contratação → ativação → monitoring → recalibragem → pausa → dashboard (desktop + mobile).
- **P4:** `apps/web/.env.example`, checklist em `vault/10-Deliverables/Mission-06-Release-Candidate.md`.
- **Testes:** `npm test` 62/62 · `npm run build` OK · `npm run test:e2e` 36/36 (após build + start :3100).

## 4. Real vs simulado
| Real (local) | Sintético / demo |
|--------------|------------------|
| Discovery, trial, ROI, frota, critérios | Contabilis Prime, séries monitoring, preços catálogo |
| E2E cobre persistência e isolamento demo | Groq/Supabase opcionais |

## 5. Demonstração
- **Rápida:** `/demo/story` → relatório `demo` → `/app` (painel trabalho isolado).
- **RC:** `Mission-06-Release-Candidate.md`

## 6. Limitações
- Workspace Supabase: validar com `supabase start` quando Docker disponível (fora do gate E2E web).
- Groq desabilitado por padrão.
- Sem merge/deploy sem autorização.

## 7. Próximo passo
- PR quando autorizado · evidências visuais em `test-results/` (visual-audit).
- CI Playwright em pipeline externo.