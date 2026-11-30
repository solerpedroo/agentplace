---
tags: [session, frontend, brand]
created: 2026-11-30
status: done
agent: frontend-engineer
---

# Session — Brand kit oficial em `apps/web`

## Objetivo

Aplicar o brand kit canônico (`assets/brand/`) no frontend MVP: tokens, tipografia Geist, logos e favicon — sem reescrever landing marketing nem discovery wizard.

## Feito

- Assets publicados em `apps/web/public/brand/` (SVGs, fonts, `tokens.css`)
- Fonts Geist/Geist Mono via `next/font/local` em `src/app/fonts/` + `layout.tsx` (removido Fraunces/Manrope)
- `globals.css` mapeia `--brand`→`--ap-action` (cobalto), backgrounds, Pulse navy/lima
- `BrandLogo` (`full` | `inverse` | `mark`) com a11y “AgentPlace, início”
- Lettermark “AP” substituído em sidebar, shell mobile e header da landing
- Charts (`chart-theme.ts`, hero viz) em cobalto/lima/navy
- Favicon: `app/icon.svg` + metadata `/brand/simbolo-agentplace.svg`
- `npm run typecheck` OK

## Fonte

- [[Frontend Conventions]]
- Brand kit: `assets/brand/brandkit.md`

## Próximos

- Outros agentes: polish de landing/discovery sem reverter tokens
- Conferir wordmark em fundo Pulse (variante `inverse`) se surgir header escuro
