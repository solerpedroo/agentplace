# AgentPlace · Contexto da missão 01

## 1. Visão geral
AgentPlace, startup B2B no Sebrae Supernova 2026. O Pulse liga diagnóstico, teste supervisionado, decisão e valor operacional.

## 2. Objetivos de negócio
Diagnosticar uma rotina mensurável, provar valor antes da compra e validar conversão e retenção. [BMC](deliverables/business-model-canvas.md).

## 3. Arquitetura e stack
Next.js 15, TypeScript, Tailwind, Zustand e localStorage em `apps/web`. [ADRs](docs/adrs/).

## 4. Estado da implementação
- [x] Fundação operacional e sidebar.
- [x] Discovery com múltiplas rotinas, esclarecimentos, aprovação e recomendação.
- [x] Laboratório local e três cenários demonstráveis.
- [x] Revisão independente e correções de investimento inicial, preço histórico, critério crítico do gestor e falhas de gravação.
- [x] Corrigir o feedback de falha de gravação e manter o ciclo ativo quando o encerramento não é salvo.
- [x] Validar lint, typecheck, build e jornada no Chromium. Consolidar a entrega em commits locais.

## 5. Branch e referência
`feat/pulse-mission-01`, base auditada `c077c9b`. Fundação `121ad99`, implementação e testes `1e76f42` e CI web `122bc3c`. As notas preexistentes `vault/04-Agents-Memory/sessions/2026-11-30-dev-server-restabelecido.md` e `vault/04-Agents-Memory/sessions/2026-11-30-next-vite.md` foram preservadas fora dos commits da missão.

## 6. Decisões técnicas
ADRs 0001–0004 aceitos. [ADR-0005 proposto](docs/adrs/ADR-0005-pulse-synthetic-pilot.md) registra diagnóstico e avaliação sintética no monólito. Narrativa local sem provedor pago. A entrevista usa regras locais e o contrato opcional de IA é validado em testes.

## 7. Funcionalidades implementadas
Sidebar recolhível, diagnóstico e revisão de até seis rotinas, recomendações por requisitos, triagem local de texto com gabarito separado, revisão por caso e relatório com três decisões demonstráveis. Demo e trabalho têm fontes distintas. O relatório congela o preço e distingue capacidade, projeção, economia realizada, recorrência, investimento, ROI e payback.

## 8. Funcionalidades pendentes
Piloto externo depende de identidade, autorização, segregação, retenção e descarte. A validação cobre triagem de texto sintético. OCR, integrações, fornecedor real e IA externa exigem trabalho próprio.

## 9. Problemas e dívidas
O diagnóstico usa Web Locks onde suportado. O estado do trial usa checagem otimista de alteração entre abas e só publica saldo e ações após persistir. Ainda depende do navegador e não garante transação entre abas em corridas exatamente simultâneas.

## 10. Módulos relevantes
`apps/web/src/lib/`, `apps/web/src/app/app/pulse/`, `.cursor/skills/context-manager/`, `.agents/skills/context-manager/`.

## 11. Testes e resultados
Node 26.3.0: `npm test` 32/32, lint, build e typecheck passaram após o ajuste de persistência. O Chromium validou o build de produção em desktop (1440 px) e mobile (390 px). O smoke cobriu entrevista, esclarecimento, aprovação com conflito entre abas, 12 revisões preservadas após recarga, ROI, intenção, histórico e os três exemplos isolados. Também validou falha de gravação com nova tentativa no diagnóstico e no trial, bloqueio do encerramento sem gravação e HTTP 200 com narrativa determinística. O workflow usa Node 22 e aguarda uma execução no GitHub.

## 12. Próximos passos
1. Preparar um piloto sintético acompanhado por operador e gestor.
2. Revisar a proposta ADR-0005 antes de evoluir os contratos para um piloto externo.

## 13. Último checkpoint
2026-11-30. Missão 01 consolidada localmente e validada em Chromium. Evidências na [sessão da missão](vault/04-Agents-Memory/sessions/2026-11-30-codex-pulse-mission-01.md).
