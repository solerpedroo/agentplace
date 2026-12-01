# Mission 05 · Kit de validação externa

## Roteiro de demonstração (banca · ~12 min)

1. Landing `/` — proposta de valor Pulse + marketplace.
2. `/demo/story` — modo **Rápida para banca** (~3 min): antes → experimentação → monitoring.
3. `/app/pulse/reports/demo` — relatório sintético, CSV com métricas brutas.
4. `/app` — painel operacional vazio (sessão de trabalho isolada da demo).
5. `/app/pulse/discovery` — diagnóstico real no navegador (se houver tempo).
6. `/app/pulse/monitoring?scenario=degrading` — degradação e recalibragem com critérios do relatório.
7. `/methodology` — transparência de dados e limitações.

## Roteiro de teste (operador + gestor)

| Papel | Tarefa | Critério de sucesso |
|-------|--------|---------------------|
| Operador | Completar intake Discovery | Oportunidades classificadas com evidência |
| Operador | Executar trial e revisar críticos | Relatório publicado após revisão humana |
| Gestor | Aprovar critérios e contratação demo | Hire registrado; frota distingue pendente vs ativo |
| Gestor | Pausar agente e reabrir dashboard | KPIs coerentes com relatório (sem duplicar custo) |

## Checklist de usabilidade

- [ ] Navegação lateral consistente em `/app/*`
- [ ] Estados vazios orientam para demo ou discovery
- [ ] Badges “sintético” visíveis em demo/monitoring
- [ ] Hierarquia tipográfica legível em mobile (390px)
- [ ] CTAs primários um por bloco de decisão

## Métricas de validação do problema/solução

- Tempo até primeira oportunidade identificada (Discovery)
- Taxa de conclusão do trial com revisão humana
- Coerência investimento/retorno entre relatório e dashboard
- Compreensão do gestor sobre dados enviados ao agente (questionário pós `/methodology`)

## Guia local

```bash
cd apps/web
npm install
npm run dev          # http://localhost:3000
npm test             # 62+ testes unitários
npm run build && npm run start -- -p 3100
npm run test:e2e     # Playwright (build prévio)
```

### Supabase local (quando disponível)

- Variáveis documentadas em `apps/web/.env.example`
- Workspace multiusuário: migrations em `supabase/` (se presente no repo)
- Sem secrets: rotas workspace retornam erro configurável — não bloqueia demo Pulse local

### Groq

- Sem `GROQ_API_KEY`: entrevista local determinística permanece funcional.
- Com chave: validar origem confiável e quota de workspace antes de avaliação real.

## Checklist antes de dados reais

- [ ] Ambiente com RLS e backup definidos
- [ ] DPA com fornecedores de agentes
- [ ] Política de retenção e descarte
- [ ] Segregação demo vs produção no navegador (limpar `localStorage` entre perfis)

## Evidências visuais

Screenshots gerados por `e2e/visual-audit.spec.ts` (desktop + mobile) no output do Playwright.