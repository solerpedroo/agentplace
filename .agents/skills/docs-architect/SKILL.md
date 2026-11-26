---
name: docs-architect
description: Arquitetura de documentação AgentPlace — sync docs↔vault, runbooks, índices e qualidade editorial. Use when writing documentation, README, runbooks, syncing vault, ou reorganizing docs.
---

# Docs Architect

## Fontes canônicas

| Conteúdo | Onde |
|----------|------|
| Memória viva / produto exploratório | `vault/` |
| API, runbooks, ADRs publicáveis | `docs/` |
| Release notes | `changelogs/` |
| Escopo bruto | `scope/` |
| Reuniões brutas | `transcriptions/` → memória `vault/09-Meetings/` |

## Workflow

1. Determinar canônico
2. Escrever/atualizar
3. Linkar do vault (MOC) se for conceito de produto/arquitetura
4. Evitar duplicação longa; preferir link
5. Manter `AGENTS.md` e `vault/00-Home/AGENTS Index.md` alinhados
