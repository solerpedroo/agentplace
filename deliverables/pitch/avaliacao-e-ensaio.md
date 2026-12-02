# AgentPlace · Avaliação para a banca e ensaio

**Veredito.** A tese mais promissora é ajudar o gestor a decidir se uma automação compensa quando ele inclui o custo de revisão, os erros críticos e a integração. O catálogo torna a compra possível. O Pulse, produto do AgentPlace, dá ao comprador uma forma de avaliar a mesma tarefa antes da compra e depois da implantação. O ponto mais frágil é que o material revisado descreve a jornada, mas ainda carece de evidência de que um operador a usaria, um gestor pagaria e um fornecedor aceitaria as condições.

## Os cinco critérios do art. 23

1. **Conhecimento do problema e do público-alvo.** O BMC separa quem paga de quem julga a saída do agente. Para a banca, a melhor prova é um episódio recente descrito por um comprador e um operador, com volume, retrabalho e consequência do erro. Colher entrevistas em perfis acessíveis, aprofundar no mais promissor e contar também as recusas.
2. **Inovação e relevância.** O diferencial a defender é a continuidade da medição. O teste orienta a compra e a revisão após 30 dias verifica se o ganho se sustentou. Comparar a recomendação com o trabalho atual e com a automação já disponível na ferramenta do comprador. Mostrar quando o Pulse recomendaria adiar uma compra, mesmo estando a plataforma em posição de receber comissão.
3. **Consistência e viabilidade do modelo de negócio.** O slide 5 mostra R$ 840 pagos, R$ 672 repassados e R$ 168 de receita própria. Os R$ 98 de contribuição pagariam R$ 350 de aquisição em cerca de 3,6 meses se o cliente permanecer ativo e a contribuição se sustentar. O cenário de 10 contas ainda tem déficit. O de 100 gera saldo positivo nas premissas adotadas, antes de impostos. Cobrar o preço, medir suporte e confirmar a comissão são os próximos testes. [Planilha financeira](../modelo-financeiro-agentplace.xlsx)
4. **Alcance de mercado.** Atendimento, finanças, software e serviços profissionais mostram usos possíveis. A evidência mais forte de escala seria repetir o teste em um segundo cliente com a mesma tarefa. Estimar alcance pelo número de contas que o canal consegue abordar e pelas taxas de teste e compra. O cenário do BMC de 40 contatos, 10 diagnósticos e 2 compras serve para planejar uma rodada, com conversões ainda hipotéticas.
5. **Viabilidade técnica.** O deck reproduz os números calculados pelo MVP para doze documentos sintéticos. A validação seguinte usa um lote de casos sintéticos, respostas de referência definidas pelo operador, tempo de revisão e erros críticos registrados. Em seguida, apresentar a recomendação a um comprador e documentar a decisão. Em um teste com dados reais, delimitar o acesso e a autorização antes de coletar a amostra.

O regulamento soma cinco critérios de até cinco pontos. A nota pode chegar a 26 com o ponto adicional previsto para professor orientador integrante da equipe. Inovação é o primeiro critério de desempenho no desempate após a presença de orientador. [Regulamento, arts. 22–25](../../docs/regulation/Regulamento-Sebrae-Supernova-2026-Capitulos-Selecionados.md)

## O que produzir antes de gravar

- **Pesquisa.** Um relato anonimizado do comprador com a tarefa e a última falha concreta.
- **Produto.** Um teste registrado com a linha de base, o tempo após revisão e pelo menos um caso de exceção.
- **Comercial.** Uma proposta com preço e uma resposta documentada do comprador. Registrar separadamente interesse, aceite do teste e compra.
- **Gravação.** Se houver evidência comparável, atualizar o slide de demonstração e o trecho correspondente da fala. Sem esse dado, gravar com a identificação de simulação e descrever o piloto como próximo passo.

## Como apresentar

