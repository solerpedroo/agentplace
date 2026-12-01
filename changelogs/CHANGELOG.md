# Changelog

Todas as mudanças notáveis deste projeto estão documentadas aqui.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/),
e este projeto adere a [Semantic Versioning](https://semver.org/lang/pt-BR/) quando houver releases.

## [Unreleased]

### Added
- Mission 06 RC: E2E `full-journey-cycle` (Discovery→pausa), `.env.example`, deliverable `Mission-06-Release-Candidate.md`.
- Demo story: visualização de gargalos no momento 3; navegação “Acompanhamento” na sidebar.

### Fixed
- Painel operacional: `hire_requested` não conta como agente ativo; investimento mensal sem duplicar custo recorrente.
- Isolamento demo/work: relatórios `demo` e `disc_demo*` não poluem sessão de trabalho em `/app`.
- Monitoring e recalibragem usam baseline e critérios do relatório vinculado ao agente.
- Demo story persiste modo rápido e posição; CSV com métricas brutas e mitigação de formula injection.

### Added
- Testes de regressão (`work-session`, `report-export`, `story-progress`).
- E2E `operational-cycle` e auditoria visual Playwright; kit de validação Mission 05 no vault.
- Componente interativo `DemoProcessCompare` na jornada Contabilis Prime.

### Added

- Painel operacional em `/app` consolidando discovery, frota, monitoring sintético, alertas e próxima ação.
- Jornada demonstrativa `/demo/story` (Contabilis Prime) com modos rápido e exploratório.
- Onboarding contextual reiniciável na área de trabalho; exportação CSV e impressão/PDF nos relatórios Pulse.
- Entrevista adaptativa no Pulse com retomada no navegador, revisão de evidências e transferência ao diagnóstico.
- Workspaces autenticados com checkpoint sintético e histórico de atividade no PostgreSQL.
- Avaliação documental versionada com métricas por classe e identificação da execução.
- [[ADR-0006-pulse-workspace-persistence]]: persistência de checkpoints sintéticos com RLS, revisão otimista e cota Groq por workspace.

- Pulse Discovery com entrevista de múltiplas rotinas, checagem de inconsistências, aprovação e recomendação explicável por requisitos.
- Laboratório de triagem de texto sintético com execução local, avaliação independente, revisão humana e três exemplos de decisão.
- **MVP web** em `apps/web`: landing, marketplace fixture, Pulse Discovery → Trial → Relatório ROI → soft hire, modo demo e metodologia ([[ADR-0004-mvp-web-stack]])
- Brand kit oficial (cobalto/marinho/lima, Geist, logos) + demo guiada `/demo` com coach de primeiro contato

- Memória dos guias `docs/extraInformations/` no vault (`08-Research/`) com índice, one-liner AgentPlace e implicações para agentes
- Memória das **aulas ao vivo** Supernova (`transcriptions/aulasAovivo/`) no vault + índice `2026-11-27-supernova-aulas-aovivo-index`
- Memória processada das videoaulas Sebrae Supernova (módulos 0–6) em `vault/09-Meetings/` via TRANSCRIPTION_GATE, com índice curricular e implicações para o AgentPlace

### Changed

- Recolhe a navegação do workspace e remove o aviso de demonstração do cabeçalho. Identifica a origem dos resultados na demo, na metodologia e no relatório.
- Separa capacidade liberada, economia projetada e realizada, custos recorrentes, investimento, ROI e payback no relatório Pulse.
- Mostra na página inicial uma prévia calculada do relatório demonstrativo. Dá prioridade às fichas no catálogo, com preço, precisão declarada, limitações e ordenação.
- Mostra a próxima ação e o progresso no painel, mantém navegação no celular e conduz o usuário da preparação do teste à recomendação em português.

### Security

- Cota de inferência Groq isolada por workspace/dia em vez de limite global compartilhado.

### Fixed

- Remove proveniência da entrevista quando o operador edita manualmente um campo vinculado.
- Valida evidências sintéticas em checkpoints no BFF e na função SQL `pulse_checkpoint_is_synthetic`.
- Diagnóstico local resiliente a checkpoint corrompido na gravação otimista.

- Encaminha documentos com sinais de categorias concorrentes à revisão humana na versão v2 da triagem local.

- Exibe falhas de gravação do Pulse e só confirma o encerramento do ciclo após salvar.
- Valida amostras e critérios antes de iniciar o trial, preserva ciclos no histórico local e impede que abrir a demo sobrescreva uma sessão.
- Preserva a sessão local ao abrir a introdução da demo. O exemplo só carrega ao ser selecionado.
- Scan do TRANSCRIPTION_GATE agora é **recursivo** (detecta subpastas `videoaulas/` e `aulasAovivo/`)
- Vault Obsidian (`vault/`) com MOCs, domínio Pulse/Marketplace, templates e protocolo de memória de agentes
- `.cursor/rules`, `.cursor/skills` e `.cursor/agents` para desenvolvimento assistido
- `.agents/` com espelho de agentes/skills e link para o vault
- ADRs 0001–0003 (ADRs, vault memory, bounded contexts)
- `AGENTS.md`, estrutura base de `docs/` e este changelog
- Pipeline de reuniões: `transcriptions/` (bruto) → `vault/09-Meetings/` (memória), skill `meeting-transcriptions`, MOC Meetings e templates
- **TRANSCRIPTION_GATE**: skill gate + hooks (`sessionStart` / `afterFileEdit` / `postToolUse`) + scan `.cursor/hooks/transcription-gate-scan.py`; documentado em `AGENTS.md`
- **Work Sync obrigatório**: tudo que for feito no projeto atualiza o vault; onboarding colaborativo e catálogo de [[Automations]] (`AGENTS.md` + `vault/00-Home/`)

### Security

- Restringe o corpo e o schema da API de narrativa. O endpoint usa formatação determinística local e não consome a cota de um provedor.
