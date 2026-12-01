---
tags: [adr, architecture, pulse]
adr: ADR-0005
status: proposed
date: 2026-11-30
---

# ADR-0005 — Diagnóstico operacional e avaliação sintética local

## Contexto

O ADR-0004 aprovou o MVP web de demonstração. O wizard começava pelo agente e o trial usava respostas derivadas do gabarito. A Missão 01 requer diagnóstico primeiro, avaliação independente e funcionamento sem serviços pagos.

## Decisão

Manter o monólito Next.js. O módulo Discovery valida a entrevista, consolida oportunidades e exige revisão do gestor. O catálogo filtra tarefa, formato, integração, privacidade, risco, revisão e orçamento. A compatibilidade indicada pelas fichas permanece sujeita a validação.

O laboratório local classifica texto sintético com regras. O executor recebe somente o texto e um sinal de cancelamento. O avaliador mantém gabarito e resultado separados. A revisão humana registra julgamento e correções mantendo a saída original. O relatório deriva as métricas do experimento e das premissas registradas.

A sessão de trabalho e exemplos demonstrativos têm fontes distintas. O armazenamento local atende à demonstração. Identidade, autorização, isolamento, retenção e descarte exigem decisão própria antes de usar dados reais. A API pública de narrativa usa um texto determinístico local.

## Consequências

- Dá para verificar os contratos e a jornada sem credenciais, preservar o gabarito independente e reproduzir Contratar, Ajustar e Manter.
- O catálogo ilustra perfis. As medições caracterizam o executor local e a amostra pequena. OCR, integração, processamento de dados reais e desempenho de fornecedores exigem avaliação própria.
- A entrevista local usa regras explícitas. O contrato de interpretador externo valida respostas estruturadas e exige citações literais. Um provedor dependerá de autorização e controles de custo e dados.

## Alternativas consideradas

- Provedor externo no endpoint público. Adiado até identidade, orçamento e autorização de dados.
- Serviços e agentes autônomos independentes. O volume e a separação de responsabilidades atuais cabem em módulos TypeScript no monólito.

## Referências

- ADR-0003 e ADR-0004
- [[Pulse Discovery]] e [[Trial Sandbox]]
