# Padrões visuais: PMDF e gov.br DS

Como o painel combina a identidade visual da Polícia Militar do Distrito Federal com o Padrão Digital de Governo. A decisão está registrada no [ADR-0002](adr/0002-precedencia-dos-padroes-visuais.md).

## Fontes consultadas

| Fonte | Versão | Uso |
|---|---|---|
| Regulamento de Identidade Visual da PMDF (RIV), anexo único da Portaria PMDF nº 1.299/2022 | 2022 | Marca, cromia, tipografia, faixa quadriculada |
| Regulamento de Insígnias e Brasões da PMDF (RIB) | 2026 | Aviso sobre uso de insígnias e brasões |
| PMDF Design System (repositório institucional e documento de princípios) | versão de referência indicada pelo autor | Tokens, componentes, padrões de gráficos e de situação |
| gov.br DS v4 — `next-ds.estaleiro.serpro.gov.br` e pacote `@govbr-ds/tokens` | 4.0.0-next.39 (pré-lançamento) | Estrutura, interação, tokens semânticos |
| gov.br DS v3 — `gov.br/ds` | 3.x | Só onde a v4 não orienta |

O Padrão Digital de Governo é disciplinado, para os órgãos e entidades do Poder Executivo federal, pela Portaria SECOM-MCOM nº 7.508/2022. A PMDF é órgão do Distrito Federal (Constituição Federal, art. 144, § 6º); aqui o gov.br DS é adotado como referência de boas práticas, por decisão do autor. Por isso **a marca gov.br não é usada**.

## Precedência

1. Legislação e acessibilidade (WCAG 2.2 AA, eMAG 3.1, Lei nº 13.146/2015, LGPD).
2. Identidade da PMDF (RIV e PMDF Design System).
3. gov.br DS v4.
4. gov.br DS v3, subsidiariamente.

## Arquitetura de estilos

```text
govbr-ds-tokens.css   tokens oficiais da v4, sem alteração (MIT, SERPRO)
        ▼
tema-pmdf.css         valores da PMDF: cores, fontes, raios; remapeia os tokens --br-* semânticos
        ▼
painel.css            componentes e leiaute do painel; só usa variáveis (nenhuma cor literal)
```

Um teste automático garante que `painel.css` não declare cores literais (exceto branco, preto e o azul de impressão).

## O que vem de cada sistema

| Elemento | Origem | Observação |
|---|---|---|
| Cores institucionais (azul `#071D49`, amarelo `#FFCD05`, vermelho `#EF3B39`, verde `#009966`) e suas variações | RIV / PMDF DS | Azul é a cor primária; amarelo só acompanha o azul; vermelho nunca em texto pequeno (há versões “ink” para texto, com contraste ≥ 4,5:1) |
| Faixa de seção com numeral e título em caixa-alta | PMDF DS | Substitui o título de seção do gov.br |
| Faixa quadriculada (duas fileiras de 12 px) | RIV | Oculta abaixo de 640 px |
| Sobretítulo com espaçamento de 0,3 em | PMDF DS | “Resultados da pesquisa”, títulos do Método e do rodapé |
| Situação “Meta atingida / Atenção / Crítico” | PMDF DS | Sempre em texto e ícone, nunca só por cor |
| Rosca apenas para 2 ou 3 partes | PMDF DS | Perfil em barras; o termômetro é uma meia rosca de 2 partes |
| Barra institucional, cabeçalho, rodapé (minimapa e suporte) | gov.br DS v4 | Barra em formato texto |
| Mensagens (informação, alerta, erro, sucesso), *tags*, *skip link*, recolhimento (“Como ler”), estados vazios | gov.br DS v4 | |
| Espaçamento, pontos de quebra (576/992/1280 px), estados de foco | gov.br DS v4 | Foco de 2 px em azul (amarelo sobre fundo escuro) |
| Anatomia da tabela de dados | gov.br DS v3 | Cabeçalho em caixa-alta com espaçamento, conforme a tabela do PMDF DS |

## Desvios conscientes

| Desvio | De | Para | Motivo |
|---|---|---|---|
| Fonte | Noto Sans (gov.br v4) | Myriad Pro, se instalada no computador; senão Source Sans 3 | RIV 1.15 define Myriad Pro, fonte proprietária que não pode ser redistribuída num repositório público. Source Sans 3 (OFL, Adobe) é a alternativa aberta de desenho humanista mais próxima |
| Fonte condensada | — | Myriad Pro Condensed, se instalada; senão PT Sans Narrow (OFL) | Títulos e faixas, como no RIV |
| Raios | Tokens arredondados do gov.br | 4 px (marca), 6 px (controles), 8 px (cartões) | Cantos retos do PMDF DS |
| Cor de ação | Azul gov.br | Azul PMDF | Identidade da corporação; contraste ≥ 14:1 com branco |
| Marca na barra institucional | Logotipo | Nome em texto | A marca ficaria abaixo do mínimo digital de 120 px (RIV 1.4) |
| Tema escuro | Disponível no gov.br | Não oferecido | Leitura de gráficos e impressão; `color-scheme: light` declarado |
| Cores por tema nos gráficos | Paleta categórica | Cores de situação | Evita que a cor do tema seja confundida com a situação; o tema é indicado pelo rótulo |

## Gráficos

- Biblioteca: Chart.js 4.4.1 e chartjs-chart-boxplot 4.4.5, com cores lidas dos *tokens* no carregamento (`graficos.js`).
- Cada gráfico tem título, legenda ou nota explicando todas as marcas (linhas tracejadas, cores, bolinhas), descrição acessível gerada a partir dos dados e tabela com os números.
- Rótulos longos quebram em linhas em telas estreitas; os rótulos da matriz de prioridade evitam sobreposição por posicionamento automático.
- Com movimento reduzido no sistema, as animações são desligadas.
