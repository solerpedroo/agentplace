---
tags: [adr, pulse, persistence]
adr: ADR-0006
status: accepted
date: 2026-11-30
deciders: [engineering]
---

# ADR-0006 — Pulse workspace persistence

## Status

accepted

## Context

Missão 02 introduz workspaces empresariais com Auth (Supabase), checkpoints Pulse no PostgreSQL e cópia opcional do trabalho sintético do navegador. O piloto exige isolamento por tenant, concorrência otimista, checkpoints apenas sintéticos e rastreio de atividade sem PII.

## Decision

1. **Persistência**: estados em `pulse_workspace_states` com `revision` monotônica e RPC `save_pulse_workspace` sob RLS; leitura/escrita apenas via funções `SECURITY DEFINER` com checagem de membership.
2. **Checkpoint**: envelope `source: synthetic_client`, `version: 1`; BFF (`buildWorkspaceCheckpoint`) materializa oportunidades/recomendações e higieniza o snapshot local (`history` descartado). A função SQL `pulse_checkpoint_is_synthetic` repete a regra de evidências sintéticas para chamadas diretas ao PostgREST.
3. **Cópia do navegador**: somente após prévia e seleção explícita; não constitui laudo certificado.
4. **Groq (opcional)**: cota por workspace/dia (20), não global, reservada por `reserve_pulse_interview` após checagem de papel.
5. **Entrevista→diagnóstico**: metadados `interviewEvidence` no intake; edição manual remove proveniência do campo tocado.

## Consequences

### Positive

- Isolamento testável (SQL `pulse-workspaces.sql`) e validação dupla BFF + banco para evidência sintética.
- Quota Groq não nega outros workspaces.

### Negative

- Oportunidades/recomendações ainda podem ser forjadas via RPC direto se um atacante inserir arrays plausíveis; mitigação completa exigiria recomputar no banco ou invocar RPC só com service role.

### Neutral

- localStorage do Discovery permanece fora do workspace até cópia explícita.

## Alternatives considered

- Somente service role no `save_pulse_workspace`: adiado para reduzir acoplamento do BFF.
- Quota global Groq: substituída por cota por workspace.

## References

- `supabase/migrations/202612010001_pulse_workspaces.sql`
- `apps/web/src/lib/server/workspace-pulse.ts`
- [[Pulse Discovery]]