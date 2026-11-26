---
tags: [engineering, testing]
created: 2026-11-25
status: draft
---

# Testing Strategy

| Camada | Foco |
|--------|------|
| Unit | Domínio puro (comissões, scoring, ROI calc) |
| Integration | APIs entre contexts |
| Contract | OpenAPI / MCP schemas |
| E2E | Discovery → Trial → Hire → Monitor |
| Security | AuthZ, tenancy isolation |

Trials usam fixtures sintéticas — nunca dados reais de cliente em CI.
