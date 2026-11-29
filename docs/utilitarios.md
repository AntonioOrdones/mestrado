# Utilitários: gov.br DS v4 e 3.7.0 no painel

Como o painel trata os utilitários do Padrão Digital de Governo: as classes de uma única função (CSS) e os comportamentos de interface (JavaScript). A decisão está no [ADR-0009](adr/0009-conferencia-govbr-3-7-e-utilitarios.md); os fundamentos visuais, em [`fundamentos.md`](fundamentos.md); os componentes, em [`componentes.md`](componentes.md).

## O que o gov.br publica

| Fonte | Versão | Conteúdo |
| --- | --- | --- |
| `@govbr-ds/design`: `dist/govbr-utilities*.css` e guia `docs/guia-utilitarios.md` | 4.0.0-next.39 | Classes geradas dos *tokens* (`padding-3`, `font-size-up-1`, `elevation-2`, `background-main-secondary`…), variações por ponto de quebra (`from-md-…`) e classes de estado aplicado à mão (`.hover`, `.focus`, `.pressed`, `.selected`, `.active`, `.on`, `.off`, `.visited`). Versão completa (227 KB minificada) e *lite* (53 KB) |
| Sítio `gov.br/ds`, Utilitários (páginas enviadas pelo autor em 29/11/2026) | 3.7.0 | CSS: cores (`bg-*`, `text-*`, `border-*`), espaçamento (`m-*`, `p-*`), *grid* (`container`, `row`, `col`), elevação (`shadow-*`, `layer-*`), superfície (bordas, arredondamento, opacidade, *overflow*, *display*, *flexbox*), movimento (atenuação e duração, só para `animation`), tipografia e textos. JavaScript: Accordion, Checkgroup, Collapse, Dropdown, Scrim e Tooltip (este com o Popper) |

Pela precedência do [ADR-0002](adr/0002-precedencia-dos-padroes-visuais.md), a v4 vale onde orienta (os utilitários CSS); a 3.7.0 vale onde a v4 é silente (os utilitários JavaScript).

## Decisão

O painel **não carrega as folhas de utilitários**, nem a da v4 nem a da 3.7.0:

- a marcação usa só classes de componente (`painel-*`), e as regras de leiaute, espaçamento, cor e estado ficam em cada componente, lendo os mesmos *tokens* que os utilitários usam: é o que o guia de CSS chama de componentes personalizáveis por tema, e o que permite trocar o tema sem tocar na marcação ([ADR-0007](adr/0007-fundamentos-visuais.md), [ADR-0008](adr/0008-componentes-do-govbr.md));
- a página não tem estilo em linha (a política de segurança só aceita folhas do próprio servidor), e nenhuma regra dela precisa de utilitário: os 53 KB da versão *lite* ficariam sem uso;
- os utilitários não têm prefixo (`.hover`, `.active`, `.container`, `.h1`), e a regra de classes do painel é o prefixo `painel-` (teste automático).

O único utilitário próprio é `painel-sem-caixa`, que tira da caixa-alta as letras gregas e os símbolos estatísticos (r, n, p) nos cabeçalhos de tabela.

## Utilitários CSS: correspondência

| Módulo | Utilitário do gov.br | No painel |
| --- | --- | --- |
| Cor | `background-*`, `color-*`, `border-color-*`, cores de tema e de estado (v4); `bg-*`, `text-*`, `border-*` (3.7.0) | Papéis de cor nos componentes (`--br-color-*` e os papéis de função da PMDF); estados pelos tons de erro, alerta, sucesso e informação (`--pmdf-estado-*`) |
| Espaçamento | `padding-*`, `margin-*` de 0 a 10 (v4); `m-*`, `p-*` (3.7.0) | Escalas `--br-spacing-layout-*` e `--br-spacing-adjust-*` nos *mixins* dos componentes |
| *Grid* | `container-fixed`, `container-fluid`, malha de 4, 8 e 12 colunas (v4); `container`, `row`, `col-*` (3.7.0) | `painel-container` (largura útil da PMDF, margens do gov.br) e `painel-grade` com variações de colunas, medianizes do gov.br na densidade da PMDF |
| Elevação | `elevation-0` a `elevation-4` (v4); `shadow-*`, `layer-*` (3.7.0) | Níveis `--br-elevation-shadow-style-level*` e sombras de componente (`--br-*-shadow-style-*`); camadas `--pmdf-camada-*` |
| Superfície | `display-*`, `border-*`, `rounded-*`, `overflow-*` (v4); `border-solid-*`, `rounder-*`, `opacity-*`, `d-*`, `flex-*` (3.7.0) | Espessuras, raios e opacidades por *token*; *flexbox* e *grid* do CSS nos componentes; rolagem horizontal das tabelas alcançável pelo teclado (`painel-tabela-rolagem`, com foco e nome) |
| Movimento | `easing-*` e `duration-*` (v4); atenuação e duração (3.7.0) | `--pmdf-duracao-*` e `--pmdf-atenuacao-*` nas transições dos componentes; as atenuações elásticas da v4 (`easing-bounce-out`, `easing-elastic-out`) não se aplicam, porque a PMDF não admite salto nem mola |
| Tipografia | `h1` a `h6`, `label`, `legend`, `code`, `font-weight-*` (v4); `text-up-*`, `text-uppercase`, `text-truncate` (3.7.0) | Estilos tipográficos compostos da PMDF pelo *mixin* `tipografia()`; caixa-alta só nos estilos em que a PMDF a admite; nenhum texto truncado (o texto nunca é cortado, WCAG 1.4.12) |
| Estados aplicados à mão (v4) | `.hover`, `.focus`, `.pressed`, `.selected`, `.active`, `.on`, `.off`, `.visited` | Estados nativos e atributos de acessibilidade: `:hover`, `:focus-visible`, `:active`, `:disabled`, `aria-current` (seção visível no menu), `[open]` (blocos recolhíveis) e `hidden` |

