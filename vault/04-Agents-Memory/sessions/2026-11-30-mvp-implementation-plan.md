---
tags: [session, mvp, planning]
agent: product-strategist
date: 2026-11-30
status: active
---

# Session — Plano de implementação do MVP

## Contexto

- Objetivo: delimitar MVP constituído (não POC) em ondas; UI refs nos projetos pessoais
- Refs: case_agi, assistente-financeiro, youtube_ai_transcriber, intelligent-traffic-tracking

## Decisões propostas

- MVP = ciclo Pulse Discovery → Trial → ROI → soft hire, com catálogo fixture e demo mode
- Stack alinhada às refs: Next 15 + Tailwind v4 + shadcn + Motion + Recharts + Vercel
- Métricas auditáveis; LLM só narra o relatório
- Fora: billing real, MCP, monitoring automático, marketplace aberto

## Artefatos

- `deliverables/mvp-implementation-plan.md`
- [[MVP Implementation Plan]]

## Pendente de confirmação do time

1. Vertical demo (documental vs atendimento)
2. Auth agora vs só demo
3. Path do app (`apps/web` vs `web/`)
4. Provider LLM server-side