Abra [os slides no navegador](index.html). Use **← / →** para avançar e voltar, **F** para tela cheia e **N** para ler a fala e o tempo previsto do slide. A transição acompanha a direção da navegação. As etapas entram em sequência e a barra de divisão do pagamento cresce até as proporções indicadas. Use **R** ou **Repetir** para reiniciar a animação do slide atual. No slide 4, isso reinicia a sequência completa da recomendação. O deck respeita a preferência de movimento reduzido do sistema. No slide 4, a captura do relatório e o lote de doze documentos aparecem antes da recomendação. A recomendação entra automaticamente em seguida. A [versão PDF](agentplace-pitch.pdf) inclui essa recomendação na própria página. A [captura do relatório real do MVP com dados sintéticos](assets/captura-relatorio-mvp.webp) é a referência visual para os números do slide 4. Edite `index.html` para ajustar os textos e as notas.

O [roteiro de fala](roteiro-de-fala.md) mira **2min58s**, com 2 segundos de folga até o limite. Cronometre uma passagem completa com o apresentador escolhido. O vídeo deve ser apresentado por estudante e ter o link enviado na plataforma, conforme o art. 20. [Regulamento do Supernova](../../docs/regulation/Regulamento-Sebrae-Supernova-2026-Capitulos-Selecionados.md)

As referências do SiDi orientaram a hierarquia tipográfica, os planos claros e o uso contido do verde. A apresentação de Sistemas Operacionais orientou a navegação por teclado, as notas e a revelação do resultado em cena. O pitch Safe Vision orientou a composição em torno de um elemento visual por slide, com capturas do MVP, fluxo de receita e linha do tempo.

## Direção visual

A abertura encena o caso C04 como um recibo impresso. As telas de catálogo e relatório usam capturas do MVP. A barra financeira, o fluxo de conferência e a linha do tempo exibem os dados e as etapas nos próprios slides. Use **R** para ensaiar a sequência de uma cena sem avançar.

## Identidade visual

O deck carrega os SVGs, as fontes Geist e os tokens do [brand kit do AgentPlace](../../assets/brand/brandkit.md). Para apresentar o HTML fora do repositório, preserve os caminhos relativos entre `deliverables/pitch/` e `assets/brand/`. O PDF pode ser compartilhado como arquivo único.

## Respostas para a banca

- **“Qual é o gargalo, por agente ou na empresa?”** O gargalo é a conferência manual que gera fila e retrabalho. O Pulse compara um agente por vez com essa rotina. A classificação incorreta do recibo mostra o tipo de erro que o operador ainda precisa corrigir.
- **“Por que não usar o que já tenho?”** Teste a alternativa atual com os mesmos critérios e o mesmo tipo de documento. O Pulse recomenda ajustar, manter ou seguir com base em custo e qualidade. A resposta mais forte é mostrar a comparação com o software real de um comprador.
- **“A economia está comprovada?”** A tela usa casos sintéticos e premissas de tempo e custo. O protótipo calculou os resultados da amostra. Medir minutos de revisão, qualidade e capacidade efetivamente aproveitada num piloto, e repetir a medição após 30 dias de uso.
- **“Quanto precisam para começar?”** Na simulação, R$ 5.560 financiam a aquisição de dez contas e um mês de operação antes dos recebimentos. Inclui domínio, hospedagem, variáveis e reserva parcial de equipe. Com dez contas ativas e duas aquisições no mês, o saldo modelado ainda é negativo em R$ 1.043,33. [Planilha financeira](../modelo-financeiro-agentplace.xlsx)
- **“O que muda para escalar com dados reais?”** O MVP já roda a jornada com dados fictícios. Um piloto mede tempo de resposta, revisão e carga simultânea. A equipe pode então estimar fila, limites de execução e custo. Para dados reais, definir finalidade, acesso, retenção e descarte antes de receber documentos, com revisão do tratamento aplicável.
- **“Como sabem que alguém compraria?”** O preço do protótipo e a comissão são hipóteses. A evidência a obter é um decisor reagindo a uma proposta com preço, prazo e critério de aceite. Interesse em conhecer o produto, aceite de teste e contratação são registros distintos.

## Check final da mentoria de 30/11

