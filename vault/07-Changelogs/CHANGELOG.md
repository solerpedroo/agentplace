---
tags: [changelog, index]
status: active
---

# CHANGELOG

Todas as mudanças notáveis do AgentPlace.

Formato baseado em [Keep a Changelog](https://keepachangelog.com/). Versionamento: SemVer quando houver releases.

## [Unreleased]

### Added

- Entrevista adaptativa, evidências revisáveis, workspaces autenticados e avaliação documental versionada.

- Discovery de múltiplas rotinas e recomendação por requisitos após aprovação.
- Classificação local de texto sintético, gabarito independente e revisão humana.
- Vault Obsidian profissional (`vault/`) com MOCs, domínio, templates e protocolo de memória
- Estrutura `.cursor/` (rules, skills, agents) e `.agents/`
- ADRs 0001–0003
- `AGENTS.md`, `docs/` base e `changelogs/`
- Pipeline reuniões: `transcriptions/` → `09-Meetings/` + skill `meeting-transcriptions`
- TRANSCRIPTION_GATE com hooks Cursor + scan documentado em `AGENTS.md`
- Work Sync obrigatório + Automations + Collaborator Onboarding no vault
- Extra Informations (PDFs Supernova) → memória em `08-Research/` + one-liner no Product Vision
- Plano de MVP em ondas (`deliverables/mvp-implementation-plan.md` + [[MVP Implementation Plan]])

### Changed

- Sidebar recolhível. Origem dos resultados indicada na demo, no relatório e na metodologia.
- Relatório separa capacidade, projeção financeira, resultado realizado, custos, ROI e payback.
- Mostra na página inicial uma prévia calculada do relatório demonstrativo. Dá prioridade às fichas no catálogo, com preço, precisão declarada, limitações e ordenação.
- Mostra a próxima ação e o progresso no painel, mantém navegação no celular e conduz o usuário da preparação do teste à recomendação em português.

### Fixed

- A triagem local v2 encaminha documentos ambíguos para revisão humana.

- Exibe falhas de gravação do Pulse e só confirma o encerramento do ciclo após salvar.
- Valida amostras e critérios e mantém a sessão de trabalho ao consultar exemplos.
- Preserva a sessão local ao abrir a introdução da demo. O exemplo só carrega ao ser selecionado.

### Security

- API de narrativa com schema e limite de corpo, sem chamadas ao provedor.

Fonte versionada espelhada: `../../changelogs/CHANGELOG.md`
