---
name: marketplace-domain
description: Domínio do marketplace de agentes AgentPlace (listing, benchmarks, trials, comissões, MCP). Use when working on catálogo, fornecedores, hiring agents, commissions, benchmarks ou integração MCP.
---

# Marketplace Domain

## Ler primeiro

- `vault/03-Domains/Marketplace/Marketplace Model.md`
- `Agent Listing & Benchmarks.md` · `Trial Sandbox.md`
- `Commissions Flow.md` · `Integration MCP.md`

## Invariantes

- Agentes de fornecedores externos; publicação inicialmente gratuita
- Benchmarks: performance, reliability, security, cost, compatibility
- Contratação: mensal / anual / usage
- Plataforma retém comissão e repassa ao supplier
- MCP: descoberta/proposta só com autorização

## Ao implementar

- Não misturar billing dentro do modelo de listing sem contrato claro
- Trial sandbox isola dados e fornecedor
- Mudanças de split/comissão → ADR + changelog
