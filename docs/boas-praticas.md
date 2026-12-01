# Boas práticas de código: gov.br DS adaptado pela PMDF

Como o código do painel segue os **Guias e Boas Práticas** do Padrão Digital de Governo (gov.br DS) e o ferramental de qualidade da sua versão 4, com as orientações da PMDF aplicadas como camada de adaptação. As decisões estão registradas no [ADR-0002](adr/0002-precedencia-dos-padroes-visuais.md) (precedência), no [ADR-0006](adr/0006-ferramental-e-boas-praticas-do-govbr.md) (ferramental) e no [ADR-0008](adr/0008-componentes-do-govbr.md) (componentes).

Para conferir tudo de uma vez:

```bash
npm ci            # instala as ferramentas nas versões travadas em package-lock.json
npm run verificar # lint, compilação do CSS, testes e acessibilidade
```

## Fontes

| Fonte | Versão | O que dela se aplica |
| --- | --- | --- |
| gov.br DS, seção “Guias e Boas Práticas” (`gov.br/ds`) | 3.7.0 | Boas práticas de HTML, de CSS, acessibilidade no código HTML, codificação JavaScript e Sass, WAI-ARIA, navegadores suportados, construção de componentes |
| gov.br DS, “Fundamentos Visuais” e “Utilitários” (`gov.br/ds`) | 3.7.0 | Conferência dos fundamentos e dos utilitários CSS e JavaScript onde a v4 não orienta ([`fundamentos.md`](fundamentos.md#conferência-com-o-govbr-ds-370), [`utilitarios.md`](utilitarios.md)) |
| gov.br DS v4, monorrepositório (`govbr-ds`, projeto `design`) | 4.0.0-next.39 | Biome, Prettier, stylelint, markdownlint, cspell, commitlint, lint-staged, PostCSS, Sass, testes de acessibilidade com axe-core e pontos de quebra |
| gov.br DS v4, pacote `core` | 4.0.0-next.11 | Regras de cor do stylelint, presets do html-validate e lista de navegadores do autoprefixer |
| Manuais orientadores do gov.br (SECOM, 2020) | 1.0 | Diretrizes (linguagem, infográficos, tagueamento), SEO; Publicação e Migração não se aplicam (ver adiante) |
| eMAG — Modelo de Acessibilidade em Governo Eletrônico | 3.1 (2014) | Atalhos de teclado (recomendação 1.5 e seção 4.1), alternativa em texto, idioma, rótulos |
| Regulamento de Identidade Visual da PMDF (Portaria PMDF nº 1.299/2022) e PMDF Design System | 2022 · 1.1.0 | Marca, cromia, tipografia, raios, faixa quadriculada, faixa de seção e situações |

## Precedência aplicada

1. **Legislação e acessibilidade** — WCAG 2.2 AA, eMAG 3.1, Lei nº 13.146/2015 (art. 63) e LGPD.
2. **gov.br DS como sistema-base** — a v4 no que já publicou (*tokens*, fundamentos, diretrizes e *tokens* dos componentes, ferramental) e a v3 onde a v4 ainda não orienta (os guias de código acima existem só na v3).
3. **Orientações da PMDF como camada de adaptação** — marca e cromia (o RIV é norma da corporação), tipografia, raios, faixa quadriculada, faixa de seção e nomenclatura de situação, aplicadas pelo mecanismo de tema do gov.br (troca de valores dos *tokens*) e por componentes de marca próprios.

**Regra de conflito.** Em marca e identidade, vale a PMDF. Em estrutura, comportamento, acessibilidade e código, vale o gov.br. Quando os próprios guias do gov.br divergem entre si, vale a v4; quando o texto de um guia contradiz os exemplos do mesmo guia, vale o que o ferramental da v4 produz.

## Ferramental (espelho do gov.br DS v4)

| Ferramenta | Versão | Configuração | Comando | O que verifica |
| --- | --- | --- | --- | --- |
| Biome | 2.5.14 | [`biome.json`](../biome.json) | `npm run lint:biome` | Formatação e regras do JavaScript (configuração da v4 mais regras do guia v3 que têm equivalente) |
| Biome (*script* do Apps Script) | 2.5.14 | [`ferramentas/verificar-apps-script.mjs`](../ferramentas/verificar-apps-script.mjs) | `npm run lint:apps-script` | O mesmo, no arquivo `.gs` (copiado como `.cjs`, extensão que o Biome reconhece) |
| Prettier | 3.9.9 | [`.prettierrc.yml`](../.prettierrc.yml) | `npm run lint:markup` | Formatação de HTML, SCSS e YAML |
| stylelint + `stylelint-config-standard-scss` | 17.15.0 · 17.0.0 | [`.stylelintrc.json`](../.stylelintrc.json) | `npm run lint:styles` | Padrão de escrita do Sass, com as regras de cor do `core` v4 |
| html-validate | 11.23.0 | [`.htmlvalidate.json`](../.htmlvalidate.json) | `npm run lint:html` | HTML válido e acessível (*presets* `recommended`, `a11y` e `prettier`, como na v4) |
| markdownlint | 0.49.1 | [`.markdownlint.yml`](../.markdownlint.yml) | `npm run lint:md` | Documentação (`@govbr-ds/markdownlint-config` 5.1.0) |
| cspell | 10.3.3 | [`cspell.json`](../cspell.json) | `npm run lint:spell` | Ortografia em português e inglês; vocabulário próprio em [`cspell-wordlist.txt`](../cspell-wordlist.txt) |
| Sass | 1.105.0 | [`assets/scss/painel.scss`](../assets/scss/painel.scss) | `npm run build:css` | Compila os fontes SCSS |
| PostCSS, autoprefixer e cssnano | 8.5.26 · 10.5.4 · 8.0.5 | [`postcss.config.cjs`](../postcss.config.cjs), [`.browserslistrc`](../.browserslistrc) | `npm run build:css` | Prefixos de navegador e versão minificada (`painel.min.css`) |
| commitlint + husky + lint-staged | 21.2.3 · 9.1.7 · 17.5.1 | [`commitlint.config.mjs`](../commitlint.config.mjs), [`lint-staged.config.mjs`](../lint-staged.config.mjs), [`.husky/`](../.husky/pre-commit) | automático ao fazer *commit* | Mensagens no padrão do gov.br (`@govbr-ds/commitlint-config` 5.1.0) e verificação dos arquivos alterados |
| Puppeteer + `@axe-core/puppeteer` | 25.19.0 · 4.13.0 | [`tests/acessibilidade/axe.test.mjs`](../tests/acessibilidade/axe.test.mjs) | `npm run test:a11y` | Regras WCAG 2.0, 2.1 e 2.2 (A e AA) e boas práticas do axe-core, em três estados da página |
| `node:test` + acorn | Node 22 · 8.19.0 | [`tests/`](../tests/boas-praticas.test.mjs) | `npm test` | Lógica estatística; em [`boas-praticas.test.mjs`](../tests/boas-praticas.test.mjs), as regras desta página que dá para conferir por programa; em [`fundamentos.test.mjs`](../tests/fundamentos.test.mjs), os fundamentos visuais, inclusive o contraste dos pares de cor |

O gov.br DS v4 usa pnpm e Jest; aqui são usados npm e `node:test`, por serem nativos do Node e bastarem para um único pacote. As versões são as da v4, com uma exceção: o Puppeteer está em 25.19.0 (a v4 usa 25.6.0), para eliminar um alerta de segurança de gravidade alta numa dependência indireta (ver [`SECURITY.md`](../SECURITY.md)). A integração contínua ([`.github/workflows/ci.yml`](../.github/workflows/ci.yml)) roda o *lint*, confere se o CSS compilado está em dia com os fontes, executa os testes e a auditoria de acessibilidade.

## Boas práticas de HTML

| Regra do guia | Como o painel cumpre | Conferência |
| --- | --- | --- |
| `<!doctype html>` | Primeira linha do `index.html`, em minúsculas | teste `HTML: esqueleto` |
| `lang="pt-BR"` no `<html>` | Sim | teste e html-validate |
| `<head>` e `<body>` | Sim | html-validate |
| `<meta charset="UTF-8" />` | Sim | teste |
| *Viewport* com largura do dispositivo e escala 1:1 | `width=device-width, initial-scale=1.0` | teste |
| Modo de compatibilidade `X-UA-Compatible` `ie=edge` | Presente. Não tem efeito nos navegadores atuais; mantido por conformidade com o guia | teste |
| `<title>` | “Painel *People Analytics* · PMDF” | teste |
| Comentários de uma linha com espaço; de várias linhas sem indentação | Sim | revisão; Prettier preserva |
| Indentação de 2 espaços | Sim | Prettier e `.editorconfig` |
| Não indentar `<head>` e `<body>` em relação ao `<html>` | **Não seguido.** O texto do guia pede, mas os exemplos do próprio guia (e o Prettier configurado na v4) indentam. Vale o ferramental da v4 | Prettier |
| *Tags* e atributos em minúsculas | Sim | html-validate |
| Fechar *tags* que têm fechamento; não fechar as de fecho automático | Sim; elementos vazios no formato `<meta … />`, como nos exemplos do guia | html-validate (*preset* `prettier`) |
| Valores de atributo entre aspas duplas | Sim | Prettier |
| Atributos booleanos sem valor | `hidden`, `open` | html-validate |
| Sem `type` em `<script>` e `<link>` | Sim nos *scripts* e folhas de estilo. **Exceção justificada:** os ícones (`<link rel="icon">`) mantêm `type`, que informa o formato e evita baixar o SVG em navegador que não o aceita | teste `estilos e scripts em arquivos próprios` |
| Estilos e *scripts* em arquivos próprios | Nenhum `<style>`, `style="…"`, código em `<script>` ou `on…=` no HTML; a política de segurança (CSP) também proíbe | teste |

## Acessibilidade no código HTML (eMAG)

| Recomendação | Como o painel cumpre |
| --- | --- |
| HTML válido | html-validate sem erros, na integração contínua |
| HTML semântico e organização lógica | `header`, `nav`, `main`, `section`, `footer`, `figure` e `figcaption`, `details` e `summary`, tabelas com `caption` e `th scope` |
| Títulos hierárquicos, um único `h1` | `h1` com o título da página; `h2` por seção; `h3` nos cartões (teste automático do `h1` único) |
| Listas conforme a finalidade | Menu de seções em `ol` (ordem das seções); legendas e listas de situação em `ul` |
| Sem tabelas para diagramação | Tabelas só para dados, cada uma com legenda (`caption`) e cabeçalhos com `scope` |
| Idioma principal e mudanças de idioma | `lang="pt-BR"`; termos em inglês em `<i lang="en">` (também no texto gerado pelo *script*) |
| Alternativa em texto para imagens | `alt` na marca; `role="img"` com `aria-label` descritivo em cada gráfico (gerado a partir dos dados); tabela de dados em cada figura |
| Rótulos nos campos de formulário | `label for` em todos os filtros |
| Atalhos de teclado (rec. 1.5; seção 4.1) | “Ir para o conteúdo” (1), “Ir para o menu” (2) e “Ir para o rodapé” (4), com `accesskey`, visíveis ao receber o foco. O atalho 3 é da busca, que o painel não tem; a numeração do eMAG foi mantida para não confundir quem já usa os atalhos |
| Barra de acessibilidade com alto contraste (seções 4.2 e 4.3) | **Pendente** para a etapa de padrões. O Modo Contraste do gov.br v4, aplicado na versão 3.2.0 às áreas de fundo escuro (faixas e rodapé), não substitui a escolha de alto contraste do usuário para a página inteira, que exige 7:1 ([`fundamentos.md`](fundamentos.md#modo-contraste)) |
| Avaliação automática e manual | Automática: html-validate (*preset* `a11y`) e axe-core (`npm run test:a11y`). Manual: roteiro em [`acessibilidade.md`](acessibilidade.md) |

## Boas práticas de CSS

| Regra do guia | Como o painel cumpre |
| --- | --- |
| Pré-processador Sass, formato SCSS | Fontes em [`assets/scss/`](../assets/scss/painel.scss); o CSS compilado fica em `assets/css/` (ver [ADR-0006](adr/0006-ferramental-e-boas-praticas-do-govbr.md)) |
| Biblioteca de *mixins* utilitários | [`ferramentas/_mixins.scss`](../assets/scss/ferramentas/_mixins.scss) (`a-partir-de`, equivalente ao `from-breakpoint` da v4; `impressao`; `tipografia`; `estado-hover`, `estado-pressionado` e `estado-desabilitado`, que reproduzem os estados do núcleo da v4; `foco-interno`) e [`_funcoes.scss`](../assets/scss/ferramentas/_funcoes.scss) |
| *Reset* CSS (o gov.br usa um normalize.css customizado) | *Reset* mínimo próprio em [`base/_base.scss`](../assets/scss/base/_base.scss), no papel do *foundation* da v4: só o que o painel usa (caixa, margens, herança de fonte em formulários, foco). **Desvio parcial:** o normalize completo traria regras sem uso |
| Arquitetura Atomic Design | Camadas `atomos`, `moleculas`, `organismos` e `templates`, mais `configuracoes`, `ferramentas`, `tema`, `base` e `utilitarios` |
| Comentários de bloco e de linha | SassDoc (`///`) em funções, *mixins* e componentes; `//` para observações |
| *Media queries* no próprio arquivo, *mobile first* | Cada componente declara as próprias, só com `min-width`; nenhuma `max-width` (teste automático) |
| Linter | stylelint com a configuração da v4 |
| Arquivo principal só carrega módulos | [`painel.scss`](../assets/scss/painel.scss) só tem `@use` (teste automático) |
| Construa pensando em temas: sem valores fixos | Componentes usam só papéis semânticos: as funções `--br-*` do gov.br, os *tokens* de componente `--br-<componente>-*`, os papéis complementares `--pmdf-*` do tema (com nome de função, nunca de cor) e os próprios `--painel-*`. Cores literais só na cromia da PMDF e no tema; a cromia (`--pmdf-azul` etc.) só no tema; fontes, espaçamentos, bordas, raios, sombras, camadas e transições só por *token* (testes automáticos; ver [`fundamentos.md`](fundamentos.md)) |
| Minificação e *source maps* | `painel.min.css` gerado pelo cssnano (é o arquivo que a página carrega); sem *source maps*, como a v4 (`--no-source-map`) |

## Codificação Sass

| Regra do guia | Como o painel cumpre |
| --- | --- |
| stylelint (o guia v3 cita `stylelint-config-sass-guidelines`) | A v4 trocou por `stylelint-config-standard-scss`; vale a v4 |
| SassDoc com três barras, grupos 01 a 05 | [`.sassdocrc.yaml`](../.sassdocrc.yaml) com os mesmos grupos; `npm run docs:sass` gera a documentação em `sassdoc/` |
| Componente em blocos de *mixins* (`configs`, `tokens`, `default` e variações) em `_mixins.scss`, carregados por `_componente.scss` | Todo componente segue o modelo (teste automático confere os dois arquivos e o SassDoc) |
| Classe com prefixo por variável (`.#{$prefix}componente`) | `.#{$prefixo}componente`, com `$prefixo: "painel-"` |
| *Tokens* só quando há necessidade de mudar o valor | *Tokens* de componente para o que varia (cores por situação, tamanhos, alturas) |

## Codificação JavaScript

| Regra do guia | Como o painel cumpre |
| --- | --- |
| ES6 | `const` e `let`, *arrow functions*, classes, *template literals*, `for…of`, `Map`. As vírgulas finais em chamadas de função, que o formatador da v4 acrescenta, são sintaxe ES2017; por isso o teste aceita até ES2017 e recusa o que vier depois |
| Classe por componente, com `constructor(name, component)` | [`componentes.js`](../assets/js/componentes.js): `PainelStatus`, `PainelMenuSecoes`, `PainelAtualizacaoAutomatica`, `PainelFiltros`, `PainelPreferencia` (botões da barra de acessibilidade), `PainelRolagem` (sombra das rolagens internas) e `PainelDica` (dica do botão só com ícone). O prefixo `BR` é dos componentes do gov.br; o painel usa `Painel`. As partes comuns a todas as páginas ficam em [`pagina.js`](../assets/js/pagina.js), e as preferências de alto contraste e de movimento, em [`preferencias.js`](../assets/js/preferencias.js), carregado no `<head>` |
| `_setBehavior()` para ações e estados | Nos componentes que têm comportamento (menu e filtros) |
| Instanciação em laço sobre a página, guardando as referências | Função `iniciar()` de `componentes.js` |
| Métodos privados com `_` | `_setBehavior`, `_marcarVisivel`, `_mostrarLink`, `_avisar` |
| Regras do ESLint | A v4 usa Biome, com a mesma configuração aqui. Regras do guia v3 com equivalente no Biome foram ligadas: `noConsole` (exceto `warn` e `error`), `noAlert`, `noDebugger`, `noParameterAssign`, `useConst`, `useTemplate`, `useDefaultSwitchClause`, `noUselessElse` |
| Divergências entre v3 e v4 | `comma-dangle: never` e `object-curly-spacing: never` (v3) contra `trailingCommas: all` e `bracketSpacing: true` (v4): vale a v4. `sort-keys` (v3) não foi adotada: a v4 não a usa e ela reordenaria as configurações dos gráficos sem ganho de leitura |
| Complexidade | Aviso do Biome (`noExcessiveCognitiveComplexity`), como na v4: nenhuma função acima do limite. As treze funções que passavam (análise, leitura de CSV e de carimbo, beta incompleta, KPIs, tabelas, padrões dos gráficos) foram divididas em funções menores na 3.5.0, com os resultados conferidos bit a bit antes e depois (todos os recortes da demonstração, casos de borda e a grade da beta incompleta) e a interface conferida em 13 estados |
| JSDoc | Funções públicas documentadas; `npm run docs:js` gera a documentação em `jsdoc/` |
| Módulos | *Scripts* clássicos, sem `import`/`export`, para a página abrir direto do disco (`file://`), conforme o [ADR-0001](adr/0001-pagina-estatica-sem-compilacao.md) |

## Uso do WAI-ARIA

O painel usa HTML nativo sempre que existe (`button` para ações, `details` e `summary` para os blocos recolhíveis, `nav` e `main` para as regiões) e ARIA só onde falta semântica:

- `role="img"` e `aria-label` em cada `canvas`, com o texto gerado a partir dos dados;
- `role="status"` no indicador de conexão e nas mensagens; `role="alert"` nos erros;
- `role="region"` e `aria-label` nas áreas de rolagem das tabelas, focáveis pelo teclado (WCAG 2.1.1);
- `role="group"` nos cartões de indicador; `aria-current` no item do menu da seção visível;
- `aria-live="polite"` nas leituras automáticas; `aria-hidden="true"` em ícones decorativos e numerais repetidos.

## Navegadores suportados

O guia v3.7 lista Chrome 49+, Edge 14+, Firefox 67+ e Safari 11+, sem Internet Explorer. O painel precisa de navegadores mais novos, porque usa recursos que esses não têm:

| Recurso | Usado em | Chrome e Edge | Firefox | Safari |
| --- | --- | --- | --- | --- |
| Campos de classe (ES2022) | Chart.js 4.4.1 | 72 | 75 | 14.1 |
| Propriedades lógicas abreviadas (`padding-block`, `margin-inline`) | leiaute | 87 | 66 | 14.1 |
| `gap` em *flexbox* | leiaute | 84 | 63 | 14.1 |
| `conic-gradient()` | faixa quadriculada | 69 | 83 | 12.1 |
| `:focus-visible` | anel de foco | 86 | 85 | 15.4 |

**Suporte do painel: Chrome e Edge 87 ou mais recentes, Firefox 85 ou mais recente e Safari 15.4 ou mais recente (macOS, iOS e iPadOS).** Em navegador mais antigo, o painel mostra a mensagem de erro com diagnóstico. O autoprefixer usa a lista [`.browserslistrc`](../.browserslistrc): os critérios da v4 (`> 0.2% in BR`, `last 2 versions`, `not dead`, `not op_mini all`), sem os pisos antigos que o painel não alcança.

## Construção de componentes

| Regra do guia | Como o painel cumpre |
| --- | --- |
| Prefixo nos componentes (`br-` para os do gov.br DS) | `br-` é do gov.br e `pmdf-` é do PMDF Design System; os componentes do painel usam `painel-` (teste automático). A v4 ainda não publica o código dos componentes; os do painel seguem a diretriz da v4 e não há classe `br-` na página ([ADR-0008](adr/0008-componentes-do-govbr.md), teste automático) |
| Componentes personalizáveis por tema, pelos *tokens* do próprio componente | Cada componente com equivalente na v4 lê os *tokens* de componente oficiais (`--br-button-*`, `--br-message-*` …), não os de fundamento diretamente; os valores da PMDF ficam no tema; em áreas de contraste, a variante `-contrast-` vem num bloco explícito. Inventário, correspondências e desvios em [`componentes.md`](componentes.md) (teste automático) |
| Variações por classe (tipo, densidade, cor, estado) | `painel-botao primario`, `painel-mensagem alerta`, `painel-status ao-vivo`, `painel-grade colunas-3`. **O PMDF DS usa `data-variante`; vale a regra do gov.br**, porque é código, não marca |
| Comportamentos por atributo | `data-acao="atualizar"`, `data-acao="imprimir"`, `data-acao="limpar-filtros"`, `data-filtro="…"` |
| Ações só em `<button>` e `<a>` | Teste automático |
| Estrutura de pastas (`md`, `pug`, `js`, `scss`) | Pasta por componente com `_mixins.scss` e `_componente.scss`; comportamento em `componentes.js`; documentação em SassDoc e JSDoc, e inventário em [`componentes.md`](componentes.md). **Sem Pug nem página de documentação por componente:** o painel é uma página única, não uma biblioteca de componentes |

Elementos internos de um componente usam o nome do componente como prefixo (`painel-secao-faixa`, `painel-secao-corpo`), em *kebab-case*, como no PMDF Design System; a antiga notação BEM (`__` e `--`) foi abandonada porque o padrão de classes da v4 (stylelint) não a aceita.

## Migração da versão 2.x para a 3.x

Não se aplica: o painel nunca usou o gov.br DS 2.x.

## Manuais orientadores

| Manual | Aplicação |
| --- | --- |
| **Diretrizes** | Estrutura cabeçalho, miolo e rodapé, com rodapé completo. Linguagem cidadã, frases curtas e ordem direta nos quadros “Como ler”. Infográficos: alternativa em texto, contraste, pouco texto, cores e ícones coerentes com a mensagem. Tagueamento: palavra-chave no título e no `h1`, meta-descrição de até 155 caracteres (teste automático), descrição das imagens. Os itens permanentes de portal (agenda, acesso à informação, busca, menu hambúrguer, centrais de conteúdo, notícias) não se aplicam: o painel não é portal institucional |
| **SEO** | Conteúdo próprio; palavras-chave no título, no `h1` e no início do texto; subtítulos e listas; nomes de arquivo de imagem descritivos; texto alternativo; endereços curtos, em minúsculas, com hífen e sem acento (arquivos e âncoras `#sec-…`); nenhuma técnica de *black hat*. **Etiquetagem para *analytics* não é usada**, por privacidade: o painel não tem rastreadores nem *cookies* (LGPD) |
| **Publicação** | Trata do gerenciador de conteúdo (Plone) do portal gov.br; não se aplica. O tom de voz e a linguagem estão cobertos pelas Diretrizes |
| **Migração** | Trata da migração de portais para o Portal Institucional Padrão; não se aplica |

## Próximas etapas

- **Fundamentos visuais**: concluídos na versão 3.2.0 ([`fundamentos.md`](fundamentos.md)).
- **Componentes**: concluídos na versão 3.3.0 ([`componentes.md`](componentes.md)): diretriz e *tokens* de componente da v4, com os valores da PMDF. A troca pelo código oficial será avaliada quando a v4 publicar os componentes (critérios no [ADR-0008](adr/0008-componentes-do-govbr.md)).
- **Conferência com a 3.7.0**: fundamentos visuais e utilitários conferidos na versão 3.4.0 ([`fundamentos.md`](fundamentos.md#conferência-com-o-govbr-ds-370), [`utilitarios.md`](utilitarios.md)).
- **Padrões, *templates* e escrita**: concluídos na versão 3.5.0 ([`padroes.md`](padroes.md)): barra de acessibilidade com alto contraste (eMAG 4.2–4.3), controle para desligar as animações, página de recursos de acessibilidade, página de erro, estados sem dados, sombra das rolagens internas e conferência com o *template* de *dashboard*; o VLibras fica com o usuário, sem o *widget* na página ([ADR-0011](adr/0011-vlibras.md)).
- **Documentação da v4 elemento a elemento e páginas de documentação**: concluídas na versão 3.6.0 ([`conformidade-govbr-v4.md`](conformidade-govbr-v4.md), [ADR-0013](adr/0013-paginas-de-documentacao.md) e [ADR-0014](adr/0014-revisao-govbr-v4.md)).
- **Próximo passo recomendado**: teste com pessoas com deficiência e com leitores de tela (NVDA, JAWS, VoiceOver e TalkBack).
- **Dívida técnica**: resolvida na 3.5.0 (nenhuma função acima do limite de complexidade do Biome).
