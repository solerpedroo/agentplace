# Mission 06 · Release Candidate

## Checklist de deployment (pré-produção)

- [ ] `cd apps/web && npm ci && npm run build`
- [ ] `npm test` e `npm run test:e2e` após `npm run build && npm run start -- -p 3100`
- [ ] `.env.local` apenas a partir de `apps/web/.env.example` (sem secrets no git)
- [ ] Groq: só habilitar com `PULSE_GROQ_ENABLED=true` e chave autorizada
- [ ] Supabase: migrations em `supabase/`, RLS via `supabase/tests/pulse-workspaces.sql` quando stack local sobe
- [ ] Limpar `localStorage` entre perfis demo vs operador

## Roteiro de demonstração (~12 min)

1. `/` — proposta AgentPlace + Pulse.
2. `/demo/story` — modo **Rápida para banca**; destacar fluxo manual vs assistido e badge sintético.
3. `/app/pulse/reports/demo` — CSV, premissas explícitas.
4. `/app` — painel vazio (sessão limpa) vs ciclo real após Discovery.
5. `/app/pulse/discovery` — exemplo sintético → relatório hire (opcional se tempo).
6. `/app/pulse/monitoring?scenario=degrading` — recalibragem com critérios do relatório.
7. `/methodology` — limitações.

## Execução local

```bash
cd apps/web
npm install
cp .env.example .env.local   # opcional
npm run dev                  # http://localhost:3000
npm test
npm run build && npm run start -- -p 3100
npm run test:e2e
```

## Evidências visuais

Screenshots: `e2e/visual-audit.spec.ts` (desktop + mobile) em `test-results/` após Playwright.

## Regression guard

`e2e/full-journey-cycle.spec.ts` valida o ciclo operacional completo pela UI, persistência após reload e isolamento do relatório `demo`.