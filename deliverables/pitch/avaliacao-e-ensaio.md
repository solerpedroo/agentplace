# AgentPlace · Avaliação para a banca e ensaio

**Veredito.** A tese mais promissora é ajudar o gestor a decidir se uma automação compensa quando ele inclui o custo de revisão, os erros críticos e a integração. O catálogo torna a compra possível. O Pulse, produto do AgentPlace, dá ao comprador uma forma de avaliar a mesma tarefa antes da compra e depois da implantação. O ponto mais frágil é que o material revisado descreve a jornada, mas ainda carece de evidência de que um operador a usaria, um gestor pagaria e um fornecedor aceitaria as condições.

## Os cinco critérios do art. 23

1. **Conhecimento do problema e do público-alvo.** O BMC separa quem paga de quem julga a saída do agente. Para a banca, a melhor prova é um episódio recente descrito por um comprador e um operador, com volume, retrabalho e consequência do erro. Colher entrevistas em perfis acessíveis, aprofundar no mais promissor e contar também as recusas.
2. **Inovação e relevância.** O diferencial a defender é a continuidade da medição. O teste orienta a compra e a revisão após 30 dias verifica se o ganho se sustentou. Comparar a recomendação com o trabalho atual e com a automação já disponível na ferramenta do comprador. Mostrar quando o Pulse recomendaria adiar uma compra, mesmo estando a plataforma em posição de receber comissão.
3. **Consistência e viabilidade do modelo de negócio.** O slide 5 mostra R$ 840 pagos, R$ 672 repassados e R$ 168 de receita própria. Os R$ 98 de contribuição pagariam R$ 350 de aquisição em cerca de 3,6 meses se o cliente permanecer ativo e a contribuição se sustentar. O cenário de 10 contas ainda tem déficit. O de 100 gera saldo positivo nas premissas adotadas, antes de impostos. Cobrar o preço, medir suporte e confirmar a comissão são os próximos testes. [Planilha financeira](../modelo-financeiro-agentplace.xlsx)
4. **Alcance de mercado.** Atendimento, finanças, software e serviços profissionais mostram usos possíveis. A evidência mais forte de escala seria repetir o teste em um segundo cliente com a mesma tarefa. Estimar alcance pelo número de contas que o canal consegue abordar e pelas taxas de teste e compra. O cenário do BMC de 40 contatos, 10 diagnósticos e 2 compras serve para planejar uma rodada, com conversões ainda hipotéticas.
5. **Viabilidade técnica.** O deck reproduz os números calculados pelo MVP para doze documentos sintéticos. O próximo nível é executar o fluxo com um lote de casos sintéticos, respostas de referência definidas pelo operador, tempo de revisão e erros críticos registrados. Em seguida, apresentar a recomendação a um comprador e documentar a decisão. Em um teste com dados reais, delimitar o acesso e a autorização antes de coletar a amostra.

O regulamento soma cinco critérios de até cinco pontos. A nota pode chegar a 26 com o ponto adicional previsto para professor orientador integrante da equipe. Inovação é o primeiro critério de desempenho no desempate após a presença de orientador. [Regulamento, arts. 22–25](../../docs/regulation/Regulamento%20Sebrae%20Supernova.pdf)

## O que produzir antes de gravar

- **Pesquisa.** Um relato anonimizado do comprador com a tarefa e a última falha concreta.
- **Produto.** Um teste registrado com a linha de base, o tempo após revisão e pelo menos um caso de exceção.
- **Comercial.** Uma proposta com preço e uma resposta documentada do comprador. Registrar separadamente interesse, aceite do teste e compra.
- **Gravação.** Se houver evidência comparável, atualizar o slide de demonstração e o trecho correspondente da fala. Sem esse dado, gravar com a identificação de simulação e descrever o piloto como próximo passo.

## Como apresentar

Abra [os slides no navegador](index.html). Use **← / →** para avançar e voltar, **F** para tela cheia e **N** para ler a fala e o tempo previsto do slide. A transição acompanha a direção da navegação. As etapas entram em sequência e as barras crescem até o valor indicado. Use **R** ou **Repetir** para reiniciar a animação do slide atual. No slide 4, isso reinicia a sequência completa da recomendação. O deck respeita a preferência de movimento reduzido do sistema. No slide 4, as barras de custo e a taxa de acerto abaixo da meta aparecem primeiro. A recomendação entra automaticamente em seguida. A [versão PDF](agentplace-pitch.pdf) inclui essa recomendação na própria página. A [captura do relatório real do MVP com dados sintéticos](assets/captura-relatorio-mvp.webp) é a referência visual para os números do slide 4. Edite `index.html` para ajustar os textos e as notas.

