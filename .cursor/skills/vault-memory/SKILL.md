---
name: vault-memory
description: Gerencia memória no vault Obsidian do AgentPlace — sessions, learnings, handoffs, meetings e higiene de links. Use when the user mentions memória, vault, Obsidian, session notes, learning, handoff, reunião processada, ou ao finalizar trabalho relevante de agentes.
---

# Vault Memory

## Quando usar

- Fechar uma sessão de trabalho não trivial
- Registrar aprendizado durável
- Passar contexto entre agentes (handoff)
- Reorganizar/higienizar o vault
- (Reuniões) Preferir skill `meeting-transcriptions` se a fonte for `transcriptions/`

## Protocolo

1. Ler `vault/00-Home/Vault Protocol.md`
2. Escolher tipo: session | learning | handoff | meeting
3. Copiar template de `vault/Templates/`
4. Salvar no path correto
5. Linkar MOCs, ADRs e artefatos

## Paths

| Tipo | Path | Nome |
|------|------|------|
| Session | `04-Agents-Memory/sessions/` | `YYYY-MM-DD-<agent>-<topic>.md` |
| Learning | `04-Agents-Memory/learnings/` | `YYYY-MM-DD-<slug>.md` |
| Handoff | `04-Agents-Memory/handoffs/` | `YYYY-MM-DD-<from>-to-<to>.md` |
| Meeting memory | `09-Meetings/` | `YYYY-MM-DD-<slug>.md` |
| Meeting raw | `transcriptions/` (repo root) | `YYYY-MM-DD-<slug>.md` |

## Regras

- Frontmatter obrigatório
- Sem segredos/PII
- Promote learning só se for regra reutilizável
- Atualizar `MOC Agents Memory` / `MOC Meetings` conforme o caso
- Transcript bruto nunca substitui a nota em `09-Meetings/`
