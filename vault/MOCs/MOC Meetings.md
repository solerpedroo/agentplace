---
tags: [moc, meetings]
created: 2026-11-25
status: active
---

# MOC Meetings

## Pipeline

- Bruto: `transcriptions/` (repo root)
- Memória: `vault/09-Meetings/`
- Gate: **TRANSCRIPTION_GATE** (skill `meeting-transcriptions` + hooks `.cursor/hooks.json`)
- Scan: `python3 .cursor/hooks/transcription-gate-scan.py`
- Protocolo: [[Vault Protocol]] · `AGENTS.md`
- Agente: `memory-curator`

## Templates

- [[TPL Transcription]] — para arquivos em `transcriptions/`
- [[TPL Meeting Memory]] — para notas em `09-Meetings/`

## Índice de reuniões processadas

| Data | Nota | Transcript |
|------|------|------------|
| — | _(vazio — primeira reunião pendente)_ | |

Ao processar uma reunião, adicionar linha nesta tabela.
