---
tags: [agents, index, cursor]
created: 2026-11-25
status: active
---

# AGENTS Index

Mapa dos agentes especializados do repositório.

| Agente | Escopo | Arquivo |
|--------|--------|---------|
| `frontend-engineer` | UI, design system, UX do marketplace e Pulse | `.cursor/agents/frontend-engineer.md` |
| `backend-engineer` | APIs, domínio, billing, orquestração | `.cursor/agents/backend-engineer.md` |
| `infra-engineer` | Deploy, env, observabilidade, segurança de runtime | `.cursor/agents/infra-engineer.md` |
| `docs-architect` | Docs, vault, runbooks, sync docs↔vault | `.cursor/agents/docs-architect.md` |
| `adr-steward` | Criar/revisar/superseder ADRs | `.cursor/agents/adr-steward.md` |
| `product-strategist` | Escopo, LTV, Pulse, monetização | `.cursor/agents/product-strategist.md` |
| `memory-curator` | Sessões, learnings, handoffs, transcriptions→meetings | `.cursor/agents/memory-curator.md` |

Espelho em `.agents/agents/`. Skills de suporte em `.cursor/skills/`.

**Reuniões (TRANSCRIPTION_GATE):** bruto em `transcriptions/` → skill `meeting-transcriptions` → [[MOC Meetings]]. Hooks em `.cursor/hooks.json`. Ver `AGENTS.md`.

Antes de qualquer trabalho não trivial: ler [[Home]] + MOC da área + ADRs `accepted` (+ meetings recentes se aplicável).
