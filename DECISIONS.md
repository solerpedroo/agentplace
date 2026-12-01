# Decisions · AgentPlace

## 2026-12-01 · Mission 06

| Decision | Confidence | Rationale |
|----------|------------|-----------|
| E2E full journey usa exemplo sintético + `realizableShare` 100% para garantir recomendação hire sem contornar regras de negócio | High | Reflete fluxo de gestor com premissas financeiras explícitas; valida store/metrics reais |
| Refinamentos visuais cirúrgicos (hero, sidebar, demo gargalos) em vez de redesign | High | Missão pede preservar o que funciona; risco menor para RC |
| `.env.example` documenta Groq/Supabase como opt-in | High | Alinha P4 e ADR workspace sem habilitar consumo externo por padrão |
| Playwright workers reduzidos localmente (4) | Medium | Reduz flakiness ao subir servidor único `:3100` |