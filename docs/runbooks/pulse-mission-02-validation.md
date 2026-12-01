# Piloto de validação do Pulse

## Demonstração sintética

Abra o Discovery e comece com o cenário contábil fictício. Use oito minutos por documento, 240 documentos por mês, conferência manual, retrabalho por campos ausentes e aprovação humana como dados da simulação. Identifique os números como declarados no cenário. Complete as perguntas de investigação, revise a extração, confirme o diagnóstico e verifique a proposta para triagem.

Para verificar a recuperação, interrompa a entrevista depois de responder ao volume mensal e reabra a página. Na retomada, informe um volume contraditório e confirme um dos valores no painel antes de transferir ao diagnóstico. Observe as perguntas sobre documentos faltantes e retrabalho aparecerem por causa do gargalo descrito.

Execute o experimento com texto sintético. Revise os casos críticos e abra o relatório. Explique a diferença entre impacto estimado antes do teste, desempenho medido na amostra e resultado financeiro realizado. Use os três exemplos da demo para ilustrar Contratar, Ajustar e Manter.

## Sessão com operador e gestor

| Etapa | Tempo | Tarefa |
|---|---:|---|
| Contexto | 5 min | O operador descreve a rotina simulada com suas palavras. |
| Discovery | 12 min | O operador responde e corrige a extração. O gestor confirma as evidências. |
| Experimento | 12 min | O operador executa e revisa a amostra. |
| Decisão | 8 min | O gestor explica o principal gargalo, escolhe o próximo passo e aponta os dados que faltam. |
| Entrevista final | 5 min | Ambos relatam fricções e o que verificariam em um piloto. |

Meça conclusão por etapa, tempo até a primeira hipótese aceita, correções da extração, pedidos de ajuda, erros críticos detectados, capacidade de retomar e compreensão de estimativa versus resultado medido. Registre contagens e observações anonimizadas. Use tarefas sintéticas e deixe decisões de contratação como simulação.

## Avaliação reproduzível

Em `apps/web`, execute `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --import ./tests/register-typescript.mjs --test tests/document-eval.test.ts`. O dataset `document-edge-v1` contém oito entradas com gabaritos separados. O limite do teste para a versão nova é 87,5% de acurácia e zero erros críticos. Saídas incluem precisão e recall por rótulo e quantidade sinalizada para revisão. O executor local informa tempo medido. Consumo do provedor e custo ficam indisponíveis quando a execução não os fornece.

Resultado local nesta amostra: v1 acertou 7/8 com um erro crítico e v2 acertou 8/8 com zero erros críticos. Cinco casos foram encaminhados à revisão nas duas versões. A diferença observada diz respeito à abstenção diante de rótulos concorrentes no conjunto sintético.
