# Integridade e uso de IA

Declaração elaborada nos termos da **Resolução PGAP nº 04/2026** (Programa de Pós-Graduação Profissional em Administração Pública da UnB), que exige, numa seção própria intitulada “Integridade e Uso de IA”, a confirmação das diretrizes do art. 2º e, havendo uso de IA, a indicação das ferramentas, dos dados de treinamento (quando conhecidos) e de como elas apoiaram cada fase, com os principais comandos (art. 3º).

## Confirmação das diretrizes (art. 2º)

- **Transparência (inciso I)**: o uso de IA neste produto está descrito abaixo, por fase.
- **Autoria (inciso II)**: o painel não é apresentado como produção exclusivamente humana; o rodapé do painel e o README informam o apoio de IA generativa. O autor revisou o produto e responde por ele.
- **Responsabilidade (inciso III)**: o autor responde integralmente pelo conteúdo, inclusive por eventuais imprecisões. Os cálculos são verificáveis pelos testes automáticos, que comparam o painel com uma implementação independente em NumPy e SciPy.
- **Gestão de dados (inciso IV)**: na construção das versões 3.0.0 a 3.6.0, a ferramenta de IA trabalhou apenas com o código, os textos do painel, documentos públicos de referência (regulamentos da PMDF fornecidos pelo autor, documentação do gov.br DS e normas) e **dados sintéticos**. Na versão 3.7.0, para mostrar a estrutura do formulário, o autor anexou à conversa uma cópia da planilha de respostas, que foi carregada na sessão da ferramenta; dela, foi usada só a linha de cabeçalho (os títulos das perguntas). Em 01/12/2026, o autor anexou uma exportação da planilha pública (anonimizada, sem e-mail e já publicada), usada só para conferir as colunas e a contagem de linhas. Nenhuma resposta foi analisada, copiada para o repositório ou usada nos testes, que continuam com dados sintéticos.
- **Vedações de dados (inciso V)**: até a versão 3.6.0, nenhum dado pessoal, sigiloso ou institucional restrito foi submetido à ferramenta. A cópia da planilha anexada na versão 3.7.0 continha respostas e e-mails de participantes. Este registro documenta o compartilhamento ocorrido e distingue esse material da base sintética usada no produto; não constitui declaração de conformidade ética ou jurídica sobre o envio.
- **Referências (parágrafo único)**: as referências citadas na documentação foram conferidas nas fontes originais (artigos, normas e regulamentos), e o resultado dessa conferência está registrado no próprio texto quando algum dado precisou de ajuste.

## Ferramentas (art. 3º, I)

<!-- legenda: Ferramenta de inteligência artificial usada, fornecedor e uso -->

| Ferramenta | Fornecedor | Uso |
| --- | --- | --- |
| Claude (modelo configurado na sessão: Claude Opus 5.5), em ambiente de trabalho com execução de código | Anthropic | Programação, testes, revisão visual e de acessibilidade, redação da documentação |
| ChatGPT | OpenAI | Integração das versões, revisão documental, atualização da interface, conferência de tabelas, testes e publicação no GitHub |

## Dados de treinamento (art. 3º, II)

Os dados de treinamento do modelo não são conhecidos em detalhe pelo autor. A Anthropic descreve, em termos gerais, o uso de dados públicos da internet, dados licenciados e outros conjuntos em suas publicações sobre os modelos. Os detalhes dos conjuntos de treinamento do ChatGPT não são conhecidos pelo autor. Nenhum modelo foi treinado ou ajustado pelo autor com dados desta pesquisa.

## Fases (art. 3º, III)

<!-- legenda: Apoio da inteligência artificial em cada fase -->

