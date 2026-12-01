---
tags: [domain, marketplace, sandbox]
created: 2026-11-25
status: draft
---

# Trial Sandbox

Experimentações curtas (horas a 1 dia), supervisionadas.

- Dados sintéticos ou autorizados
- Coleta de KPIs: precisão, produtividade, compatibilidade, feedback
- Pré-validação contínua das recomendações do Pulse

## Laboratório sintético local

O executor recebe texto. O avaliador conhece o gabarito e registra rótulo original, divergência, falhas e tempo de processamento. Amostra, versão do executor e revisão humana são rastreáveis por execução. Os exemplos de decisão podem ser abertos sem alterar sessões de trabalho.

O laboratório cobre regras locais de classificação. Execução de fornecedores, arquivos reais, OCR, webhooks e coleta de dados de cliente exigem integração própria e controles de acesso, isolamento, retenção e descarte.

Ver [[ADR-0005-pulse-synthetic-pilot]] e [[Pulse Discovery]].

## Versões e avaliação

Cada nova execução tem identificador próprio, versão do agente, versão da amostra e duração medida. A versão local v2 se abstém diante de sinais simultâneos de categorias distintas. As execuções iniciadas na versão anterior preservam seu contrato. As avaliações ficam em `apps/web/tests/document-eval.test.ts` e separam entradas do gabarito.
