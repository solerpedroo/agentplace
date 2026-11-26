---
name: pulse-domain
description: Conhecimento de domínio do AgentPlace Pulse (Discovery, Monitoring, Recalibration, ROI). Use when working on Pulse, diagnóstico, trial sandbox, relatório estratégico, recalibragem ou LTV ligado ao Pulse.
---

# Pulse Domain

## Ler primeiro

- `vault/03-Domains/Pulse/AgentPlace Pulse.md`
- `Pulse Discovery.md` · `Pulse Monitoring.md` · `Pulse Recalibration.md`
- `vault/01-Product/LTV Strategy.md`
- `Data & LGPD Boundaries.md`

## Invariantes

- Acesso a dados só com autorização e mínimo necessário
- Trials em ambiente controlado (sintético/autorizado)
- Discovery ≤ 7 dias; recalibragem 3–7 dias
- Relatório final inclui gargalos, ROI estimado e plano
- Monitoring compara real vs. projetado

## Ao implementar

- Manter Pulse como bounded context separado do catálogo
- Instrumentar métricas que alimentem Monitoring/Recalibration
- Registrar decisões em ADR se mudar o ciclo
