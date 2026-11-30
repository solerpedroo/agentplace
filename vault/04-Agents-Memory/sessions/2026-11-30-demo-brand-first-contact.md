---
tags: [session, frontend, brand, demo]
created: 2026-11-30
updated: 2026-11-30
status: done
---

# Session — Brand kit + demo first-contact

## Contexto

Três subagentes frontend em paralelo + integração:

1. Brand kit (`assets/brand`) → `apps/web`
2. Demo guiada `/demo` + coach
3. Landing / metodologia first-contact

## Resultado

- Tokens navy/cobalto/lima + Geist + logos em `/brand/`
- `/demo` em 3 beats → relatório ou explorar; coach no app quando `demoMode`
- Landing com assinatura institucional e preview Pulse
- `npm run build` ok após merge

## Como validar

```bash
cd apps/web && npm run dev
```

- `/` brand + CTAs  
- `/demo` intro → **Ver demo completa**  
- `/app` coach (se demo)  

## Links

- [[ADR-0004-mvp-web-stack]]
- `assets/brand/brandkit.md`
