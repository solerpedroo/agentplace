---
tags: [home, moc, agentplace]
created: 2026-11-25
updated: 2026-11-25
status: active
---

# AgentPlace Knowledge Vault

**Your AI Agents, All in One Place.**

Vault canônico de memória do produto, arquitetura, decisões e sessões de agentes de desenvolvimento do AgentPlace (Sebrae Supernova).

## Navegação rápida

| Área | Entrada |
|------|---------|
| Produto | [[MOC Product]] |
| Arquitetura | [[MOC Architecture]] |
| Domínios | [[MOC Domains]] |
| Memória de agentes | [[MOC Agents Memory]] |
| Decisões (ADRs) | [[MOC ADRs]] |
| Engenharia | [[MOC Engineering]] |
| Reuniões | [[MOC Meetings]] |
| Changelogs | [[MOC Changelogs]] |
| Work Sync (obrigatório) | [[Work Sync]] |
| Automações | [[Automations]] |
| Onboarding do time | [[Collaborator Onboarding]] |
| Extra Informations (guias Supernova) | [[2026-11-27-extra-informations-index]] |

## Norte do produto

O AgentPlace é uma plataforma **B2B de marketplace de agentes de IA** que conecta necessidades operacionais de empresas a agentes especializados de fornecedores externos.

Diferencial central: **[[AgentPlace Pulse]]** — consultor de IA que diagnostica a operação, experimenta agentes, estima ROI e recalibra continuamente (ciclo AIOps).

## Ciclo operacional

```mermaid
flowchart LR
  A[Discovery 7d] --> B[Experimentação]
  B --> C[Relatório + ROI]
  C --> D[Contratação Marketplace]
  D --> E[Monitoring mensal]
  E --> F{Desvio?}
  F -->|Sim| G[Recalibration 3-7d]
  G --> E
  F -->|Não| E
```

## Fontes canônicas fora do vault

- Escopo bruto: `scope/Ideia do AgentPlace.docx` · `scope/ideia do agentplace.md`
- Reuniões brutas: `transcriptions/` → memória em `09-Meetings/` ([[MOC Meetings]])
- Guias extras Supernova: `docs/extraInformations/` → [[2026-11-27-extra-informations-index]]
- Regulamento: `docs/regulation/`
- Docs versionados: `docs/`
- ADRs espelhados: `docs/adrs/` + `vault/05-ADRs/`
- Changelogs: `changelogs/` + `vault/07-Changelogs/`
- Agentes Cursor: `.cursor/agents/` e `.agents/agents/`

## Protocolo de memória

1. **Tudo que for feito no projeto atualiza o vault** ([[Work Sync]])
2. Toda sessão relevante gera nota em `04-Agents-Memory/sessions/`
3. Aprendizados duráveis vão para `04-Agents-Memory/learnings/`
4. Decisões arquiteturais viram ADR em `05-ADRs/`
5. Mudanças de produto/engenharia entram no changelog
6. Reuniões: MD bruto em `transcriptions/` + memória processada em `09-Meetings/`
7. Automações novas/alteradas → [[Automations]] (+ `AGENTS.md` se contrato mudar)
8. Links `[[wikilinks]]` são obrigatórios entre conceitos relacionados

Ver: [[Vault Protocol]] · [[AGENTS Index]] · [[Collaborator Onboarding]]
