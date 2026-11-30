# AgentPlace · Plano de Implementação do MVP

**Status:** in progress (ondas 0–6 scaffolded em `apps/web`) · **Tipo:** MVP constituído  
**Atualizado:** 2026-11-30  
**Vault:** `vault/06-Engineering/MVP Implementation Plan.md`  
**ADR:** ADR-0004 (accepted)

---

## 1. O que é o MVP (e o que não é)

### Definição

Um **produto web utilizável** que percorre, de ponta a ponta, o diferencial do AgentPlace:

```text
Landing → entrar (demo/conta) → catálogo → Pulse Discovery
  → trial supervisionado de 1 agente → relatório ROI → soft ask de contratação
```

O usuário (ou a banca) consegue **ver, operar e explicar** o ciclo Pulse em uma sessão de demo (~5–8 min), com dados sintéticos e critérios de sucesso explícitos.

### Fora do MVP (explicitamente)

| Fora | Por quê |
|------|---------|
| Marketplace aberto com N fornecedores reais + onboarding self-serve | Exige curadoria, contratos, suporte |
| Billing real (Stripe/comissão/repasse) | Validar willingness to pay depois; mock no soft ask |
| Integrações MCP / APIs públicas de descoberta | Pós-MVP |
| Multi-tenant production-grade + LGPD full audit | Baseline de segregação demo; hardening depois |
| Monitoring 30d + Recalibration automático | Narrativa no relatório; produto depois |
| Construir agentes verticais in-house | Catálogo com 2–3 agentes **fixture** |
| Scraping / ETL de dados reais de cliente | Amostras sintéticas + gabarito |

### Fronteira “produto constituído”

Não é um slide clicável. É um app com:

- identidade visual própria (brand AgentPlace)
- shell de produto (nav, estados loading/empty/error)
- fluxo guiado do Pulse
- relatório exportável/compartilhável (PDF ou página permalink)
- modo **Demo** para pitch (deep links), no espírito do AgiPulse

---

## 2. Referências de UI (paths fornecidos)

| Projeto | O que herdar | O que não copiar no MVP |
|---------|--------------|-------------------------|
| **case_agi (AgiPulse)** | Ondas curtas; demo mode; dashboard + relatório ROI; IA como linguagem sobre motor auditável; Motions; home AI-native | Case Agibank / domínio inadimplência |
| **assistente-financeiro** | Shell `(app)/(auth)`, tokens oklch, sidebar, KPI cards, Motion, shadcn, qualidade lint/test | Ledger/Supabase completo no dia 1 |
| **youtube_ai_transcriber** | Fluxo linear “input → processamento → resultado → chat/análise”; estados de job | yt-dlp / local-only constraints |
| **intelligent-traffic-tracking** | Workspace de **jobs** (trial = job), analytics de resultado, metodologia/transparência | Pipeline de visão computacional |

### Stack proposta do MVP (alinhada às refs)

```text
Next.js 15 (App Router) + TypeScript
Tailwind CSS v4 + shadcn/ui + Motion + Recharts
Zod · Sonner · Lucide/Phosphor
Fixtures JSON (catálogo, amostra, gabarito)
LLM só server-side para texto do relatório / Pulse (números vêm de regras auditáveis)
Deploy Vercel
```

**Auth no MVP:** Demo mode obrigatório (Onda 0–1). Auth real (Supabase/Clerk) só se sobrar capacidade após o fluxo Pulse fechado — senão fica Onda pós-MVP.

**Paleta:** canvas neutro + **um** acento de marca (evitar purple-AI default das refs case_agi; preferir direção teal/neutra do assistente-financeiro, com brand AgentPlace própria).

---

## 3. Persona e vertical do piloto (hipótese)

**Buyer:** gestor B2B com rotina mensurável.  
**Vertical default do demo:** **triagem documental / conferência** (mensurável, alinhada ao BMC) — trocável por atendimento se houver acesso a piloto real.

**Agentes fixture (mínimo 2):**

1. Agente A — triagem/classificação (recomendado no Discovery)
2. Agente B — alternativa mais barata/pior precisão (para contraste no relatório)

---

## 4. Jornadas e rotas alvo

| Rota | Função |
|------|--------|
| `/` | Landing / brand / CTA Demo + “Começar Discovery” |
| `/demo` | Entrada demo (seed estado) |
| `/app` | Home do workspace (próximo passo do ciclo) |
| `/app/marketplace` | Catálogo (cards, filtros mínimos, detalhe) |
| `/app/marketplace/[agentId]` | Ficha do agente (limites, preço, compatibilidade) |
| `/app/pulse` | Hub Pulse (status Discovery) |
| `/app/pulse/discovery` | Wizard: rotina → amostra → critérios de sucesso |
| `/app/pulse/trials/[trialId]` | Job de trial (progresso + casos + revisão humana) |
| `/app/pulse/reports/[reportId]` | Relatório ROI + decisão (contratar / ajustar / manter) |
| `/app/pulse/hire` | Soft ask (mock checkout / “solicitar contratação”) |
| `/sobre` ou `/methodology` | Transparência: o que é demo, métricas, LGPD |

---

## 5. Ondas de implementação

```mermaid
flowchart LR
  W0[0 Fundação] --> W1[1 Brand + Shell]
  W1 --> W2[2 Marketplace]
  W2 --> W3[3 Pulse Discovery]
  W3 --> W4[4 Trial Sandbox]
  W4 --> W5[5 Relatório ROI]
  W5 --> W6[6 Demo + Deploy]
  W6 --> W7[7 Pós-MVP]
```

### Onda 0 — Fundação

