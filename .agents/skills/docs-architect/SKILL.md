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

1. Determinar canônico (`docs/` vs `vault/` — ver Work Sync)
2. Escrever/atualizar **sempre** o vault para contexto do time
3. Linkar do vault (MOC) se for conceito de produto/arquitetura
4. Evitar duplicação longa; preferir link
5. Manter alinhados: `AGENTS.md`, `AGENTS Index`, `Automations`, `Collaborator Onboarding`
6. Se mudou automação: atualizar `vault/00-Home/Automations.md` + espelho `.agents/`
