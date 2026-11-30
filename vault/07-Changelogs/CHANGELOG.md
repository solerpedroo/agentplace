---
tags: [changelog, index]
status: active
---

# CHANGELOG

Todas as mudanças notáveis do AgentPlace.

Formato baseado em [Keep a Changelog](https://keepachangelog.com/). Versionamento: SemVer quando houver releases.

## [Unreleased]

### Added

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

- Mostra na página inicial uma prévia calculada do relatório demonstrativo. Dá prioridade às fichas no catálogo, com preço, precisão declarada, limitações e ordenação.
- Mostra a próxima ação e o progresso no painel, mantém navegação no celular e conduz o usuário da preparação do teste à recomendação em português.

### Fixed

- Preserva a sessão local ao abrir a introdução da demo. O exemplo só carrega ao ser selecionado.

Fonte versionada espelhada: `../../changelogs/CHANGELOG.md`
