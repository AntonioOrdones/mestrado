# Padrões visuais: gov.br DS adaptado pela PMDF

Como o painel usa o Padrão Digital de Governo como sistema-base e o adapta com a identidade visual da Polícia Militar do Distrito Federal. A decisão está registrada no [ADR-0002](adr/0002-precedencia-dos-padroes-visuais.md); os fundamentos visuais (cor, tipografia, espaçamento, *grid*, elevação, superfície, movimento, estado e iconografia), em [`fundamentos.md`](fundamentos.md) e no [ADR-0007](adr/0007-fundamentos-visuais.md); os componentes, em [`componentes.md`](componentes.md) e no [ADR-0008](adr/0008-componentes-do-govbr.md); os utilitários e a conferência com a versão 3.7.0, em [`utilitarios.md`](utilitarios.md) e no [ADR-0009](adr/0009-conferencia-govbr-3-7-e-utilitarios.md); as regras de código, em [`boas-praticas.md`](boas-praticas.md).

## Fontes consultadas

| Fonte | Versão | Uso |
| --- | --- | --- |
| Regulamento de Identidade Visual da PMDF (RIV), anexo único da Portaria PMDF nº 1.299/2022 | 2022 | Marca, cromia, tipografia, faixa quadriculada |
| Regulamento de Insígnias e Brasões da PMDF (RIB) | 2026 | Aviso sobre uso de insígnias e brasões |
| PMDF Design System (repositório institucional e documento de princípios) | versão de referência indicada pelo autor | Tokens, componentes, padrões de gráficos e de situação |
| gov.br DS v4 — `next-ds.estaleiro.serpro.gov.br`, pacote `@govbr-ds/tokens` e monorrepositório | 4.0.0-next.39 (pré-lançamento) | Sistema-base: estrutura, interação, *tokens* semânticos e de componente, diretrizes dos componentes, pontos de quebra e ferramental |
| gov.br DS v3 — `gov.br/ds` (guias, fundamentos visuais e utilitários; páginas de fundamentos e utilitários enviadas pelo autor em 29/11/2026) | 3.7.0 | Guias e boas práticas de código; fundamentos e utilitários onde a v4 ainda não orienta ([`fundamentos.md`](fundamentos.md#conferência-com-o-govbr-ds-370), [`utilitarios.md`](utilitarios.md)) |

O Padrão Digital de Governo é disciplinado, para os órgãos e entidades do Poder Executivo federal, pela Portaria SECOM-MCOM nº 7.508/2022. A PMDF é órgão do Distrito Federal (Constituição Federal, art. 144, § 6º); aqui o gov.br DS é adotado como referência de boas práticas, por decisão do autor. Por isso **a marca gov.br não é usada**.

## Precedência

1. Legislação e acessibilidade (WCAG 2.2 AA, eMAG 3.1, Lei nº 13.146/2015, LGPD).
2. gov.br DS como sistema-base: a v4 e, onde ela ainda não orienta, a v3.
3. Orientações da PMDF como camada de adaptação (RIV e PMDF Design System): marca, cromia, tipografia, raios, faixa quadriculada, faixa de seção e nomenclatura de situação.

Em marca e identidade, vale a PMDF; em estrutura, comportamento, acessibilidade e código, vale o gov.br. Nos fundamentos visuais, o gov.br define os papéis (*tokens* e regras de uso) e a PMDF dá os valores quando tem orientação própria.

## Arquitetura de estilos

```text
govbr-ds-tokens.css       tokens oficiais da v4, sem alteração (MIT, SERPRO), em arquivo próprio
        ▼
assets/scss/  ──(npm run build:css)──►  assets/css/painel.min.css
  configuracoes/          prefixo das classes, pontos de quebra da v4, cromia da PMDF ($pmdf-cores)
                          e estilos tipográficos compostos ($estilos-tipograficos)
  ferramentas/            mixins e funções: a-partir-de, impressao, alto-contraste,
                          movimento-reduzido, tipografia, estado-hover, estado-pressionado,
                          estado-desabilitado, foco-interno, cor-pmdf
  tema/                   fontes e tema da PMDF, um bloco por fundamento: primitivos --pmdf-*,
                          papéis semânticos e valores da PMDF nos --br-* (fundamentos e
                          componentes); bloco do alto contraste do eMAG (só na tela) e bloco
                          de movimento reduzido (sistema ou "Sem animações")
  base/                   reset mínimo, elementos HTML e estados dos elementos nativos
  templates/              leiaute: contêiner e grade do gov.br, blocos de texto
  atomos/ moleculas/      componentes do painel (classes painel-*, tokens --painel-*), que
  organismos/             seguem a diretriz da v4 e leem os --br-<componente>-*; cada um com
                          _mixins.scss (blocos tokens, default, variações)
  utilitarios/            classes de uma única função
        ▼
govbr-ds-contraste.css    Modo Contraste oficial do tema claro (data-contrast="enabled"), por último
```

As três páginas (painel, recursos de acessibilidade e erro) usam a mesma folha e as mesmas partes: barra institucional com a barra de acessibilidade, cabeçalho e rodapé idênticos ([`padroes.md`](padroes.md)). O alto contraste e o movimento reduzido são atributos no elemento raiz (`data-alto-contraste`, `data-movimento="reduzido"`), postos pelo *script* de preferências antes da primeira pintura; o tema troca os *tokens*, e os componentes não mudam.

Testes automáticos garantem que as cores literais fiquem só na cromia (`configuracoes/_marca.scss`) e no tema, que os componentes usem só papéis semânticos (nunca a cromia), que fontes, espaçamentos, bordas, raios, sombras, camadas e transições venham de *tokens*, que os pares de cor tenham o contraste exigido, que as *media queries* sejam *mobile first* e que toda classe usada na página exista no CSS compilado. Convenções de nomes e de componentes em [`boas-praticas.md`](boas-praticas.md#construção-de-componentes).

## O que vem de cada sistema

| Elemento | Origem | Observação |
| --- | --- | --- |
| Cores institucionais (azul `#071D49`, amarelo `#FFCD05`, vermelho `#EF3B39`, verde `#009966`) e suas variações | RIV / PMDF DS | Azul é a cor primária; amarelo só acompanha o azul; vermelho nunca em texto pequeno (há versões “ink” para texto, com contraste ≥ 4,5:1) |
| Faixa de seção com numeral e título em caixa-alta | PMDF DS | Substitui o título de seção do gov.br |
| Faixa quadriculada (duas fileiras de 12 px) | RIV | Oculta abaixo de 640 px |
| Sobretítulo com espaçamento de 0,3 em | PMDF DS | “Resultados da pesquisa”, títulos do Método e do rodapé |
| Situação “Meta atingida / Atenção / Crítico” | PMDF DS | Sempre em texto e ícone, nunca só por cor |
| Rosca apenas para 2 ou 3 partes | PMDF DS | Perfil em barras; o termômetro é uma meia rosca de 2 partes |
| Barra institucional, cabeçalho, rodapé (minimapa e suporte) | gov.br DS v4 (diretriz e *tokens* de componente) | Barra em formato texto; rodapé sem a “assinatura”, porque a marca já está no cabeçalho de página |
| Botão (tipos textual e icônico; ênfases primária, secundária e terciária; estados; contraste) | gov.br DS v4, com os valores do Botão da PMDF | Raio de 6 px; ênfases secundária e terciária nas variantes “contorno” e “fantasma” da PMDF |
| Mensagens (informação, alerta, erro, sucesso), *tags*, atalhos de teclado (*skip link*, com a numeração do eMAG), recolhimento (“Como ler”), cartões, dica dos gráficos, estados vazios | gov.br DS v4 (diretriz e *tokens* de componente) | Valores do Alerta, do *Chip* e do *Tooltip* da PMDF; inventário em [`componentes.md`](componentes.md) |
| Espaçamento, pontos de quebra (576/992/1280 px), margens e medianizes do *grid* | gov.br DS v4 | Medianiz na densidade da PMDF (16 px no celular, 24 px no computador) |
| Estados (*hover* por sobreposição, pressionado por sombra, desabilitado, ativo) | gov.br DS v4 | Valores da PMDF: véus de 10 %, opacidade 0,5, foco de 2 px em azul (amarelo sobre fundo escuro) |
| Modo Contraste nas faixas e no rodapé | gov.br DS v4 | Valores de contraste da PMDF: branco para o que se aciona, amarelo para o que marca |
| Níveis de elevação e camadas | gov.br DS v4 (níveis) e PMDF (camadas) | Sombras discretas da PMDF nos níveis do gov.br |
| Estilos tipográficos compostos e caixa-alta restrita | PMDF DS | No papel dos estilos tipográficos do gov.br |
| Ícones Lucide em 16/20/24 px | PMDF DS | No lugar do Font Awesome do gov.br |
| Anatomia da tabela de dados | gov.br DS v3 | Cabeçalho em caixa-alta com espaçamento, conforme a tabela do PMDF DS |

## Desvios conscientes

| Desvio | De | Para | Motivo |
| --- | --- | --- | --- |
| Fonte | Noto Sans (gov.br v4) | Myriad Pro, se instalada no computador; senão Source Sans 3 | RIV 1.15 define Myriad Pro, fonte proprietária que não pode ser redistribuída num repositório público. Source Sans 3 (OFL, Adobe) é a alternativa aberta de desenho humanista mais próxima |
| Fonte condensada | — | Myriad Pro Condensed, se instalada; senão PT Sans Narrow (OFL) | Títulos e faixas, como no RIV |
| Raios | Tokens arredondados do gov.br | 4 px (marca), 6 px (controles), 8 px (cartões) | Cantos retos do PMDF DS; 4 e 8 px ligados aos arredondadores do gov.br |
| Escala tipográfica | Razão 1,125 e pesos de 200 a 700 (gov.br v4) | Escala e estilos compostos da PMDF, pesos 400, 600 e 700 | Identidade (RIV 1.15) |
| Texto base no celular | 14 px (gov.br v4, até 991 px) | 16 px | Acessibilidade e PMDF: evita o *zoom* automático do iOS |
| Sombras | Níveis do gov.br (preto a 20 %) | Sombras da PMDF nos mesmos níveis | Identidade: sombras discretas, sem brilho |
| Opacidade de desabilitado | 0,3 | 0,5 | PMDF; controle desabilitado continua legível |
| Item ativo do menu | Filete amarelo (navegação da PMDF, sobre azul) | Filete azul sobre o branco | Acessibilidade: o amarelo tem 1,5:1 sobre o branco (WCAG 1.4.11) |
| Rótulos de gráfico e de dado | 12 e 11 px (PMDF) | 13 e 12 px | Leitura em telas densas |
| Cor de ação | Azul gov.br | Azul PMDF | Identidade da corporação; contraste ≥ 14:1 com branco |
| Marca na barra institucional | Logotipo | Nome em texto | A marca ficaria abaixo do mínimo digital de 120 px (RIV 1.4) |
| Tema escuro | Disponível no gov.br | Não oferecido | Leitura de gráficos e impressão; `color-scheme: light` declarado |
| Cores por tema nos gráficos | Paleta categórica | Cores de situação | Evita que a cor do tema seja confundida com a situação; o tema é indicado pelo rótulo |

Os desvios de cada componente (raio e densidades do botão, seleção nativa, texto do status, assinatura do rodapé, entre outros) estão em [`componentes.md`](componentes.md#desvios-conscientes).

## Gráficos

- Biblioteca: Chart.js 4.4.1 e chartjs-chart-boxplot 4.4.5, com cores lidas no carregamento dos papéis semânticos do tema (`graficos.js`): paleta de gráficos da PMDF (`--pmdf-grafico-*`), tons da função “Estado” e funções de cor do gov.br; a dica usa os *tokens* do *Tooltip* do gov.br (superfície de contraste, densidade regular e o raio de controle da PMDF).
- Cada gráfico tem título, legenda ou nota explicando todas as marcas (linhas tracejadas, cores, bolinhas), descrição acessível gerada a partir dos dados e tabela com os números.
- Rótulos longos quebram em linhas em telas estreitas; os rótulos da matriz de prioridade evitam sobreposição por posicionamento automático.
- O desenho dos gráficos dura 300 ms (`--pmdf-duracao-lenta`); com movimento reduzido no sistema, as animações são desligadas.
