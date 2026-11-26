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

- Escopo bruto: `scope/Ideia do AgentPlace.docx`
- Reuniões brutas: `transcriptions/` → memória em `09-Meetings/` ([[MOC Meetings]])
- Docs versionados: `docs/`
- ADRs espelhados: `docs/adrs/` + `vault/05-ADRs/`
- Changelogs: `changelogs/` + `vault/07-Changelogs/`
- Agentes Cursor: `.cursor/agents/` e `.agents/agents/`

## Protocolo de memória

1. Toda sessão relevante de agente gera nota em `04-Agents-Memory/sessions/`
2. Aprendizados duráveis vão para `04-Agents-Memory/learnings/`
3. Decisões arquiteturais viram ADR em `05-ADRs/`
4. Mudanças de produto/engenharia entram no changelog
5. Reuniões: MD bruto em `transcriptions/` + memória processada em `09-Meetings/`
6. Links `[[wikilinks]]` são obrigatórios entre conceitos relacionados

Ver: [[Vault Protocol]] · [[AGENTS Index]]
