# Integridade e uso de IA

Declaração elaborada nos termos da **Resolução PGAP nº 04/2026** (Programa de Pós-Graduação Profissional em Administração Pública da UnB), que exige, numa seção própria intitulada “Integridade e Uso de IA”, a confirmação das diretrizes do art. 2º e, havendo uso de IA, a indicação das ferramentas, dos dados de treinamento (quando conhecidos) e de como elas apoiaram cada fase, com os principais comandos (art. 3º).

## Confirmação das diretrizes (art. 2º)

- **Transparência (inciso I)**: o uso de IA neste produto está descrito abaixo, por fase.
- **Autoria (inciso II)**: o painel não é apresentado como produção exclusivamente humana; o rodapé do painel e o README informam o apoio de IA generativa. O autor revisou o produto e responde por ele.
- **Responsabilidade (inciso III)**: o autor responde integralmente pelo conteúdo, inclusive por eventuais imprecisões. Os cálculos são verificáveis pelos testes automáticos, que comparam o painel com uma implementação independente em NumPy e SciPy.
- **Gestão de dados (inciso IV)**: na construção das versões 3.0.0 a 3.6.0, a ferramenta de IA trabalhou apenas com o código, os textos do painel, documentos públicos de referência (regulamentos da PMDF fornecidos pelo autor, documentação do gov.br DS e normas) e **dados sintéticos**. Nenhuma resposta real de participante foi lida, processada ou enviada à ferramenta.
- **Vedações de dados (inciso V)**: nenhum dado pessoal, sigiloso ou institucional restrito foi submetido à ferramenta.
- **Referências (parágrafo único)**: as referências citadas na documentação foram conferidas nas fontes originais (artigos, normas e regulamentos), e o resultado dessa conferência está registrado no próprio texto quando algum dado precisou de ajuste.

## Ferramentas (art. 3º, I)

<!-- legenda: Ferramenta de inteligência artificial usada, fornecedor e uso -->

| Ferramenta | Fornecedor | Uso |
| --- | --- | --- |
| Claude (modelo configurado na sessão: Claude Opus 5.5), em ambiente de trabalho com execução de código | Anthropic | Programação, testes, revisão visual e de acessibilidade, redação da documentação |

## Dados de treinamento (art. 3º, II)

Os dados de treinamento do modelo não são conhecidos em detalhe pelo autor. A Anthropic descreve, em termos gerais, o uso de dados públicos da internet, dados licenciados e outros conjuntos em suas publicações sobre os modelos. O modelo não foi treinado nem ajustado com dados desta pesquisa.

## Fases e principais comandos (art. 3º, III)

<!-- legenda: Apoio da inteligência artificial e principais comandos do autor em cada fase -->

