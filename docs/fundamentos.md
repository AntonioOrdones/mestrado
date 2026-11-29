# Fundamentos visuais: gov.br DS v4 adaptado pela PMDF

Como o painel aplica os fundamentos visuais do Padrão Digital de Governo (gov.br DS v4) — cor, tipografia, espaçamento, *grid*, elevação, superfície, movimento, estado, iconografia e ilustração — com as orientações da Polícia Militar do Distrito Federal como camada de adaptação. A decisão está no [ADR-0007](adr/0007-fundamentos-visuais.md); a precedência geral, no [ADR-0002](adr/0002-precedencia-dos-padroes-visuais.md); as regras de código, em [`boas-praticas.md`](boas-praticas.md).

Tudo o que está aqui fica em um arquivo, o tema [`assets/scss/tema/_tema-pmdf.scss`](../assets/scss/tema/_tema-pmdf.scss), organizado na mesma ordem desta página, e é conferido por [`tests/fundamentos.test.mjs`](../tests/fundamentos.test.mjs).

## Princípio de adaptação

O gov.br DS define **os papéis**: os *tokens* `--br-*` (por exemplo, “primeiro plano principal”, “sombra de nível 1”, “duração de entrada do *hover*”) e as regras de uso de cada fundamento (o *hover* é uma sobreposição; o pressionado é uma sombra; áreas escuras usam o Modo Contraste). A PMDF dá **o valor** de um papel quando tem orientação própria para ele (Regulamento de Identidade Visual, Portaria PMDF nº 1.299/2022, e PMDF Design System v1.1.0). Onde a PMDF é silente, fica o valor do gov.br. A **acessibilidade** pode endurecer qualquer valor, nunca afrouxar.

Na prática, o tema é o mecanismo previsto pelo próprio gov.br v4 (“temas personalizam cor e estado”): os componentes nunca leem a cromia da PMDF diretamente, só os papéis. Trocar o tema troca o visual sem reescrever componentes.

## Matriz de conformidade

| Fundamento (gov.br v4) | Papel e regra que vêm do gov.br | Valor no painel | Origem do valor | Conferência |
| --- | --- | --- | --- | --- |
| Cor | Funções Primeiro Plano, Fundo, Borda e Estado; conceitos “principal” e “contraste”; Modo Contraste nas áreas escuras | Cromia da PMDF (azul `#071D49`, amarelo `#FFCD05`, vermelho `#EF3B39`, verde `#009966` e tintas) | PMDF (RIV 1.7) | teste de primitivos, 42 pares de contraste, Modo Contraste |
| Tipografia | Estilos tipográficos únicos (h1 a h6, parágrafo, rótulo, legenda, campo, código) | Família, escala e estilos compostos da PMDF; 16 px de texto também no celular | PMDF (RIV 1.15); acessibilidade | teste de estilos e de declarações de fonte |
| Espaçamento | Escalas `layout` (8 px) e `adjust` (4 px + 8n) | As do gov.br, mais o espaço mínimo de 2 px da PMDF | gov.br; PMDF | teste de margens, recuos e vãos |
| *Grid* | Pontos de quebra 576/992/1280/1600 px; margens e medianizes por tamanho de tela, com densidades | Largura útil de 1440 px; medianiz de 16 px no celular e de 24 px no computador | gov.br; PMDF | teste do *grid* e dos pontos de quebra |
| Elevação | Níveis 0 a 4 | Sombras discretas da PMDF (cartão, flutuante, gaveta, modal) | PMDF | teste dos níveis e das sombras |
| Superfície | Espessuras de borda, arredondadores, opacidades | Espessuras e opacidades do gov.br; “cantos retos” da PMDF (4, 6, 8 px) | gov.br; PMDF (ADR-0003 do PMDF DS) | teste de bordas, raios e opacidades |
| Movimento | Durações e atenuações dos estados; nada que dependa de movimento | 120/200/300 ms e atenuações da PMDF, sem efeito elástico; zero com movimento reduzido | PMDF; acessibilidade | teste de transições e do movimento reduzido |
| Estado | *Hover* por duas sobreposições, foco, pressionado por sombra, desabilitado, ativo, selecionado, visitado | Cores de *hover* e de foco da PMDF; opacidade 0,5; ativo azul sobre o branco | PMDF; acessibilidade | teste de estados e de contraste |
| Iconografia | Ícone acompanha texto; decorativo oculto; só-ícone com rótulo | Lucide em 16/20/24 px, traço 2 (1,75 em 16 px) | PMDF (ADR-0002 do PMDF DS) | teste de ícones |
| Ilustração | Propriedades da ilustração | Não se aplica: o painel não usa ilustrações | — | — |

