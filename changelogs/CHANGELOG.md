# Changelog

Todas as mudanças notáveis deste projeto estão documentadas aqui.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/),
e este projeto adere a [Semantic Versioning](https://semver.org/lang/pt-BR/) quando houver releases.

## [Unreleased]

### Added

- Memória dos guias `docs/extraInformations/` no vault (`08-Research/`) com índice, one-liner AgentPlace e implicações para agentes
- Memória das **aulas ao vivo** Supernova (`transcriptions/aulasAovivo/`) no vault + índice `2026-11-27-supernova-aulas-aovivo-index`
- Memória processada das videoaulas Sebrae Supernova (módulos 0–6) em `vault/09-Meetings/` via TRANSCRIPTION_GATE, com índice curricular e implicações para o AgentPlace

### Fixed

- Scan do TRANSCRIPTION_GATE agora é **recursivo** (detecta subpastas `videoaulas/` e `aulasAovivo/`)
- Vault Obsidian (`vault/`) com MOCs, domínio Pulse/Marketplace, templates e protocolo de memória de agentes
- `.cursor/rules`, `.cursor/skills` e `.cursor/agents` para desenvolvimento assistido
- `.agents/` com espelho de agentes/skills e link para o vault
- ADRs 0001–0003 (ADRs, vault memory, bounded contexts)
- `AGENTS.md`, estrutura base de `docs/` e este changelog
- Pipeline de reuniões: `transcriptions/` (bruto) → `vault/09-Meetings/` (memória), skill `meeting-transcriptions`, MOC Meetings e templates
- **TRANSCRIPTION_GATE**: skill gate + hooks (`sessionStart` / `afterFileEdit` / `postToolUse`) + scan `.cursor/hooks/transcription-gate-scan.py`; documentado em `AGENTS.md`
- **Work Sync obrigatório**: tudo que for feito no projeto atualiza o vault; onboarding colaborativo e catálogo de [[Automations]] (`AGENTS.md` + `vault/00-Home/`)
