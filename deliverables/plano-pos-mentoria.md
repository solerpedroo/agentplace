# AgentPlace · Plano de trabalho pós-mentoria

Distribuição proposta para três integrantes. Atribuam os nomes conforme a disponibilidade e o perfil de cada um. Os prazos são relativos ao início do trabalho e devem caber no prazo oficial da dupla entrega de BMC e pitch.

**Recorte sugerido.** O gargalo está na rotina do cliente e na dificuldade de decidir se vale automatizá-la. O Pulse avalia o desempenho **por agente e por tarefa**, com uma referência do processo atual. No piloto, foquem em **uma rotina, um agente e uma decisão**. Comecem pela triagem documental, que já existe na plataforma. Se a pesquisa indicar outra prioridade, decidam cedo e atualizem demo, BMC e slides juntos. O pitch atual usa uma história de atendimento, por isso a equipe precisa escolher um caso principal que consiga demonstrar.

## Pessoa 1 · Problema, mercado e validação

- Escrever a frase de problema com **quem sofre, em que tarefa, qual o retrabalho e quem aprova a compra**. Obter exemplos da última ocorrência em entrevistas com compradores e operadores. Perguntar que ferramenta já usam, quanto tempo a tarefa leva, quais erros importam e como decidiriam pagar.
- Pesquisar o mercado do público inicial e comparar **três alternativas que ele realmente poderia usar**. Incluir a rotina atual ou a função já disponível no software do cliente. Comparar custo, integração, possibilidade de testar antes da compra e acompanhamento após a implantação. Registrar fonte, data e abrangência de cada dado.
- Validar em dois momentos. **Antes dos ajustes**, confirmar o problema e definir o que um teste teria de demonstrar. **Depois**, observar usuários do perfil tentando chegar ao relatório, anotar onde travaram e registrar a reação à recomendação e a uma proposta de preço. Como meta de trabalho, buscar cinco conversas iniciais e dois testes de uso. Informar os totais efetivamente atingidos.
- **Entrega à Pessoa 2:** caso do piloto, tipo de erro mais caro e comportamento esperado. **Entrega à Pessoa 3:** frase de problema, quadro de concorrentes, fontes e um relato anonimizado que possa entrar no pitch.

## Pessoa 2 · Protótipo, experiência, tecnologia e dados

- Ajustar o MVP existente em `apps/web`. Criar onboarding curto que leve o visitante a escolher o agente, preparar o teste, revisar os casos e ler a recomendação. Testar em celular e desktop e verificar se um usuário consegue terminar sem explicação externa.
- Montar a demonstração com dados sintéticos e respostas de referência. Comparar o mesmo tipo de tarefa na rotina atual e no agente. Registrar tamanho da amostra, acertos, erros críticos e tempo incluindo revisão humana. Distinguir o tempo calculado pelo simulador do tempo observado em um teste com usuário.
- Propor um roadmap em três fases com prazo relativo e critério para avançar. No MVP, um fluxo supervisionado. No piloto, registrar volume e latência e observar o atendimento a execuções simultâneas. No crescimento, explicar como fila, limite de concorrência e paralelismo entre testes independentes entrariam se a carga justificar. Separar o que já existe do que é planejado.
- Preparar uma página de perguntas da banca sobre dados. Explicar de onde entram, quem acessa, o que é armazenado e quando é descartado. Manter dados sintéticos na demo. Para um piloto real, documentar finalidade, acesso mínimo, retenção e o que precisará de revisão de LGPD antes de receber dados reais.
- **Entrega à Pessoa 3:** vídeo ou captura curta do fluxo, números e premissas técnicas do piloto e de crescimento. **Retorno à Pessoa 1:** protótipo disponível para testar com o público.

## Pessoa 3 · Modelo de negócio, critérios da banca e pitch

- Atualizar o BMC e montar a conta em dois cenários, **primeiros clientes** e **crescimento**. Separar preço ao cliente, comissão do AgentPlace, repasse ao fornecedor e contribuição após custos variáveis. Projetar domínio anual, hospedagem mensal, execução de IA, suporte e testes gratuitos. Registrar fonte, data, volume e hipótese de conversão. Distinguir cotação, estimativa e preço validado.
- Montar a versão final do pitch com **um caso só do problema à recomendação**. Usar o relato da Pessoa 1, a captura da Pessoa 2 e um visual simples com a divisão do pagamento e os custos. Resumir o roadmap em uma linha do tempo. Deixar tabelas detalhadas e fontes no material de apoio ou nas notas, com referências curtas nos slides que usarem dados.
- Revisar os cinco critérios do art. 23. **Problema e público** e **alcance de mercado** recebem as evidências da Pessoa 1. **Viabilidade técnica** recebe o teste e o roadmap da Pessoa 2. **Consistência do BMC** fica com a Pessoa 3. **Inovação e relevância** junta a comparação de alternativas da Pessoa 1 ao diferencial demonstrado pela Pessoa 2. Conferir se cada critério tem ao menos uma evidência identificável ou uma lacuna explícita.
- **Entrega ao grupo:** BMC e slides coerentes, roteiro, lista de fontes e checklist da submissão. Conduzir o ensaio de até três minutos com cada pessoa explicando sua parte.

## Ordem de execução

1. **Primeira rodada.** Pessoa 1 inicia entrevistas e escolhe o caso com a Pessoa 2. Pessoa 2 testa o fluxo existente e identifica o que precisa de ajuste. Pessoa 3 monta o esqueleto dos slides e abre a planilha de custos.
2. **Segunda rodada.** Pessoa 2 libera a demo. Pessoa 1 observa o uso e envia o que precisa mudar. Pessoa 3 cruza o custo técnico com a proposta comercial e incorpora as primeiras evidências.
3. **Antes da entrega.** Os três ensaiam com cronômetro e conferem se o caso, os números, as fontes e a recomendação batem em BMC, pitch e protótipo. Se faltar evidência, apresentem a etapa como hipótese, simulação ou próximo teste, conforme o caso.

[Regulamento do Supernova](../docs/regulation/Regulamento%20Sebrae%20Supernova.pdf) · [BMC](business-model-canvas.md) · [Plano do MVP](mvp-implementation-plan.md) · [Pitch](pitch/index.html)
