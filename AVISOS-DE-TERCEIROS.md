# Avisos de terceiros

Este repositório é distribuído sob CC BY-NC-SA 4.0 (ver [`LICENSE`](LICENSE)), **exceto** pelos componentes abaixo, que mantêm suas próprias licenças. Os textos integrais das licenças acompanham cada componente.

| Componente | Versão | Onde está | Licença | Titular |
| --- | --- | --- | --- | --- |
| Chart.js | 4.4.1 | `assets/vendor/chart.js-4.4.1/` | MIT (`LICENSE.md`) | Chart.js Contributors |
| chartjs-chart-boxplot | 4.4.5 | `assets/vendor/chartjs-chart-boxplot-4.4.5/` | MIT (`LICENSE`) | datavisyn GmbH; Samuel Gratzl |
| Tokens do Padrão Digital de Governo (`@govbr-ds/tokens`): *tokens* globais, tema claro, componentes e Modo Contraste | 4.0.0-next.39 | `assets/vendor/govbr-ds-tokens-4.0.0-next.39/` (`govbr-ds-tokens.css` e `govbr-ds-contraste.css`) | MIT (`LICENSE`) | SERPRO |
| Source Sans 3 | — | `assets/fonts/source-sans-3/` | SIL Open Font License 1.1 (`OFL.txt`) | Adobe, nome de fonte reservado “Source” |
| PT Sans Narrow | — | `assets/fonts/pt-sans-narrow/` | SIL Open Font License 1.1 (`OFL.txt`) | ParaType Ltd. |
| Ícones Lucide (desenhos SVG incorporados) | 1.82.0 (referência) | `index.html` (`<svg>` inicial) e seta do campo de seleção (`assets/scss/ferramentas/_funcoes.scss`) | ISC; ícones derivados do Feather sob MIT (`assets/img/LICENCA-ICONES-LUCIDE.txt`) | Lucide Icons and Contributors; Cole Bemis |

## Serviço carregado durante o uso

| Serviço | Onde | Situação |
| --- | --- | --- |
| VLibras Widget (tradutor de Libras do Governo Federal) | Carregado de `https://vlibras.gov.br/app` por `assets/js/libras.js`, a cada página | Não é distribuído neste repositório: o navegador baixa o código do próprio serviço, que segue as regras do Governo Federal ([ADR-0015](docs/adr/0015-widget-vlibras.md)) |

## Elementos que não são de terceiros licenciados

| Elemento | Situação |
| --- | --- |
| Marca da Polícia Militar do Distrito Federal (`assets/img/pmdf-marca-vertical-*.png`) | Símbolo institucional, de uso regido pelo Regulamento de Identidade Visual (Portaria PMDF nº 1.299/2022). **Não é coberto por nenhuma licença deste repositório.** Ver [`docs/marca-e-direitos.md`](docs/marca-e-direitos.md) |
| Textos dos itens das escalas (`assets/js/instrumento.js`) | De autoria de Demo, Costa e Coura (2024) e de Nascimento (2014), reproduzidos para fins de pesquisa, com citação |
| Dados de demonstração (`dados/`) | Sintéticos, gerados por `ferramentas/gerar_dados_sinteticos.py`; sob a licença do repositório |

## Referências e configurações do gov.br DS

Os guias de boas práticas e as configurações de ferramentas do Padrão Digital de Governo (gov.br DS) usam as licenças CC0 1.0 Universal e MIT (SERPRO). Os arquivos `biome.json`, `.prettierrc.yml`, `.stylelintrc.json`, `.htmlvalidate.json`, `.browserslistrc`, `postcss.config.cjs`, `.markdownlint.yml`, `cspell.json`, `commitlint.config.mjs` e `lint-staged.config.mjs` foram adaptados das configurações do gov.br DS v4 (4.0.0-next.39 e `core` 4.0.0-next.11), sob a licença MIT.

## Ferramentas usadas apenas no desenvolvimento

Não são distribuídas com o painel. As de JavaScript são instaladas por `npm ci`, nas versões de `package-lock.json`, cada uma com a própria licença: Prettier, Sass, PostCSS, postcss-cli, autoprefixer, cssnano, stylelint, `stylelint-config-standard-scss`, html-validate, markdownlint-cli, cspell, commitlint, husky, lint-staged, npm-run-all2, acorn, Marked e Temml (MIT; os dois últimos convertem o Markdown e o TeX das páginas de documentação, cujo resultado é HTML e MathML sem código desses pacotes); Biome (MIT ou Apache 2.0, à escolha); Puppeteer (Apache 2.0); axe-core e `@axe-core/puppeteer` (MPL 2.0); o dicionário `@cspell/dict-pt-br` (GPL 3.0 ou posterior); e as configurações `@govbr-ds/markdownlint-config` e `@govbr-ds/commitlint-config` (MIT). Fora do npm: Node.js (testes), NumPy e SciPy (valores de referência), Poppler (`pdftocairo`, extração da marca) e Playwright (inspeção visual).
