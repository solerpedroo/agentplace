---
tags: [session, mvp, frontend, pulse]
created: 2026-11-30
updated: 2026-11-30
status: done
agents: [auto, frontend]
---

# Session — Scaffold do produto MVP AgentPlace

## Objetivo

Sair do plano e **construir o produto web** (ondas 0–6) em `apps/web`.

## Decisões fechadas

1. Vertical: triagem documental  
2. Auth: só demo mode  
3. Path: `apps/web`  
4. LLM: Groq opcional, server-side, só narrativa  

## Entregue

- [[ADR-0004-mvp-web-stack]] (accepted) + espelho `docs/adrs/`
- App Next 15 com landing, shell, marketplace (3 fixtures), Discovery wizard, trial job, relatório ROI (Recharts), soft hire, `/demo`, `/methodology`
- Métricas auditáveis em `apps/web/src/lib/metrics.ts`
- `npm run build` ok

## Como rodar

```bash
cd apps/web && npm install && npm run dev
```

Demo rápida: `/demo` → relatório `rep_demo`.

## UI polish (mesma sessão)

- Landing com hero viz (área ROI ao vivo)
- Workspace/Marketplace/Trial/Report com KPIs + Recharts (custo, pizza de desfechos, esforço, projeção 6m)
- Shell com snapshot ROI na sidebar

## Próximos

- Deploy Vercel + `GROQ_API_KEY` se quiser narrativa LLM
- Onda 7: auth, Postgres, billing
- a11y conforme feedback de pitch

## Links

- [[MVP Implementation Plan]]
- `deliverables/mvp-implementation-plan.md`
- `apps/web/README.md`
