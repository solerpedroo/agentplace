---
tags: [moc, meetings]
created: 2026-11-25
updated: 2026-11-27
status: active
---

# MOC Meetings

## Pipeline

- Bruto: `transcriptions/` (subpastas `videoaulas/` e `aulasAovivo/`)
- Memória: `vault/09-Meetings/`
- Gate: **TRANSCRIPTION_GATE** (skill `meeting-transcriptions` + hooks; scan **recursivo**)
- Scan: `python3 .cursor/hooks/transcription-gate-scan.py`
- Protocolo: [[Vault Protocol]] · `AGENTS.md`
- Agente: `memory-curator`

## Templates

- [[TPL Transcription]] — para arquivos em `transcriptions/`
- [[TPL Meeting Memory]] — para notas em `09-Meetings/`

## Índices agregados

- [[2026-11-26-supernova-curriculum-index]] — videoaulas
- [[2026-11-27-supernova-aulas-aovivo-index]] — aulas ao vivo

## Índice de reuniões / aulas processadas

| Data | Nota | Transcript |
|------|------|------------|
| 2026-11-26 | [[modulo-0-videoaula-1-boas-vindas-a-sua-jornada-supernova]] | `transcriptions/videoaulas/modulo-0-videoaula-1-boas-vindas-a-sua-jornada-supernova.md` |
| 2026-11-26 | [[modulo-0-videoaula-2-conceitos-de-startup]] | `transcriptions/videoaulas/modulo-0-videoaula-2-conceitos-de-startup.md` |
| 2026-11-26 | [[modulo-1-ideacao-e-validacao-videoaula-1-design-thinking]] | `transcriptions/videoaulas/modulo-1-ideacao-e-validacao-videoaula-1-design-thinking.md` |
| 2026-11-26 | [[modulo-1-ideacao-e-validacao-videoaula-2-publico-alvo]] | `transcriptions/videoaulas/modulo-1-ideacao-e-validacao-videoaula-2-publico-alvo.md` |
| 2026-11-26 | [[modulo-1-ideacao-e-validacao-videoaula-3-pesquisa-de-validacao]] | `transcriptions/videoaulas/modulo-1-ideacao-e-validacao-videoaula-3-pesquisa-de-validacao.md` |
| 2026-11-26 | [[modulo-2-bmc-videoaula-1-bussines-model-canvas]] | `transcriptions/videoaulas/modulo-2-bmc-videoaula-1-bussines-model-canvas.md` |
| 2026-11-26 | [[modulo-2-bmc-videoaula-2-analise-de-concorrencia]] | `transcriptions/videoaulas/modulo-2-bmc-videoaula-2-analise-de-concorrencia.md` |
| 2026-11-26 | [[modulo-2-bmc-videoaula-3-negocios-de-impacto]] | `transcriptions/videoaulas/modulo-2-bmc-videoaula-3-negocios-de-impacto.md` |
| 2026-11-26 | [[modulo-2-bmc-videoaula-4-bioeconomia]] | `transcriptions/videoaulas/modulo-2-bmc-videoaula-4-bioeconomia.md` |
| 2026-11-26 | [[modulo-2-bmc-videoaula-5-deeptech]] | `transcriptions/videoaulas/modulo-2-bmc-videoaula-5-deeptech.md` |
| 2026-11-26 | [[modulo-3-mvp-videoaula-1-prototipacao-e-mvp]] | `transcriptions/videoaulas/modulo-3-mvp-videoaula-1-prototipacao-e-mvp.md` |
| 2026-11-26 | [[modulo-3-mvp-videoaula-2-jornada-do-cliente]] | `transcriptions/videoaulas/modulo-3-mvp-videoaula-2-jornada-do-cliente.md` |
| 2026-11-26 | [[modulo-3-mvp-videoaula-3-prototipacao-com-ia]] | `transcriptions/videoaulas/modulo-3-mvp-videoaula-3-prototipacao-com-ia.md` |
| 2026-11-26 | [[modulo-4-marketing-e-vendas-videoaula-1-estrategia-de-marketing-e-funil-de-vendas]] | `transcriptions/videoaulas/modulo-4-marketing-e-vendas-videoaula-1-estrategia-de-marketing-e-funil-de-vendas.md` |
| 2026-11-26 | [[modulo-4-marketing-e-vendas-videoaula-2-particularidades-b2c-b2b-e-b2g]] | `transcriptions/videoaulas/modulo-4-marketing-e-vendas-videoaula-2-particularidades-b2c-b2b-e-b2g.md` |
| 2026-11-26 | [[modulo-5-financas-videoaula-1-precificacao-de-solucoes]] | `transcriptions/videoaulas/modulo-5-financas-videoaula-1-precificacao-de-solucoes.md` |
| 2026-11-26 | [[modulo-6-pitch-e-dicas-de-apresentacao-videoaula-1-pitch-deck (1)]] | `transcriptions/videoaulas/modulo-6-pitch-e-dicas-de-apresentacao-videoaula-1-pitch-deck (1).md` |
| 2026-11-26 | [[modulo-6-pitch-e-dicas-de-apresentacao-videoaula-1-pitch-deck (2)]] | `transcriptions/videoaulas/modulo-6-pitch-e-dicas-de-apresentacao-videoaula-1-pitch-deck (2).md` |
| 2026-11-26 | [[modulo-6-pitch-e-dicas-de-apresentacao-videoaula-1-pitch-deck]] | `transcriptions/videoaulas/modulo-6-pitch-e-dicas-de-apresentacao-videoaula-1-pitch-deck.md` |
| 2026-11-27 | [[01-supernova-kickoff]] — Ao vivo — Abertura do Supernova (Kickoff) | `transcriptions/aulasAovivo/01-supernova-kickoff.md` |
| 2026-11-27 | [[02-design-thinking-target-audience-validation]] — Ao vivo — Design thinking, público-alvo e validação | `transcriptions/aulasAovivo/02-design-thinking-target-audience-validation.md` |
| 2026-11-27 | [[03-business-models]] — Ao vivo — Modelos de negócios | `transcriptions/aulasAovivo/03-business-models.md` |
| 2026-11-27 | [[04-prototyping-and-mvps]] — Ao vivo — Prototipação e tipos de MVP | `transcriptions/aulasAovivo/04-prototyping-and-mvps.md` |
| 2026-11-27 | [[05-startup-marketing]] — Ao vivo — Marketing para startups | `transcriptions/aulasAovivo/05-startup-marketing.md` |
| 2026-11-27 | [[06-startup-finance]] — Ao vivo — Finanças para startups | `transcriptions/aulasAovivo/06-startup-finance.md` |
| 2026-11-27 | [[2026-11-27-supernova-aulas-aovivo-index]] — índice aulas ao vivo | — |
| 2026-11-30 | [[2026-11-30-mentoria-ajustes-supernova]] — mentoria de ajustes e divisão de trabalho | `transcriptions/2026-11-30-mentoria-ajustes-supernova.md` |
