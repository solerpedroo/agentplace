---
name: backend-agentplace
description: Padrões de backend e APIs do AgentPlace por bounded context. Use when implementing APIs, domain logic, orchestration Pulse, billing, webhooks, ou persistência.
---

# Backend AgentPlace

## Checklist

1. Identificar bounded context (`Bounded Contexts.md`)
2. Definir contrato (docs/api) antes de espalhar tipos
3. AuthZ por tenant; validar autorização de dados Pulse
4. Idempotência em pagamentos/webhooks
5. Testes de domínio para ROI/comissões/scoring
6. ADR se decisão estrutural; changelog se API pública mudar

## Anti-padrões

- God service misturando Pulse + Billing + Catalog
- Logs com payload de cliente
- Trials apontando para produção de fornecedor sem sandbox
