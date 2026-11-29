# ADR-0008 · Componentes: diretriz e *tokens* do gov.br DS v4, código do painel

- **Situação**: aceita
- **Data**: 2026-11-28
- **Complementa**: [ADR-0002](0002-precedencia-dos-padroes-visuais.md) e [ADR-0007](0007-fundamentos-visuais.md)
- **Revê**: a consequência do ADR-0002 e a alternativa do [ADR-0006](0006-ferramental-e-boas-praticas-do-govbr.md) que previam trocar os componentes do painel pelos `br-*`

## Contexto

Depois das boas práticas de código (ADR-0006) e dos fundamentos visuais (ADR-0007), a etapa seguinte era a dos **componentes**. O plano registrado era trocar os componentes próprios que têm equivalente publicado no gov.br (botão, mensagem, *tag*, cabeçalho, rodapé, *skip link*) pelos `br-*`, com o tema da PMDF.

O levantamento da versão 4 (4.0.0-next.39, pré-lançamento) mostrou que ela publica, para os componentes, **diretrizes** (anatomia, tipos, ênfases, densidades, estados, acessibilidade) e ***tokens* de componente** (`--br-button-*`, `--br-message-*` e outros, para 29 componentes no pacote `@govbr-ds/tokens`), mas **não o código**: os pacotes `@govbr-ds/design` 4.0.0-next.39 e `@govbr-ds/core` 4.0.0-next.11 trazem só fundamentos, estados, tema, Modo Contraste e utilitários, e os exemplos da documentação usam classes provisórias, sem prefixo (`.button`).

O código `br-*` existe na versão 3 (`@govbr-ds/core` 3.7.0 e `@govbr-ds/webcomponents` 2.7.0), mas:

- usa os *tokens* da v3, com outros nomes e valores: não lê os `--br-*` da v4, que o tema da PMDF preenche (ADR-0007), nem acompanha o Modo Contraste da v4;
- tem a aparência da v3 (botões em pílula, por exemplo), que a PMDF não admite, e depende do Font Awesome, que a PMDF substitui pelo Lucide;
- o CSS da biblioteca inteira tem 704 KB;
- os *Web Components* são módulos ES, que não funcionam ao abrir a página como arquivo local (`file://`), um requisito do [ADR-0001](0001-pagina-estatica-sem-compilacao.md).

## Decisão

1. **Diretriz da v4 no código do painel.** Os componentes com equivalente na v4 seguem a diretriz do componente (anatomia, tipos, ênfases, densidade, estados, contraste e acessibilidade) e são implementados no código do próprio painel, com o prefixo `painel-` do ADR-0006.
2. ***Tokens* de componente oficiais.** Esses componentes leem os `--br-<componente>-*` publicados (recuo, vão, raio, sombra, fonte, cores por ênfase, estados), não os *tokens* de fundamento diretamente, e citam o componente do gov.br no SassDoc.
3. **Valores da PMDF pelo tema.** O tema dá aos *tokens* de componente os valores dos componentes da PMDF quando a PMDF os define (Botão, Alerta, *Chip*, *Tooltip*, raios); onde é silente, fica o valor do gov.br, que já parte dos papéis semânticos (ADR-0007).
4. **Correspondência por papel.** As ênfases secundária e terciária do gov.br são as variantes “contorno” e “fantasma” da PMDF (a variante “secundario”, preenchida, não tem ênfase correspondente); a *tag* é o *chip*; a mensagem é o alerta; o status do cabeçalho é o status de ambiente da PMDF.
5. **Contraste explícito.** *Tokens* de componente com cor são resolvidos na raiz; nas áreas de Modo Contraste, os componentes usam a variante `-contrast-` num bloco de contraste explícito ou os papéis de função no lugar.
6. **Nada da v3 carregado.** Nem o CSS ou JavaScript do *core* 3.7.0, nem os *Web Components*, nem o Font Awesome. A v3 continua como referência de diretriz onde a v4 não orienta (Tabela).
7. **Verificação por programa** ([`tests/componentes.test.mjs`](../../tests/componentes.test.mjs)) e inventário de todos os componentes, com equivalência, valores da PMDF, *tokens* consumidos e desvios ([`../componentes.md`](../componentes.md)).
8. **Revisão.** Quando a v4 publicar o código dos componentes, a troca será avaliada por estes critérios: lê os *tokens* da v4, acompanha o Modo Contraste, funciona sem servidor e sem etapa de compilação para executar, tem tamanho proporcional ao que a página usa, não depende de fonte de ícones e mantém a licença MIT.

## Alternativas consideradas

- **Carregar o *core* da v3 e tematizá-lo.** Rejeitada: exigiria repetir o tema da PMDF nos nomes de *token* da v3, criando duas camadas semânticas paralelas (contra o ADR-0007), além do peso, do Font Awesome e da aparência da v3.
- ***Web Components* 2.7.0.** Rejeitada: não funcionam em `file://` e o *Shadow DOM* dificulta aplicar os valores da PMDF.
- **Copiar as classes provisórias da v4 (`.button`), sem prefixo.** Rejeitada: o ADR-0006 reserva os nomes do gov.br; classes sem prefixo colidem com outras folhas de estilo; e os nomes da pré-versão podem mudar.
- **Esperar a versão estável.** Rejeitada: os componentes já existem; seguir agora a diretriz e os *tokens* reduz a migração futura a trocar a marcação.

## Consequências

- Os componentes já falam a língua dos *tokens* da v4: uma troca futura pelo código oficial muda a marcação e remove CSS do painel, sem mexer no tema.
- Os valores de componente da PMDF ficam concentrados no tema (por exemplo, o raio do botão é uma linha).
- Diferenças visuais pequenas e intencionais em relação à versão 3.2.0, listadas no [CHANGELOG](../../CHANGELOG.md).
- A previsão do ADR-0002 (“serão substituídos pelos `br-*`”) e a alternativa do ADR-0006 ficam revistas por este registro.
