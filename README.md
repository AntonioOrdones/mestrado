# Painel *People Analytics* — PMDF

**Práticas de gestão de pessoas e identidade organizacional na Polícia Militar do Distrito Federal.**

Painel interativo que lê as respostas de uma pesquisa e calcula, na hora, as notas de quatro práticas de gestão de pessoas e da identidade organizacional, com explicações para gestores não especialistas. É o Produto Técnico-Tecnológico da pesquisa de Mestrado Profissional em Administração Pública da Universidade de Brasília (PGAP/UnB).

[![Licença: CC BY-NC-SA 4.0](https://img.shields.io/badge/licen%C3%A7a-CC%20BY--NC--SA%204.0-lightgrey.svg)](LICENSE)
![Versão 3.10.0](https://img.shields.io/badge/vers%C3%A3o-3.10.0-071d49.svg)
[![WCAG 2.2 AA](https://img.shields.io/badge/acessibilidade-WCAG%202.2%20AA-009966.svg)](docs/acessibilidade.md)
[![Verificações](https://github.com/AntonioOrdones/mestrado/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/AntonioOrdones/mestrado/actions/workflows/ci.yml)
[![Publicação](https://github.com/AntonioOrdones/mestrado/actions/workflows/pages.yml/badge.svg?branch=main)](https://github.com/AntonioOrdones/mestrado/actions/workflows/pages.yml)

[**Abrir o painel**](https://antonioordones.github.io/mestrado/) · [Demonstração com dados sintéticos](https://antonioordones.github.io/mestrado/?demo=1) · [Versão 3.10.0](https://github.com/AntonioOrdones/mestrado/releases/tag/v3.10.0)

## Resultados da dissertação

Em **23/12/2026 às 15h40**, 255 participantes haviam consentido e suas respostas já estavam no painel. O recorte da pesquisa é fixo. O painel ao vivo pode mudar à medida que novas respostas são liberadas.

| Dimensão | Média de 1 a 5 | Participantes com escore |
| --- | ---: | ---: |
| Identidade Organizacional | 3,96 | 255 |
| Treinamento, Desenvolvimento e Educação | 3,68 | 255 |
| Relacionamento | 3,13 | 255 |
| Condições de Trabalho | 2,99 | 255 |
| Avaliação de Competências e Desempenho | 2,80 | 254 |

A regressão com 240 participantes explicou **18,8%** da variância da identidade. Treinamento, Desenvolvimento e Educação foi a única prática com associação própria significativa tanto na regressão quanto no modelo estrutural de quatro práticas. Os modelos latentes usaram 241 participantes. A coleta transversal por conveniência permite estudar associações, sem estabelecer causalidade.

**Para conhecer o produto**, consulte o [dossiê de entrega](ENTREGA-ACADEMICA.md), as [16 seções do painel](docs/secoes-analiticas.md) e as [recomendações de gestão](docs/recomendacoes.md). Na seção 14 do painel, abra a tabela para acompanhar os indicadores de cada ação.

**Para examinar a pesquisa**, consulte o [guia da dissertação](docs/dissertacao.md), os [resultados por tabela](analises/RESULTADOS-FINAIS.md), a [memória de cálculo](analises/MEMORIA-FINAL.md), a [conferência numérica](analises/conferencia/README.md) e a [declaração de uso de IA](docs/uso-de-ia.md).

---

## Sumário

- [O que o painel mostra](#o-que-o-painel-mostra)
- [Ver a demonstração](#ver-a-demonstração)
- [Como funciona](#como-funciona)
- [Executar no seu computador](#executar-no-seu-computador)
- [Usar com dados reais](#usar-com-dados-reais)
- [Publicar no GitHub Pages](#publicar-no-github-pages)
- [Estrutura do repositório](#estrutura-do-repositório)
- [Método em resumo](#método-em-resumo)
- [Privacidade, ética e LGPD](#privacidade-ética-e-lgpd)
- [Acessibilidade](#acessibilidade)
- [Identidade visual e padrões](#identidade-visual-e-padrões)
- [Reprodutibilidade e testes](#reprodutibilidade-e-testes)
- [Integridade e uso de IA](#integridade-e-uso-de-ia)
- [Entrega acadêmica](#entrega-acadêmica)
- [Como citar](#como-citar)
- [Licença](#licença)
- [Registros éticos e rastreabilidade](#registros-éticos-e-rastreabilidade)
- [Créditos e contato](#créditos-e-contato)

## O que o painel mostra

Dezesseis seções, cada uma com um quadro **“Como ler”** escrito para quem não é da área e que continua válido à medida que os dados mudam:

| Nº | Seção | O que responde |
| --- | --- | --- |
| 01 | Resumo | Quantas respostas chegaram, qual tema vai melhor e qual vai pior |
| 02 | Clima geral | Quanto das respostas é de concordância (termômetro e distribuição de 1 a 5) |
| 03 | Evolução da coleta | Ritmo da coleta e estabilidade das médias |
| 04 | Notas por tema | Nota de 1 a 5 e situação (meta atingida, atenção, crítico) de cada tema |
| 05 | Distribuição das notas | Se as opiniões são parecidas ou divididas (*box plot*) |
| 06 | Notas por pergunta | Qual pergunta puxa a nota de um tema para baixo |
| 07 | Concordância e discordância | Tamanho do grupo insatisfeito em cada tema |
| 08 | Os 5 temas em uma só imagem | Equilíbrio entre os temas (radar) |
| 09 | Quem respondeu | Perfil das pessoas que responderam |
| 10 | Qualidade dos dados | Quantas linhas viram respostas válidas (funil) |
| 11 | Relações entre os temas | Correlações e sua significância |
| 12 | Incerteza e sobreposição | Intervalos de confiança (*forest plot*) e sobreposição de situações críticas (Venn) |
| 13 | Prioridades | Matriz nota × ligação com a identidade |
| 14 | Recomendações de gestão | Prazos sugeridos e indicadores de acompanhamento para cada eixo |
| 15 | Próximas etapas | Ondas de coleta T1, T2 e T3 |
| 16 | Método | Instrumentos, confiabilidade, amostra, ética e anonimato |

Filtros por faixa etária, gênero, escolaridade e tempo na instituição recalculam tudo. Nenhum número fica gravado no código: o painel lê a planilha ao abrir e a cada cinco minutos.

## Ver a demonstração

**Demonstração com dados sintéticos:** o repositório inclui uma base gerada por computador, sem respostas de participantes, para que a aplicação possa ser avaliada independentemente da fonte configurada:

- abra `index.html?demo=1` no navegador (funciona até direto do disco, sem servidor); ou
- depois de publicar no GitHub Pages, acesse <https://antonioordones.github.io/mestrado/?demo=1>.

A versão principal usa a fonte pública identificada em `assets/js/config.js`; o parâmetro `?demo=1` seleciona exclusivamente a base sintética para apresentação e testes.

## Como funciona

```text
Google Forms ──► planilha PRIVADA de respostas (com e-mail; nunca é publicada)
                      │
                      │  ferramentas/apps-script/publicar-planilha-publica.gs
                      │  (minimização, sem data e sem texto livre, lotes, k-anonimato)
                      ▼
               planilha PÚBLICA (abas "respostas", "coleta" e "evolucao")
                      │
                      │  leitura ao vivo pelo endpoint gviz do Google (JSONP)
                      ▼
               index.html (página estática) ──► cálculos e gráficos no navegador
```

- **Página estática, sem etapa de compilação para executar**: HTML5, CSS e JavaScript (ES6). Os estilos são escritos em Sass, e o CSS compilado acompanha o repositório; a página abre direto do disco, no GitHub Pages ou em qualquer servidor da intranet.
- **Boas práticas do gov.br DS**: código no padrão dos guias do Padrão Digital de Governo, conferido pelo mesmo ferramental da versão 4 (Biome, Prettier, stylelint, html-validate, markdownlint, cspell e axe-core). Ver [`docs/boas-praticas.md`](docs/boas-praticas.md).
- **Fundamentos visuais do gov.br DS v4 com os valores da PMDF**: componentes só com *tokens* semânticos, Modo Contraste nas áreas escuras, estilos tipográficos, estados, elevação e movimento do gov.br com os valores da PMDF. Ver [`docs/fundamentos.md`](docs/fundamentos.md).
- **Componentes no padrão do gov.br DS v4**: botão, mensagem, *tag*, cabeçalho, barra institucional, rodapé, atalhos, cartão, rótulo de campo e dica dos gráficos seguem as diretrizes da v4 e leem os *tokens* de componente oficiais, com os valores dos componentes da PMDF. Ver [`docs/componentes.md`](docs/componentes.md).
- **Conferido com o gov.br DS 3.7.0**: fundamentos visuais e utilitários conferidos regra a regra; a leitura ao vivo pode ser pausada (WCAG 2.2.2), nenhuma animação se repete por 5 s ou mais e nenhuma informação depende do mouse. Ver [`docs/fundamentos.md`](docs/fundamentos.md#conferência-com-o-govbr-ds-370) e [`docs/utilitarios.md`](docs/utilitarios.md).
- **Barra de acessibilidade do eMAG**: em todas as páginas, *link* para a [página de recursos de acessibilidade](acessibilidade.html) e botões de **alto contraste** (fundo preto, texto branco, *links* amarelos, 7:1) e **sem animações**; a escolha fica no endereço, sem nada gravado no navegador. Ver [ADR-0010](docs/adr/0010-barra-de-acessibilidade-alto-contraste-e-movimento.md).
- **Padrões e *templates* do gov.br**: página de erro, trilha nas páginas auxiliares, estados sem dados que dizem o motivo, fonte dos dados em cada gráfico, sombra nas rolagens internas e conferência com o *template* de *dashboard*. Ver [`docs/padroes.md`](docs/padroes.md).
- **Páginas de documentação**: Metodologia, Privacidade e ética, Integridade e uso de IA e Licença são páginas do painel, com a mesma barra, trilha e rodapé, geradas dos arquivos Markdown (fórmulas em MathML, tabelas acessíveis e o texto integral da licença); o rodapé não abre nem baixa arquivos. Ver [ADR-0013](docs/adr/0013-paginas-de-documentacao.md).
- **Revisão com o gov.br DS v4**: cada componente, padrão e fundamento da documentação da v4 conferido elemento a elemento (obrigatórios, condicionais e opcionais), à luz do PMDF DS: botão Página Inicial na trilha, atalhos em grupo com véu, prateleira do rodapé em lista. Ver [`docs/conformidade-govbr-v4.md`](docs/conformidade-govbr-v4.md).
- **Módulos testáveis** (`assets/js/`): os mesmos arquivos rodam no navegador e no Node.js, onde são conferidos contra NumPy e SciPy.
- **Dependências no próprio repositório**: Chart.js, fontes e *tokens* do gov.br DS, com versões fixas. O único código externo é o *widget* do VLibras, carregado de `vlibras.gov.br` e de seu CDN oficial ([ADR-0015](docs/adr/0015-widget-vlibras.md)).
- **Sem *cookies*, sem rastreamento e sem armazenamento local no código do painel.** A comunicação externa é a leitura da planilha pública e o tradutor de Libras.
- **Atualização a cada resposta**: o *script* de publicação roda a cada envio do formulário, lê as colunas pelo título das perguntas e nunca lê e-mail, unidade, posto ou graduação nem natureza da atividade; o painel relê a planilha pública a cada 5 minutos ([ADR-0016](docs/adr/0016-publicacao-a-cada-envio.md)).
- **Tela limpa**: os blocos “Como ler” e “Ver dados em tabela” começam recolhidos (os gráficos ficam à vista), e o texto ocupa a largura da tela, acompanhando o tamanho da janela.
- **Libras**: *widget* do VLibras em todas as páginas.

Decisões de arquitetura registradas em [`docs/adr/`](docs/adr/README.md).

## Executar no seu computador

Requisitos: Chrome ou Edge 87+, Firefox 85+ ou Safari 15.4+ ([por quê](docs/boas-praticas.md#navegadores-suportados)). Para desenvolver, [Node.js](https://nodejs.org/) 22.12 ou superior.

```bash
git clone https://github.com/AntonioOrdones/mestrado.git
cd mestrado

# Opção 1: abrir direto (modo demonstração)
#   abra o arquivo index.html no navegador e acrescente ?demo=1 ao endereço

# Opção 2: servidor local (recomendado)
python3 -m http.server 8000
#   acesse http://localhost:8000/?demo=1

# Desenvolvimento: instala as ferramentas nas versões travadas e confere tudo
npm ci
npm run verificar      # lint, compilação do CSS, páginas em dia, testes e acessibilidade
npm run build:css      # depois de mudar os estilos em assets/scss/
npm run paginas        # depois de mudar docs/*.md, o LICENSE ou as partes comuns do index.html
```

## Usar com dados reais

Resumo (passo a passo completo em [`docs/configurar-planilha.md`](docs/configurar-planilha.md)):

1. Deixe a planilha de respostas do formulário **restrita** e **sem publicação na Web** (Arquivo > Compartilhar > Publicar na Web > Interromper publicação).
2. Nela, em **Extensões > Apps Script**, cole o *script* [`ferramentas/apps-script/publicar-planilha-publica.gs`](ferramentas/apps-script/publicar-planilha-publica.gs) e execute `configurarPublicacao()` uma vez: ele cria e compartilha a planilha pública anonimizada, publica e passa a atualizá-la a cada envio do formulário (e a cada hora).
3. Em uma **nova instalação** do painel, registre em [`assets/js/config.js`](assets/js/config.js) o identificador criado pelo script. Neste repositório, a fonte pública e o efetivo histórico de referência já estão informados. O painel relê a fonte a cada 5 minutos.

> **Nunca aponte o painel para a planilha do formulário, nem a publique na Web.** Ela tem o e-mail dos participantes, o carimbo de data e hora, a Unidade Policial Militar (texto livre) e o posto ou graduação. O painel pede ao Google só as colunas que usa, mas isso não protege uma planilha compartilhada ou publicada: qualquer pessoa com o endereço poderia baixá-la inteira.

## Publicar no GitHub Pages

Passo a passo em [`docs/publicar-no-github.md`](docs/publicar-no-github.md). O fluxo [`.github/workflows/pages.yml`](.github/workflows/pages.yml) publica o site a cada envio para a ramificação `main`, e [`.github/workflows/ci.yml`](.github/workflows/ci.yml) roda o *lint*, confere o CSS compilado, executa os testes e a auditoria de acessibilidade.

## Estrutura do repositório

```text
.
├── index.html                  página do painel (16 seções)
├── metodologia.html · privacidade-e-etica.html · uso-de-ia.html · licenca.html
│                               páginas da documentação, geradas de docs/*.md (npm run paginas)
├── acessibilidade.html         página de recursos de acessibilidade (eMAG 3.1, seção 4.5)
├── 404.html                    página de erro (template Erro do gov.br DS)
├── assets/
│   ├── scss/                   fontes Sass (Atomic Design): configuracoes · ferramentas · tema
│   │                           base · templates · atomos · moleculas · organismos · utilitarios
│   ├── css/                    painel.css e painel.min.css, compilados (npm run build:css)
│   ├── js/                     config · instrumento · estatistica · dados · analise
│   │                           formato · graficos · componentes · interface · app
│   ├── fonts/                  Source Sans 3 e PT Sans Narrow (OFL), hospedadas aqui
│   ├── img/                    marca oficial da PMDF (extraída do RIV) e ícones do site
│   └── vendor/                 Chart.js 4.4.1, chartjs-chart-boxplot 4.4.5, tokens e Modo Contraste
│                               do gov.br DS 4.0.0-next.39
├── dados/                      dados sintéticos de demonstração e modelo de colunas
├── analises/                   resultados pós-defesa, memória de cálculo e conferência em Python
│                               com resultados agregados, além do histórico em R
├── ferramentas/
│   ├── apps-script/            publicação da planilha pública anonimizada (Google Apps Script)
│   ├── gerar_dados_sinteticos.py
│   ├── gerar_referencias.py    valores de referência dos testes (NumPy/SciPy)
│   ├── extrair_marca_riv.py    extração da marca oficial a partir do RIV
│   ├── verificar-apps-script.mjs   lint do script do Apps Script com o Biome
│   ├── gerar-paginas.mjs       páginas da documentação a partir do Markdown e partes comuns
│   └── atualizar_tokens_govbr.sh
├── tests/                      testes automáticos (node:test) e de acessibilidade (axe-core)
├── docs/                       metodologia, dados, configuração, privacidade, acessibilidade,
│                               design system, fundamentos visuais, componentes, conformidade
│                               com o gov.br DS v4, padrões e templates, boas práticas, marca,
│                               licença, uso de IA, publicação e ADRs
├── .github/                    integração contínua, GitHub Pages e modelos de contribuição
├── biome.json · .prettierrc.yml · .stylelintrc.json · .htmlvalidate.json · cspell.json
│   .markdownlint.yml · postcss.config.cjs · .browserslistrc · commitlint e lint-staged
├── CITATION.cff · CHANGELOG.md · ENTREGA-ACADEMICA.md · CONTRIBUTING.md
│   CODE_OF_CONDUCT.md · SECURITY.md
└── AVISOS-DE-TERCEIROS.md · LICENSE
```

## Método em resumo

Detalhes, fórmulas e referências em [`docs/metodologia.md`](docs/metodologia.md).

- **Instrumentos**. O formulário adapta 19 itens de práticas de gestão de pessoas em quatro dimensões (*public* HRMPS, Demo, Costa e Coura, 2024) e seis de Identidade Organizacional (EIO, Nascimento, 2014). A escala de 1 a 5 tem a mesma direção para os 25 itens, inclusive EIO1. Os escores traduzem a presença e a adequação percebidas das práticas e o vínculo com a organização.
- **Nota**: média dos itens respondidos por pessoa; nota do tema = média das pessoas.
- **Faixas de leitura**: meta atingida a partir de 3,50; atenção de 2,50 a 3,49; crítico abaixo de 2,50 (configuráveis).
- **Confiabilidade**: α de Cronbach (1951), exibido com 10 ou mais respostas completas; mínimo de referência 0,70 (Nunnally, 1978).
- **Relações**: correlação de Pearson com exclusão par a par, teste t bicaudal e intervalo de 95 % pela transformação z de Fisher.
- **Distribuição**: quantis do tipo 7 (Hyndman; Fan, 1996) e hastes de Tukey (1977).
- **População de referência**: 11.075 policiais militares (1.242 oficiais e 9.833 praças), segundo o [portal da PMDF](https://portal.pm.df.gov.br/perguntas-frequentes-da-pmdf/), com dados do Almanaque consultado em 10/11/2026 (PMDF, 2026; acesso em 03/12/2026). O efetivo caracteriza a população e não entra na análise de poder.
- **Amostra**: análise de poder estatístico (Cohen, 1988, 1992) para o teste F global da regressão linear múltipla, com a distribuição F não central (Faul et al., 2007, 2009). Com 4 preditores (as práticas da *public* HRMPS), f² = 0,10, α = 0,05 e poder de 0,95, o mínimo é de 191 respostas (poder obtido de 95,05 %); a meta operacional é de 200 questionários válidos. A suficiência para a modelagem de equações estruturais depende ainda do modelo e dos instrumentos (Wolf et al., 2013). O painel recalcula o mínimo com os parâmetros de `amostra` em `config.js`.
- **Prioridades**: matriz inspirada na análise importância-desempenho (Martilla; James, 1977), com a correlação com a identidade no lugar da importância.

## Privacidade, ética e LGPD

Análise completa em [`docs/privacidade-e-etica.md`](docs/privacidade-e-etica.md) e na decisão de arquitetura [`ADR-0004`](docs/adr/0004-protecao-do-anonimato.md).

A proteção acontece em duas camadas:

1. **Na publicação dos dados** (o que de fato protege, porque a planilha pública fica acessível a quem tiver o identificador): o *script* publica só as colunas usadas, sem e-mail, sem data, sem texto livre e em ordem embaralhada; libera as respostas em lotes de 5; e aplica **k-anonimato** (k = 5) às características de perfil, apagando os valores mais raros até que toda combinação reúna ao menos 5 pessoas.
2. **Na tela**: recortes com menos de 5 respostas não são exibidos; gráficos que mostram pessoas uma a uma (dispersão, extremos do *box plot*, Venn, evolução) exigem ao menos 10; e a evolução das médias é calculada em blocos de 5, nunca resposta a resposta.

## Acessibilidade

Meta: WCAG 2.2 nível AA, eMAG 3.1 e Lei Brasileira de Inclusão (Lei nº 13.146/2015, art. 63). Todo gráfico tem descrição textual e tabela de dados; a situação de cada tema aparece em texto, não só em cor; navegação completa por teclado; barra de acessibilidade com alto contraste e controle de animações (além de `prefers-reduced-motion`); página de recursos de acessibilidade; versão para impressão; atalhos de teclado do eMAG (1 conteúdo, 2 menu, 4 rodapé). A auditoria automática com axe-core (`npm run test:a11y`) não encontra violações. Detalhes e limites em [`docs/acessibilidade.md`](docs/acessibilidade.md).

## Identidade visual e padrões

Ordem de precedência: (1) exigências legais e de acessibilidade; (2) Padrão Digital de Governo como sistema-base — gov.br DS **v4** e, onde ela ainda não orienta, **v3**; (3) orientações da PMDF como camada de adaptação — Regulamento de Identidade Visual (Portaria PMDF nº 1.299/2022) e PMDF Design System para marca, cromia, tipografia, raios e elementos de identidade. Em marca, vale a PMDF; em estrutura, comportamento, acessibilidade e código, vale o gov.br; nos fundamentos visuais e nos componentes, o gov.br define os papéis e a PMDF dá os valores. Desvios e justificativas em [`docs/design-system.md`](docs/design-system.md), [`docs/fundamentos.md`](docs/fundamentos.md), [`docs/componentes.md`](docs/componentes.md) e [`docs/boas-praticas.md`](docs/boas-praticas.md); uso da marca em [`docs/marca-e-direitos.md`](docs/marca-e-direitos.md).

## Reprodutibilidade e testes

- **Testes**: `npm test` (equivale a `node --test tests/*.test.mjs`) confere estatística, leitura da planilha, análise completa, formatação, integridade do HTML, o *script* de publicação, as regras de boas práticas do gov.br DS que dá para verificar por programa, os fundamentos visuais (inclusive o contraste de 42 pares de cor, calculado a partir do tema) e os componentes (*tokens* de componente oficiais, valores da PMDF no tema e inventário). `npm run test:a11y` audita as sete páginas com axe-core, o painel em quatro estados (inclusive a leitura ao vivo com a atualização automática pausada) e as demais nos dois temas. `npm run paginas:verificar` confere se as páginas da documentação estão em dia com o Markdown.
- **Referências independentes**: `python3 ferramentas/gerar_referencias.py` recalcula com NumPy e SciPy os valores esperados (`tests/referencias.json`). As médias, os desvios, os quartis, o α, as correlações, os valores-p e os intervalos coincidem com tolerância entre 10⁻¹² e 10⁻⁹.
- **Dados sintéticos**: `python3 ferramentas/gerar_dados_sinteticos.py` regera `dados/` com semente fixa (2026).
- **Análises da dissertação**. A [conferência das Tabelas 9 a 19](analises/conferencia/README.md) compara 676 valores com as saídas agregadas. O [guia de análises](analises/README.md) distingue os 255 participantes do corte final dos recortes históricos de 80 e 179 respostas. Os microdados privados ficam fora do repositório.
- **Versões fixas**: bibliotecas de terceiros copiadas para `assets/vendor/` com a versão no nome da pasta; nada é baixado de CDN.
- **Ferramentas com versões travadas**: `npm ci` instala exatamente as versões de `package-lock.json`; `npm run lint` roda Prettier, Biome, stylelint, html-validate, markdownlint e cspell. A integração contínua repete tudo a cada envio e confere se o CSS compilado corresponde aos fontes Sass.

## Integridade e uso de IA

A [declaração de integridade e uso de IA](docs/uso-de-ia.md) registra as ferramentas, o papel de cada uma, os cuidados com os dados e os limites da conferência. O Capítulo 7 da dissertação descreve o uso dessas ferramentas na pesquisa.

## Entrega acadêmica

Este repositório documenta o **Produto Técnico-Tecnológico** desenvolvido no Mestrado Profissional em Administração Pública (PGAP/UnB). O [dossiê de entrega à PMDF e à banca](ENTREGA-ACADEMICA.md) reúne identificação do produto, autoria, orientação, funcionamento, acesso, evidências de validação, fonte de referência populacional, citação, salvaguardas de dados e registros éticos.

**Demonstração com dados sintéticos:** <https://antonioordones.github.io/mestrado/?demo=1>. A demonstração não representa resultados reais da PMDF. A operação com dados reais utiliza as salvaguardas descritas em `docs/privacidade-e-etica.md` e se vincula aos instrumentos oficiais de pesquisa.

## Como citar

### ABNT (NBR 6023:2018)

> ORDONES NETO, Antonio. **Painel People Analytics PMDF**: práticas de gestão de pessoas e identidade organizacional. Versão 3.10.0. Brasília: Universidade de Brasília, 2026. Produto técnico-tecnológico (Mestrado Profissional em Administração Pública). Disponível em: <https://github.com/AntonioOrdones/mestrado>. Acesso em: 30 dez. 2026.

### APA (7ª ed.)

> Ordones Neto, A. (2026). *Painel People Analytics PMDF: Práticas de gestão de pessoas e identidade organizacional* (Versão 3.10.0) [Software]. GitHub. <https://github.com/AntonioOrdones/mestrado>

O GitHub também gera a citação a partir de [`CITATION.cff`](CITATION.cff) (botão “*Cite this repository*”).

## Licença

- **Código, textos e documentação** deste repositório: [Creative Commons Atribuição-NãoComercial-CompartilhaIgual 4.0 Internacional (CC BY-NC-SA 4.0)](LICENSE). Você pode usar e adaptar, desde que cite o autor, não use para fins comerciais e compartilhe com a mesma licença. Observação: a Creative Commons não recomenda suas licenças para *software*, e a cláusula NC faz com que este não seja um *software* livre no sentido da Open Source Initiative; a licença foi escolhida para manter o produto alinhado aos demais materiais da pesquisa.
- **Componentes de terceiros** (Chart.js, plugin de *box plot*, *tokens* do gov.br DS, ícones Lucide e fontes) seguem suas próprias licenças, listadas em [`AVISOS-DE-TERCEIROS.md`](AVISOS-DE-TERCEIROS.md).
- **Resumo em português**, com o que a licença não cobre e como citar: [`docs/licenca.md`](docs/licenca.md) (no site, a página `licenca.html`, com o texto integral).
- **Marca da PMDF**: não é coberta pela licença acima. Seu uso é regido pelo Regulamento de Identidade Visual da corporação; veja [`docs/marca-e-direitos.md`](docs/marca-e-direitos.md).

## Registros éticos e rastreabilidade

O produto identifica o protocolo de pesquisa pelo **CAAE 96439626.2.0000.5540** e pelo **parecer nº 8.456.340**, constantes da configuração. Emendas, decisões posteriores e termos integram o histórico oficial na [Plataforma Brasil](https://plataformabrasil.saude.gov.br/), consultável conforme o perfil de acesso. Os identificadores não devem ser interpretados como prova de decisões posteriores não documentadas neste repositório.

O processo de publicação minimizada de dados e seus mecanismos de anonimato estão descritos em [`docs/privacidade-e-etica.md`](docs/privacidade-e-etica.md). O cotejo dos **25 itens** com o cabeçalho do formulário está automatizado em [`tests/instrumento-formulario.test.mjs`](tests/instrumento-formulario.test.mjs). A execução dos testes, verificações e auditorias pode ser consultada na guia [Actions](https://github.com/AntonioOrdones/mestrado/actions).

## Créditos e contato

- **Autor**: Antonio Ordones Neto — <neto.antonio@aluno.unb.br>
- **Orientador**: Professor Doutor Thiago Gomes Leite de Albuquerque Montenegro Nascimento
- **Instituições**: Universidade de Brasília (UnB) · Faculdade de Economia, Administração, Contabilidade e Gestão de Políticas Públicas (FACE) · Departamento de Administração (ADM) · Programa de Pós-Graduação Profissional em Administração Pública (PGAP) · Mestrado Profissional em Administração Pública (MPA)
- **Organização pesquisada**: Polícia Militar do Distrito Federal (PMDF)

Encontrou um erro ou tem uma sugestão? Veja [`CONTRIBUTING.md`](CONTRIBUTING.md). Questões de segurança ou privacidade: [`SECURITY.md`](SECURITY.md).
