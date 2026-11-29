# ADR-0007 · Fundamentos visuais: papéis do gov.br, valores da PMDF

- **Situação**: aceita
- **Data**: 2026-11-28
- **Complementa**: [ADR-0002](0002-precedencia-dos-padroes-visuais.md) (precedência entre os padrões visuais)

## Contexto

Depois das boas práticas de código ([ADR-0006](0006-ferramental-e-boas-praticas-do-govbr.md)), a etapa seguinte da adoção do gov.br DS como sistema-base foi a dos **fundamentos visuais** da versão 4: cor, tipografia, espaçamento, *grid*, elevação, superfície, movimento, estado, iconografia e ilustração. O PMDF Design System tem orientação própria para parte deles (cromia, tipografia, raios, sombras, movimento, ícones) e é silente sobre outros (pressionado, sobreposições de *hover*, densidades do *grid*, Modo Contraste).

Na versão 3.1.0, os componentes já usavam *tokens*, mas liam a cromia da PMDF diretamente (cerca de 180 usos de `--pmdf-azul`, `--pmdf-amarelo` etc.), compunham as fontes declaração por declaração e tinham estados próprios. A regra de conflito do ADR-0002 (“em marca, a PMDF; em estrutura e comportamento, o gov.br”) não dizia como tratar um fundamento em que os dois sistemas falam ao mesmo tempo.

## Decisão

1. **Princípio de adaptação.** O gov.br DS define os **papéis** — os *tokens* `--br-*` e as regras de uso de cada fundamento. A PMDF dá o **valor** de um papel quando tem orientação própria. Onde a PMDF é silente, fica o valor do gov.br. A acessibilidade pode endurecer qualquer valor, nunca afrouxar. Quando os dois sistemas divergem sobre o **tipo** de comportamento (por exemplo, o retorno do pressionado: sombra no gov.br v4, fundo mais escuro na PMDF), vale o gov.br, conforme o ADR-0002.
2. **Componentes só com papéis semânticos.** As funções de cor do gov.br e os papéis complementares da PMDF (com nome de função, nunca de cor) ficam no tema; a cromia aparece só no tema. Os gráficos leem os mesmos papéis.
3. **Modo Contraste do gov.br** nas áreas de fundo escuro (faixas de seção e rodapé), com o arquivo oficial do tema claro carregado por último e os valores de contraste da PMDF (branco para o que se aciona, amarelo para o que marca), mais o complemento das bordas.
4. **Estilos tipográficos compostos** da PMDF como único meio de definir fonte nos componentes, no papel dos estilos tipográficos do gov.br; texto de 16 px também no celular.
5. **Valores da PMDF nos papéis do gov.br** para elevação (sombras discretas), movimento (120/200/300 ms, sem efeito elástico), estado (cores de *hover* e foco, opacidade 0,5) e superfície (cantos retos); escalas de espaçamento e espessuras de borda do gov.br; *grid* do gov.br na densidade da PMDF.
6. **Correções de acessibilidade** que o princípio exige: item ativo do menu em azul sobre o branco (o amarelo tinha 1,5:1), anel de foco por dentro dos controles azuis que flutuam sobre fundos variados, alvo de 44 px no celular nos blocos recolhíveis de tabela.
7. **Verificação por programa** de cada regra que dá para conferir ([`tests/fundamentos.test.mjs`](../../tests/fundamentos.test.mjs)), incluindo o cálculo do contraste dos pares semânticos a partir do tema.

## Alternativas consideradas

- **Escala tipográfica do gov.br v4 (razão 1,125) e Noto Sans.** Rejeitada: tipografia é identidade (RIV 1.15), e os títulos e pesos do gov.br não cabem na marca da PMDF.
- **Sombras do gov.br.** Rejeitada: a PMDF especifica sombras discretas, sem brilho; os níveis do gov.br foram mantidos como papéis.
- **Base de 14 px do gov.br em telas pequenas.** Rejeitada por acessibilidade (*zoom* automático do iOS em campos menores que 16 px; leitura).
- **Tema escuro.** Adiado: opcional para sistemas administrativos segundo a PMDF; a arquitetura semântica deixa o tema escuro a um bloco de valores de distância.

## Consequências

- Os componentes passam a funcionar em qualquer tema ou área de contraste sem código condicional.
- Mudanças de valor ficam concentradas no tema; as de papel, nos componentes. O teste falha se um componente voltar a usar a cromia, valores soltos ou fontes fora dos estilos.
- Algumas diferenças visuais pequenas e intencionais em relação à versão 3.1.0 (listadas no [CHANGELOG](../../CHANGELOG.md)); a regressão visual foi revista com base nelas.
- Matriz completa, valores e limitações em [`../fundamentos.md`](../fundamentos.md).
