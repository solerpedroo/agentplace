---
tags: [meta, protocol, memory]
created: 2026-11-25
status: active
---

# Vault Protocol

Regras para humanos e agentes que leem/escrevem neste vault.

## Princípios

1. **Work Sync** — tudo que for feito no projeto deve atualizar o vault ([[Work Sync]]); chat não é memória do time.
2. **Uma verdade por conceito** — evitar notas duplicadas; preferir atualizar e linkar.
3. **Frontmatter sempre** — `tags`, `created`, `status` (`draft` | `active` | `deprecated`).
4. **Wikilinks** — relacionar domínio ↔ decisão ↔ código/docs.
5. **Atomicidade** — uma ideia principal por nota.
6. **Progressive disclosure** — resumo no topo; detalhes abaixo.
7. **Sem segredos** — nunca credenciais, tokens, PII de clientes reais.
8. **Automações documentadas** — hooks/skills/agents novos ou alterados → [[Automations]].

## Onde escrever

| Tipo de conhecimento | Pasta |
|----------------------|-------|
| Visão, LTV, persona, pricing | `01-Product/` |
| Diagramas, stack, limites | `02-Architecture/` |
| Pulse, Marketplace, Billing, MCP, LGPD | `03-Domains/` |
| Sessão de agente / learning / handoff | `04-Agents-Memory/` |
| Decisão arquitetural | `05-ADRs/` |
| Padrões front/back/infra | `06-Engineering/` |
| Release notes | `07-Changelogs/` |
| Benchmarks, hipóteses | `08-Research/` |
| Atas / reuniões **processadas** (memória) | `09-Meetings/` |
| Entregáveis Supernova | `10-Deliverables/` |
| Automações, onboarding, sync | `00-Home/` ([[Automations]], [[Collaborator Onboarding]], [[Work Sync]]) |

## Reuniões e transcriptions

| Camada | Path (repo) | Papel |
|--------|-------------|-------|
| Bruto | `transcriptions/*.md` | Transcript/ata integral |
| Memória | `vault/09-Meetings/*.md` | Resumo, decisões, actions, links |

Fluxo (**TRANSCRIPTION_GATE**): salvar bruto em `transcriptions/` → gate automático (hooks + skill `meeting-transcriptions`) → memória em `09-Meetings/` → promote ADR/learning/product → marcar `status: processed`.

Disparo: novo/editado MD em `transcriptions/`, `sessionStart` com pendentes, ou contexto `TRANSCRIPTION_GATE`. Ver `AGENTS.md`.

Antes de trabalho que dependa de alinhamento recente: ler `[[MOC Meetings]]` e as notas de reunião ativas.

## Ciclo de escrita de agentes

```
1. Ler MOC relevante + ADRs ativos (+ meetings recentes se houver)
2. Executar trabalho
3. Atualizar vault (Work Sync) — nota canônica e/ou Session Memory
4. Promover learning se for durável
5. Se mudou arquitetura → ADR
6. Se mudou comportamento externo → Changelog
7. Se houve reunião nova → processar transcription → 09-Meetings
8. Se mudou automação → Automations.md (+ AGENTS.md / espelho .agents)
```

## Convenções de nome

- Notas: `Title Case.md` ou `kebab` só em IDs técnicos
- ADRs: `ADR-NNNN-titulo-curto.md`
- Sessions: `YYYY-MM-DD-<agent>-<topic>.md`
- Transcriptions / meetings: `YYYY-MM-DD-<slug>.md`
- Changelogs: `YYYY-MM-DD.md` ou `vX.Y.Z.md`

## Status semântico

- `draft` — em elaboração
- `active` — canônico
- `deprecated` — substituído (linkar sucessor)
- `accepted` / `superseded` — só para ADRs
