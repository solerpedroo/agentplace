# AGENTS.md — AgentPlace

Guia para **humanos e agentes de IA** que trabalham neste repositório (trabalho colaborativo).

## O que é

**AgentPlace** — marketplace B2B de agentes de IA (Sebrae Supernova). Diferencial: **Pulse** (diagnóstico operacional → experimentação → ROI → monitoring → recalibragem).

## Regra de ouro — vault sync (obrigatório)

**Tudo que for feito no projeto deve ser refletido no vault** (`vault/`). Código/PR sozinho não conta como memória do time.

| Tipo de trabalho | Onde persistir no vault | Também |
|------------------|-------------------------|--------|
| Feature / bugfix relevante | Session em `04-Agents-Memory/sessions/` | Changelog se impacto externo |
| Decisão de arquitetura / stack | ADR em `05-ADRs/` (+ espelho `docs/adrs/`) | Atualizar `MOC ADRs` |
| Mudança de produto / escopo / LTV | Nota em `01-Product/` ou `08-Research/` | `MOC Product` |
| Guias extras / PDFs de apoio | Nota + índice em `08-Research/` | Bruto em `docs/extraInformations/` |
| Domínio Pulse / Marketplace / Billing / MCP / LGPD | `03-Domains/` | `MOC Domains` |
| Padrão front / back / infra / security | `06-Engineering/` | `MOC Engineering` |
| Learning reutilizável | `04-Agents-Memory/learnings/` | — |
| Handoff entre pessoas/agentes | `04-Agents-Memory/handoffs/` | — |
| Reunião / ata | Bruto `transcriptions/` → memória `09-Meetings/` | **TRANSCRIPTION_GATE** |
| Entregável Supernova | Nota em `10-Deliverables/` (+ arquivo em `deliverables/` se houver) | — |
| Automação (hook, skill, agent, CI) | `00-Home/Automations.md` + session se nova | Este `AGENTS.md` se mudar o contrato |

**Definition of Done (DoD) mínimo de qualquer tarefa não trivial:**

1. Trabalho entregue (código/docs)
2. Vault atualizado (nota existente **ou** session + links)
3. MOC da área tocado se surgiu conceito novo
4. Changelog se usuário/API/fornecedor sentir a mudança
5. Sem segredos / PII de clientes no git nem no vault

Detalhes: `vault/00-Home/Work Sync.md` · `vault/00-Home/Vault Protocol.md`

## Mapa do repositório

| Path | Função |
|------|--------|
| `vault/` | Obsidian vault — memória canônica (obrigatória) |
| `docs/` | Documentação estável/publicável (`extraInformations/`, `regulation/`, …) |
| `changelogs/` | Keep a Changelog |
| `scope/` | Escopo bruto |
| `deliverables/` | Entregáveis Supernova |
| `transcriptions/` | MDs brutos de reuniões |
| `.cursor/` | Rules, skills, agents e **hooks** (Cursor) |
| `.agents/` | Espelho de agents/skills + link de memória |

## Onboarding de colaboradores

1. Clonar o repo e abrir a pasta no Cursor
2. Abrir `vault/` no Obsidian (**Open folder as vault**)
3. Ler: `vault/00-Home/Home.md` → `Work Sync` → `Automations` → `AGENTS Index`
4. Confirmar que hooks do projeto carregam (Cursor → Hooks); reiniciar Cursor se necessário
5. Antes de codar: MOC da área + ADRs `accepted` + meetings recentes

Guia completo: `vault/00-Home/Collaborator Onboarding.md`

## Automações do projeto

Catálogo vivo no vault: `vault/00-Home/Automations.md`

| Automação | Onde | O que faz |
|-----------|------|-----------|
| **TRANSCRIPTION_GATE** | skill `meeting-transcriptions` + hooks | Novo/raw MD em `transcriptions/` → memória em `vault/09-Meetings/` |
| Hook `sessionStart` | `.cursor/hooks.json` | Escaneia transcriptions pendentes e injeta contexto |
| Checkpoint `context-manager` | `CONTEXT.md`, `.cursor/hooks.json`, `.codex/hooks.json` | Orienta a retomada da frente e o fechamento com Work Sync |
| Hook `afterFileEdit` / `postToolUse` | idem | Dispara gate ao editar/criar transcription |
| Scan CLI | `.cursor/hooks/transcription-gate-scan.py` | Lista pendentes do gate |
| Rules always/globs | `.cursor/rules/*.mdc` | Normas por área (core always-on) |
| Skills de domínio/eng | `.cursor/skills/*/SKILL.md` | Procedimentos reutilizáveis |
| Subagents | `.cursor/agents/*.md` (+ espelho `.agents/`) | Especialistas front/back/infra/docs/adr/product/memory |
| Espelho `.agents/` | `.agents/agents` + `.agents/skills` | Mesmo contrato para Codex/outros runtimes |

**Ao criar ou alterar automação:** atualizar `Automations.md`, este `AGENTS.md` (se o contrato mudar) e espelhar skill/agent em `.agents/` quando aplicável.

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

```bash
python3 .cursor/hooks/transcription-gate-scan.py
```

## Agentes especializados

| Agente | Quando usar |
|--------|-------------|
| `frontend-engineer` | UI, jornadas Pulse/Marketplace |
| `backend-engineer` | APIs, domínio, billing, orquestração |
| `infra-engineer` | Deploy, secrets, sandbox, observabilidade |
| `docs-architect` | Docs, **vault sync**, runbooks, automações documentadas |
| `adr-steward` | ADRs e trade-offs |
| `product-strategist` | Escopo, LTV, MVP |
| `memory-curator` | Sessions, learnings, handoffs, **TRANSCRIPTION_GATE**, higiene do vault |

## Skills principais

`meeting-transcriptions` (gate) · `vault-memory` · `write-adr` · `changelog` · `pulse-domain` · `marketplace-domain` · `frontend-agentplace` · `backend-agentplace` · `infra-agentplace` · `docs-architect`

## Protocolo mínimo (toda sessão)

0. Aplicar `context-manager` na abertura ou retomada. Ler `CONTEXT.md` integralmente quando existir, verificar branch e estado do Git e confrontar o checkpoint com o código e os ADRs.
1. Abrir `vault/00-Home/Home.md`
2. Ler MOC da área + ADRs `accepted` (+ `MOC Meetings` se houver alinhamento recente)
3. Se houver `TRANSCRIPTION_GATE` ou pendentes em `transcriptions/` → processar **antes** de outras tarefas
4. Executar o trabalho respeitando bounded contexts
5. **Atualizar o vault** (Work Sync) + session se a sessão for relevante. Em tarefas com escrita autorizada, atualizar também `CONTEXT.md` após mudanças significativas e antes de finalizar, incluindo testes e próximo passo.
6. Registrar ADR / changelog conforme impacto
7. Se mudou hook/skill/agent → atualizar `Automations.md` (+ espelho `.agents/`)
8. Nunca versionar segredos ou PII de clientes

## Abrir o vault

No Obsidian: **Open folder as vault** → selecione `vault/`.
