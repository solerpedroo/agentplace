---
tags: [architecture, ddd]
created: 2026-11-25
status: active
related: "[[ADR-0003-domain-driven-bounded-contexts]]"
---

# Bounded Contexts

| Context | Responsabilidade | Notas de domínio |
|---------|------------------|------------------|
| Identity & Access | AuthN/AuthZ, tenancy | LGPD, segregação |
| Pulse | Discovery, hipóteses, relatórios | [[AgentPlace Pulse]] |
| Marketplace | Catálogo, listing, busca | [[Marketplace Model]] |
| Benchmarking | Avaliação de agentes | [[Agent Listing & Benchmarks]] |
| Sandbox Trials | Experimentação controlada | [[Trial Sandbox]] |
| Billing | Assinaturas, comissões | [[Commissions Flow]] |
| Integrations | APIs, conectores, MCP | [[Integration MCP]] |
| Monitoring | KPIs, recalibragem | [[Pulse Monitoring]] |

Evitar acoplamento direto entre contexts; preferir eventos/APIs explícitas.
