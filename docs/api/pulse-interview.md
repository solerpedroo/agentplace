# Entrevista Pulse

`POST /api/pulse/interview` aceita JSON com `state` válido e `text` entre 1 e 1200 caracteres. Para iniciar, envie `{"turns":[],"facts":{},"conflicts":{}}` como estado. A resposta inclui `state`, `status`, `engine` e metadados opcionais do provedor. O endpoint usa `Cache-Control: no-store`. A resposta é uma interpretação do estado recebido. Autorizações, materialização do diagnóstico e persistência pertencem ao workspace autenticado.

O extrator local usa as declarações e unidades explícitas. O orquestrador identifica lacunas e conflitos e escolhe a próxima pergunta conforme rotina, gargalo e medidas coletadas. Confirmações e correções humanas apontam para a declaração original ou para uma nova evidência. Uma hipótese preliminar referencia suas evidências. A prontidão da entrevista exige os campos operacionais obrigatórios, revisão dos conflitos e confirmação das inferências obrigatórias. Os cálculos e a priorização continuam no domínio determinístico do Discovery.

## Provedor opcional

A amostra fictícia `syntheticInterviewOpening` é a única mensagem que o adapter pode enviar à Groq. A operação exige `PULSE_GROQ_ENABLED=true`, `GROQ_API_KEY`, `synthetic: true`, `workspaceId`, origem válida, usuário autenticado, associação ao workspace e reserva na cota diária global do banco. O histórico e a entrada livre continuam locais. A rota retorna o resultado local se o provedor estiver desabilitado, indisponível, sem cota ou com resposta inválida.

O adapter usa uma chamada com saída estruturada estrita, limite de 512 tokens e prazo de 7 segundos. O modelo `openai/gpt-oss-20b` consta na lista de suporte a schema estrito. Os resultados opcionais incluem tempo e tokens reportados. Nenhum executor, credencial, ferramenta ou ação externa é entregue ao modelo. O schema do orquestrador valida a saída e exige uma citação literal da mensagem para registrar uma inferência. [Structured Outputs da Groq](https://console.groq.com/docs/structured-outputs)

Os testes automatizados do adapter usam respostas simuladas para verificar contrato e recuperação de falhas. Medições de qualidade do modelo e consumo real exigem integração autorizada.
