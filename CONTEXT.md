# AgentPlace · Contexto da missão 02

## 1. Visão geral
AgentPlace, startup B2B no Sebrae Supernova 2026. O Pulse liga diagnóstico, teste supervisionado, decisão e valor operacional.

## 2. Objetivos de negócio
Diagnosticar uma rotina mensurável, provar valor antes da compra e validar conversão e retenção. [BMC](deliverables/business-model-canvas.md).

## 3. Arquitetura e stack
Next.js 15, TypeScript, Tailwind, Zustand e localStorage em `apps/web`. Supabase (Auth + PostgREST + RPC) para workspaces. [ADRs](docs/adrs/).

## 4. Estado da implementação
- [x] Revisão independente da base da Missão 01.
- [x] Executor local v2 e avaliação documental reproduzível.
- [x] Entrevista adaptativa, workspaces autenticados, migração RLS e validação SQL.
- [x] Fundação operacional, Discovery, laboratório local e revisões Mission 01.
- [x] Proveniência entrevista→diagnóstico com edição manual invalidando vínculos.
- [x] Lint, typecheck, build e 48 testes Node; smoke SQL Auth/RLS (`pulse-workspaces.sql`) no Docker local.

## 5. Branch e referência
`feat/pulse-mission-02`, a partir de `6576964`. Notas preexistentes `2026-11-30-dev-server-restabelecido.md` e `2026-11-30-next-vite.md` permanecem fora dos commits da missão.

## 6. Decisões técnicas
ADRs 0001–0004 e **0006 accepted**. [ADR-0005 proposed](docs/adrs/ADR-0005-pulse-synthetic-pilot.md). Narrativa e triagem locais; Groq opcional com cota por workspace. Ver [ADR-0006](docs/adrs/ADR-0006-pulse-workspace-persistence.md).

## 7. Funcionalidades implementadas
Entrevista guiada, transferência com `interviewEvidence`, diagnóstico com sumário executivo, workspace com prévia/seleção de checkpoint sintético, APIs Auth/workspaces/pulse/interview, migração `202612010001` + patch `202612010002`, executor v2 e framework `document-eval`.

## 8. Funcionalidades pendentes
Piloto externo além do sintético (OCR, ERP, fornecedor real). Recomputação total de oportunidades no RPC SQL (hoje BFF + validação parcial SQL). Smoke Chromium formal desta rodada não automatizado no CI (Playwright não scriptado no repo).

## 9. Problemas e dívidas
Web Locks no diagnóstico; concorrência entre abas do trial ainda otimista. Oportunidades/recomendações ainda aceitáveis via RPC direto se arrays forem fabricados (ADR-0006 documenta).

## 10. Módulos relevantes
`apps/web/src/lib/intelligence/`, `apps/web/src/lib/server/`, `supabase/`, `.cursor/skills/context-manager/`.

## 11. Testes e resultados
Node: **48/48** testes, lint, typecheck, build OK (2026-11-30). PostgreSQL: `supabase/tests/pulse-workspaces.sql` OK após patch de política. Groq em produção: **não validado** (sem credenciais autorizadas em ambiente do agente; caminho coberto por mocks em `intelligence.test.ts`).

## 12. Próximos passos
1. Piloto sintético acompanhado (runbook `docs/runbooks/pulse-mission-02-validation.md`).
2. Aceitar ADR-0005 ou ajustar contratos antes de piloto externo.
3. Adicionar e2e Playwright para Discovery→relatório e workspace (opcional).
4. CI GitHub com Node 22 após push.

## 13. Último checkpoint
2026-11-30. Missão 02 fechada tecnicamente nesta sessão (Composer). Commits seletivos na branch. Revisões paralelas: segurança (RPC parcial), bugbot (proveniência/corrupt checkpoint corrigidos), frontend (UX aplicada parcialmente).