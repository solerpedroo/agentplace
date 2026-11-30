# AgentPlace Web (`apps/web`)

Produto web do MVP — marketplace + ciclo **Pulse** (Discovery → Trial → ROI → soft hire).

## Stack

Next.js 15 · TypeScript · Tailwind CSS v4 · Motion · Recharts · Zustand · Zod · Groq (opcional)

## Dev

```bash
cd apps/web
cp .env.example .env.local   # GROQ_API_KEY opcional
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000). O servidor de desenvolvimento grava a saída em `.next-dev/`. `npm run build` e `npm start` usam `.next/`.

### Rotas principais

| Rota | Função |
|------|--------|
| `/` | Landing |
| `/demo` | Seed demo + redirect ao relatório |
| `/methodology` | Transparência |
| `/app` | Workspace |
| `/app/marketplace` | Catálogo fixture |
| `/app/pulse/discovery` | Wizard Discovery |
| `/app/pulse/trials/[id]` | Job de trial |
| `/app/pulse/reports/[id]` | Relatório ROI |
| `/app/pulse/hire` | Soft ask (mock) |

## Regra de ouro

Métricas em `src/lib/metrics.ts` são **calculadas**. A API `/api/report/narrative` só redige texto.

## ADR

Ver `vault/05-ADRs/ADR-0004-mvp-web-stack.md`.
