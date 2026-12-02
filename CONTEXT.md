# AgentPlace · MVP Supernova — encerramento

## 1. Visão geral
Marketplace B2B + **Pulse** (Discovery → trial → ROI → hire demo → monitoring/recalibragem) entregue nas missões 01–06. **MVP funcional congelado** — apenas correções e operação a partir da `main`.

## 2. Integração Git
| Item | Valor |
|------|--------|
| Branch canônica | `main` |
| Merge Missão 06 | `7501d3c` — *Merge branch 'feat/product-mission-06' into main* |
| Remoto | `origin/main` sincronizado |

## 3. Missões (status)
| # | Tema | Status |
|---|------|--------|
| 01 | Piloto sintético Pulse | Concluída |
| 02 | Trial supervisionado + stack web | Concluída |
| 03–04 | Marketplace, discovery, workspace | Concluída |
| 05 | Maturidade operacional, demo, E2E parcial | Concluída |
| 06 | Release candidate, E2E completo, polish | Concluída |

## 4. Escopo congelado
Sem novos módulos de produto. Permitido: bugfix, segurança, CI/deploy, cópia e documentação. Groq/Supabase/workspace remoto **opt-in** via env.

## 5. Validação (`main` · 2026-12-01)
| Gate | Resultado |
|------|-----------|
| `npm run lint` | OK |
| `npm run typecheck` | OK |
| `npm test` | 62/62 |
| `npm run build` | OK |
| `npm run test:e2e` | 36/36 (pós-build, `:3100`) |
| GitHub Actions `web-ci.yml` | lint + test + build + typecheck em `apps/web` |
| Revisão segurança (API, Groq, workspace, CSV) | Sem P0/P1 |

## 6. Real vs simulado
| Implementado (local) | Demonstração / stub |
|----------------------|---------------------|
| Discovery, trial, métricas, frota, isolamento demo | Contabilis Prime, monitoring sintético |
| Workspace + RLS (com Supabase local) | Contratação/cobrança reais |

## 7. Demonstração
Roteiro: `vault/10-Deliverables/Mission-06-Release-Candidate.md` · demo rápida: `/demo/story` → `/app/pulse/reports/demo`.

## 8. Vercel (pré-deploy)
- **Root Directory:** `apps/web` (obrigatório — app Next na subpasta; não há `vercel.json` no monorepo).
- **Node:** 22.x (alinhar ao CI).
- **Env produção (mínimo):** nenhuma para MVP local-first; opcional `AGENTPLACE_APP_ORIGIN`, `SUPABASE_*`, `PULSE_GROQ_ENABLED` + `GROQ_API_KEY` apenas se features habilitadas com controles ADR-0006.
- **Build:** `npm run build` (comando padrão Next).
- Playwright **não** roda no build Vercel (só CI/local).

## 9. Parecer publicação
**GO condicional** — ver seção 10 para pré-requisitos antes do deploy na Vercel.

## 10. Pré-requisitos GO (operador)
- [ ] Projeto Vercel com root `apps/web`
- [ ] `AGENTPLACE_APP_ORIGIN` = URL de produção (se `/workspace` ou Groq)
- [ ] Supabase prod + migrations se workspace multiusuário na demo pública
- [ ] Não definir Groq em produção sem revisão de cota e DPA

## 11. Limitações conhecidas
- Persistência principal: `localStorage` no navegador.
- E2E Playwright fora do pipeline GitHub atual.
- Notas vault locais não versionadas: `2026-11-30-dev-server-restabelecido.md` (M), `2026-11-30-next-vite.md` (untracked) — preservadas sem commit.

## 12. Artefatos
- `.env.example` · ADR-0005/0006 · `Mission-05-Validation-Kit` · `Mission-06-Release-Candidate` · `DECISIONS.md`
- Pitch em `deliverables/pitch/` com capturas do catálogo e do relatório público da versão atual em `main`. Roteiro e slides 4 e 11 usam 11/12 acertos e recomendação de piloto supervisionado. Capturas verificadas no navegador e PDF de 13 páginas conferido. O slide 7 e o BMC registram intenção declarada de teste de 85% entre cerca de 50 empresas de Campinas e região consultadas pela equipe. A versão visual aplica ao gráfico de 85% a mesma linguagem visual do gráfico de mercado, conferido no PDF. Na versão HTML, o gráfico é preenchido até 85% quando o slide entra. O slide 3 reproduz teste sintético gravado no MVP, com passagem do catálogo ao relatório. O slide 7 identifica serviços contábeis como segmento documentado e o slide 10 amplia o espaçamento da matriz e das fontes.
- Slide 13 (agradecimento): QR + CTA “Escaneie e teste o AgentPlace ao vivo.” + URL `https://web-eight-puce-72.vercel.app`. Assets: `plataforma-qr.svg`, `captura-agradecimento-qr.png`. PDF regenerado (13 páginas).

## 13. Próximo passo
Revisar print do slide 13 e merge do PR do pitch QR quando aprovado. Sem features novas no MVP.
