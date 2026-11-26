---
name: changelog
description: Atualiza changelogs do AgentPlace no formato Keep a Changelog. Use when the user pede changelog, release notes, ou ao fechar uma feature/fix com impacto externo.
---

# Changelog

## Fontes

- Canônico versionado: `changelogs/CHANGELOG.md`
- Índice no vault: `vault/07-Changelogs/CHANGELOG.md`

## Seções

Added · Changed · Fixed · Deprecated · Removed · Security

## Workflow

1. Resumir o impacto **externo** (usuário/fornecedor/API)
2. Entrada sob `## [Unreleased]` (ou versão se release)
3. Frases no imperativo, concretas
4. Espelhar resumo no vault se a mudança for relevante ao produto
5. Opcional: nota diária via `TPL Changelog Entry`

## Não fazer

- Listar refactors internos sem impacto
- Incluir segredos ou dados de cliente