| Ponto da mentoria | O que o deck sustenta | Evidência ainda necessária |
|---|---|---|
| **1 · Problema e proposta** | Slides 1–3 mostram o erro, o retrabalho na rotina, o analista e o sócio que decide. O Pulse avalia um agente por teste. A demo classifica por área. O piloto proposto mede pendências de fechamento, competência e duplicidade. | Registrar um caso recente e o custo de revisão numa carteira local. |
| **2 · Pesquisa e validação** | Slides 2, 7, 10 e 12 trazem estudo com recorte, pesquisa de intenção com cerca de 50 empresas (85% tenderiam a testar), comparação documental com fontes e base do CFC. Os cinco critérios oficiais têm correspondência no material. | Entrevistar cinco dos 12 escritórios a abordar. Fazer teste observado com V1, ajustar um ponto e repetir com lote equivalente. Registrar preço apresentado e decisão. |
| **3 · Experiência e demonstração** | Slides 3–4 mostram catálogo e relatório. A demo local percorreu as três etapas e exibiu 11/12 e a recomendação de contratar em piloto supervisionado. Na implementação, a jornada é guiada e as respostas de teste são determinísticas. | Medir conclusão sem ajuda, dúvidas, tempo de tarefa e entendimento da recomendação com operadores. |
| **4 · Modelo e custos** | Slide 5 diferencia cobrança, repasse, comissão e contribuição. O BMC detalha o custo de cenário inicial e escala, fontes públicas e a proposta de piloto de validação. | Medir suporte e custo de aquisição, confirmar as taxas no contrato e validar preço e comissão com as duas pontas. |
| **5 · Tecnologia e crescimento** | Slide 6 mostra o MVP e metas relativas de piloto e replicação. O BMC descreve como testar latência, carga simultânea, custo e capacidade antes de investir em fila e paralelismo. | Rodar o segundo teste em outra operação e medir p95, concorrência, tempo de integração e custo por lote. |
| **6 · Proteção de dados** | Slide 7 informa o uso de dados fictícios na demo, a revisão humana e o tratamento proposto para um piloto. O BMC descreve responsabilidades, acesso, segurança, retenção e descarte. | Registrar os papéis e a base legal aplicável, testar isolamento e descarte antes de receber arquivos reais. |
| **7 · Apresentação** | O deck mantém 13 slides claros e visuais, dados com fontes, roteiro sincronizado e versão PDF. O atalho End fecha o pitch após o slide 9. | Cronometrar com o apresentador, revisar áudio e permissões e testar a reprodução do vídeo na plataforma. |

**Ordem de ensaio.** Apresente os slides 1–9 e pressione **End** para o agradecimento. Use os slides 10–12 como material de apoio. Para o vídeo oficial, o art. 20, §2º, restringe conteúdo de terceiros e observações depreciativas. Mantenha a matriz com marcas de terceiros no deck de apoio da equipe. Antes de gravar, revise a composição do vídeo e os direitos dos materiais incorporados. [Regulamento, arts. 20–21](../../docs/regulation/Regulamento-Sebrae-Supernova-2026-Capitulos-Selecionados.md)

**Conta da simulação no slide 4.** Para 2.000 documentos por mês, o relatório mostra custo econômico mensal estimado de R$ 20.000 na rotina atual e R$ 4.690 na operação assistida. O resultado mensal projetado é de R$ 10.435 e considera converter 70% da capacidade liberada em valor financeiro. A economia realizada será medida em operação. [Caso do MVP](../../apps/web/src/lib/fixtures/demo-evaluation.ts) · [Captura do relatório](assets/captura-relatorio-mvp.webp)

## Conferência antes da submissão

1. Fazer a passagem com a Pessoa 1 para inserir uma evidência anonimizada do problema, uma alternativa realmente usada e a fonte do mercado inicial. Conferir recorte, data e abrangência.
2. Conferir com a Pessoa 2 os números de teste e capturar o relatório do MVP. Se o teste com usuário ainda estiver pendente, rotular a demonstração como sintética. Para dados observados posteriormente, informar amostra, data, método e se a revisão está incluída.
3. Replicar no slide, na fala e no BMC qualquer valor de custo, preço ou comissão que a equipe substitua na planilha. Conferir se os cinco critérios acima têm evidência ou próximo teste explícito.
4. Cronometrar uma gravação completa, revisar áudio e visual, preencher os nove campos do BMC e enviar BMC e link do vídeo na plataforma. Testar acesso e reprodução do link pelo fluxo da plataforma. [Regulamento, arts. 20–25](../../docs/regulation/Regulamento-Sebrae-Supernova-2026-Capitulos-Selecionados.md)