| Fase | Apoio da IA | Principais comandos do autor |
| --- | --- | --- |
| Versão 2.0 (TCB, 2026) | Construção do painel em arquivo único, gráficos e textos explicativos | Pedidos de gráficos autoexplicativos, válidos com dados futuros; sem dados fixos no código |
| Mudança de instituição e de padrão visual (3.0.0) | Leitura do RIV, do RIB e do PMDF Design System; aplicação do gov.br DS v4 (v3 subsidiária); extração da marca oficial | “vamos aplicar o padrão digital do governo federal, o Design System versão mais atual […] Aplique a versão 3 apenas subsidiariamente”; “vamos mudar a instituição […] precisaremos observar também o padrão visual da PMDF” |
| Pacote para o GitHub (3.0.0) | Divisão do código em módulos, testes, integração contínua, documentação, licenças | “faça o pacote completo para eu colocar no github, com leia-me e etc. precisa ser reprodutível, com rigor técnico-científico, acadêmico e jurídico-legal” |
| Boas práticas do gov.br DS (3.1.0) | Leitura dos guias de boas práticas do gov.br DS 3.7 e do ferramental da v4; reescrita dos estilos em Sass, das classes e do JavaScript; testes de boas práticas e de acessibilidade; regressão visual | “vamos aplicar o Design System do governo federal porque acho que o design da PMDF não contempla tudo que o DS do gov.br contempla, então podemos pegar o DS do gov.br e adaptar a partir das orientações da PMDF. vamos começar com as boas práticas” |
| Fundamentos visuais do gov.br DS (3.2.0) | Leitura dos fundamentos e dos *tokens* da v4 (cor, tipografia, espaçamento, *grid*, elevação, superfície, movimento, estado, iconografia) e das orientações correspondentes da PMDF; reescrita do tema e dos componentes com *tokens* semânticos e Modo Contraste; teste dos fundamentos, com cálculo de contraste; revisão visual dos estados de interação | Continuação do pedido anterior (“vamos aplicar o Design System do governo federal […] vamos começar com as boas práticas”), com a orientação “Continue” para a etapa seguinte, a dos fundamentos |
| Componentes do gov.br DS (3.3.0) | Levantamento do que a v4 publica para componentes (diretrizes e *tokens*, sem código) e do código da v3; adaptação dos componentes do painel às diretrizes da v4, com os *tokens* de componente oficiais e os valores dos componentes da PMDF; inventário e registro da decisão (ADR-0008); teste dos componentes; revisão visual dos estados e da composição (véu dos atalhos, botão flutuante sobre o rodapé) | Continuação do mesmo pedido, com a orientação “Continue” para a etapa seguinte, a dos componentes |
| Conferência com o gov.br DS 3.7.0 (3.4.0) | Conferência regra a regra dos fundamentos visuais e dos utilitários CSS e JavaScript da versão 3.7.0 com o painel, na precedência já definida (v4, 3.7.0 subsidiária, valores da PMDF); correção das lacunas (pausa da atualização automática, pulso finito, matriz de correlações sem depender do mouse, elevação do menu preso ao topo); documentação e testes, inclusive de acessibilidade na leitura ao vivo | Envio das páginas de fundamentos visuais e de utilitários do gov.br DS 3.7.0, como continuação do pedido de aplicar o Design System do governo federal adaptado pela PMDF |
| Padrões, *templates* e escrita (3.5.0) | Barra de acessibilidade do eMAG com alto contraste e controle de animações; página de recursos de acessibilidade e página de erro; estados sem dados, fonte dos gráficos, sombra das rolagens internas e dica do botão só com ícone; leitura dos modelos em Adobe XD (desenhados em SVG só para conferência), com destaque para o *template* de *dashboard*; divisão das funções complexas com os resultados conferidos bit a bit; documentação, ADRs e testes | Pedido de resolver as pendências e conferir os padrões, *templates*, escrita, desenvolvimento *mobile* e acessibilidade do gov.br DS 3.7.0, e envio dos modelos XD, do pacote `core` 3.7.0 e das ilustrações, “principalmente o dashboard” |
| Páginas de documentação e revisão do gov.br DS v4 (3.6.0) | Geração das páginas de Metodologia, Privacidade e ética, Integridade e uso de IA e Licença a partir dos arquivos Markdown, com as fórmulas em MathML, no lugar dos links que abriam ou baixavam arquivos; revisão dos fundamentos, padrões e componentes da versão 4 do gov.br DS (elementos obrigatórios, condicionais e opcionais) à luz do PMDF DS, com a 3.7.0 como subsidiária: botão Página Inicial na trilha, atalhos em grupo com véu e sem marco de navegação, prateleira do rodapé em lista, dica com largura máxima; matriz de conformidade, ADRs e testes | “Cada um desses menus poderia virar uma página, como ‘Acessibilidade’ é atualmente […], ao invés de abrir um arquivo ou baixar um arquivo. Em paralelo, veja os componentes do gov.br e veja o que se aplica ao painel à luz do DS da PMDF. Considere os elementos obrigatórios e opcionais do gov.br”; “Continue e já comece a rever os itens da versão 4 do DS do gov.br, sempre à luz do DS do PMDF” |
| Verificação | Comparação com NumPy/SciPy, auditoria com axe-core e html-validate, inspeção visual em computador e celular, comparação pixel a pixel antes e depois de cada etapa, cálculo do contraste dos pares de cor | Pedido de rigor técnico-científico |
| Privacidade | Identificação de riscos de reidentificação e desenho das proteções (k-anonimato, lotes, evolução em blocos) | Pedido de rigor jurídico-legal |

Os trechos entre aspas reproduzem, com correção ortográfica, os pedidos do autor.

## Revisão humana

O autor deve revisar, antes da publicação: os textos institucionais e da pesquisa (`assets/js/config.js`), os itens do instrumento (`assets/js/instrumento.js`), a lista de verificação do [README](../README.md#antes-de-publicar-lista-de-verificação) e esta declaração, completando-a com o que tiver ocorrido em versões anteriores.
