---
tags: [meta, onboarding, collaboration]
created: 2026-11-25
status: active
---

# Collaborator Onboarding

Checklist para novas pessoas (e novos agentes) no AgentPlace.

## Dia 0

1. Clonar o repositório
2. Abrir a pasta raiz no **Cursor**
3. Abrir `vault/` no **Obsidian** (Open folder as vault)
4. Ler na ordem:
   - [[Home]]
   - [[Work Sync]]
   - [[Automations]]
   - [[Vault Protocol]]
   - [[AGENTS Index]]
   - `AGENTS.md` na raiz do repo
5. Confirmar hooks do projeto (Cursor → Hooks). Se vazio, reiniciar o Cursor
6. Rodar scan de reuniões pendentes:

```bash
python3 .cursor/hooks/transcription-gate-scan.py
```

## Como trabalhar no dia a dia

1. Pegar contexto: MOC da área + ADRs `accepted` + [[MOC Meetings]] recente
2. Executar a tarefa (preferir agente especializado quando couber)
3. **Sincronizar o vault** ([[Work Sync]]) antes de considerar “done”
4. Abrir/atualizar PR com links para notas do vault quando útil ao review

## Onde perguntar / registrar

| Preciso… | Faço… |
|----------|-------|
| Decidir stack | `adr-steward` + ADR |
| Entender Pulse/Marketplace | skills de domínio + `03-Domains/` |
| Processar ata | dropar MD em `transcriptions/` → gate |
| Passar bastão | Handoff em `04-Agents-Memory/handoffs/` |
| Documentar automação nova | Atualizar [[Automations]] + `AGENTS.md` |

## Não fazer

- Commitar `.env`, tokens, PII
- Tratar o chat como única documentação
- Editar só `.cursor/` e esquecer o espelho `.agents/`
- Deixar transcription `raw` sem processar

## Links do repo

- Rules/skills/agents: `.cursor/`
- Espelho: `.agents/`
- Docs publicáveis: `docs/`
- Changelog: `changelogs/CHANGELOG.md`
