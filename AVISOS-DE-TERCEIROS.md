# Avisos de terceiros

Este repositório é distribuído sob CC BY-NC-SA 4.0 (ver [`LICENSE`](LICENSE)), **exceto** pelos componentes abaixo, que mantêm suas próprias licenças. Os textos integrais das licenças acompanham cada componente.

| Componente | Versão | Onde está | Licença | Titular |
|---|---|---|---|---|
| Chart.js | 4.4.1 | `assets/vendor/chart.js-4.4.1/` | MIT (`LICENSE.md`) | Chart.js Contributors |
| chartjs-chart-boxplot | 4.4.5 | `assets/vendor/chartjs-chart-boxplot-4.4.5/` | MIT (`LICENSE`) | datavisyn GmbH; Samuel Gratzl |
| Tokens do Padrão Digital de Governo (`@govbr-ds/tokens`) | 4.0.0-next.39 | `assets/vendor/govbr-ds-tokens-4.0.0-next.39/` | MIT (`LICENSE`) | SERPRO |
| Source Sans 3 | — | `assets/fonts/source-sans-3/` | SIL Open Font License 1.1 (`OFL.txt`) | Adobe, nome de fonte reservado “Source” |
| PT Sans Narrow | — | `assets/fonts/pt-sans-narrow/` | SIL Open Font License 1.1 (`OFL.txt`) | ParaType Ltd. |
| Ícones Lucide (desenhos SVG incorporados em `index.html`) | 1.82.0 (referência) | `index.html` (`<svg>` inicial) | ISC; ícones derivados do Feather sob MIT (`assets/img/LICENCA-ICONES-LUCIDE.txt`) | Lucide Icons and Contributors; Cole Bemis |

## Elementos que não são de terceiros licenciados

| Elemento | Situação |
|---|---|
| Marca da Polícia Militar do Distrito Federal (`assets/img/pmdf-marca-vertical-*.png`) | Símbolo institucional, de uso regido pelo Regulamento de Identidade Visual (Portaria PMDF nº 1.299/2022). **Não é coberto por nenhuma licença deste repositório.** Ver [`docs/marca-e-direitos.md`](docs/marca-e-direitos.md) |
| Textos dos itens das escalas (`assets/js/instrumento.js`) | De autoria de Demo, Costa e Coura (2024) e de Nascimento (2014), reproduzidos para fins de pesquisa, com citação |
| Dados de demonstração (`dados/`) | Sintéticos, gerados por `ferramentas/gerar_dados_sinteticos.py`; sob a licença do repositório |

## Ferramentas usadas apenas no desenvolvimento

Não são distribuídas com o painel: Node.js (testes), NumPy e SciPy (valores de referência), Poppler (`pdftocairo`, extração da marca), html-validate e axe-core (validação), Playwright (inspeção visual).
