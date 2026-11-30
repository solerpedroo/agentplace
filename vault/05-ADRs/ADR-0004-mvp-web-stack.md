---
tags: [adr, architecture, mvp, frontend]
adr: ADR-0004
status: accepted
date: 2026-11-30
deciders: [pedro-soler]
---

# ADR-0004 — Stack web do MVP AgentPlace

## Status

accepted

## Context

O AgentPlace precisa de um **produto web constituído** (não POC descartável) que percorra Landing → Marketplace → Pulse Discovery → Trial → Relatório ROI → soft hire. Referências de UI (`case_agi`, `assistente-financeiro`, `youtube_ai_transcriber`, `intelligent-traffic-tracking`) convergem em Next App Router + Tailwind + componentes estilo shadcn.

Decisões de produto fechadas para o MVP:

1. Vertical demo: **triagem documental / conferência**
2. Auth: **somente demo mode** (`?demo=1`); auth real pós-MVP
3. App em **`apps/web`**
4. LLM: **Groq** server-side — apenas narrativa; métricas são regras auditáveis

## Decision

Adotar:

```text
apps/web/
  Next.js 15 (App Router) + TypeScript
  Tailwind CSS v4 + shadcn/ui patterns + Motion + Recharts
  Zod · Sonner · Lucide
  Zustand + localStorage (estado Pulse no cliente)
  Fixtures JSON (catálogo, amostra, gabarito)
  Groq (opcional) para texto do relatório
  Deploy Vercel
```

Paleta: canvas neutro + acento **teal** de marca (evitar purple-AI default).

Regra de ouro: **métricas calculadas; IA só explica**.

## Consequences

### Positive

- Alinhamento com refs já conhecidas do time
- Ciclo Pulse demonstrável em uma sessão
- Separação clara auditável vs narrativa LLM

### Negative

- Persistência só no cliente até Onda 7
- Sem multi-tenant / LGPD full no MVP
- Dependência opcional de Groq (fallback sem API)

### Neutral

- Auth e billing ficam explicitamente fora do caminho crítico

## Alternatives considered

- Next na raiz `web/` — rejeitado; monorepo `apps/web` deixa espaço para API/packages
- Supabase Auth na Onda 1 — adiado; demo mode cobre pitch/banca
- LLM no cliente — rejeitado; keys e alucinação de métricas

## References

- [[MVP Implementation Plan]]
- `deliverables/mvp-implementation-plan.md`
- [[ADR-0003-domain-driven-bounded-contexts]]
- Refs: case_agi · assistente-financeiro
