# Transcriptions

Fonte **bruta** das reuniões e aulas do AgentPlace (Sebrae Supernova).

## Estrutura

| Pasta | Conteúdo |
|-------|----------|
| `transcriptions/videoaulas/` | Videoaulas assíncronas (módulos 0–6) |
| `transcriptions/aulasAovivo/` | Aulas ao vivo / kickoff |
| `transcriptions/README.md` | Este arquivo |

## Papel

| Camada | Path | Conteúdo |
|--------|------|----------|
| Bruto | `transcriptions/**/*.md` | Transcript integral |
| Memória | `vault/09-Meetings/` | Resumo, decisões, actions, links |

Agentes **não** devem tratar o transcript bruto como única memória. Sempre promover contexto acionável para o vault.

## Convenção de arquivo

```text
transcriptions/<tipo>/NN-slug.md
# ou
transcriptions/videoaulas/modulo-N-....md
```

## Frontmatter mínimo (bruto)

```yaml
---
tags: [transcription, meeting]
date: YYYY-MM-DD
title: "Título"
participants: []
source: "youtube | aula ao vivo | outra"
status: raw          # raw | processed
vault_note: ""       # path relativo no vault após processar
---
```

## Fluxo obrigatório (TRANSCRIPTION_GATE)

```text
1. Salvar MD bruto em transcriptions/videoaulas/ ou transcriptions/aulasAovivo/
2. Gate automático: hooks Cursor (sessionStart / afterFileEdit / postToolUse)
   ou agente aplica skill meeting-transcriptions imediatamente
3. Memória em vault/09-Meetings/
4. Marcar status: processed + vault_note
5. Promover decisões → ADR / product / learnings conforme impacto
```

Scan de pendentes (**recursivo** nas subpastas):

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
