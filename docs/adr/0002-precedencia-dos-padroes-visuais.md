# ADR-0002 · Precedência entre os padrões visuais

- **Situação**: aceita
- **Data**: 2026-11-27

## Contexto

O painel precisa seguir, ao mesmo tempo, a identidade visual da Polícia Militar do Distrito Federal e o Padrão Digital de Governo (gov.br DS), na versão 4, com a versão 3 apenas onde a 4 não tiver orientação. Os dois sistemas divergem em cores, tipografia, cantos e componentes.

## Decisão

Ordem de precedência, da mais forte para a mais fraca:

1. **Exigências legais e de acessibilidade** — WCAG 2.2 AA, eMAG 3.1, Lei nº 13.146/2015 (art. 63) e LGPD.
2. **Identidade visual da PMDF** — Regulamento de Identidade Visual (RIV, Portaria PMDF nº 1.299/2022) e PMDF Design System: cores institucionais, tipografia, marca, faixa de seção, faixa quadriculada e nomenclatura de situação.
3. **gov.br DS v4** — estrutura e interação: barra institucional, cabeçalho, rodapé, mensagens, *tags*, *skip link*, recolhimento, estados de foco, escala de espaçamento e pontos de quebra. A v4 é usada por meio dos *tokens* oficiais (`@govbr-ds/tokens` 4.0.0-next.39), com o tema mapeado para os valores da PMDF — a própria v4 prevê a personalização por tema de cor e estado.
4. **gov.br DS v3** — só onde a v4 não orienta (por exemplo, a anatomia da tabela de dados).

## Consequências

- Os *tokens* `--br-*` continuam sendo a interface entre componentes e valores; `tema-pmdf.css` só troca valores, sem reescrever componentes.
- Desvios conscientes (fonte, cantos, faixa de seção) estão listados em [`../design-system.md`](../design-system.md), cada um com a regra que o justifica.
- A marca gov.br não é usada: o painel não é serviço do Poder Executivo federal.
