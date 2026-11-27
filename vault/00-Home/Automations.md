---
tags: [meta, automations, collaboration, cursor]
created: 2026-11-25
updated: 2026-11-25
status: active
---

# Automations

Catálogo das automações do AgentPlace para humanos e agentes. Contrato humano também em `AGENTS.md` (raiz do repo).

## Gates

### TRANSCRIPTION_GATE

| Item | Valor |
|------|-------|
| Skill | `.cursor/skills/meeting-transcriptions/SKILL.md` |
| Espelho | `.agents/skills/meeting-transcriptions/` |
| Hooks | `sessionStart`, `afterFileEdit`, `postToolUse` em `.cursor/hooks.json` |
| Script | `.cursor/hooks/transcription-gate-scan.py` |
| Entrada | `transcriptions/**/*.md` recursivo — `videoaulas/`, `aulasAovivo/` (`status: raw` ou sem `vault_note`) |
| Saída | `vault/09-Meetings/*.md` + `MOC Meetings` |
| Agente | `memory-curator` |

Scan:

```bash
python3 .cursor/hooks/transcription-gate-scan.py
```

## Hooks Cursor

Arquivo: `.cursor/hooks.json`

| Evento | Comando | Efeito |
|--------|---------|--------|
| `sessionStart` | `transcription-gate-scan.py` | Injeta `TRANSCRIPTION_GATE` se houver pendentes |
| `afterFileEdit` | idem | Gate ao tocar transcription |
| `postToolUse` (Write\|EditNotebook) | idem | Gate após escrita de arquivo |

Se hooks não dispararem: reiniciar Cursor e checar painel **Hooks**.

## Rules (`.cursor/rules/`)

| Rule | Modo | Função |
|------|------|--------|
| `agentplace-core.mdc` | `alwaysApply` | Norte do produto + vault sync + gates |
| `vault-memory.mdc` | glob `vault/**` | Frontmatter, naming, meetings |
| `transcriptions.mdc` | glob transcriptions/meetings | Obriga gate |
| `frontend.mdc` / `backend.mdc` / `infra.mdc` | globs de código/config | Convenções por camada |
| `adr.mdc` / `docs.mdc` | globs ADR/docs | Qualidade de decisão e docs |

## Skills (`.cursor/skills/`)

| Skill | Uso |
|-------|-----|
| `meeting-transcriptions` | Gate de reuniões |
| `vault-memory` | Sessions, learnings, handoffs, higiene |
| `write-adr` | Criar/atualizar ADRs |
| `changelog` | Keep a Changelog |
| `pulse-domain` / `marketplace-domain` | Domínio |
| `frontend-agentplace` / `backend-agentplace` / `infra-agentplace` | Engenharia |
| `docs-architect` | Sync docs↔vault e onboarding docs |

Espelho obrigatório em `.agents/skills/` para Codex/outros runtimes.

## Subagents (`.cursor/agents/`)

`frontend-engineer` · `backend-engineer` · `infra-engineer` · `docs-architect` · `adr-steward` · `product-strategist` · `memory-curator`

Espelho: `.agents/agents/`. Índice: [[AGENTS Index]]

## Sync de automações (quando mudar)

1. Editar fonte canônica em `.cursor/`
2. Copiar/espelhar para `.agents/` (agents + skills)
3. Atualizar **esta nota**
4. Atualizar `AGENTS.md` se o contrato para humanos mudar
5. Session ou learning se o padrão for novo

## Futuras (backlog de automação)

- CI lint de vault (frontmatter / links quebrados)
- CI falhando se `transcriptions/` tiver `status: raw` antigo
- Hook de reminder de Work Sync ao final de sessão com diff grande

Ver: [[Work Sync]] · [[Collaborator Onboarding]] · [[MOC Meetings]]
