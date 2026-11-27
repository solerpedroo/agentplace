# AgentPlace · Defesa e validação do modelo de negócio

O [Business Model Canvas](business-model-canvas.md) abre com o quadro de nove blocos para a plataforma e apresenta um texto de preenchimento para cada campo, exemplos operacionais e critérios de validação. O projeto está em ideação. O escopo documenta o ciclo do Pulse e a remuneração por intermediação. A escolha do primeiro piloto, os valores abaixo e os limiares de decisão são hipóteses para testar. O repositório reúne material formativo e decisões de produto. Faltam relatos de compradores, medições de campo, aceite comercial e resultados após a implantação.

## 1. Por onde começar

O AgentPlace atende compradores de vários setores. A unidade de análise do piloto é **um cliente, uma tarefa e uma decisão de compra**. Um chamado, um documento, uma cobrança e um relato de bug exigem critérios de qualidade diferentes. O método que se pode replicar é medir a rotina atual, testar o agente, obter a decisão do comprador e rever o resultado em uso.

| Caminho considerado | O que permitiria provar | Condição para escolher |
|---|---|---|
| **Triagem documental em escritórios contábeis** | O mesmo lote comporta comparação de tempo, acertos e omissões. O fechamento seguinte permite medir recorrência. | Escolher se houver volume relevante, amostra utilizável e sócio disposto a testar. |
| Triagem de chamados de atendimento | Volume, tempo até encaminhamento correto e custo por chamado são observáveis. | Escolher se houver fila recorrente, histórico classificável e gestor de suporte disponível para avaliar erros. |
| Conferência financeira em empresas de serviços | Retrabalho por divergência e tempo de conciliação dão uma referência de valor. | Avançar quando houver acesso autorizado, revisão humana e integração que possa ser reutilizada entre clientes. |
| Revisão de demandas de software | É possível comparar tempo de análise e taxa de aceitação por desenvolvedores. | Testar se houver equipe parceira, histórico utilizável e critérios de qualidade acordados. |
| Preparação de propostas por profissionais independentes | Tempo do briefing à proposta aprovada e custo por execução podem ser medidos pelo próprio comprador. | Testar se a frequência de propostas sustentar margem com aquisição e suporte leves. |
| Oferta de muitas categorias desde o lançamento | Amplia o catálogo e os setores atendidos. | Abrir novas categorias quando um fluxo já converter compradores e puder ser repetido com margem. Poucas opções bem avaliadas bastam para o primeiro piloto. |

**Por que alguém mudaria o que faz hoje?** O primeiro concorrente é a rotina que o cliente já paga. Se a função do sistema atual resolve o problema a custo incremental menor, a recomendação correta pode ser ativá-la. O produto precisa ganhar essa comparação para merecer a comissão.

