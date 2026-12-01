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
