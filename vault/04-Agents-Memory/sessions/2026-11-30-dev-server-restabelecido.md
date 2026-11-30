---
tags: [session, memory, frontend]
agent: codex
created: 2026-11-30
status: active
---

# Sessão · Servidor local do AgentPlace

O servidor Next.js na porta 3000 devolvia HTTP 500. O diretório `.next/` continha o build de produção e manifests gravados depois pelo servidor de desenvolvimento. O projeto passou a usar `.next-dev/` na fase de desenvolvimento e `.next/` no build e no servidor de produção.

O servidor do workspace foi reiniciado na porta 3000. O diretório de desenvolvimento é ignorado pelo Git e pelo ESLint.

[[MVP Implementation Plan]] · [[Frontend Conventions]] · [[Work Sync]]
