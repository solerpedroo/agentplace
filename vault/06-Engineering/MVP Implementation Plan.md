---
tags: [engineering, mvp, planning]
created: 2026-11-30
updated: 2026-11-30
status: in-progress
---

# MVP Implementation Plan

Plano canônico do **MVP constituído** do AgentPlace (não POC descartável).

**Documento completo (entregável):** `deliverables/mvp-implementation-plan.md`  
**App:** `apps/web` · **ADR:** [[ADR-0004-mvp-web-stack]] · **Session:** [[2026-11-30-mvp-product-scaffold]]

Ondas **0–6** scaffolded (deploy Vercel ainda pendente).

## One-liner do MVP

Produto web que demonstra o ciclo **Discovery → Trial → Relatório ROI → soft hire**, com catálogo fixture, dados sintéticos e modo demo para pitch.

## Ondas

| Onda | Nome | Aceite resumido |
|------|------|-----------------|
| 0 | Fundação | Scaffold Next builda |
| 1 | Brand + Shell | Landing + `/app` navegável |
| 2 | Marketplace | 2–3 agentes fixture + ficha |
| 3 | Pulse Discovery | Wizard com critérios congelados |
| 4 | Trial Sandbox | Job com revisão humana + métricas |
| 5 | Relatório ROI | Permalink + soft ask |
| 6 | Demo + Deploy | `?demo=1` + Vercel |
| 7 | Pós-MVP | Auth, billing, monitoring, MCP |

## UI refs

- `case_agi` — demo, ROI, IA narrativa sobre motor auditável  
- `assistente-financeiro` — shell, tokens, Motion  
- `youtube_ai_transcriber` — fluxo job linear  
- `intelligent-traffic-tracking` — workspace de jobs/analytics  

## Fora do MVP

Billing real · MCP · multi-tenant LGPD full · monitoring/recalibragem automática · catálogo aberto de fornecedores · agentes in-house em massa.

## Links

[[Product Vision]] · [[Business Model Canvas]] · [[Frontend Conventions]] · [[System Overview]] · [[2026-11-26-supernova-implications-agentplace]]
