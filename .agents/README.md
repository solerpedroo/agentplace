# .agents

Definições de agentes e skills do projeto AgentPlace (espelho operacional).

| Path | Conteúdo |
|------|----------|
| `agents/` | Subagents (mesmo conteúdo de `.cursor/agents/`) |
| `skills/` | Skills de domínio e engenharia |
| `memory/vault` | Link para o vault Obsidian canônico |

Reuniões (**TRANSCRIPTION_GATE**): MDs brutos em `../transcriptions/` → skill `meeting-transcriptions` → `vault/09-Meetings/`. Hooks Cursor em `.cursor/hooks.json`. Ver `../AGENTS.md`.

## Uso

- **Cursor**: preferir `.cursor/agents` e `.cursor/skills` (descoberta nativa)
- **Automação / outros runtimes**: usar `.agents/` como fonte estável
- Manter os dois sincronizados ao editar agentes/skills

Ver também: [`AGENTS.md`](../AGENTS.md) e `vault/00-Home/AGENTS Index.md`.