| Alternativa que o comprador pode escolher | Vantagem dela | Prova exigida do Pulse |
|---|---|---|
| Analista com checklist ou planilha | Conhece exceções e já está na operação. | Cronometrar o mesmo trabalho com e sem assistência, incluindo correções. |
| Portal do fornecedor contábil | O Domínio já facilita a troca de documentos e solicitações entre escritório e cliente. | Isolar a etapa de conferência que sobra após a troca e medir se automatizá-la agrega valor. [Thomson Reuters](https://www.dominiosistemas.com.br/solucoes/dominio-pro/modulos/portal-do-cliente/) |
| Marketplace de agentes | A AWS já oferece busca, testes e compra. Seu assistente também recomenda soluções a partir de uma necessidade. | Mostrar um relatório por rotina com erros, tempo líquido e retorno, e confrontá-lo com o período seguinte. [AWS Marketplace](https://aws.amazon.com/marketplace/solutions/ai-agents-and-tools/) · [Guia do comprador](https://docs.aws.amazon.com/marketplace/latest/buyerguide/agent-mode.html) |
| Consultoria ou integrador | Pode acompanhar o cliente de perto e construir uma solução específica. | Registrar horas humanas por implantação e mostrar se o segundo cliente reaproveita o teste e o conector do primeiro. |

**Como dimensionar o mercado multissetorial.** Estimar separadamente os compradores alcançáveis por perfil e região. Em cada grupo, filtrar contas com a tarefa recorrente, volume que justifique a compra e integração compatível. Contar uma empresa uma vez, mesmo quando ela tem oportunidades em atendimento e finanças. O segundo fluxo é potencial de expansão de receita dentro da conta. Para freelancers, apurar frequência e gasto por uso. Para empresas com várias equipes, estimar contratos por organização e custo adicional de implantação por equipe.

Uma referência para o recorte contábil são as **105.162 organizações contábeis ativas em 31/07/2026** registradas pelo CFC. A estimativa dos demais segmentos depende de levantar suas respectivas bases e medir a parcela elegível. Para projetar aquisição em qualquer grupo, um cenário ilustrativo de 40 contas abordadas × 25% que iniciam diagnóstico × 20% que contratam gera **2 novas contas** por rodada. Registrar os resultados por canal e segmento permite decidir onde investir a próxima rodada de prospecção. [CFC, ata da Câmara de Registro de agosto de 2026](https://cfc.org.br/wp-content/uploads/2026/10/Ata-da-Camara-de-Registro-Agosto-2026-1.pdf)

## 2. A conta precisa fechar para os dois lados

**Para o comprador, em um exemplo de conferência documental.** Exemplo ilustrativo de um mês com 600 documentos. Reduzir o tempo total de 5 para 3 minutos por documento, já contando a revisão, libera 20 horas. A R$ 40 por hora, isso representa R$ 800 de capacidade. Com agente de R$ 500/mês e R$ 100 de implantação alocados ao mês, o benefício líquido potencial é R$ 200 e o ROI é 33% (200 ÷ 600). O ponto de equilíbrio são 15 horas liberadas, ou 1,5 minuto por documento. Medir à parte horas extras evitadas, despesa efetivamente reduzida ou serviços adicionais que o escritório conseguiu atender. Só então atribuir ganho financeiro realizado. Conferir erros críticos antes de recomendar a compra.

**Para o AgentPlace.** Simulação por cliente ativo por mês, com um agente de R$ 500 e comissão hipotética de 20%. Entram R$ 500, dos quais R$ 400 vão ao fornecedor e R$ 100 são receita da plataforma. Supor R$ 45 de custos variáveis totais mensais (processamento, pagamentos, suporte e encargos variáveis). Sobram **R$ 55 de contribuição** antes dos custos fixos e da aquisição. O plano Growth, com hipótese interna de R$ 99/mês, é uma compra separada. A conta base usa apenas comissão. [Modelo de monetização do projeto](../vault/01-Product/Monetization.md)

| Se mudar esta premissa | Efeito na decisão |
|---|---|
| Cada diagnóstico custa R$ 60 e 1 em 5 converte | São R$ 300 de testes por comprador, recuperados em 5,5 meses a R$ 55/mês. Somar prospecção e vendas para apurar o custo de aquisição completo. |
| Apenas 1 em 10 converte | São R$ 600 por comprador e 10,9 meses só para recuperar os testes. Qualificar volume e decisor antes de liberar o diagnóstico. |
| A comissão aceita cai a 10% | A contribuição cai a R$ 5 por mês. Antes de ampliar aquisição, reduzir custo por conta ou demonstrar disposição a pagar por acompanhamento. |
| Os fixos chegam a R$ 5.500/mês | A contribuição de 100 contas ativas cobre os fixos no cenário base, antes da aquisição. Com cancelamentos, incluir também o custo de reposição dessas contas. |

**Incentivos do marketplace.** Começar recrutando um fornecedor capaz de atender a tarefa escolhida para o piloto e buscar um segundo para comparação e continuidade. Exibir os critérios de recomendação e a comissão ao comprador. Registrar também quando o teste recomenda manter o processo atual. O fornecedor ganha distribuição e feedback. O comprador tem motivo para renovar pela plataforma se a medição mensal identificar perda de qualidade ou justificar a expansão para outra rotina.

## 3. O que a banca pode verificar

BMC e pitch compõem as entregas avaliadas em conjunto. O art. 23 atribui de 1 a 5 a cada critério e soma as cinco notas, até 25 pontos. O nível 3 pede clareza e coerência. Para o nível 5, a banca procura maturidade, evidências consistentes e articulação estratégica. O art. 24 acrescenta um ponto se houver professor orientador integrante da equipe, totalizando até 26. Pelo art. 25, a ordem de desempate é orientador, inovação, problema e público, BMC, mercado, viabilidade técnica. [Regulamento arquivado, arts. 22–25, pp. 16–18](../docs/regulation/Regulamento%20Sebrae%20Supernova.pdf)

| Critério oficial | Pergunta provável da banca | O que já sustenta a resposta | Evidência de maior valor a produzir |
|---|---|---|---|
| Conhecimento do Problema e Público-Alvo | Quem faz a tarefa hoje, onde ocorre o retrabalho e quanto ele custa? | Há comprador, operador e tarefa definidos. | Cinco entrevistas sobre casos recentes, registro anonimizado de volume e tempo e uma exceção que contrarie a hipótese. |
| Inovação e Relevância | Por que contratar pelo Pulse se a empresa já usa software especializado e pode comprar agentes em outros catálogos? | A mesma métrica orienta teste, compra e revisão mensal. | Comparar rotina atual e agente no mesmo lote e mostrar uma recomendação explicada, inclusive a opção de manter a rotina atual. |
| Consistência e Viabilidade do Modelo de Negócio (BMC) | Quem paga a conta dos testes que não convertem? | Comissão, repasse, contribuição e sensibilidade à conversão estão explícitos. | Custo medido do teste, proposta apresentada ao decisor e reação do fornecedor à comissão. |
| Alcance de mercado | Quantos compradores vocês alcançam com a equipe disponível? | Perfis compradores, dimensão documentada de um setor e funil por canal. | Lista agregada por região, contagem de contatos qualificados e conversão por etapa. Mostrar o que foi reutilizado no segundo cliente. |
| Viabilidade técnica | Conseguem mostrar a tarefa e explicar um erro da solução? | Há fluxo delimitado e desenho de teste supervisionado. | Gravar o protótipo em uso, guardar gabarito e resultado por caso e demonstrar uma mudança feita a partir do feedback do analista. |

## 4. Plano de execução antes da entrega

| Quando e responsável sugerido | Ação e registro | Decisão que o resultado permite |
|---|---|---|
| Dia 1 · Pesquisa | Ouvir compradores e operadores de pelo menos dois perfis acessíveis. Perguntar pela última ocorrência da tarefa, volume, ferramenta usada, tempo de revisão, impacto do erro e responsável pelo orçamento. | Selecionar a tarefa com dor recorrente, amostra acessível, agente disponível e decisor interessado. Aprofundar com pelo menos cinco entrevistas no perfil selecionado e registrar razões de recusa. |
| Dias 2–3 · Produto e operador convidado | Preparar 30 casos sintéticos do fluxo escolhido. Em suporte, incluir chamados urgentes e ambíguos. Em conferência documental, incluir faltantes e duplicados. O operador define respostas de referência e erros críticos. Alternar a ordem manual/assistida em lotes equivalentes. | Comparar tempo líquido, erros e custo. Avançar a piloto supervisionado se o ganho superar o ponto de equilíbrio do cliente e o teste passar pelo critério de qualidade acordado. A pequena amostra exige revisão humana e nova medição com dados autorizados. |
| Dias 3–4 · Comercial | Apresentar o relatório e uma proposta com preço ao decisor. Pedir autorização para um piloto com data, responsável e condição de contratação. Confirmar com um fornecedor o repasse aceito e o suporte que oferece. | Distinguir elogio, aceite de teste e contratação. Se houver ganho técnico e recusa ao preço, registrar a objeção e refazer a conta antes de oferecer desconto. |
| Antes do envio · Liderança e comunicação | Revisar em mentoria o erro mais caro, a objeção comercial e o custo dos diagnósticos sem venda. Atualizar o quadro e demonstrar no pitch um caso, um resultado observado e uma decisão tomada. | Se o piloto ainda estiver em curso, identificar a amostra e a etapa alcançada. Reservar a revisão de 30 dias como marco futuro. |
| Após 30 dias de implantação · Operações | Repetir a medição em volume comparável, registrar horas realmente aproveitadas, custo, satisfação e renovação. Investigar desvio relevante e propor recalibragem de 3 a 7 dias, com aprovação do cliente. | Renovar, ajustar ou substituir o agente com base no resultado. Só multiplicar a oferta se houver repetição do benefício e margem para atender outras contas. |

**Dados e responsabilidade.** No protótipo, usar casos sintéticos do fluxo escolhido. Para um piloto real, delimitar finalidade, acesso mínimo, segregação por cliente e prazo de descarte com o responsável pelos dados. Exigir revisão humana das exceções e aprovação expressa para contratação. Compartilhar no pitch apenas resultados agregados e imagens autorizadas.

**Conferência de submissão.** Verificar o prazo da turma na plataforma. O art. 19 exige que pelo menos um integrante consuma 50% da trilha. O art. 20 exige preencher os nove campos, acionar o envio e submeter também o link acessível do pitch de até três minutos, apresentado por estudante da equipe, via YouTube público ou não listado, ou Loom. Testar a reprodução pela plataforma. A equipe responde pela originalidade e veracidade, inclusive quando usa IA como apoio (art. 21). [Regulamento, arts. 19–21](../docs/regulation/Regulamento%20Sebrae%20Supernova.pdf)

**Materiais que orientaram as escolhas.** O ciclo do Pulse e o modelo de comissão vêm do escopo. A aula de modelos de negócio orientou a comparação de alternativas, a de finanças motivou o cálculo por cliente, e os guias extras orientaram a aquisição manual e as entrevistas reais. [Escopo do AgentPlace](../scope/ideia%20do%20agentplace.md) · [Aula de BMC](../vault/09-Meetings/modulo-2-bmc-videoaula-1-bussines-model-canvas.md) · [Modelos de negócio ao vivo](../vault/09-Meetings/03-business-models.md) · [Finanças ao vivo](../vault/09-Meetings/06-startup-finance.md) · [Guias extras](../docs/extraInformations/README.md)
