---
name: meeting-transcriptions
description: Gate obrigatório de reuniões — detecta MDs novos/raw em transcriptions/, processa e persiste memória em vault/09-Meetings. Use when a new file appears in transcriptions/, status raw, ata, transcript, reunião, ou when hooks inject TRANSCRIPTION_GATE.
---

# Meeting Transcriptions — Gate

## Gatilho (obrigatório)

Rodar este gate **imediatamente** quando qualquer condição for verdadeira:

1. Hook/`additional_context` com `TRANSCRIPTION_GATE`
2. Novo ou editado `transcriptions/**/*.md` em qualquer subpasta (`videoaulas/`, `aulasAovivo/`, etc.), exceto `README.md`
3. Arquivo com `status: raw` ou sem `vault_note`
4. Existe MD sob `transcriptions/` (recursivo) sem nota correspondente em `vault/09-Meetings/`
5. Usuário menciona ata / transcript / reunião / aula ao vivo nova

Não pedir confirmação para processar — executar o gate e reportar o resultado.

## Pipeline

```text
transcriptions/YYYY-MM-DD-slug.md     → bruto
        ↓ GATE
vault/09-Meetings/YYYY-MM-DD-slug.md  → memória acionável
        ↓ promote se durável
ADR / learning / product + MOC Meetings
```

## Gate checklist

Copie e marque:

```text
TRANSCRIPTION_GATE
- [ ] 1. Listar pendentes (script ou scan)
- [ ] 2. Ler cada transcript bruto
- [ ] 3. Garantir frontmatter (date, title, participants, status)
- [ ] 4. Criar/atualizar vault/09-Meetings/YYYY-MM-DD-slug.md (TPL Meeting Memory)
- [ ] 5. Preencher resumo, decisões, action items, open questions, impacto
- [ ] 6. Linkar domínio / ADRs / product quando houver overlap
- [ ] 7. Atualizar tabela em vault/MOCs/MOC Meetings.md
- [ ] 8. No bruto: status: processed + vault_note: vault/09-Meetings/...
- [ ] 9. Promote: write-adr / learning se aplicável
- [ ] 10. Resumir ao usuário o que foi persistido
```

## Detecção automática

```bash
python3 .cursor/hooks/transcription-gate-scan.py
```

Saída: lista de arquivos `pending` (raw / sem memória no vault).

## Detecção manual

Pendentes = MDs sob `transcriptions/` em qualquer subpasta (≠ README) onde:

- `status` ≠ `processed`, **ou**
- `vault_note` vazio, **ou**
- não existe `vault/09-Meetings/<mesmo-basename>.md`

## Regras

- Manter bruto + memória (nunca apagar o transcript)
- Sem PII sensível / segredos
- Mesmo `YYYY-MM-DD-slug` nos dois lados
- Agentes de execução leem a nota do vault; abrem o bruto só para detalhe

## Leitura de contexto (pós-gate)

1. `MOC Meetings`
2. 1–3 notas mais recentes em `09-Meetings/`
3. Bruto só se precisar de citação
