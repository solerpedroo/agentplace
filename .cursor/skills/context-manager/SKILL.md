---
name: context-manager
description: Retoma e atualiza o checkpoint de desenvolvimento do AgentPlace. Use na abertura ou retomada da sessão, após mudanças significativas e ao concluir tarefas com escrita autorizada.
---

# Context Manager

## Autonomia na missão

- Etapas já listadas em `CONTEXT.md`, runbook ou pedido explícito do operador podem ser executadas em sequência **sem** pedir confirmação entre checkpoints.
- Documente bloqueios externos (credenciais, Docker, CI) e continue com trabalho independente.
- Atualize `CONTEXT.md` e vault ao fechar a missão ou um marco significativo.

## Retomar

1. Leia o `CONTEXT.md` inteiro na frente selecionada. Se faltar, recupere o estado a partir do código, Git e vault. Preserve a frente de outros colaboradores.
2. Confira `git status --short --branch` e `git log -1 --oneline`. Consulte `AGENTS.md`, Work Sync, MOCs da área e ADRs aceitos. Processe o gate de reuniões quando aplicável.
3. Valide o checkpoint contra o código e as decisões aprovadas. Trate divergências do checkpoint como informações a corrigir.

## Atualizar

- Após mudanças significativas e antes de fechar tarefas com escrita autorizada, registre decisões, problemas, soluções, testes reais e próximo passo. Em tarefas somente leitura, entregue o checkpoint em conversa.
- Releia o arquivo e o diff antes de gravar. Faça alterações cirúrgicas. Se houver edição concorrente no mesmo trecho, preserve a edição e concilie com o responsável pela frente.
- Mantenha as 13 seções do checkpoint. Substitua fatos obsoletos e prefira links a copiar a história. Marque propostas e limitações explicitamente.
- Sincronize conhecimento durável com o vault pela skill `vault-memory` e pelo Work Sync. O vault é canônico para memória compartilhada. Código e ADRs aceitos prevalecem sobre o checkpoint.
- Exclua credenciais, tokens, dados pessoais e transcrições dos checkpoints.
