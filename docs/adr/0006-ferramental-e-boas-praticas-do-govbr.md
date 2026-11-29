# ADR-0006 · Ferramental e boas práticas de código do gov.br DS

- **Situação**: aceita
- **Data**: 2026-11-27
- **Altera**: [ADR-0001](0001-pagina-estatica-sem-compilacao.md) (fontes Sass compilados no desenvolvimento) e [ADR-0002](0002-precedencia-dos-padroes-visuais.md) (gov.br DS como sistema-base)

## Contexto

O autor decidiu adotar o Padrão Digital de Governo (gov.br DS) como sistema-base do painel, adaptado pelas orientações da PMDF, começando pelos **Guias e Boas Práticas**. Esses guias só existem na versão 3 (3.7.0): HTML, CSS, Sass, JavaScript, WAI-ARIA, navegadores e construção de componentes. A versão 4 (4.0.0-next.39) não reescreveu os guias, mas publica o ferramental que aplica as regras: Biome, Prettier, stylelint, html-validate, markdownlint, cspell, commitlint, PostCSS e testes de acessibilidade com axe-core.

A versão 3.0.0 do painel usava CSS puro, classes em BEM e JavaScript ES5, sem *lint* nem formatação automática.

## Decisão

1. **Ferramental espelhado da v4**, nas mesmas versões e com as mesmas configurações, com três ajustes: npm no lugar de pnpm e `node:test` no lugar de Jest (um único pacote, sem necessidade de *workspace*), e Puppeteer 25.19.0 no lugar de 25.6.0, por segurança. Regras do guia v3 que têm equivalente no Biome e não conflitam com a v4 foram ligadas.
2. **Sass (SCSS) como fonte dos estilos**, em Atomic Design, com cada componente dividido em blocos de *mixins* (`configs`, `tokens`, `default`, variações), *media queries mobile first* no próprio arquivo e nenhum valor fixo fora dos *tokens*. **O CSS compilado (`painel.css` e `painel.min.css`) fica versionado**: a página continua funcionando sem instalar nada (ADR-0001), e a integração contínua recompila e falha se o arquivo versionado estiver desatualizado.
3. **Classes no padrão do gov.br**: prefixo do produto (`painel-`), *kebab-case*, elementos com o nome do componente (`painel-secao-faixa`) e variações por classe (`painel-botao primario`). Os prefixos `br-` e `pmdf-` ficam reservados aos componentes dos dois design systems.
4. **JavaScript ES6** (até ES2017, pelas vírgulas finais do formatador da v4), com componentes em classes `Painel<Nome>` no modelo `constructor(name, component)` e `_setBehavior()`, comportamentos ligados por atributos `data-*` e ações só em `<button>` e `<a>`. Os *scripts* continuam clássicos (sem `import`/`export`), para abrir por `file://`.
5. **Regra de conflito**: quando os guias v3 divergem do ferramental v4, vale a v4; quando o texto de um guia contradiz os próprios exemplos, vale o que o ferramental da v4 produz. Cada caso está listado em [`../boas-praticas.md`](../boas-praticas.md).
6. **Regressão visual** como critério de aceitação da migração: capturas da página em seis estados (desktop, tablet, celular, celular com filtro, impressão e planilha não configurada) comparadas pixel a pixel antes e depois.

## Alternativas consideradas

- **Manter CSS puro com convenções documentadas**: dispensaria a compilação, mas não cumpriria o guia de CSS (pré-processador, *mixins*, temas) nem permitiria o stylelint da v4.
- **Não versionar o CSS compilado**: exigiria Node para publicar e para abrir o painel a partir do código, contrariando o ADR-0001.
- **Usar já os componentes `br-*` do gov.br**: é a etapa seguinte (componentes). Trocar a marcação e as regras de boas práticas na mesma etapa misturaria duas mudanças e impediria a verificação por regressão visual. (Na etapa de componentes, o [ADR-0008](0008-componentes-do-govbr.md) concluiu que a v4 ainda não publica o código dos componentes; o painel segue a diretriz e os *tokens* de componente da v4 no próprio código.)
- **Módulos ES**: continuam inviáveis pelo `file://` (ADR-0001).

## Consequências

- Quem só edita textos ou configurações continua sem precisar de Node. Quem muda estilos edita os fontes em `assets/scss/` e roda `npm run build:css`.
- `npm run verificar` reúne *lint*, compilação, testes e acessibilidade; os *hooks* do husky conferem os arquivos alterados e a mensagem de cada *commit*.
- A migração preservou a aparência: as seis capturas ficaram idênticas, pixel a pixel. A comparação revelou um defeito latente: o minificador encurta `#ffffff` para `#fff`, e a função que aplica transparência às cores dos gráficos só entendia seis dígitos; ela foi corrigida.
- Desvios conscientes dos guias (indentação de `<head>` e `<body>`, `type` nos ícones, *reset* próprio, navegadores mínimos mais novos, ausência de *analytics*) ficam registrados e justificados em [`../boas-praticas.md`](../boas-praticas.md).
