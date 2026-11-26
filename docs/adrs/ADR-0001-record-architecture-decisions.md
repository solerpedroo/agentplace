---
tags: [adr]
adr: ADR-0001
status: accepted
date: 2026-11-25
deciders: [agentplace-core]
---

# ADR-0001 — Record Architecture Decisions

## Status

accepted

## Context

O AgentPlace terá múltiplos bounded contexts (Pulse, Marketplace, Billing, MCP, etc.) e vários agentes de desenvolvimento. Sem registro explícito, decisões se perdem entre chats.

## Decision

Usar Architecture Decision Records (ADRs) em `vault/05-ADRs/` e espelho em `docs/adrs/`, numerados `ADR-NNNN`, com status `proposed|accepted|deprecated|superseded`.

## Consequences

### Positive

- Rastreabilidade e onboarding mais rápidos
- Agentes consultam ADRs antes de reinventar

### Negative

- Overhead leve de escrita

### Neutral

- ADRs curtos são preferíveis a RFCs longas no início
