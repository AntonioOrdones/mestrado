# ADR-0002 · Precedência entre os padrões visuais

- **Situação**: aceita (revista na versão 3.1.0; complementada pelo [ADR-0007](0007-fundamentos-visuais.md) na 3.2.0 e pelo [ADR-0008](0008-componentes-do-govbr.md) na 3.3.0)
- **Data**: 2026-11-27

## Contexto

O painel segue a identidade visual da Polícia Militar do Distrito Federal e o Padrão Digital de Governo (gov.br DS), na versão 4, com a versão 3 onde a 4 não orienta. Os dois sistemas divergem em cores, tipografia, cantos, componentes e convenções de código.

Na versão 3.0.0, a identidade da PMDF vinha antes do gov.br em tudo. Na revisão da versão 3.1.0, o autor decidiu adotar o gov.br DS como **sistema-base**, por ser mais completo (fundamentos, componentes, padrões, boas práticas e ferramental), e usar as orientações da PMDF para **adaptá-lo**.

## Decisão

Ordem de precedência, da mais forte para a mais fraca:

1. **Exigências legais e de acessibilidade** — WCAG 2.2 AA, eMAG 3.1, Lei nº 13.146/2015 (art. 63) e LGPD.
2. **gov.br DS como sistema-base** — a v4 no que já publicou (*tokens* `@govbr-ds/tokens` 4.0.0-next.39, fundamentos, ferramental e componentes) e a v3 onde a v4 ainda não orienta (guias de boas práticas de código; anatomia da tabela de dados).
3. **Orientações da PMDF como camada de adaptação** — Regulamento de Identidade Visual (RIV, Portaria PMDF nº 1.299/2022), norma da corporação para a marca, e PMDF Design System: cromia, tipografia, raios, marca, faixa quadriculada, faixa de seção e nomenclatura de situação. Aplicadas pelo mecanismo de tema do gov.br (a v4 prevê a personalização de cor e estado por tema) e por componentes de marca próprios.

**Regra de conflito.** Em marca e identidade, vale a PMDF. Em estrutura, comportamento, acessibilidade e código (por exemplo, variação por classe, e não por `data-variante`), vale o gov.br. Entre as versões do gov.br, vale a v4.

## Consequências

- Os *tokens* `--br-*` são a interface entre componentes e valores; o tema da PMDF ([`assets/scss/tema/_tema-pmdf.scss`](../../assets/scss/tema/_tema-pmdf.scss)) troca valores sem reescrever componentes.
- Os desvios conscientes (fonte, cantos, faixa de seção) estão em [`../design-system.md`](../design-system.md), e as regras de código em [`../boas-praticas.md`](../boas-praticas.md), cada um com a justificativa.
- ~~Componentes próprios que têm equivalente publicado no gov.br serão substituídos pelos `br-*` na etapa de componentes, com o tema da PMDF.~~ — revisto pelo [ADR-0008](0008-componentes-do-govbr.md) na 3.3.0: a v4 publica a diretriz e os *tokens* dos componentes, mas não o código; os componentes do painel seguem a diretriz e consomem os *tokens* de componente oficiais, com os valores da PMDF.
- A marca gov.br não é usada: o painel não é serviço do Poder Executivo federal.
- Nos fundamentos visuais, a precedência se aplica como “papel do gov.br, valor da PMDF” ([ADR-0007](0007-fundamentos-visuais.md)).