## Utilitários JavaScript (3.7.0): correspondência

| Utilitário | No gov.br | No painel |
| --- | --- | --- |
| Collapse | Acionador com `data-toggle`, `aria-expanded` e `aria-controls`; alvo com `hidden` | `<details>` e `<summary>` nativos nos quadros “Como ler” e “Ver dados em tabela”: o navegador anuncia se o bloco está aberto ou fechado, funciona sem *script*, e a impressão abre todos; identificador de seta (`chevron-down` e `chevron-up`, como no gov.br) |
| Accordion | Blocos recolhíveis em grupo, um aberto por vez | Não se aplica: cada quadro abre independente, porque ler dois ao mesmo tempo é útil |
| Checkgroup | Caixa de seleção que marca e desmarca as filhas | Não se aplica: os filtros são de escolha única |
| Dropdown | Lista suspensa ligada a um acionador | Não se aplica: os filtros usam o `<select>` nativo (variante “nativo” do Select da PMDF) |
| Scrim | Véu de foco com semântica de diálogo, tecla Esc e foco preso | Véu dos atalhos de teclado, só em CSS, enquanto um atalho tem o foco. Não é diálogo (o véu some quando o foco sai), por isso não leva `role="dialog"` nem prende o foco |
| Tooltip | Dica que aparece no acionador ao passar o mouse e ao receber o foco, posicionada pelo Popper | Dicas dos gráficos desenhadas pelo Chart.js, sempre com os mesmos números na tabela de dados. Nas células da matriz de correlações, o `title` é só conveniência para o mouse: r, número de respostas e valor-p de cada par ficam em “Ver dados em tabela” desde a versão 3.4.0. O botão só com ícone (“voltar ao início”) tem dica própria no *hover* e no foco, dispensável com Esc (`painel-dica`, desde a 3.5.0). O Popper não é carregado |

## Comportamentos de interface do painel

Os comportamentos próprios ficam em [`assets/js/componentes.js`](../assets/js/componentes.js), no modelo de classes do gov.br (`constructor(name, component)` e `_setBehavior()`), ligados por atributos `data-*` e só em `<button>` e `<a>`:

| Componente | Comportamento |
| --- | --- |
| `PainelStatus` | Situação da conexão com a planilha, em `role="status"` |
| `PainelMenuSecoes` | `aria-current` na seção visível; link ativo à vista na lista que rola no celular; classe `fixo` enquanto o menu está preso ao topo (elevação do *sticky header*) |
| `PainelAtualizacaoAutomatica` | Pausa e retomada da leitura automática a cada 5 minutos (WCAG 2.2.2), só na leitura ao vivo; o rótulo e o ícone dizem a ação que o botão fará |
| `PainelFiltros` | Recortes por faixa etária, gênero, escolaridade e tempo de serviço; evento `painel:filtrar` |

## Verificação

- [`tests/boas-praticas.test.mjs`](../tests/boas-praticas.test.mjs): toda classe usada na página e nos *scripts* existe no CSS compilado; prefixo `painel-`; componentes no modelo do gov.br; ações só em botões e links.
- [`tests/componentes.test.mjs`](../tests/componentes.test.mjs): nenhuma folha de utilitários, código de componente da v3 ou fonte de ícones carregada; controle de pausa; elevação do menu preso; matriz de correlações sem depender do mouse.
- [`tests/acessibilidade/axe.test.mjs`](../tests/acessibilidade/axe.test.mjs): leitura ao vivo simulada pelo CSV sintético do próprio servidor, com a pausa acionada, sem violações.
