# AgentPlace

Marketplace B2B de agentes de IA — programa **Sebrae Supernova**.

> Your AI Agents, All in One Place.

A plataforma conecta necessidades operacionais de empresas a agentes especializados de fornecedores externos. O diferencial é o **AgentPlace Pulse**: diagnóstico operacional (trial ≤ 7 dias), experimentação supervisionada, relatório com ROI, intermediação no marketplace, monitoring mensal e recalibragem contínua (AIOps operacional).

## Estrutura

```text
agentplace/
├── apps/web/        # Produto MVP (Next.js) — Pulse + marketplace
├── vault/           # Obsidian vault — memória de produto e agentes
├── docs/            # Documentação estável
├── changelogs/      # Keep a Changelog
├── scope/           # Escopo bruto
├── deliverables/    # Entregáveis Supernova
├── transcriptions/  # MDs brutos de reuniões → memória em vault/09-Meetings/
├── .cursor/         # Rules, skills, agents (Cursor)
├── .agents/         # Espelho de agents/skills
└── AGENTS.md        # Guia para agentes de IA
```

## Produto (MVP)

```bash
cd apps/web
npm install
npm run dev
```

- Landing: `/` · Demo seed: `/demo` · App: `/app`  
- Plano: `deliverables/mvp-implementation-plan.md` · ADR-0004  

## Começar (memória / time)

1. Abra `vault/` no **Obsidian** (Open folder as vault)
2. Leia `AGENTS.md` + `vault/00-Home/Collaborator Onboarding.md`
3. Lembrete: **tudo que for feito no projeto atualiza o vault** (`Work Sync`)
4. Consulte ADRs em `vault/05-ADRs/` ou `docs/adrs/` e automações em `vault/00-Home/Automations.md`

## Agentes de desenvolvimento

Frontend · Backend · Infra · Docs · ADR Steward · Product · Memory Curator  

Detalhes: [`AGENTS.md`](AGENTS.md) · `.cursor/agents/` · `.agents/agents/`

## Licença / programa

Projeto no contexto Sebrae Supernova. Escopo inicial em `scope/Ideia do AgentPlace.docx`.
