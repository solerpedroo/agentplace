# Transcriptions

Fonte **bruta** das reuniões do AgentPlace (Sebrae Supernova).

## Papel

| Camada | Path | Conteúdo |
|--------|------|----------|
| Bruto | `transcriptions/` (aqui) | Markdown integral da reunião / transcript |
| Memória | `vault/09-Meetings/` | Nota processada: resumo, decisões, ações, links |

Agentes **não** devem tratar o transcript bruto como única memória. Sempre promover contexto acionável para o vault.

## Convenção de arquivo

```text
YYYY-MM-DD-<slug-curto>.md
```

Exemplos:
- `2026-11-25-kickoff-supernova.md`
- `2026-12-02-pulse-mvp-scope.md`

## Frontmatter mínimo (bruto)

```yaml
---
tags: [transcription, meeting]
date: YYYY-MM-DD
title: "Título da reunião"
participants: []
source: "zoom | meet | presencial | outra"
status: raw          # raw | processed
vault_note: ""       # path relativo no vault após processar
---
```

## Fluxo obrigatório (TRANSCRIPTION_GATE)

```text
1. Salvar MD bruto em transcriptions/
2. Gate automático: hooks Cursor (sessionStart / afterFileEdit / postToolUse)
   ou agente aplica skill meeting-transcriptions imediatamente
3. Memória em vault/09-Meetings/
4. Marcar status: processed + vault_note
5. Promover decisões → ADR / product / learnings conforme impacto
```

Scan de pendentes:

```bash
python3 .cursor/hooks/transcription-gate-scan.py
```

Documentado em `AGENTS.md` (seção Gate de reuniões).

## Regras

- Português OK; IDs e paths em inglês quando técnicos
- Sem segredos, tokens ou PII sensível de clientes reais
- Não apagar o bruto após processar — o vault aponta para cá
- Atas longas: manter aqui; vault fica com resumo + links
- Não pedir confirmação para rodar o gate — processar e reportar

Ver: `vault/00-Home/Vault Protocol.md` · skill `meeting-transcriptions`
