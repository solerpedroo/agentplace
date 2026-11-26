---
tags: [adr, ddd]
adr: ADR-0003
status: accepted
date: 2026-11-25
deciders: [agentplace-core]
---

# ADR-0003 — Domain-Driven Bounded Contexts

## Status

accepted

## Context

O produto mistura diagnóstico (Pulse), catálogo, trials, billing e integrações. Um monólito conceitual aumenta risco de acoplamento.

## Decision

Organizar o domínio em bounded contexts descritos em [[Bounded Contexts]], com linguagem ubíqua por contexto e integração explícita (API/eventos). Skills e agentes de engenharia devem respeitar essas fronteiras.

## Consequences

### Positive

- Escopo claro por squad/agente
- Facilita ADRs e ownership

### Negative

- Exige mapeamento cuidadoso de contratos

## References

- [[System Overview]]
- [[MOC Domains]]