## Cor

### Funções do gov.br com a cromia da PMDF

| Papel (gov.br v4) | Valor | Hexadecimal |
| --- | --- | --- |
| `--br-color-foreground-main-primary` (texto) | texto da PMDF | `#1C2230` |
| `--br-color-foreground-main-secondary` (texto secundário) | texto secundário | `#5B6472` |
| `--br-color-foreground-contrast-primary` | branco | `#FFFFFF` |
| `--br-color-foreground-contrast-secondary` | texto sobre azul | `#CED3DD` |
| `--br-color-background-main-primary` (cartões) | branco | `#FFFFFF` |
| `--br-color-background-main-secondary` (página, superfície rebaixada) | azul 05 | `#F3F5F8` |
| `--br-color-background-contrast-primary` (faixas, rodapé) | azul | `#071D49` |
| `--br-color-background-contrast-secondary` | azul escuro | `#050F2B` |
| `--br-color-border-primary` (divisória) | borda | `#DDE1E8` |
| `--br-color-border-secondary` (borda de campo, 3:1) | borda de campo | `#7C8AA0` |
| `--br-state-interactive-color-main` / `-contrast` | azul / branco | `#071D49` / `#FFFFFF` |
| `--br-state-error-color-default`, `-alert-`, `-success-` | vermelho *ink*, amarelo, verde | `#C62828`, `#FFCD05`, `#009966` |

### Papéis complementares da PMDF

Onde o gov.br não tem função própria, o tema define papéis com nome de função (nunca de cor), tirados do PMDF Design System:

| Papel no painel | Valor | Papel no PMDF Design System | Uso |
| --- | --- | --- | --- |
| `--pmdf-cor-titulo` | azul | `primary` | títulos e marcas de destaque |
| `--pmdf-cor-apoio` | azul de apoio | `accent-foreground` | sobretítulos, rótulos, legendas de tabela |
| `--pmdf-cor-terciaria` | azul 60 | — | marcas secundárias (4,4:1 sobre o branco: **não serve para texto pequeno**) |
| `--pmdf-superficie-destaque` | azul 10 | `accent` | trilhos de progresso, item ativo |
| `--pmdf-destaque` / `--pmdf-destaque-texto` | amarelo / azul | foco sobre azul | destaque sobre o azul: foco, título do rodapé, tecla de atalho |
| `--pmdf-numeral-fundo` | azul 80 | numeral da faixa | numeral das faixas e das etapas |
| `--pmdf-borda-destaque` | azul 20 | — | marcador neutro, borda tracejada do estado vazio |
| `--pmdf-borda-contraste` | branco a 15 % | `sidebar-border` | divisória sobre fundo escuro |

### Estado: erro, alerta, sucesso e informação

A função “Estado” do gov.br tem erro, alerta e sucesso; a PMDF acrescenta informação (o gov.br v4 manda usar a cor padrão do elemento). Cada estado tem três tons:

| Estado | Fundo suave | Traço (borda, ícone, marca; 3:1) | Texto (*ink*; 4,5:1) | Contraste do texto |
| --- | --- | --- | --- | --- |
| Erro | `#FDEBEB` | `#EF3B39` | `#C62828` | 4,9:1 |
| Alerta | `#FFFAE6` | `#FFCD05` | `#7A5A00` | 6,1:1 |
| Sucesso | `#E6F5F0` | `#009966` | `#016E4A` | 5,6:1 |
| Informação | `#E6E9EF` | `#071D49` | `#1F3460` | 10,0:1 |

O amarelo puro tem 1,5:1 sobre o branco: nunca é texto nem a única marca de um estado. No chip de atenção, o texto é azul sobre o amarelo (10,9:1).

### Gráficos

Paleta da PMDF (“Gráficos e mapas”), lida pelo [`graficos.js`](../assets/js/graficos.js) e pelas amostras das legendas, com os mesmos *tokens*:

