---
tags: [session, frontend, brand, landing]
agent: frontend-engineer
date: 2026-11-30
status: done
---

# Session — Landing + first-contact brand clarity

## Contexto

- Objetivo: tornar LANDING e superfícies de marketing cristalinas no primeiro contato, alinhadas ao brand kit
- Agente / persona: frontend-engineer
- MOCs / ADRs lidos: [[MOC Product]], [[Frontend Conventions]], `assets/brand/brandkit.md`

## O que foi feito

- Reescreveu hero da landing: marca dominante, assinatura institucional, uma linha de valor, uma frase de suporte, CTAs **Ver demo** / **Começar Discovery**
- Substituiu cards glass decorativos por passos Pulse em lista (Discovery → Trial → ROI)
- Hero viz como prévia de relatório Pulse (acurácia, economia, payback) com estética marinho/cobalto/lima
- Metodologia com linguagem AgentPlace Pulse + CTAs alinhados
- Header copy do marketplace reforçando evidência Pulse antes de contratar
- Uso de `BrandLogo` oficial (`/brand/logo-agentplace.svg`)

## Decisões tomadas

- CTA demo aponta para `/demo` (bootstrap existente), não para coach multi-step
- Steps Pulse sem `panel-glass` — borda superior + tipografia, um job por passo

## Aprendizados (candidatos a promote)

- Primeiro viewport de marketing: marca + assinatura + 1 valor + 1 suporte + CTAs; evidência visual do Pulse no painel marinho

## Artefatos

- Código: `apps/web/src/app/page.tsx`, `landing-hero-viz.tsx`, `methodology/page.tsx`, `marketplace/page.tsx`, `brand-logo.tsx` (brand agent)
- Vault: esta session

## Próximos passos / Handoff

- Demo coach `/demo` multi-step (outro agente)
- Remapeamento completo de tokens CSS (outro agente)

## Links

- Brand kit: `assets/brand/brandkit.md`
- [[Identidade AgentPlace]]
