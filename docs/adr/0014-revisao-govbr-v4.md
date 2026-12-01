# ADR-0014 · Revisão dos itens do gov.br DS v4 à luz do PMDF DS

- **Situação**: aceita
- **Data**: 2026-11-30
- **Complementa**: [ADR-0002](0002-precedencia-dos-padroes-visuais.md), [ADR-0007](0007-fundamentos-visuais.md) e [ADR-0008](0008-componentes-do-govbr.md)

## Contexto

Até a 3.5.0, a v4 do gov.br DS era seguida pelos *tokens* do pacote `@govbr-ds/tokens` e pelas diretrizes então publicadas; onde faltava o componente (Breadcrumb, Table), valia a 3.7.0. A documentação da v4 (versão 4 *alpha*, consultada em 30/11/2026) passou a publicar, para 29 componentes e 10 padrões, a anatomia com o uso de cada elemento (obrigatório, condicional ou opcional), o comportamento e a acessibilidade, além dos fundamentos. Vários pontos mudaram em relação ao que o painel fazia: o Breadcrumbs tem o botão Página Inicial obrigatório; o Skip Link tem o véu (*scrim*) obrigatório, mostra o grupo inteiro no topo e ao centro e não deve ser declarado como região de navegação; a barra institucional deve ser região com nome próprio, não `<header>`; o rodapé organiza os *links* em listas; a dica tem largura máxima de 256 px.

## Decisão

1. **Precedência mantida (ADR-0002)**: legislação e acessibilidade primeiro; a v4 define papéis, anatomia e comportamento e prevalece sobre a 3.7.0, que fica subsidiária (Table e o que a v4 não cobre); a PMDF dá os valores, a identidade, o tom e a voz.
2. **Elementos obrigatórios sempre presentes** em cada componente que o painel usa; condicionais quando a condição existe; opcionais quando acrescentam algo à página, com o motivo registrado quando não são usados.
3. **Mudanças desta versão**: trilha com o botão Página Inicial (só ícone, ênfase terciária, com dica) e sem o “‹ Pai” do celular; atalhos como grupo em lista, sem marco de navegação, que aparece inteiro no topo e ao centro com o véu; prateleira do rodapé em lista, com as páginas da documentação ([ADR-0013](0013-paginas-de-documentacao.md)); dica com largura máxima e quebra de linha, pelo lado livre do botão.
4. **Valores da PMDF onde a v4 diverge da identidade**: sem o salto (*bounce*) e a entrada elástica sugeridos para atalhos e dica (o PMDF DS proíbe *bounce* e *spring*); frases em caixa normal em botões e títulos, e não iniciais maiúsculas (PMDF DS, Conteúdo e voz); fontes, ícones (Lucide), raios e cores da PMDF no lugar de Noto Sans, Font Awesome, pílula e paleta do governo federal.
5. **Siglas**: a regra da v4 (até três letras em maiúsculas; quatro ou mais só com a inicial) vale para siglas lidas como palavra; as soletradas (PMDF, TCLE, LGPD, CAAE, HRMPS) ficam em maiúsculas, como no Manual de Comunicação do Senado Federal, e as instituições mantêm a forma oficial (UnB, FACE).
6. **Não aplicáveis** registrados com o motivo (Avatar, Chat Bubble, Chat Input, Checkbox, Input, Radio Group, Rating, Side Menu, Tag Count, Dropdown, Sign-in), e o padrão Skeleton Screen não adotado: a página estática aparece de imediato e a leitura da planilha é sinalizada pelo status do cabeçalho e pelo estado “carregando” de cada bloco.
7. **Matriz** em [`conformidade-govbr-v4.md`](../conformidade-govbr-v4.md), com o uso de cada elemento, o que o painel faz e a situação; o teste de componentes confere na marcação os elementos obrigatórios que a matriz cita.

## Alternativas consideradas

- **Retirar a trilha**, porque a v4 recomenda o Breadcrumbs para sites com mais de dois níveis e o painel tem dois. Rejeitada: o *template* Base e o *template* de erro da 3.7.0 incluem a trilha, o PMDF DS a pede nas páginas abaixo da inicial, ela atende ao critério 2.4.8 da WCAG e orienta quem chega por um *link* compartilhado.
- **Seguir a v4 também nos valores** (pílula, Noto Sans, *bounce*). Rejeitada pela ADR-0002: a identidade é da PMDF.
- **Um único estado vazio na tela** quando nenhum bloco tem dados, como a v4 recomenda no padrão Dados Ausentes. Não adotado: o padrão Dashboard da PMDF pede o estado em cada bloco (zero, vazio, erro e fonte indisponível), o menu de seções e os *links* para seções levariam a blocos escondidos, e a explicação de tela já é única (mensagem do topo e status do cabeçalho, o único anúncio para o leitor de tela).

## Consequências

- A conformidade passa a ser conferida elemento a elemento, e cada nova versão da documentação da v4 pode ser comparada com a matriz.
- Quando o pacote `@govbr-ds/tokens` trouxer os *tokens* do Breadcrumbs, a trilha passa a lê-los, sem mudar a marcação.
