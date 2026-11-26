---
tags: [adr, memory]
adr: ADR-0002
status: accepted
date: 2026-11-25
deciders: [agentplace-core]
---

# ADR-0002 — Obsidian Vault as Agent Memory

## Status

accepted

## Context

Precisamos de memória durável, navegável e versionada para humanos e agentes (sessões, learnings, handoffs, domínio).

## Decision

Adotar o diretório `vault/` como Obsidian vault canônico do projeto, com protocolo em [[Vault Protocol]], templates e MOCs. Memória de agentes vive em `04-Agents-Memory/`.

## Consequences

### Positive

- Grafo de conhecimento + Git
- Templates padronizam qualidade
- Separação clara docs técnicos (`docs/`) vs. conhecimento vivo (`vault/`)

### Negative

- Requer disciplina de links e frontmatter

### Neutral

- `docs/` permanece para artefatos “publicáveis”; vault para memória operacional e produto
