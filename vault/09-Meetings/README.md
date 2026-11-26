---
tags: [meetings, memory, index]
created: 2026-11-25
status: active
---

# Meetings Memory

Memória **processada** de reuniões para contexto dos agentes.

## Pipeline

```text
transcriptions/YYYY-MM-DD-slug.md   ← bruto
        ↓  skill meeting-transcriptions
vault/09-Meetings/YYYY-MM-DD-slug.md ← memória acionável
        ↓  se durável
learnings / ADRs / product notes
```

## O que fica aqui

- Resumo executivo
- Decisões tomadas
- Action items (dono + prazo)
- Links para transcript bruto e notas de domínio
- Open questions

## Naming

`YYYY-MM-DD-<slug>.md` — ou o **mesmo basename** do arquivo em `transcriptions/` (videoaulas Supernova).

Template: [[TPL Meeting Memory]]  
MOC: [[MOC Meetings]]  
Índice curricular: [[2026-11-26-supernova-curriculum-index]]
