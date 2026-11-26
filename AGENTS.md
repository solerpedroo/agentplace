# AGENTS.md — AgentPlace

Guia para humanos e agentes de IA que trabalham neste repositório.

## O que é

**AgentPlace** — marketplace B2B de agentes de IA (Sebrae Supernova). Diferencial: **Pulse** (diagnóstico operacional → experimentação → ROI → monitoring → recalibragem).

## Mapa do repositório

| Path | Função |
|------|--------|
| `vault/` | Obsidian vault — memória canônica de produto, domínio e agentes |
| `docs/` | Documentação estável/publicável |
| `changelogs/` | Keep a Changelog |
| `scope/` | Escopo bruto |
| `deliverables/` | Entregáveis Supernova |
| `transcriptions/` | MDs brutos de reuniões (fonte integral) |
| `.cursor/` | Rules, skills, agents e hooks (Cursor) |
| `.agents/` | Espelho de agents/skills + link de memória |

## Gate de reuniões (obrigatório)

```text
transcriptions/*.md  →  [TRANSCRIPTION_GATE]  →  vault/09-Meetings/*.md  →  ADRs / learnings / product
     (bruto)              skill meeting-transcriptions      (memória)              (promote se durável)
```

### Quando dispara

| Trigger | Comportamento |
|---------|---------------|
| Novo/editado `transcriptions/**/*.md` | Hook `afterFileEdit` / `postToolUse` injeta `TRANSCRIPTION_GATE` |
| Início de sessão Cursor | Hook `sessionStart` escaneia pendentes (`status: raw` ou sem nota no vault) |
| Menção a ata/reunião/transcript | Agente aplica a skill imediatamente |

### O que o agente deve fazer

1. Ler skill `.cursor/skills/meeting-transcriptions/SKILL.md`
2. Rodar o checklist do **GATE** (sem pedir confirmação)
3. Persistir memória em `vault/09-Meetings/`
4. Marcar o bruto como `status: processed` + `vault_note`
5. Atualizar `vault/MOCs/MOC Meetings.md`

Scan manual:

```bash
python3 .cursor/hooks/transcription-gate-scan.py
```

Hooks: `.cursor/hooks.json` · script: `.cursor/hooks/transcription-gate-scan.py`  
Agente típico: `memory-curator` · MOC: `vault/MOCs/MOC Meetings.md`

## Agentes especializados

| Agente | Quando usar |
|--------|-------------|
| `frontend-engineer` | UI, jornadas Pulse/Marketplace |
| `backend-engineer` | APIs, domínio, billing, orquestração |
| `infra-engineer` | Deploy, secrets, sandbox, observabilidade |
| `docs-architect` | Docs, vault sync, runbooks |
| `adr-steward` | ADRs e trade-offs |
| `product-strategist` | Escopo, LTV, MVP |
| `memory-curator` | Sessions, learnings, handoffs, **TRANSCRIPTION_GATE** |

## Skills principais

`meeting-transcriptions` (gate) · `vault-memory` · `write-adr` · `changelog` · `pulse-domain` · `marketplace-domain` · `frontend-agentplace` · `backend-agentplace` · `infra-agentplace` · `docs-architect`

## Protocolo mínimo

1. Abrir `vault/00-Home/Home.md`
2. Ler MOC da área + ADRs `accepted` (+ `MOC Meetings` se houver alinhamento recente)
3. Se houver `TRANSCRIPTION_GATE` ou pendentes em `transcriptions/` → processar **antes** de outras tarefas
4. Trabalhar respeitando bounded contexts
5. Registrar session / ADR / changelog conforme impacto
6. Nunca versionar segredos ou PII de clientes

## Abrir o vault

No Obsidian: **Open folder as vault** → selecione `vault/`.