| Fase | Apoio da IA |
| --- | --- |
| Versão 2.0 (TCB, 2026) | Construção do painel em arquivo único, gráficos e textos explicativos |
| Mudança de instituição e de padrão visual (3.0.0) | Leitura do RIV, do RIB e do PMDF Design System; aplicação do gov.br DS v4 (v3 subsidiária); extração da marca oficial |
| Pacote para o GitHub (3.0.0) | Divisão do código em módulos, testes, integração contínua, documentação, licenças |
| Boas práticas do gov.br DS (3.1.0) | Leitura dos guias de boas práticas do gov.br DS 3.7 e do ferramental da v4; reescrita dos estilos em Sass, das classes e do JavaScript; testes de boas práticas e de acessibilidade; regressão visual |
| Fundamentos visuais do gov.br DS (3.2.0) | Leitura dos fundamentos e dos *tokens* da v4 (cor, tipografia, espaçamento, *grid*, elevação, superfície, movimento, estado, iconografia) e das orientações correspondentes da PMDF; reescrita do tema e dos componentes com *tokens* semânticos e Modo Contraste; teste dos fundamentos, com cálculo de contraste; revisão visual dos estados de interação |
| Componentes do gov.br DS (3.3.0) | Levantamento do que a v4 publica para componentes (diretrizes e *tokens*, sem código) e do código da v3; adaptação dos componentes do painel às diretrizes da v4, com os *tokens* de componente oficiais e os valores dos componentes da PMDF; inventário e registro da decisão (ADR-0008); teste dos componentes; revisão visual dos estados e da composição (véu dos atalhos, botão flutuante sobre o rodapé) |
| Conferência com o gov.br DS 3.7.0 (3.4.0) | Conferência regra a regra dos fundamentos visuais e dos utilitários CSS e JavaScript da versão 3.7.0 com o painel, na precedência já definida (v4, 3.7.0 subsidiária, valores da PMDF); correção das lacunas (pausa da atualização automática, pulso finito, matriz de correlações sem depender do mouse, elevação do menu preso ao topo); documentação e testes, inclusive de acessibilidade na leitura ao vivo |
| Padrões, *templates* e escrita (3.5.0) | Barra de acessibilidade do eMAG com alto contraste e controle de animações; página de recursos de acessibilidade e página de erro; estados sem dados, fonte dos gráficos, sombra das rolagens internas e dica do botão só com ícone; leitura dos modelos em Adobe XD (desenhados em SVG só para conferência), com destaque para o *template* de *dashboard*; divisão das funções complexas com os resultados conferidos bit a bit; documentação, ADRs e testes |
| Páginas de documentação e revisão do gov.br DS v4 (3.6.0) | Geração das páginas de Metodologia, Privacidade e ética, Integridade e uso de IA e Licença a partir dos arquivos Markdown, com as fórmulas em MathML, no lugar dos links que abriam ou baixavam arquivos; revisão dos fundamentos, padrões e componentes da versão 4 do gov.br DS (elementos obrigatórios, condicionais e opcionais) à luz do PMDF DS, com a 3.7.0 como subsidiária: botão Página Inicial na trilha, atalhos em grupo com véu e sem marco de navegação, prateleira do rodapé em lista, dica com largura máxima; matriz de conformidade, ADRs e testes |
| Dados reais, Libras e leitura (3.7.0) | *Script* de publicação ligado à estrutura real do formulário pelo título das perguntas, sem ler e-mail, unidade, posto ou graduação nem natureza da atividade; publicação a cada envio do formulário, configuração em um passo e recusa de publicar com a planilha de respostas aberta; *widget* do VLibras; blocos recolhíveis fechados por padrão; texto na largura da tela; atualização da seção de dados da página de privacidade; documentação e testes |
| Meta de respostas pela análise de poder (3.8.0) | Conferência numérica, com a SciPy, do dimensionamento decidido pelo autor (191 respostas, com poder de 95,05 %); implementação no painel do quantil da F central, da F não central e da busca do tamanho mínimo, com testes contra valores de referência independentes; troca da meta pela fórmula de Barbetta (2007) pela análise de poder nos avisos, no gráfico da coleta e no Método; reescrita da seção de tamanho da amostra da metodologia, ADR e testes |
| Integração acadêmica (3.7.1 e 3.8.0) | Consolidação do dossiê de entrega e da rastreabilidade, preservação da fonte pública e dos metadados, integração da análise de poder com a versão publicada e verificação dos arquivos e testes |
| Análises históricas (3.9.0) | Análises estatísticas em R sobre a base pública anonimizada (recorte de 2/12/2026): execução, organização em roteiro único comentado e conferência com as tabelas da execução original; memória de cálculo com as fórmulas e os valores intermediários; README da pasta `analises/` e tabelas de referência; integração ao repositório, com ligação na metodologia e testes que conferem as tabelas com as funções do painel |
| Correção do VLibras (3.9.1) | Apoio do ChatGPT no diagnóstico do bloqueio pela política de segurança, na atualização da integração oficial do VLibras 7, na documentação e nos testes de carregamento; nenhuma alteração nos dados ou nos cálculos da pesquisa |
| Consolidação documental (3.9.2) | ChatGPT (OpenAI): comparação da versão de defesa com o repositório, transcrição de tabelas agregadas dos Capítulos 3 a 6 e do Apêndice F, atualização da documentação, metadados versionados e testes de consistência. Não foram fornecidas bases privadas ao ChatGPT nesta revisão; não houve nova estimação estatística. |
| Revisão pós-defesa (3.10.0) | Com apoio do ChatGPT, confrontar a dissertação, a transcrição da defesa e os resultados agregados da conferência. Atualizar a seção de recomendações, explicar os itens adaptados, revisar a documentação e testar os indicadores e seus limites de exibição. |
| Verificação | Comparação com NumPy/SciPy, auditoria com axe-core e html-validate, inspeção visual em computador e celular, comparação pixel a pixel antes e depois de cada etapa, cálculo do contraste dos pares de cor |
| Privacidade | Identificação de riscos de reidentificação e desenho das proteções (k-anonimato, lotes, evolução em blocos) |

## Revisão humana

A identificação institucional e os dados documentais estão em `assets/js/config.js`. A correspondência textual dos itens com os títulos do formulário é verificada automaticamente em `tests/instrumento-formulario.test.mjs`; o histórico e o contexto de uso de IA estão registrados nesta declaração e no `CHANGELOG.md`.

## Relação com a declaração da dissertação

O Capítulo 7 registra o uso de ferramentas de IA na análise, na revisão após a defesa de 29/12/2026 e na conferência estatística de 30/12/2026. O autor informa que forneceu versões da planilha privada de 11, 12 e 23 de dezembro e voltou a submetê-la na conferência. O correio eletrônico serviu para a verificação de duplicidades e a unidade de lotação foi descartada. A análise externa usou posto ou graduação e natureza da atividade em comparações de grupos. Esses dados individuais não integram o painel.

A atualização do produto para a versão 3.10.0 utilizou a dissertação, os registros da defesa e arquivos de conferência com resultados agregados. A comparação das tabelas verifica a precisão publicada e não reestima os modelos. A escolha do estimador, as exclusões, os testes de sensibilidade e a interpretação dos resultados exigem verificação pelo pesquisador. Este registro não constitui declaração de conformidade ética ou jurídica dos compartilhamentos.
