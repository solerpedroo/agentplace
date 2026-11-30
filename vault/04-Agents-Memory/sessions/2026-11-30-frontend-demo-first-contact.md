---
tags: [session, frontend, demo, pulse]
created: 2026-11-30
updated: 2026-11-30
status: done
agents: [frontend-engineer]
---

# Session — Demo / first-contact experience

## Objetivo

Melhorar a demo para que um visitante entenda AgentPlace em ~2 min sem explicação oral.

## Entregue

- `/demo` redesenhado: 3 beats (Marketplace → Trial → ROI) + CTAs **Ver demo completa** / **Explorar sozinho**; seed em background
- Coach leve `DemoCoach` (`demoMode` + localStorage `agentplace-demo-coach-v1`) em workspace, trial e relatório
- Empty state do relatório aponta claramente para `/demo`
- Hub Pulse com diagrama do ciclo Discovery → Trial → ROI
- `/app?demo=1` faz seed se necessário
- Copy: “Testar agente”, “Ver relatório”, “Aprovar contratação”

## Jornada do visitante

1. Landing ou header → `/demo`
2. Lê 3 passos → **Ver demo completa** → relatório `rep_demo` (coach ativo)
3. Coach sugere **Aprovar contratação** ou visita trial/workspace
4. Alternativa: **Explorar sozinho** → `/app` com dados seedados

## Arquivos

- `apps/web/src/app/demo/page.tsx`
- `apps/web/src/components/demo/demo-coach.tsx`
- `apps/web/src/components/demo/pulse-cycle-diagram.tsx`
- `apps/web/src/components/layout/app-shell.tsx`
- `apps/web/src/app/app/page.tsx`
- `apps/web/src/app/app/pulse/page.tsx`
- `apps/web/src/app/app/pulse/reports/[reportId]/page.tsx`

## Fora de escopo

- `globals.css` / tokens / fonts (outro agente)
- Overhaul do grid do marketplace / landing marketing

## Verificação

`npm run typecheck` em `apps/web` — ok
