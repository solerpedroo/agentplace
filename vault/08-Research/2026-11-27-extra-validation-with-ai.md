---
tags: [research, supernova, validation, ai]
created: 2026-11-27
status: active
source: docs/extraInformations/5-GuiaPratico-ValidacaoComIA.pdf
---

# Extra — Guia prático: validação com IA

Fonte: `docs/extraInformations/5-GuiaPratico-ValidacaoComIA.pdf`.

## Atenção (invariante)

IA pesquisa e organiza — **não substitui entrevistas reais**. Validação de verdade = falar com pessoas.

## Ferramentas e papel

| Ferramenta | Melhor para |
|------------|-------------|
| Perplexity | Dados, estatísticas, fontes |
| ChatGPT | Personas, roteiros, análise de respostas |
| Gemini | Pesquisa atualizada + Drive |
| NotebookLM | Análise profunda de PDFs/docs |
| Claude | Hipóteses críticas / raciocínio |

## Processo em 7 fases (resumo)

1. Entender o problema (~1 h) — Perplexity + Gemini  
2. Quem sofre mais (~45 min) — ChatGPT personas  
3. Roteiro (~30 min) — ChatGPT/Claude  
4. **Entrevistar pessoas reais** — sem IA  
5. Analisar respostas (~1 h) — ChatGPT/Claude  
6. Aprofundar docs — NotebookLM  
7. Sintetizar e decidir (~30 min) — Claude  

## Checklist de validação

- [ ] Tamanho/relevância do problema no Brasil pesquisado  
- [ ] ≥ 2–3 personas  
- [ ] Roteiro + ≥ 5 entrevistas reais  
- [ ] Padrões/frustrações analisados  
- [ ] Problema real, frequente e doloroso o bastante  
- [ ] Sabemos o que as pessoas fazem hoje para resolver  

Base sólida → BMC.

## Prompts-mestre (adaptar ao AgentPlace)

- Mercado: tamanho do mercado de adoção de agentes/IA operacional B2B no Brasil; fontes IBGE/SEBRAE/relatórios  
- Dores: principais dificuldades de gestores ao escolher/implementar IA  
- Concorrentes: marketplaces de agentes, consultorias IA, RPA, copilots  
- Personas: 3 perfis buyer (nome, cargo, rotina, urgência 1–5)  
- Roteiro: 8 perguntas abertas focadas em comportamento atual, não na solução  
- Crítica (Claude): questionar hipóteses do Pulse Discovery / pricing Growth  

## Implicações para o produto AgentPlace

- O próprio Pulse espelha esse ciclo: diagnosticar → experimentar → evidência → decidir  
- Em desenvolvimento: nunca “validar” só com LLM; trials e entrevistas alimentam Monitoring  
- Usar NotebookLM/Claude sobre `vault/` + PDFs de `extraInformations/` e `regulation/`

## Links

[[Pulse Discovery]] · [[Trial Sandbox]] · [[Target Personas]] · [[2026-11-26-supernova-implications-agentplace]] · [[2026-11-27-extra-informations-index]]
