---
name: vault-memory
description: Gerencia memória no vault Obsidian do AgentPlace — sessions, learnings, handoffs, meetings e higiene de links. Use when the user mentions memória, vault, Obsidian, session notes, learning, handoff, reunião processada, ou ao finalizar trabalho relevante de agentes.
---

# Vault Memory

## Quando usar

- **Sempre** após trabalho não trivial (Work Sync — ver `vault/00-Home/Work Sync.md`)
- Fechar uma sessão de trabalho
- Registrar aprendizado durável
- Passar contexto entre agentes/pessoas (handoff)
- Reorganizar/higienizar o vault
- Documentar automação nova em `vault/00-Home/Automations.md`
- (Reuniões) Preferir skill `meeting-transcriptions` se a fonte for `transcriptions/`

## Protocolo

1. Ler `Vault Protocol` + `Work Sync`
2. Escolher tipo: session | learning | handoff | meeting | domain/product update | automations
3. Preferir **atualizar nota canônica** existente; senão criar session
4. Copiar template de `vault/Templates/` quando criar
5. Linkar MOCs, ADRs e artefatos
6. Se mudou hook/skill/agent → atualizar `Automations.md` e espelho `.agents/`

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
