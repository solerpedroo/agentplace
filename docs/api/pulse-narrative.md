# Pulse · API de narrativa

`POST /api/report/narrative` recebe `application/json`, com limite de 1.024 bytes.

```json
{
  "agentId": "doc-triage-prime",
  "casesTotal": 12,
  "casesMatched": 11,
  "criticalErrors": 0
}
```

O agente deve existir no catálogo local. O número total fica entre 6 e 12. As contagens são inteiras não negativas e limitadas pelo total. Campos extras, JSON malformado e valores inconsistentes retornam `400`. O limite de corpo retorna `413`, a leitura acima de dois segundos retorna `408` e um tipo de conteúdo incompatível retorna `415`.

A resposta `200` inclui `narrative` e `source: "deterministic"`. A rota formata os contadores informados pelo chamador e identifica a origem sintética. O relatório oficial da sessão deriva da avaliação local. Esta versão restringe o contrato anterior e não aceita premissas financeiras, chaves, textos de cliente ou instruções para modelos.