O [roteiro de fala dos oito slides](roteiro-de-fala.md) mira **2min48s**, com 12 segundos de folga até o limite. Cronometre uma passagem completa com o apresentador escolhido. O vídeo deve ser apresentado por estudante e ter o link enviado na plataforma, conforme o art. 20. [Regulamento do Supernova](../../docs/regulation/Regulamento%20Sebrae%20Supernova.pdf)

As referências do SiDi orientaram a hierarquia tipográfica, os planos claros e o uso contido do verde. A apresentação de Sistemas Operacionais orientou a navegação por teclado, as notas e a revelação do resultado em cena.

## Fundos da apresentação

As duas imagens foram produzidas com ImageGen para este deck. A direção visual combina azul-marinho e cobalto com um reflexo verde discreto. As cenas são ilustrativas.

- [Abertura](assets/triagem.webp) — estação de atendimento vazia, com teclado e monitores em luz cobalto à direita e espaço escuro à esquerda para o título.
- [Encerramento](assets/piloto.webp) — mesa de operações vazia ao anoitecer, com luzes da cidade desfocadas pela janela e espaço escuro à esquerda para o convite ao piloto.

## Identidade visual

O deck carrega os SVGs, as fontes Geist e os tokens do [brand kit do AgentPlace](../../assets/brand/brandkit.md). Para apresentar o HTML fora do repositório, preserve os caminhos relativos entre `deliverables/pitch/` e `assets/brand/`. O PDF pode ser compartilhado como arquivo único.

## Respostas para a banca

- **“Qual é o gargalo, por agente ou na empresa?”** O gargalo é a conferência manual que gera fila e retrabalho. O Pulse compara um agente por vez com essa rotina. A classificação incorreta do recibo mostra o tipo de erro que o operador ainda precisa corrigir.
- **“Por que não usar o que já tenho?”** Teste a alternativa atual com os mesmos critérios e o mesmo tipo de documento. O Pulse recomenda ajustar, manter ou seguir com base em custo e qualidade. A resposta mais forte é mostrar a comparação com o software real de um comprador.
- **“A economia está comprovada?”** A tela usa casos sintéticos e premissas de tempo e custo. O protótipo calculou os resultados da amostra. Medir minutos de revisão, qualidade e capacidade efetivamente aproveitada num piloto, e repetir a medição após 30 dias de uso.
- **“Quanto precisam para começar?”** Na simulação, R$ 5.560 financiam a aquisição de dez contas e um mês de operação antes dos recebimentos. Inclui domínio, hospedagem, variáveis e reserva parcial de equipe. Com dez contas ativas e duas aquisições no mês, o saldo modelado ainda é negativo em R$ 1.043,33. [Planilha financeira](../modelo-financeiro-agentplace.xlsx)
- **“O que muda para escalar com dados reais?”** O MVP já roda a jornada com dados fictícios. Um piloto mede tempo de resposta, revisão e carga simultânea. A equipe pode então estimar fila, limites de execução e custo. Para dados reais, definir finalidade, acesso, retenção e descarte antes de receber documentos, com revisão do tratamento aplicável.
- **“Como sabem que alguém compraria?”** O preço do protótipo e a comissão são hipóteses. A evidência a obter é um decisor reagindo a uma proposta com preço, prazo e critério de aceite. Interesse em conhecer o produto, aceite de teste e contratação são registros distintos.

## Conferência antes da submissão

1. Fazer a passagem com a Pessoa 1 para inserir uma evidência anonimizada do problema, uma alternativa realmente usada e a fonte do mercado inicial. Conferir recorte, data e abrangência.
2. Conferir com a Pessoa 2 os números de teste e capturar o relatório do MVP. Se o teste com usuário ainda estiver pendente, rotular a demonstração como sintética. Para dados observados posteriormente, informar amostra, data, método e se a revisão está incluída.
3. Replicar no slide, na fala e no BMC qualquer valor de custo, preço ou comissão que a equipe substitua na planilha. Conferir se os cinco critérios acima têm evidência ou próximo teste explícito.
4. Cronometrar uma gravação completa, revisar áudio e visual, preencher os nove campos do BMC e enviar BMC e link do vídeo na plataforma. Testar acesso e reprodução do link pelo fluxo da plataforma. [Regulamento, arts. 19–25](../../docs/regulation/Regulamento%20Sebrae%20Supernova.pdf)
