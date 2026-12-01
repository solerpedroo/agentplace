# AgentPlace Web (`apps/web`)

Produto web do MVP — marketplace + ciclo **Pulse** (Discovery → Trial → ROI → soft hire).

## Stack

Next.js 15 · TypeScript · Tailwind CSS v4 · Motion · Recharts · Zustand · Zod

## Dev

```bash
cd apps/web
npm ci
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000). O servidor de desenvolvimento grava a saída em `.next-dev/`. `npm run build` e `npm start` usam `.next/`.

Use Node.js 22.18+ (major 22 no CI). O piloto sintético funciona localmente sem credenciais.

```bash
npm test
npm run lint
npm run build
npm run typecheck
```

### Rotas principais

| Rota | Função |
|------|--------|
| `/` | Landing |
| `/demo` | Guia e exemplos de contratação, ajuste e manutenção |
| `/methodology` | Transparência |
| `/app` | Workspace |
| `/app/marketplace` | Catálogo fixture |
| `/app/pulse/discovery` | Entrevista, diagnóstico, aprovação e seleção de teste |
| `/app/pulse/trials/[id]` | Job de trial |
| `/app/pulse/reports/[id]` | Relatório ROI |
| `/app/pulse/hire` | Intenção local de contratação para relatório elegível |

## Jornada de verificação

A opção **Abrir entrevista guiada** interpreta o cenário contábil fictício, adapta perguntas ao contexto, permite corrigir as evidências e transfere o rascunho para o formulário. O modo local roda sem serviços externos. Veja o [roteiro da demonstração e de usabilidade](../../docs/runbooks/pulse-mission-02-validation.md).

No Discovery, preencha o exemplo sintético, analise a operação e aprove o diagnóstico. Configure a conferência documental, execute o teste local e revise os 12 casos. Abra o relatório. Confira que a distribuição de chamados não recebe agente compatível. Abra os três exemplos em `/demo` e volte ao workspace para verificar que a sessão continua disponível.

A entrevista usa regras locais para perguntas e esclarecimentos. O contrato de um interpretador opcional tem testes com respostas simuladas e não é chamado pelo aplicativo atual. O laboratório classifica apenas texto sintético. As métricas são calculadas em `src/lib/metrics.ts`. A API de narrativa usa texto determinístico e não chama provedores. Veja o [contrato da API](../../docs/api/pulse-narrative.md).

## ADR

Veja [ADR-0004](../../docs/adrs/ADR-0004-mvp-web-stack.md) e [ADR-0005](../../docs/adrs/ADR-0005-pulse-synthetic-pilot.md).
