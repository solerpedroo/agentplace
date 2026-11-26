---
tags: [engineering, infra]
created: 2026-11-25
status: draft
---

# Infra Conventions

- Ambientes: `local` · `preview` · `staging` · `production`
- Segredos só em secret manager / env de plataforma — nunca no vault
- Isolamento de sandbox de trials
- Backups e retenção alinhados à LGPD
- Runbooks em `docs/runbooks/`

Agente: `infra-engineer` · Skill: `infra-agentplace`
