---
tags: [meta, protocol, collaboration, sync]
created: 2026-11-25
status: active
---

# Work Sync

**Regra:** toda mudança relevante no repositório tem espelho de memória no vault. O vault é a fonte de contexto compartilhado entre pessoas e agentes.

## Por quê

Várias pessoas (e vários agentes Cursor/Codex) trabalham no mesmo repo. Chat efêmero não substitui nota versionada.

## Matriz de sync

| Fez isto… | Atualize no vault… | Opcional / também |
|-----------|--------------------|-------------------|
| Código de feature/fix | Session `04-Agents-Memory/sessions/` | Learning se padrão novo |
| API / contrato público | Session + nota em eng/domínio | `docs/api/` + changelog |
| Stack / tenancy / integração | [[ADR]] em `05-ADRs/` | `docs/adrs/` + `MOC ADRs` |
| Escopo / pricing / LTV | `01-Product/` ou `08-Research/` | `MOC Product` |
| Domínio Pulse/Marketplace/etc. | `03-Domains/` | `MOC Domains` |
| Convenção de código | `06-Engineering/` | `MOC Engineering` |
| Reunião | `transcriptions/` + `09-Meetings/` | [[MOC Meetings]] |
| Hook / skill / agent / CI | [[Automations]] | `AGENTS.md` na raiz |
| Entregável | `10-Deliverables/` | `deliverables/` |
| Material extra / guia PDF | Nota em `08-Research/` + índice | `docs/extraInformations/` permanece bruto |
| Release / breaking change | `07-Changelogs/` | `changelogs/CHANGELOG.md` |

## DoD de tarefa

```text
[ ] Trabalho feito
[ ] Vault atualizado (editar nota canônica OU criar session com links)
[ ] MOC atualizado se conceito novo
[ ] Changelog se impacto externo
[ ] Automations.md se mudou automação
[ ] Sem segredos/PII
```

## Anti-padrões

- Merge/PR sem qualquer rastro no vault
- Duplicar RFCs longos em `docs/` e `vault/` sem apontar canônico
- Deixar transcript em `transcriptions/` sem gate (`status: raw` eterno)
- Documentar automação só no chat

Ver: [[Vault Protocol]] · [[Collaborator Onboarding]] · `AGENTS.md`
