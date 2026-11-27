# ADR-0005 · Marca oficial extraída do Regulamento de Identidade Visual

- **Situação**: aceita
- **Data**: 2026-11-27

## Contexto

O pedido indicou o arquivo do brasão da PMDF hospedado no Wikimedia Commons. O Regulamento de Identidade Visual (RIV, Portaria PMDF nº 1.299/2022) determina o uso dos arquivos eletrônicos oficiais (item 1.1), dá prioridade à assinatura vertical (item 1.2), fixa tamanhos mínimos digitais (item 1.4), área de proteção (item 1.5) e veda o uso do brasão isolado sem anuência do Centro de Comunicação Social (item 1.13). O arquivo do Commons foi enviado por terceiro, que declarou uma licença Creative Commons sobre um símbolo institucional.

## Decisão

- Usar a **assinatura vertical oficial** (símbolo e logotipo), extraída em vetor da página do RIV que a apresenta (`ferramentas/extrair_marca_riv.py`, via `pdftocairo` a 600 dpi), sem redesenho nem alteração de cores.
- Exibi-la com 120 px de altura (mínimo digital do item 1.4), sobre fundo branco e com a área de proteção, no cabeçalho de página.
- Na barra institucional, onde a marca ficaria abaixo do tamanho mínimo, usar só o nome da instituição em texto.
- Ícone do site neutro (não o brasão), para não usar o símbolo isolado.
- Não usar o arquivo do Commons.

## Consequências

- A marca segue o regulamento da corporação e não depende de uma licença de terceiro.
- A marca **não** é coberta pela licença CC BY-NC-SA do repositório; ver [`../marca-e-direitos.md`](../marca-e-direitos.md).
- Recomenda-se confirmar com o Centro de Comunicação Social da PMDF o uso no painel antes da divulgação.