| *Token* | Cor | Significado |
| --- | --- | --- |
| `--pmdf-grafico-1` | azul | medida, total |
| `--pmdf-grafico-2` | verde | meta atingida (concluído) |
| `--pmdf-grafico-3` | amarelo | atenção (sempre com contorno azul) |
| `--pmdf-grafico-4` | vermelho | crítico |
| `--pmdf-grafico-5` | azul 60 | referência |
| `--pmdf-grafico-6` | azul 20 | neutro |
| `--pmdf-grafico-sequencial-1` a `-6` | azul 10 → 20 → 40 → 60 → 80 → azul | intensidade (matriz de correlações) |

### Modo Contraste

O gov.br v4 trata áreas de fundo escuro com o **Modo Contraste**: o atributo `data-contrast="enabled"` faz o arquivo oficial [`govbr-ds-contraste.css`](../assets/vendor/govbr-ds-tokens-4.0.0-next.39/govbr-ds-contraste.css) (cópia sem alteração de `theme/light/contrast-mode.css`, carregada por último, como pede o guia) trocar os *tokens* principais pelos de contraste. Os componentes continuam usando os principais.

- **Onde**: nas 16 faixas de seção e no rodapé. O botão flutuante “voltar ao início” fica fora do rodapé, porque passa sobre fundos claros durante a rolagem.
- **Valores de contraste da PMDF**: texto branco; texto secundário `#CED3DD`; links brancos sublinhados; anel de foco amarelo; *hover* com véu branco de 10 % (o mesmo da navegação lateral da PMDF).
- **Complemento**: o Modo Contraste do gov.br não troca as bordas; o tema acrescenta a divisória translúcida (`--pmdf-borda-contraste`).
- **Cuidado técnico**: *tokens* de componente do gov.br declarados em `:root` (por exemplo, `--br-button-color-*`) são resolvidos na raiz e não acompanham o Modo Contraste; por isso, nas áreas de contraste, os componentes usam a variante de contraste do *token* de componente num bloco explícito ou os *tokens* de função no lugar ([`componentes.md`](componentes.md#modo-contraste-nos-componentes)).
- **Não confundir** com o alto contraste do eMAG (seções 4.2 e 4.3), que é uma escolha do usuário para a página inteira e continua pendente (ver [`acessibilidade.md`](acessibilidade.md)).

### Pares de contraste verificados

O teste calcula, a partir do tema, a razão de contraste (WCAG 2.x) de 30 pares de texto (mínimo 4,5:1) e 12 de elementos não textuais (mínimo 3:1). Alguns valores:

| Par | Razão |
| --- | --- |
| Texto sobre cartão | 15,9:1 |
| Texto secundário sobre a página | 5,5:1 |
| Branco sobre o azul das faixas | 16,4:1 |
| Texto secundário de contraste sobre o azul | 10,9:1 |
| Azul interativo sobre a página | 15,0:1 |
| Borda de campo sobre o branco | 3,5:1 |
| Anel de foco amarelo sobre o azul (inclusive dentro dos botões azuis) | 10,9:1 |
| Filete do item ativo (azul) sobre o branco | 16,4:1 |

## Tipografia

**Famílias**: Myriad Pro (texto) e Myriad Pro Condensed (títulos), do RIV 1.15, usadas quando instaladas; senão Source Sans 3 e PT Sans Narrow (SIL OFL), as substitutas indicadas pelo PMDF Design System. A Noto Sans do gov.br não é usada.

**Escala**: a da PMDF (11, 12, 13, 14, 15, 16, 18, 22, 24, 28 e 34 px). A escala do gov.br v4 (razão 1,125) não é usada: os títulos do gov.br (41 px no h1) e os pesos decrescentes (700 a 200) não cabem na identidade da PMDF, que só tem os pesos 400, 600 e 700.

**Estilos compostos**: cada texto do painel usa um estilo de [`configuracoes/_tipografia.scss`](../assets/scss/configuracoes/_tipografia.scss), aplicado pelo *mixin* `tipografia()`. O tema gera um *token* `--pmdf-estilo-<nome>` por estilo e dá esses valores aos estilos do gov.br:

| Estilo | Composição | Estilo do gov.br que recebe o valor | Uso |
| --- | --- | --- | --- |
| `titulo-pagina` | condensada, 28–34 px, 700, entrelinha 1,1 | `heading1` | título da página |
| `titulo-secao` | condensada, 22 px, 700, 1,1 | `heading2` | títulos de bloco |
| `titulo-cartao` | condensada, 18 px, 700, 1,2 | `heading3` | títulos de cartão e de gráfico |
| `identificador` | condensada, 24 px, 700, 1,1, tabular | — | nome do produto no cabeçalho |
| `faixa` | 16 px, 700, caixa-alta, 0,08 em | — | título da faixa de seção |
| `sobretitulo` | 12 px, 600, caixa-alta, 0,3 em | — | sobretítulos, títulos do rodapé |
| `rotulo-dado` | 12 px, 600, caixa-alta, 0,06 em | — | rótulos de indicador, cabeçalho de tabela |
| `chip` | 11 px, 700, entrelinha 22 px, caixa-alta, 0,04 em | — | chips de situação |
| `corpo` | 16 px, 400, 1,5 | `paragraph`, `input` | texto corrido, campos |
| `rotulo-campo` | 14 px, 600, entrelinha 20 px | `label` | rótulos dos filtros |
| `botao` / `rotulo` | 14 px, 600, 1,2 | — | botões; menu de seções e títulos dos minigráficos |
| `kpi` | 28 px, 700, 1,1, tabular | — | valor dos indicadores |
| `codigo` | monoespaçada, 13 px, 400, 1,5 | `code` | diagnóstico da leitura |
| `subtitulo-grande`, `subtitulo`, `subtitulo-pequeno` | 18, 16 e 15 px, 600, 1,25 | `heading4` a `heading6`, `legend` | reservados (sem uso direto) |
| `apoio`, `meta`, `meta-forte`, `numeral`, `numeral-pequeno`, `selo` | 14 e 13 px; numerais condensados; selo de 11 px | subtítulo do cabeçalho, barra institucional, dica | textos de apoio, numerais e selos da licença |

**Caixa-alta** só em faixa, sobretítulo, rótulo de dado e chip, sempre com o rastreio do estilo (regra da PMDF, conferida pelo teste).

**Base de 16 px também no celular.** O gov.br v4 usa 14 px até 991 px; a PMDF exige 16 px no celular (evita o *zoom* automático do iOS nos campos e melhora a leitura). Vale a orientação mais acessível.

**Desvios de tamanho**, todos para cima e justificados pela leitura em telas densas: rótulo de dado em 12 px (PMDF: 11 px) e rótulos dos gráficos em 13 px (PMDF: 12 px). O rótulo de campo passou de 14,2 px (valor da escala do gov.br que tinha ficado no tema) para os 14 px da escala da PMDF, e o botão, de 15 para 14 px, como no componente Botão da PMDF.

## Espaçamento

As escalas do gov.br: `--br-spacing-layout-1` a `-10` (8 a 80 px) e `--br-spacing-adjust-1` a `-5` (4, 12, 20, 28 e 36 px). São múltiplos de 4 px, compatíveis com a escala da PMDF. A PMDF acrescenta `--pmdf-espaco-minimo` (2 px), que o gov.br não tem. O teste recusa qualquer margem, recuo, vão ou posição com valor solto em px, rem ou em.

A **folga do botão flutuante** (`--pmdf-folga-flutuante`: os 44 px do botão “voltar ao início”, mais duas vezes a margem de 16 px) é reservada no fim do rodapé e descontada na rolagem até um elemento em foco (`scroll-padding-bottom`), para que o botão nunca cubra conteúdo (WCAG 2.4.11).

## *Grid*

| Tela | Pontos de quebra (gov.br) | Margem lateral | Medianiz entre colunas |
| --- | --- | --- | --- |
| Pequena, até 575 px | — | 16 px (`small-spacious`) | 16 px (`small-regular`) |
| Pequena, 576 a 991 px | `sm` | 24 px (`medium-compact`) | 16 px (`small-regular`) |
| Média, 992 a 1279 px | `md` | 40 px (`medium-spacious`) | 24 px (`medium-regular`) |
| Grande, a partir de 1280 px | `lg`, `xl` | 40 px (`large-regular`) | 24 px (`large-compact`) |

A largura útil máxima é a da PMDF (1440 px). A densidade segue a PMDF (medianiz de 16 px no celular e de 24 px no computador), escolhida entre as densidades que o próprio gov.br oferece (compacta, regular e espaçosa). Entre linhas, o ritmo vertical de 24 px da PMDF; dentro do corpo das seções, 32 px (`--br-spacing-layout-4`), porque a seção já é a moldura dos gráficos. A faixa quadriculada mantém o ponto de quebra da marca (640 px).

## Elevação

| Nível (gov.br) | Valor do gov.br | Valor no painel (PMDF) | Onde |
| --- | --- | --- | --- |
| 0 | sem sombra | sem sombra | superfícies planas; tudo no papel |
| 1 | `0 1px 1px` + `0 0 4px`, preto a 20 % | `0 1px 2px` azul a 6 % (cartão em repouso) | cartões, menu de seções fixo |
| 2 | `0 4px 4px` + `0 0 8px` | `0 4px 16px` azul a 14 % (flutuante) | botão “voltar ao início” |
| 3 | `0 8px 8px` + `0 0 12px` | `-8px 0 32px` azul a 20 % (gaveta) | sem uso |
| 4 | `0 12px 12px` + `0 0 16px` | `0 24px 64px` azul a 35 % (modal) | atalhos de teclado, só quando visíveis |

As camadas (`z-index`) são as da PMDF, porque o gov.br não as define: fixa (10), suspensa (20), gaveta (30), modal (40), aviso (50) e dica (60).

## Superfície

- **Espessuras de borda** do gov.br: `--br-surface-border-width-sm` (1 px), `-md` (2 px) e `-lg` (4 px). As marcas dos gráficos nas legendas usam o traço de 1,5 px do Chart.js, declarado como *token* do componente.
- **Arredondamento**: os “cantos retos” da PMDF (ADR-0003 do PMDF DS), ligados aos arredondadores do gov.br onde os valores coincidem: marca 4 px (`rounder-sm`), cartão 8 px (`rounder-md`), pílula (`rounder-full`); o raio de controle (6 px) é próprio da PMDF.
- **Opacidade**: só por *token* (`--br-surface-opacity-*` e a opacidade de desabilitado).

## Movimento

| *Token* (PMDF) | Valor | Papel do gov.br que recebe o valor |
| --- | --- | --- |
| `--pmdf-duracao-rapida` | 120 ms | entrada do *hover* e do foco |
| `--pmdf-duracao-base` | 200 ms | (menu, dica, aba; sem uso) |
| `--pmdf-duracao-lenta` | 300 ms | desenho dos gráficos |
| `--pmdf-atenuacao-padrao` | `cubic-bezier(0.2, 0, 0, 1)` | entrada do *hover* e do foco, inclusive o *hover* especial |
| `--pmdf-atenuacao-saida` | `cubic-bezier(0.4, 0, 1, 1)` | saída do *hover* e do foco |

A saída continua mais curta que a entrada (100 ms, do gov.br). As atenuações elásticas do gov.br (no foco e no *hover* especial) foram substituídas: a PMDF não admite salto nem mola. Com movimento reduzido no sistema, as durações viram zero e os gráficos não animam; a única animação contínua é o pulso do indicador “carregando”, que também some.

## Estado

| Estado (gov.br v4) | Regra do gov.br | Valor no painel | Origem |
| --- | --- | --- | --- |
| *Hover* | Sobreposição translúcida sobre o fundo; uma para o texto interativo e outra para o preenchimento interativo | véu azul de 10 % (≈ azul 10, o `accent` da PMDF) e véu branco de 10 % sobre o azul (≈ azul de apoio, o `primary-hover` da PMDF) | PMDF |
| Foco | Contorno afastado do elemento | 2 px contínuo, azul sobre claro e amarelo sobre azul, afastado 2 px; sem animação | PMDF |
| Pressionado | Sombra interna | `inset 1px 1px 8px` (valor do gov.br) | gov.br |
| Desabilitado | Opacidade e cursor “não permitido” | opacidade 0,5 (o gov.br usa 0,3) | PMDF, mais legível |
| Ativo | Filete de 4 px na cor ativa | azul sobre o branco; amarelo só sobre o azul | acessibilidade (1.4.11) |
| Selecionado, visitado, chamada para ação | Cores por tema | mapeados para azul (principal) e amarelo/branco (contraste); sem uso direto | PMDF |

- **Links de texto** (sem classe) recebem os estados do gov.br na base: *hover* com o véu e transição de 120 ms, sublinhado mais grosso e pressionado. Componentes (elementos com classe) definem os próprios estados com os *mixins* `estado-hover`, `estado-pressionado` e `estado-desabilitado`.
- **Botões preenchidos que flutuam** (“voltar ao início” e atalhos de teclado) usam o anel de foco **por dentro** (*mixin* `foco-interno`): amarelo sobre o próprio azul do controle, com 10,9:1 seja qual for o fundo atrás. Antes, o anel amarelo ficava por fora, sobre a página clara, com 1,5:1.
- **Item atual do menu**: o filete amarelo da navegação da PMDF existe sobre o azul da barra lateral; sobre o branco do menu do painel, ele tinha 1,5:1 e foi trocado pelo estado “Ativo” do gov.br em azul (16,4:1).

## Iconografia

- **Conjunto**: Lucide (licença ISC), decisão da PMDF (ADR-0002 do PMDF DS), no lugar do Font Awesome 6 do gov.br. Os ícones ficam numa folha de símbolos SVG no próprio HTML.
- **Tamanhos** da grade da PMDF: 16 px (no texto e no chip, traço 1,75), 20 px (botão e campo, inclusive a seta da seleção) e 24 px (mensagem), traço 2. O ícone do chip passou de 14 para 16 px e o de “Ver dados em tabela”, de 18 para 20 px.
- **Regras do gov.br**: ícone decorativo com `aria-hidden="true"`; ícone acompanha texto; controle só com ícone tem `aria-label` (conferido pelo teste).

## Tema

O painel oferece o tema claro e o modo de impressão (preto sobre branco, sem sombras). O tema escuro, opcional para sistemas administrativos segundo a PMDF, não é oferecido. Como os componentes usam só papéis semânticos, um tema escuro passa a ser um bloco de valores no tema, sem mudança nos componentes.

## Correspondência de nomes

| Painel | PMDF Design System | gov.br DS v4 |
| --- | --- | --- |
| `--pmdf-cor-titulo` | `primary` | — |
| `--br-state-interactive-color-main` | `primary`, `link` | o próprio |
| `--pmdf-superficie-destaque` | `accent` | — |
| `--pmdf-estado-<estado>-fundo`, `-traco`, `-texto` | `destructive-soft`/`-border`, `warning-soft`/`-ink`, `success-soft`/`-ink`, `info` | `--br-state-<estado>-color-*` |
| `--pmdf-grafico-1` a `-6` | `chart-1` a `chart-6` | — |
| `--pmdf-sombra-cartao`, `-flutuante`, `-gaveta`, `-modal` | `shadow-card`, `-popover`, `-drawer`, `-modal` | `--br-elevation-shadow-style-level1` a `4` |
| `--pmdf-camada-fixa` … `-dica` | `z-sticky` … `z-tooltip` | — |
| `--pmdf-duracao-*`, `--pmdf-atenuacao-*` | `duration-*`, `easing-*` | `--br-state-*-duration-*`, `--br-state-*-easing-*` |
| `--pmdf-estilo-<nome>` | `text-<nome>` | `--br-typography-font-style-*` |
| `--pmdf-raio-marca`, `-controle`, `-cartao`, `-pilula` | `radius-sm`, `-md`, `-lg`, `-pill` | `--br-surface-rounder-*` |

## Verificação

- [`tests/fundamentos.test.mjs`](../tests/fundamentos.test.mjs): primitivos fora dos componentes e do `graficos.js`; 42 pares de contraste; Modo Contraste (arquivo, posição e áreas marcadas, e valor da PMDF para todo *token* que o painel usa e o modo troca); estilos tipográficos (escala, pesos, caixa-alta, uso); espaçamento, bordas, raios, opacidades, camadas, sombras e transições só por *token*; níveis de elevação; movimento reduzido; estados; ícones.
- `npm run test:a11y`: axe-core sem violações nos três estados da página.
- Comparação visual com a versão 3.1.0 em seis estados da página, em componentes isolados e nos estados de foco, *hover* e pressionado. As diferenças encontradas são as intencionais descritas aqui e no [CHANGELOG](../CHANGELOG.md).

## Limitações

- O gov.br DS v4 está em pré-lançamento (*tokens* 4.0.0-next.39); as diretrizes de fundamentos do sítio da v4 são uma aplicação de página única, consultadas pelos documentos do monorrepositório e pelos próprios *tokens*.
- Os valores da PMDF vêm da versão de referência do PMDF Design System; a Myriad Pro não é distribuída.
- O *hover* dos componentes preenchidos é instantâneo (a sobreposição por imagem de fundo não tem transição); o dos links de texto tem a transição de 120 ms.
