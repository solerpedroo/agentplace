---
name: infra-agentplace
description: Infraestrutura, ambientes, sandbox isolation e observabilidade do AgentPlace. Use when dealing with deploy, Docker, CI/CD, secrets, environments, monitoring stack, ou isolamento de trials.
---

# Infra AgentPlace

## Princípios

- Segregação de tenants e de sandbox de trials
- Secrets fora do git/vault
- Observabilidade: latency, trial success, billing failures, auth errors
- Runbooks em `docs/runbooks/`

## Ao mudar infra

1. Documentar impacto por ambiente
2. ADR se mudar tenancy, rede ou data residency
3. Atualizar Security Baseline se necessário
4. Changelog em Security/Changed quando afetar operação
