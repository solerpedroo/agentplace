# AgentPlace · Brand kit

**Versão 1.0 · Sebrae Supernova**

## Identidade

**AgentPlace** é a plataforma em que desenvolvedores e empresas de software oferecem agentes de IA e compradores podem testá-los e contratá-los. **Pulse** é o produto do AgentPlace que diagnostica a tarefa, orienta a escolha e acompanha o resultado em uso.

- **Marca principal** — AgentPlace, com A e P maiúsculos e sem espaço.
- **Produto** — AgentPlace Pulse na primeira menção. Pulse nas seguintes. Use o nome como texto com destaque cobalto em fundo claro ou lima em fundo marinho.
- **Assinatura institucional** — Your AI Agents, All in One Place.
- **Descrição em português** — Encontre, teste e contrate agentes de IA. Com o Pulse, compare o desempenho com sua rotina e acompanhe o resultado depois da compra.

## Logo

O símbolo reúne duas hastes que formam um **A**, uma barra que liga os lados e um ponto lima que marca a saída. O ponto representa a escolha depois da comparação. A assinatura combina o símbolo com o nome da marca em Geist desenhado em curvas.

- [Logo horizontal para fundo claro](logo-agentplace.svg) — versão principal para cabeçalhos, documentos e superfícies claras.
- [Logo horizontal para fundo escuro](logo-agentplace-inverso.svg) — para apresentações e superfícies marinho.
- [Símbolo](simbolo-agentplace.svg) — para favicon, avatar e espaços onde o nome já está legível.
- [Logo monocromático](logo-agentplace-mono.svg) — para impressão em uma cor sobre fundo claro.

[Prévia das aplicações em fundo claro e escuro](previa-da-marca.png).

Mantenha uma área livre de pelo menos **¼ da altura do símbolo** ao redor da assinatura. Use largura mínima de **144 px** no logo horizontal e **16 px** no símbolo. Preserve proporções e cores. Sobre fotografia com detalhe, use uma superfície sólida para dar contraste. Se o logo for o único conteúdo de um link para a página inicial, dê a ele o nome acessível “AgentPlace, início”. Junto ao mesmo nome em texto, use imagem decorativa com `alt=""`.

## Paleta e função

- **Marinho · `#08152C`** — base de capas, superfícies do Pulse e fundos de alto contraste.
- **Cobalto · `#225DB9`** — ação primária, links, seleção e foco em superfícies claras.
- **Lima · `#D4FB81`** — sinal de destaque do Pulse sobre marinho. Use texto escuro sobre lima.
- **Gelo · `#EEF4FF`** — texto em superfícies marinho e áreas de destaque sobre branco.
- **Branco · `#FFFFFF`** — superfícies de trabalho e texto sobre ações em cobalto.

[Tokens CSS](tokens.css) incluem superfícies, texto secundário, bordas, estados, tipografia, raios e movimento. Use rótulo, ícone ou descrição junto à cor para comunicar sucesso, alerta e erro. Lima é uma cor da marca. Use os tokens semânticos para comunicar aprovação. A borda suave é para divisórias. Em campos cujo contorno identifica a área clicável, use `--ap-input-border`.

## Tipografia e interface

- **Geist** para títulos, corpo e interface. Use peso 650–750 em títulos, 500–600 em rótulos e 400–500 em texto corrido. Tamanho inicial de corpo 16 px e entrelinha 1,5.
- **Geist Mono** para IDs, valores tabulares e informações técnicas curtas. As fontes locais são [Geist](fonts/geist-latin.woff2) e [Geist Mono](fonts/geist-mono-latin.woff2), com licenças OFL na mesma pasta.
- Use superfícies claras no catálogo, nos formulários e em fluxos extensos. Reserve marinho para enquadrar o Pulse, a demonstração ou uma seção de destaque. Mantenha o cobalto nas ações principais em fundo claro.
- Parta de espaçamentos de 4, 8, 16, 24 e 32 px. Use 8 px de raio em controles e 16 px em painéis. Transições podem usar 160–240 ms, respeitando movimento reduzido.
- Em fotografias, priorize estações de trabalho vazias, interfaces desfocadas e detalhes operacionais em azul. No produto, use diagramas e gráficos para explicar etapas, comparar resultados e sinalizar limites.

## Voz da marca

Use termos concretos e deixe claro quem age. “O fornecedor publica o agente”, “O Pulse recomenda repetir o teste” e “Você aprova a contratação” são exemplos de responsabilidades legíveis. Em um relatório, identifique se os números vêm de uma simulação, de um teste ou de uma medição em uso. Para ações, prefira “Testar agente”, “Ver relatório” e “Aprovar contratação”.

## Adoção no MVP

1. Publique as variantes necessárias em `apps/web/public/brand/` para servir pelo caminho `/brand/`. Os arquivos nesta pasta são a fonte de referência. Use `simbolo-agentplace.svg` como base do favicon.
2. Importe `tokens.css` no ponto de entrada de estilos ou mapeie os valores para os tokens da aplicação. Em `apps/web/src/app/globals.css`, comece por `--brand` → `--ap-action`, `--brand-foreground` → `--ap-on-action`, `--background` → `--ap-background`, `--foreground` → `--ap-text`, `--card` → `--ap-surface` e `--ring` → `--ap-focus`. Para campos, mapeie `--input` para `--ap-input-border`.
3. Configure Geist e Geist Mono no layout compartilhado. Veja o fluxo de catálogo, o relatório do Pulse e o checkout em fundos claros. Confira o wordmark no cabeçalho, o foco de teclado e os estados de alerta e erro.