**Escopo:** scaffold Next no monorepo AgentPlace (`apps/web` ou raiz `web/`), tokens CSS, shadcn, lint/typecheck, fixtures vazias, README de dev.

**Aceite:** `dev/build` ok; página placeholder; ADR de stack draft.

**Refs:** assistente-financeiro Onda 0 · case_agi Onda 0.

---

### Onda 1 — Brand, landing e shell de produto

**Escopo:**

- Landing com one-liner canônico e CTA Demo
- Shell app (sidebar/topnav, mobile-friendly)
- Design tokens AgentPlace + Motion básico (page transitions)
- Empty/loading/error patterns

**Aceite:** `/` e `/app` navegáveis; visual “produto”, não wireframe.

**Refs:** case_agi home · assistente-financeiro shell.

---

### Onda 2 — Marketplace (catálogo constituído)

**Escopo:**

- 2–3 agentes fixture com ficha completa (tarefa, preço, limites, falhas conhecidas)
- Listagem + detalhe
- CTA “Testar com Pulse” → inicia Discovery/trial

**Aceite:** usuário escolhe um agente e entende limites antes do teste.

**Refs:** cards/KPI do financeiro · detalhe de entidade do traffic/transcriber.

---

### Onda 3 — Pulse Discovery (wizard)

**Escopo:**

- Selecionar rotina (ex.: conferência documental)
- Definir amostra sintética (N casos) + critérios de sucesso / erro inaceitável
- Baseline “como fazemos hoje” (tempo estimado, custo/hora — inputs do usuário)
- Persistência local (Zustand/localStorage ou JSON server) do discovery session

**Aceite:** Discovery gera um `discoveryId` com critérios congelados antes do trial.

**Refs:** fluxos wizard do transcriber · simulador personas do case_agi.

---

### Onda 4 — Trial sandbox (job)

**Escopo:**

- Trial como **job** com estados: queued → running → needs_review → completed
- Rodar agente fixture sobre amostra sintética (regras/scoring auditável — **não** inventar métricas via LLM)
- UI de casos: esperado vs obtido, marcar erro crítico
- Revisão humana obrigatória (checkbox do operador)

**Aceite:** trial concluído com métricas: acurácia, erros críticos, tempo líquido estimado, custo por unidade.

**Refs:** jobs do traffic-tracking · progresso de processamento do transcriber.

---

### Onda 5 — Relatório ROI + soft hire

**Escopo:**

- Relatório comparando baseline vs trial (qualidade, esforço, custo, ROI estimado)
- Premissas explícitas (editáveis) + recomendação: contratar / ajustar / manter
- LLM **somente** para redigir narrativa a partir das métricas já calculadas (fallback sem API)
- Soft ask: “Solicitar contratação” → estado `hire_requested` (mock, sem pagamento)
- Página permalink do relatório para pitch

**Aceite:** deep link `/app/pulse/reports/demo` conta a história completa em &lt; 3 minutos.

**Refs:** BusinessCasePanel / dashboard ROI do case_agi.

---

### Onda 6 — Demo mode, polish e deploy

**Escopo:**

- `?demo=1` seed completo (discovery+trial+report prontos)
- Deep links para banca/pitch
- `/methodology` transparência
- Deploy Vercel + env da LLM
- Checklist a11y básico + estados vazios

**Aceite:** script de demo documentado; URL pública estável.

---

### Onda 7 — Pós-MVP (não bloqueia entrega do produto demo)

Ordem sugerida depois do MVP:

1. Auth + workspace multi-user  
2. Persistência real (Postgres)  
3. Billing mock → Stripe + comissão  
4. 2º vertical / 2º fornecedor real  
5. Monitoring mensal (UI)  
6. MCP read-only do catálogo  

---

## 6. Domínio mínimo (modelo mental)

```text
Workspace
  CatalogAgent[]          # fixtures
  DiscoverySession
  TrialJob
    TrialCase[]           # gabarito + resultado
  Report
  HireRequest             # soft ask
```

**Regra de ouro (igual AgiPulse):** métricas são **calculadas**; IA só explica.

---

## 7. Critérios de sucesso do MVP

| Critério | Meta |
|----------|------|
| Demo ponta a ponta | 1 pessoa percorre Discovery→Report sem explicação oral |
| Pitch técnico | Relatório mostra erro crítico + ROI com premissas |
| Diferenciação | Fica óbvio que não é “só catálogo” |
| Tempo de build | Ondas 0–6 em fatias semanais (ver §8) |
| Work Sync | Cada onda fecha com session/changelog no vault |

---

## 8. Ritmo sugerido (Supernova-friendly)

| Semana | Ondas | Entrega |
|--------|-------|---------|
| 1 | 0–1 | App + landing + shell |
| 2 | 2–3 | Catálogo + Discovery |
| 3 | 4–5 | Trial + Relatório ROI |
| 4 | 6 | Demo + deploy + roteiro pitch produto |

Ajustar se o prazo da turma for menor: **cortar Onda 2 para 1 agente único** e fundir 5+6.

---

## 9. Decisões (fechadas 2026-11-30)

1. **Vertical:** documental / conferência  
2. **Auth:** só demo mode no MVP  
3. **Pasta:** `apps/web`  
4. **LLM:** Groq server-side (opcional) — só narrativa  

---

## 10. Estado da implementação

| Onda | Status |
|------|--------|
| 0 Fundação | done |
| 1 Brand + shell | done |
| 2 Marketplace | done |
| 3 Discovery | done |
| 4 Trial | done |
| 5 ROI + soft hire | done |
| 6 Demo + methodology | done (deploy Vercel pendente) |
| 7 Pós-MVP | not started |

Rodar: `cd apps/web && npm run dev` · Demo: `/demo`