## Como usar a pesquisa nos slides

O deck e o PDF têm 13 slides. Os slides 10, 11 e 12 tratam de concorrência, diferencial e mercado. Use **A** ou clique em **Apoio** para abrir esse material. Pressione **A** novamente para retornar ao slide do pitch. Na gravação, use **End** ao final do convite no slide 9 para ir direto ao agradecimento no slide 13. A duração-alvo permanece 2min58s.

### Concorrência · A vantagem do Pulse na decisão de compra

Os nomes e logos no apoio identificam as alternativas da pesquisa. A matriz compara a avaliação de um agente no Pulse com fluxos específicos de coleta, compartilhamento ou validação documental publicados pelos fornecedores. **✓** indica capacidade disponível ou documentada. **—** indica função sem verificação. **×** indica capacidade fora do fluxo descrito na fonte do cabeçalho. A linha sobre recomendar contratação ou reteste usa como referência a finalidade descrita em cada fonte. O × em comparação de custo do Bentifiles se refere à validação de legibilidade de imagens. O MVP demonstra as etapas anteriores à compra com dados sintéticos. A equipe informa que o Pulse entrega a revisão após 30 dias. [Pesquisa e fontes por fornecedor](../../docs/pesquisa_Mercado/publico_alvo/pesquisa-mercado-validacao-pulse.md)

### Diferencial · O teste orienta a compra. A revisão mede o resultado.

No teste, o Pulse compara o agente com a rotina atual. Na demonstração atual, 11 acertos em 12 ficaram acima da meta de 90% e o Pulse recomendou um piloto supervisionado. Quando os critérios são atendidos, o gestor decide se contrata. Após 30 dias de uso, a revisão confronta a estimativa com o resultado em qualidade, tempo e custo. A equipe informa a entrega dessa revisão. O resultado de um ciclo com um cliente ainda precisa ser coletado. [Relatório sintético do MVP](assets/captura-relatorio-mvp.webp)

### Mercado · Onde faz sentido começar?

O painel do CFC registrou **107.721 organizações contábeis ativas no Brasil** e **29.933 em São Paulo** na consulta de 30/11/2026. A base dimensiona o setor. O primeiro passo comercial é uma rodada com **12 escritórios para abordar em Campinas e região**, selecionados no diretório do Sescon. Registrem abordados, respondentes, elegíveis, pilotos e compras com o denominador de cada etapa. A pesquisa de campo ainda precisa determinar a parcela do setor com dor e orçamento. [Painel CFC](https://www3.cfc.org.br/spw/crcs/ConselhoRegionalAtivo.aspx) · [Diretório Sescon Campinas](https://sesconcampinas.org.br/regiao-de-campinas/)

**Ficha para cada evidência que entrar nos slides:** recorte e data da coleta, fonte ou método, numerador e denominador, resultado observado e decisão que ele mudou. Para o vídeo, depois da coleta, priorizem um único achado com esse padrão no slide sobre o problema. Cronometrem o trecho substituído para manter o limite.

As marcas de terceiros aparecem no slide de apoio para identificar os produtos comparados. Os logos foram obtidos nas páginas oficiais. Para o vídeo do concurso, observem as regras de conteúdo de terceiros do art. 20. [Regulamento](../../docs/regulation/Regulamento-Sebrae-Supernova-2026-Capitulos-Selecionados.md)

O slide 3 é o ponto principal para demonstrar a plataforma. Na versão interativa, o vídeo mostra catálogo, diagnóstico, execução do teste, revisão e relatório com dados sintéticos. No slide 4, explique o resultado do relatório de referência. O slide 11 aprofunda o acompanhamento após a adoção.
