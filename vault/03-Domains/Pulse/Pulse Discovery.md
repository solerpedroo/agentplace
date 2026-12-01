---
tags: [domain, pulse, discovery]
created: 2026-11-25
status: active
---

# Pulse Discovery

Trial gratuito ≤ 7 dias.

## Inputs

Processos, sistemas e informações operacionais **autorizadas**, com acesso mínimo necessário.

## Outputs

- Gargalos e atividades manuais repetitivas
- Falhas / ineficiências
- Oportunidades de automação
- Hipóteses validadas via experimentação
- Relatório final com ROI estimado e plano

## Áreas-alvo (exemplos)

Dev de software · Atendimento · Gestão financeira · Conferência de documentos · Operações gerais

## Jornada implementada na Missão 01

- Perfil da empresa e até seis rotinas, com gargalo reportado, frequência, volume, minutos, custo, retrabalho, risco e fonte indicada pelo operador.
- O diagnóstico cruza frequência e volume e sinaliza diferenças acima de 25%. Medições sem fonte e relatos contraditórios de retrabalho exigem revisão. As perguntas locais usam trechos da descrição como contexto.
- Prioriza o que pode ser investigado por faixa de esforço atual (10 e 40 horas por mês), esforço de implantação, risco e horas mensais. Pode indicar esclarecimento, manutenção ou inviabilidade no piloto.
- Após aprovação explícita no navegador, o catálogo estima compatibilidade e explica exclusões. A experimentação local se limita à classificação de texto sintético, sem OCR ou integração.
- Antes de abrir um trial, o gestor registra critérios de qualidade, limite de erro, premissas financeiras e investimento. O relatório distingue classificação medida, baseline informada e valor observado em campo.

Ver [[ADR-0005-pulse-synthetic-pilot]] e [[2026-11-30-codex-pulse-mission-01]].

## Entrevista adaptativa

A Missão 02 acrescenta entrada por texto e um painel com informações extraídas, lacunas, conflitos e hipóteses preliminares. Cada campo referencia a resposta de origem. O gestor pode revisar, corrigir ou confirmar valores antes de transferir as informações ao diagnóstico. Origem, risco, custo e demais campos operacionais seguem explícitos no Discovery.

As hipóteses são sugestões de investigação. A priorização e a compatibilidade de catálogo continuam determinísticas. O modo local adapta as perguntas às respostas. O caminho opcional de Groq recebe somente a abertura sintética predefinida quando os controles de acesso e de cota estiverem ativos.

Ver [[2026-11-30-codex-pulse-mission-02]].
