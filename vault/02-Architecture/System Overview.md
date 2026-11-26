---
tags: [architecture, overview]
created: 2026-11-25
status: draft
---

# System Overview

Visão alvo (pré-stack fechada). Detalhar via ADRs.

```mermaid
flowchart TB
  subgraph clients [Clients]
    Web[Web App]
    Ext[External Assistants MCP]
  end
  subgraph platform [AgentPlace]
    Pulse[Pulse Orchestrator]
    Mkt[Marketplace Catalog]
    Billing[Billing & Commissions]
    Bench[Benchmark Service]
    Sandbox[Trial Sandbox]
    Monitor[Monitoring & Recalibration]
  end
  subgraph suppliers [Suppliers]
    Agents[External Agents]
  end
  Web --> Pulse
  Web --> Mkt
  Ext --> Mkt
  Pulse --> Sandbox
  Pulse --> Mkt
  Sandbox --> Agents
  Mkt --> Billing
  Bench --> Mkt
  Monitor --> Pulse
```

## Bounded contexts

Ver [[Bounded Contexts]].
