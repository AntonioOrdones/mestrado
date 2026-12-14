# Documentação

| Documento | Para quem | Conteúdo |
| --- | --- | --- |
| [metodologia.md](metodologia.md) | Pesquisadores, banca, auditoria | Instrumentos, fórmulas, faixas de leitura, regras e verificação (também na página `metodologia.html`) |
| [analises/](../analises/README.md) | Pesquisadores, banca, auditoria | Resultados finais, componentes do Apêndice F e roteiro histórico em R |
| [dissertacao.md](dissertacao.md) | Orientador, banca e PMDF | Identificação, síntese e rastreabilidade por capítulo, critérios de avaliação do PTT |
| [plano-de-intervencao.md](plano-de-intervencao.md) | Gestores | Tabela 23 e eixos de intervenção propostos |
| [secoes-analiticas.md](secoes-analiticas.md) | Gestores e avaliadores | Tabela 21 e as 16 seções analíticas |
| [dicionario-de-dados.md](dicionario-de-dados.md) | Quem configura a planilha | Colunas, itens, valores aceitos e categorias |
| [configurar-planilha.md](configurar-planilha.md) | Quem liga o painel aos dados reais | Planilha pública, *script* de publicação, modo intranet |
| [privacidade-e-etica.md](privacidade-e-etica.md) | Pesquisador, CEP, PMDF | Fundamentos legais, modelo de ameaça, riscos residuais e rastreabilidade ética (também em `privacidade-e-etica.html`) |
| [acessibilidade.md](acessibilidade.md) | Gestores e auditoria | Critérios WCAG 2.2 AA, resultados e limites |
| [design-system.md](design-system.md) | Quem mantém o visual | Precedência gov.br DS × PMDF, arquitetura de estilos, desvios e gráficos |
| [fundamentos.md](fundamentos.md) | Quem mantém o visual | Fundamentos visuais do gov.br DS v4 com os valores da PMDF: cor, Modo Contraste, tipografia, espaçamento, *grid*, elevação, superfície, movimento, estado e iconografia |
| [componentes.md](componentes.md) | Quem mantém o visual | Componentes do painel com as diretrizes e os *tokens* de componente do gov.br DS v4 e os valores da PMDF: inventário, correspondências, Modo Contraste e desvios |
| [conformidade-govbr-v4.md](conformidade-govbr-v4.md) | Quem mantém o visual e a auditoria | Cada componente, padrão e fundamento da documentação do gov.br DS v4, com os elementos obrigatórios, condicionais e opcionais, à luz do PMDF DS |
| [utilitarios.md](utilitarios.md) | Quem mantém o código | Utilitários CSS e JavaScript do gov.br DS (v4 e 3.7.0): por que o painel não os carrega, correspondências e comportamentos próprios |
| [padroes.md](padroes.md) | Quem mantém o visual e o conteúdo | Padrões, *templates* (Base, Erro e *dashboard*), escrita, desenvolvimento *mobile* e Padrão Mínimo do gov.br DS 3.7.0: o que o painel atende, o que não se aplica e por quê |
| [boas-praticas.md](boas-praticas.md) | Quem mantém o código | Guias e boas práticas do gov.br DS, ferramental da v4, navegadores suportados e desvios |
| [marca-e-direitos.md](marca-e-direitos.md) | Comunicação e jurídico | Marca da PMDF, direitos e licenças |
| [licenca.md](licenca.md) | Quem reutiliza o painel | Resumo da licença CC BY-NC-SA 4.0, o que ela não cobre e como citar (na página `licenca.html`, com o texto integral) |
| [uso-de-ia.md](uso-de-ia.md) | Programa de pós-graduação | Declaração de integridade e uso de IA (Res. PGAP nº 04/2026), também na página `uso-de-ia.html` |
| [publicar-no-github.md](publicar-no-github.md) | Quem publica | Repositório, GitHub Pages, integração contínua, versões |
| [adr/](adr/README.md) | Quem mantém o código | Registros de decisão de arquitetura |

As páginas `metodologia.html`, `privacidade-e-etica.html`, `uso-de-ia.html` e `licenca.html` são geradas destes arquivos por `npm run paginas` ([ADR-0013](adr/0013-paginas-de-documentacao.md)): edite o Markdown, nunca o HTML gerado.
