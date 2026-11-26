---
name: write-adr
description: Cria ou atualiza Architecture Decision Records (ADRs) do AgentPlace. Use when the user asks for an ADR, decisão de arquitetura, trade-off técnico, ou superseder uma decisão existente.
---

# Write ADR

## Workflow

1. Listar ADRs em `vault/05-ADRs/` e obter próximo `NNNN`
2. Usar `vault/Templates/TPL ADR.md`
3. Escrever Context → Decision → Consequences → Alternatives
4. Status inicial: `proposed` (ou `accepted` se o usuário confirmar)
5. Espelhar em `docs/adrs/ADR-NNNN-slug.md`
6. Atualizar tabela em `vault/MOCs/MOC ADRs.md`

## Qualidade

- Uma decisão por ADR
- Consequências honestas (positive/negative)
- Linkar bounded contexts e notas de domínio
- Se superseder: marcar antigo `superseded by [[ADR-XXXX]]`

## Naming

`ADR-NNNN-short-kebab-slug.md`
