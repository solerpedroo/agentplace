# AgentPlace · Contexto da missão 01

## 1. Visão geral
AgentPlace, startup B2B no Sebrae Supernova 2026. O Pulse liga diagnóstico, teste supervisionado, decisão e valor operacional.

## 2. Objetivos de negócio
Diagnosticar uma rotina mensurável, provar valor antes da compra e validar conversão e retenção. [BMC](deliverables/business-model-canvas.md).

## 3. Arquitetura e stack
Next.js 15, TypeScript, Tailwind, Zustand e localStorage em `apps/web`. [ADRs](docs/adrs/).

## 4. Estado da implementação
Missão 01 autorizada. Frentes de Discovery, interface, experimentação e QA em andamento.

## 5. Branch e referência
`feat/pulse-mission-01`, base auditada `c077c9b`. Duas alterações preexistentes em notas de sessão do vault devem permanecer fora dos commits da missão.

## 6. Decisões técnicas
ADRs 0001–0004 aceitos. Manter monólito modular, cálculo determinístico e dados sintéticos até controles de piloto.

## 7. Funcionalidades implementadas
Baseline auditada com landing, catálogo fixture, ciclo Pulse local, demo guiada e relatório. Skill e hooks de retomada criados na missão.

## 8. Funcionalidades pendentes
Discovery antes da escolha de agente, avaliação independente, relatório auditável e proteções de estado. Piloto externo depende de identidade, armazenamento e autorização.

## 9. Problemas e dívidas
Na baseline, critérios livres não governavam a decisão, uma amostra vazia podia produzir ROI e a demo podia sobrescrever trabalho.

## 10. Módulos relevantes
`apps/web/src/lib/`, `apps/web/src/app/app/pulse/`, `.cursor/skills/context-manager/`, `.agents/skills/context-manager/`.

## 11. Testes e resultados
Auditoria pré-missão: lint, typecheck e build passaram. Gate de transcrições sem pendências.

## 12. Próximos passos
Integrar diagnóstico e compatibilidade, validar experimentação e ROI, executar a jornada e revisar o diff.

## 13. Último checkpoint
2026-11-30. Fundação de memória criada. [Work Sync](vault/00-Home/Work%20Sync.md) governa sincronização com o vault.
