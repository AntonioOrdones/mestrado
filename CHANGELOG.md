# Histórico de mudanças

Formato inspirado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/); as versões seguem o [Versionamento Semântico](https://semver.org/lang/pt-BR/).

## [3.10.0] — 2026-12-30

### Acrescentou

- A seção 14 apresenta recomendações de gestão com prazos, médias por tema e item e indicadores de acompanhamento para os cinco eixos da Tabela 25. As recomendações acompanham os filtros e os limites de exibição.
- A [conferência numérica](analises/conferencia/README.md) compara 676 valores das Tabelas 9 a 19 com resultados agregados. Quatro novos testes cobrem a seleção de indicadores, a proteção de recortes, a direção de EIO1 e a matriz de prioridades.

### Atualizou

- Texto pós-defesa, corte em 23/12/2026 às 15h40. Das 266 respostas, 255 foram válidas e liberadas em 51 lotes. Os modelos latentes principais usaram 241 casos e a regressão, 240. Os recortes de 80 e 179 permanecem identificados no histórico.
- [Dossiê](ENTREGA-ACADEMICA.md), [resultados](analises/RESULTADOS-FINAIS.md), memória de cálculo, metodologia, privacidade, declaração de IA e citação do produto. As capturas das Figuras 18 e 19 correspondem à versão 3.9.2.
- A atualização preserva o instrumento aplicado, a fonte, as fórmulas do painel e as proteções de anonimato.

## [3.9.2] — 2026-12-14

### Acrescentou

- Rastreabilidade da versão de defesa da dissertação: identificação, objetivos, critérios CAPES, DSR e evidências do produto.
- Resultados finais agregados das 179 respostas válidas no corte de 12/12/2026 às 17h00: Tabelas 7 e 9 a 19; componentes da memória final (Tabelas F1 a F11); seções do painel (Tabela 21) e plano de intervenção (Tabela 23). Transcrições da dissertação, sem nova execução dos modelos. A tabela detalhada de perfil com categorias raras não foi republicada.
- Metadados versionados do GitHub, links de acesso e selos de verificação e publicação.

### Corrigiu

- Distinção entre a amostra final de 179 respostas, as 175 liberadas ao painel no corte e o recorte histórico de 80 respostas. O roteiro em R e as 18 tabelas CSV anteriores continuam preservados e identificados como históricos; não são apresentados como reprodução da versão de defesa.
- Dossiê, metodologia, documentação de privacidade, declaração de uso de IA, citação e notas de release alinhados à dissertação. A versão 3.9.1 permanece como registro das capturas de tela da dissertação.
- Testes de consistência da documentação final e do poder estatístico. Nenhuma mudança na fonte pública, nas funções estatísticas, nos instrumentos ou no VLibras.

## [3.9.1] — 2026-12-05

### Corrigiu

- **VLibras**: o navegador bloqueava os arquivos redirecionados pelo serviço oficial ao CDN do projeto. A política de segurança permite o caminho do projeto oficial no CDN, o carregador usa a inicialização automática do VLibras 7 e um teste verifica o redirecionamento com a política ativa. O recurso permanece em todas as páginas, inclusive no celular, e não aparece na impressão. Documentação de segurança, acessibilidade e privacidade atualizada.

## [3.9.0] — 2026-12-04

### Acrescentou

- **Análises da dissertação** em [`analises/`](analises/README.md): roteiro em R (`analises_dissertacao.R`) que reproduz, a partir das exportações da planilha pública, os resultados estatísticos da dissertação — descritivas, confiabilidade, casos atípicos e normalidade, correlações, matriz de prioridade, regressão com erros-padrão HC3 e intervalos BCa, poder, análise fatorial confirmatória e modelos estruturais —, com instruções de execução, impressões digitais SHA-256 do recorte de 2/12/2026, tabelas de referência e [memória de cálculo](analises/MEMORIA-DE-CALCULO.md), correspondente ao Apêndice F da dissertação.
- `.gitignore`: exportações da planilha e saídas locais do roteiro em R ficam fora do controle de versão.
- Testes das análises ([`tests/analises.test.mjs`](tests/analises.test.mjs)): presença do roteiro, do README e da memória de cálculo; tabelas de referência iguais às citadas no README da pasta; conferência, com as funções do painel, das contas que o roteiro e o painel fazem — poder e tamanho mínimo, R² ajustado, F global e valor-p da regressão, valores-p e intervalos de Fisher das correlações, faixas de leitura e matriz de prioridade. Os *links* do README da pasta, da memória de cálculo e do dossiê de entrega passam a ser conferidos.

### Mudou

- README, dossiê de entrega e índice da documentação apontam para a pasta de análises.
- Metodologia (Markdown e página): aponta para a pasta de análises, onde estão as análises inferenciais que o painel não calcula.
- Publicação: o GitHub Pages também recebe a pasta `analises/`, que a documentação passa a citar.
- Integridade e uso de IA: nova linha na tabela de fases, para as análises da dissertação (Markdown e página `uso-de-ia.html`).

### Corrigiu

- Roteiro em R: o quadrante “Ponto forte” tem prioridade “Consolidar”, como no painel e na memória de cálculo (estava “Consolidação”). Nenhuma prática caiu nesse quadrante, e as tabelas não mudam.

## [3.8.0] — 2026-12-02

### Mudou

- **Meta de respostas pela análise de poder estatístico** ([ADR-0017](docs/adr/0017-meta-por-analise-de-poder.md)): no lugar da fórmula para população finita de Barbetta (2007), o painel usa o teste F global da regressão linear múltipla, com a distribuição F não central (Cohen, 1988, 1992; Faul et al., 2007, 2009). Com 4 preditores, f² = 0,10, α = 0,05 e poder de 0,95, o mínimo é de 191 respostas (poder de 95,05 %); a meta operacional é de 200 questionários válidos. Os números são calculados no navegador com os parâmetros de `amostra` em [`config.js`](assets/js/config.js).
- **Dois marcos na coleta**: o aviso “Leia como tendência” vale abaixo do mínimo calculado; entre o mínimo e a meta, o aviso diz quanto falta para a meta. O cartão de progresso e a linha tracejada do gráfico da coleta usam a meta.
- **Método da pesquisa**: população-alvo, parâmetros e resultado da análise de poder, ressalva sobre a modelagem de equações estruturais (Wolf et al., 2013) e poder do teste com o número atual de respostas.
- **Metodologia**: seção 9 reescrita, com as fórmulas, os parâmetros, a sensibilidade do tamanho mínimo ao efeito e ao poder e as novas referências; resumo no README.
- `config.js` traz o identificador da planilha pública anonimizada (`planilha.id`), já usada na publicação. A planilha de respostas do formulário continua fora do repositório.

### Acrescentou

- Preservação do dossiê de entrega, do endereço público do repositório, da referência oficial atualizada de 11.075 policiais militares (Almanaque de 10/11/2026; 1.242 oficiais e 9.833 praças), da rastreabilidade ética e do teste dos 25 itens da versão 3.7.1. A população não entra no dimensionamento por análise de poder.
- Em [`estatistica.js`](assets/js/estatistica.js): quantil da F central, F não central (mistura de Poisson de funções beta incompletas, somada a partir da moda), poder do teste F global, tamanho mínimo da amostra e comparação do efeito com as convenções de Cohen (1992). Em [`analise.js`](assets/js/analise.js): `planoAmostral`, usado pelo recorte e pelo total.
- Testes: quantis, F não central (inclusive com λ grande) e poder conferidos com a SciPy; tamanhos mínimos conferidos com uma busca linear independente; marcos de mínimo e meta; meta operacional nunca abaixo do mínimo; metodologia e README coerentes com os parâmetros de `config.js`.

### Removeu

- O cálculo de Barbetta (2007) (`tamanhoAmostra`) e os parâmetros `margensErro` e `margemMeta`.

### Corrigiu

- Concordância no aviso da coleta: “falta 1 resposta” no singular.

## [3.7.1] — 2026-12-01

### Entrega à PMDF e à banca do mestrado

- Dossiê de entrega institucional e acadêmica consolidado em `ENTREGA-ACADEMICA.md`, com autoria, orientação, finalidade, acesso, metodologia, ética e referência para citação.
- Documentação pública revisada para apresentar o produto e os registros oficiais sem listas abertas de preparação ou afirmações não comprovadas sobre emendas e autorizações.
- População de referência histórica atualizada para **10.476 policiais militares**, segundo dados datados de **02/02/2026** (1.230 oficiais e 9.246 praças); dimensionamento correspondente de **386 respostas** para erro de 5% e **100** para 10%.
- Teste de regressão acrescentado para comparar integralmente os **25 itens** do painel aos títulos do formulário aplicado na PMDF, usando apenas o cabeçalho sem dados de participantes.
- Identificação da versão, metadados de citação, documentação da metodologia e exemplos numéricos sincronizados; registro de metadados meramente sugeridos retirado do projeto final.

## [3.7.0] — 2026-11-30

### Acrescentou

- **Atualização a cada resposta do formulário** ([ADR-0016](docs/adr/0016-publicacao-a-cada-envio.md)): o *script* de publicação ganhou o gatilho de envio do formulário e, de reserva, um a cada hora, com uma trava para envios quase simultâneos; `configurarPublicacao()` cria e compartilha a planilha pública, publica e instala os gatilhos em um passo e mostra o identificador para `config.js`. O painel continua relendo a planilha pública a cada 5 minutos.
- **Colunas pelo título das perguntas**: o *script* acha as colunas do formulário aplicado na PMDF (35 colunas) pelo título, confere os 25 itens pelas dimensões e lê só o necessário, em blocos; e-mail, Unidade Policial Militar, posto ou graduação e natureza da atividade nunca são lidos. Se o formulário mudar, o *script* para e diz qual pergunta não encontrou.
- **Recusa de publicar com a planilha de respostas aberta** a qualquer pessoa com o *link* ou a todo o domínio.
- **Tradutor de Libras** ([ADR-0015](docs/adr/0015-widget-vlibras.md)): *widget* do VLibras em todas as páginas, iniciado por [`assets/js/libras.js`](assets/js/libras.js), sem *script* embutido; sem acesso ao serviço, a área do *widget* some e a página continua igual.
- Testes: leitura pelo título com a linha de cabeçalho do formulário real (só os títulos), formulário diferente do esperado, colunas nunca lidas, montagem das linhas a partir dos blocos, blocos recolhidos, política de segurança só com o Google e o VLibras e *widget* ausente sem o serviço.

### Mudou

- **Blocos recolhíveis fechados por padrão**: “Como ler” passa a começar recolhido, como “Ver dados em tabela”; os gráficos ficam sempre à vista. Na impressão, todos se abrem.
- **Texto na largura da tela**: sem a medida máxima de 75 caracteres nas páginas de documentação, na introdução, nas mensagens, nas notas e na página de erro; o texto ocupa a largura do cartão e acompanha o tamanho da janela.
- **Privacidade e ética**: a seção “Que dados circulam” descreve a planilha de respostas com as sete perguntas de perfil e o e-mail, o *script* (o que lê e o que nunca lê), a planilha pública, o painel e o VLibras; o modelo de ameaça e a lista de verificação tratam da publicação na Web.
- **Integridade e uso de IA**: sem a coluna “Principais comandos do autor”; a declaração registra que, na 3.7.0, a cópia da planilha de respostas anexada para mostrar a estrutura foi carregada na sessão da ferramenta e que só a linha de cabeçalho foi usada.
- Política de segurança: libera só o VLibras além do Google, com `'unsafe-eval'`, `'wasm-unsafe-eval'` e estilo embutido, que o *widget* exige.
- Documentação: [`configurar-planilha.md`](docs/configurar-planilha.md) e [`dicionario-de-dados.md`](docs/dicionario-de-dados.md) com a estrutura real do formulário e a configuração em um passo.

### Decidiu

- Não apontar o painel para a planilha do formulário nem gravar o identificador dela no repositório: ela tem e-mail, unidade e posto ou graduação. O painel lê a planilha pública gerada pelo *script*.
- Não publicar natureza da atividade, unidade nem posto ou graduação (identificação e k-anonimato com amostra pequena).

## [3.6.0] — 2026-11-30

### Acrescentou

- **Páginas da documentação**: Metodologia, Privacidade e ética, Integridade e uso de IA e Licença viraram páginas do painel ([`metodologia.html`](metodologia.html), [`privacidade-e-etica.html`](privacidade-e-etica.html), [`uso-de-ia.html`](uso-de-ia.html) e [`licenca.html`](licenca.html)), com a mesma barra institucional, cabeçalho, trilha e rodapé; os *links* do rodapé não abrem mais o Markdown cru nem baixam o `LICENSE` ([ADR-0013](docs/adr/0013-paginas-de-documentacao.md)).
- **Gerador das páginas** ([`ferramentas/gerar-paginas.mjs`](ferramentas/gerar-paginas.mjs), `npm run paginas`): converte os arquivos Markdown com tabelas acessíveis (legenda, cabeçalho de coluna e de linha, rolagem focável), citações como mensagens, termos em inglês com `lang="en"`, *links* para as páginas ou para o repositório e fórmulas em MathML, sem estilo embutido; sincroniza as partes comuns nas páginas escritas à mão. `npm run paginas:verificar` roda na integração contínua e antes da publicação.
- **Licença**: resumo em português ([`docs/licenca.md`](docs/licenca.md)), o que a licença não cobre, como citar e o texto integral do `LICENSE`, palavra por palavra, em inglês, com *links* para o resumo e a tradução da Creative Commons.
- **Conformidade com o gov.br DS v4** ([`docs/conformidade-govbr-v4.md`](docs/conformidade-govbr-v4.md), [ADR-0014](docs/adr/0014-revisao-govbr-v4.md)): os 29 componentes, os 10 padrões e os fundamentos da documentação da v4, com o uso de cada elemento (obrigatório, condicional ou opcional), à luz do PMDF DS e com a 3.7.0 subsidiária.
- Testes: páginas da documentação em dia com o Markdown, legendas e cabeçalhos das tabelas, fórmulas em MathML, fidelidade do texto da licença, elementos obrigatórios da v4 na marcação, axe nas sete páginas e o grupo de atalhos no primeiro Tab.

### Mudou

- **Trilha** (gov.br DS v4, Breadcrumbs): começa pelo botão Página Inicial (ícone de casa, ênfase terciária, com dica), obrigatório na v4, seguido do separador e da página atual; a mesma trilha em qualquer largura de tela, com a página atual quebrando linha alinhada ao botão.
- **Atalhos** (gov.br DS v4, Skip Link): grupo de itens em lista, sem marco de navegação, que aparece inteiro no topo e ao centro no primeiro Tab, com o véu atrás; em coluna no celular; entrada com a atenuação da PMDF, sem salto.
- **Prateleira do rodapé** em lista (`ul`), com as páginas novas; o item “Código-fonte” aparece quando o repositório está configurado.
- **Dica** (gov.br DS v4, Tooltip): largura máxima de 256 px, com quebra de linha, e posição pelo lado livre do botão.
- Documentação: termos em inglês em itálico (*survey*, *endpoint*) e títulos de obras em inglês marcados com `lang="en"` nas referências; legendas das tabelas.
- Publicação: o GitHub Pages recebe todas as páginas, as ferramentas e o `CITATION.cff`, e a página de erro reescreve os caminhos de qualquer página.

### Decidiu

- Manter a trilha, embora a v4 a recomende para sites com mais de dois níveis: o *template* Base e o *template* de erro a incluem, o PMDF DS a pede nas páginas abaixo da inicial e ela atende ao critério 2.4.8 da WCAG.
- Manter os valores da PMDF onde a v4 diverge da identidade: sem *bounce* nem entrada elástica, frases em caixa normal em botões e títulos, Lucide, raios e fontes da PMDF; siglas soletradas em maiúsculas.
- Manter o estado sem dados em cada bloco (padrão Dashboard da PMDF), com a explicação única da tela na mensagem do topo e no status do cabeçalho.

## [3.5.0] — 2026-11-29

### Acrescentou

- **Barra de acessibilidade do eMAG** (seção 4.3) em todas as páginas: *link* “Acessibilidade” com o símbolo de acessibilidade em destaque (Lei 13.146/2015, art. 63) e botões de alternância “Alto contraste” e “Sem animações” ([ADR-0010](docs/adr/0010-barra-de-acessibilidade-alto-contraste-e-movimento.md)).
- **Alto contraste** (eMAG, seção 4.2): fundo preto, texto branco, *links* amarelos e sublinhados, ícones e contornos brancos e 7:1 ou mais, como camada de *tokens* do tema; os gráficos se redesenham nas cores do alto contraste, com os matizes de cada situação; a impressão continua no tema claro.
- **Sem animações** na própria página (gov.br DS 3.7.0, Movimento), além da preferência de movimento reduzido do sistema. As duas escolhas ficam no endereço (`?contraste=alto`, `?movimento=reduzido`) e acompanham os *links*; nada é gravado no navegador.
- **Página de recursos de acessibilidade** ([`acessibilidade.html`](acessibilidade.html), eMAG, seção 4.5): atalhos por navegador, alto contraste, animações, atualização automática, gráficos e tabelas, ampliação, Libras, testes feitos, limites e contato.
- **Página de erro** ([`404.html`](404.html)) com a estrutura do *template* Erro do gov.br e a voz da PMDF; a publicação no GitHub Pages reescreve os caminhos dela a partir da raiz do *site*.
- **Trilha de navegação** nas páginas auxiliares (gov.br DS 3.7.0 e PMDF DS, Breadcrumb), reduzida ao nível anterior no celular.
- **Estados sem dados** com ícone, título e texto (PMDF DS, Estado), distinguindo carregando, sem respostas, sem resultado no recorte, oculto pelo anonimato, erro e fonte não configurada; os gráficos começam em “carregando”, nunca vazios antes da primeira leitura.
- **Fonte dos dados** no rodapé de cada gráfico, com a hora da leitura (gov.br DS 3.7.0, Gráfico); títulos nos eixos da distribuição das respostas, da concordância e do perfil.
- **Sombra nas rolagens internas** (gov.br DS 3.7.0, *Content overflow*): tabelas largas e menu de seções no celular mostram a sombra na borda que esconde conteúdo.
- **Dica no botão “voltar ao início”** (gov.br DS v4, Tooltip; *template* de *dashboard*), no *hover* e no foco, dispensável com Esc.
- Número da página na impressão (“Página n de N”), como no modelo de relatórios do gov.br.
- Documentação: [`docs/padroes.md`](docs/padroes.md) (padrões, *templates*, escrita, *mobile* e conferência com o *template* de *dashboard*) e os ADRs [0010](docs/adr/0010-barra-de-acessibilidade-alto-contraste-e-movimento.md), [0011](docs/adr/0011-vlibras.md) e [0012](docs/adr/0012-templates-e-dashboard.md).
- Testes: estrutura das três páginas (barra, cabeça e rodapé idênticos, versão, caminhos da página de erro), escrita (sem exclamação nem “clique aqui”), contraste do alto contraste (7:1), axe no alto contraste, sem animações e nas páginas novas, e os botões da barra.

### Mudou

- “Limpar filtros” com o ícone de borracha; “Como ler” com o ícone de ajuda; *link* da licença com ícone e aviso de outro *site*; UnB e WCAG como abreviaturas com o nome por extenso.
- Escala divergente das respostas de 1 a 5 em *tokens* próprios (`--pmdf-grafico-divergente-*`), lidos pelo gráfico de distribuição.
- O texto sobre a dispersão diz “pontos de cor mais intensa” (antes, “mais escuros”, que não vale no alto contraste).
- Treze funções de análise, leitura de dados, estatística, interface e gráficos foram divididas em funções menores (nenhuma acima do limite de complexidade do Biome), com os resultados conferidos bit a bit antes e depois em todos os recortes da demonstração e em casos de borda.

### Decidiu

- **VLibras** pelo próprio usuário (extensão, programa ou aplicativo), sem o *widget* na página, que traria código de terceiros e coleta de métricas ([ADR-0011](docs/adr/0011-vlibras.md)).
- Do *template* de *dashboard*, fica de fora a personalização de painéis (gestão, inclusão e exclusão de cartões), que pressupõe usuário identificado e gravação de preferências ([ADR-0012](docs/adr/0012-templates-e-dashboard.md)).

## [3.4.0] — 2026-11-29

### Mudou

- **Conferência com o gov.br DS 3.7.0**: os fundamentos visuais (cores, espaçamento, *grid*, superfície, elevação, movimento e tipografia) e os utilitários CSS e JavaScript da versão 3.7.0 foram conferidos regra a regra com o painel, com a v4 prevalecendo onde orienta e os valores da PMDF ([`docs/fundamentos.md`](docs/fundamentos.md#conferência-com-o-govbr-ds-370), [`docs/utilitarios.md`](docs/utilitarios.md), [ADR-0009](docs/adr/0009-conferencia-govbr-3-7-e-utilitarios.md)). Os utilitários do gov.br não são carregados: a marcação usa só classes de componente, que leem os mesmos *tokens*.
- **Menu de seções**: fica plano enquanto está no fluxo da página e ganha sombra só quando fica preso ao topo, por cima do conteúdo (gov.br DS 3.7.0, Elevação: *sticky header* na camada 3 e *content overflow*; v4: Header fixo no nível 3). A sombra é a da gaveta da PMDF voltada para baixo (antes, uma sombra de cartão quase invisível o tempo todo).
- **Matriz de correlações**: as siglas dos temas são abreviaturas com o nome por extenso (`abbr`, eMAG 3.1, recomendação 3.12), e a nota explica onde ver o número de respostas e o valor-p.

### Acrescentou

- **Pausa da atualização automática** (WCAG 2.2.2; gov.br DS 3.7.0, Movimento): na leitura ao vivo, o botão “Pausar atualização automática” interrompe a leitura a cada 5 minutos; o status passa a “Atualização pausada”, e “Atualizar dados” continua disponível. Na demonstração, que não se atualiza sozinha, o botão não aparece.
- “Ver dados em tabela” na matriz de correlações, com r, número de respostas, valor-p e leitura de cada par de temas.
- Teste de acessibilidade da leitura ao vivo (CSV sintético do próprio servidor, sem rede externa), com a pausa acionada; testes de movimento (nenhuma animação repetida por 5 s ou mais), da sombra do que fica preso ao topo, do controle de pausa, do menu preso e da matriz.
- Documentação: [`docs/utilitarios.md`](docs/utilitarios.md), seção de conferência com a 3.7.0 em [`docs/fundamentos.md`](docs/fundamentos.md) e o [ADR-0009](docs/adr/0009-conferencia-govbr-3-7-e-utilitarios.md).

### Corrigiu

- O pulso do indicador “carregando” se repetia sem fim enquanto a planilha não respondia (até 15 s); agora para em três ciclos (3,6 s), abaixo dos 5 s a partir dos quais um movimento automático precisa de pausa.
- O número de respostas e o valor-p de cada par da matriz de correlações, e os nomes dos temas por trás das siglas, só apareciam ao passar o mouse (atributo `title`), fora do alcance do teclado, do toque e de muitos leitores de tela.
- Nos cabeçalhos das tabelas, os símbolos estatísticos apareciam em maiúsculas (R, N, VALOR-P), o que muda o sentido (N é o efetivo; n, as respostas); agora mantêm a caixa, como as letras gregas, e “Valor-p” não quebra no hífen.

## [3.3.0] — 2026-11-28

### Mudou

- **Componentes do gov.br DS v4** com os valores da PMDF ([`docs/componentes.md`](docs/componentes.md), [ADR-0008](docs/adr/0008-componentes-do-govbr.md)): a v4 publica as diretrizes e os *tokens* de componente, mas ainda não o código dos componentes; os componentes do painel seguem a diretriz da v4 e leem os *tokens* de componente oficiais (Button, Message, Tag, Header, Institutional Bar, Footer, Skip Link, Card, Form Label e Tooltip), e o tema dá a eles os valores dos componentes da PMDF. Nada do código da v3 é carregado; a previsão de trocar os componentes pelos `br-*` (ADR-0002 e ADR-0006) foi revista.
- **Botão**: ênfases, estados, foco e versão de contraste pelos *tokens* do Button. A ênfase secundária passa à variante “contorno” da PMDF (fundo transparente, borda de campo de 3:1 e texto principal; era branca, com borda e texto azuis) e a terciária, à variante “fantasma” (texto principal). O botão “voltar ao início” passa a ser um botão icônico de ênfase primária.
- **Mensagem** (Message, tipo Global, com os valores do Alerta da PMDF): raio de controle nos quatro cantos (eram só os da direita), sombra de cartão no nível 1 de elevação, ícone de 20 px (era 24) e vão de 8 px entre ícone e texto (era 12).
- **Rodapé** (Footer): densidade espaçosa do gov.br no minimapa (32 px acima e abaixo, eram 40); colunas pela largura mínima de 200 px do gov.br, sem ponto de quebra fixo (três colunas já a 768 px); identificação institucional no estilo “meta” da PMDF.
- **Recolhimento** (padrão Collapse): “Como ler” e “Ver dados em tabela” têm o identificador de seta do Lucide, que gira ao abrir. Em “Como ler”, era um triângulo desenhado com bordas; “Ver dados em tabela” não indicava se estava aberto.
- **Atalhos de teclado** (Skip Link): véu azul da PMDF sobre a página enquanto um atalho tem o foco.
- **Dica dos gráficos** (Tooltip): recuo de 8 px (era 10) e raio de controle de 6 px (era 4).
- **Seleção dos filtros**: borda na cor primária ao receber o foco, além do anel (PMDF, Campo).
- Status do cabeçalho, *chip*, cabeçalho, barra institucional e cartão passam a ler os *tokens* dos componentes correspondentes, sem mudança de aparência.

### Acrescentou

- Teste dos componentes (`tests/componentes.test.mjs`): todo *token* usado tem definição; cada componente com equivalente consome os *tokens* de componente oficiais e cita o componente do gov.br; botão sem *tokens* de estado diretos e com versão de contraste; valores da PMDF no tema; nada da v3 carregado; inventário completo.
- Documentação: [`docs/componentes.md`](docs/componentes.md), com o inventário dos 33 componentes, as correspondências com o gov.br e a PMDF, o Modo Contraste e os desvios, e o [ADR-0008](docs/adr/0008-componentes-do-govbr.md).

### Corrigiu

- No fim da rolagem, o botão flutuante “voltar ao início” cobria o fim das últimas linhas dos créditos do rodapé, e podia cobrir um elemento em foco junto à borda inferior (WCAG 2.4.11): o rodapé termina com a folga do botão (`--pmdf-folga-flutuante`) e a rolagem até um elemento em foco a desconta (`scroll-padding-bottom`).

## [3.2.0] — 2026-11-28

### Mudou

- **Fundamentos visuais do gov.br DS v4** aplicados com as orientações da PMDF ([`docs/fundamentos.md`](docs/fundamentos.md), [ADR-0007](docs/adr/0007-fundamentos-visuais.md)): o gov.br define os papéis (*tokens* e regras de uso de cada fundamento) e a PMDF dá os valores quando tem orientação própria; a acessibilidade pode endurecer qualquer valor.
- **Cor**: os componentes e os gráficos passam a usar só papéis semânticos — as funções de cor do gov.br e papéis complementares da PMDF com nome de função (estados com fundo, traço e texto; paleta de gráficos; títulos; destaque) —, e a cromia da PMDF fica só no tema.
- **Modo Contraste do gov.br** nas 16 faixas de seção e no rodapé, com os valores de contraste da PMDF (branco para o que se aciona, amarelo para o que marca). No rodapé, o *hover* dos links passa de texto amarelo para o véu branco do gov.br.
- **Tipografia**: estilos tipográficos compostos da PMDF, gerados como *tokens* e aplicados pelo *mixin* `tipografia()`, também no papel dos estilos do gov.br (h1 a h6, rótulo, legenda, campo, código). Botões em 14 px (eram 15), como no componente Botão da PMDF; rótulos dos filtros em 14 px, na escala da PMDF (eram 14,2 px); títulos do rodapé no estilo sobretítulo (rastreio de 0,3 em).
- **Estado**: *hover* pelas sobreposições do gov.br com as cores de *hover* da PMDF; pressionado por sombra interna; desabilitado com opacidade 0,5 (era 0,3) e cursor “não permitido”; resumo de “Como ler” e de “Ver dados em tabela” com *hover*.
- **Elevação, superfície e movimento**: níveis de elevação do gov.br com as sombras da PMDF (o botão “voltar ao início” ganhou a sombra flutuante da PMDF); camadas, espessuras de borda, raios e opacidades só por *token*; durações e atenuações da PMDF nos estados do gov.br, sem efeito elástico, e gráficos com a duração “lenta” da PMDF (300 ms, eram 350).
- ***Grid***: medianiz do gov.br na densidade da PMDF (16 px no celular, 24 px no computador); entre 576 e 991 px, as grades de duas colunas ficaram com 16 px entre colunas (eram 24).
- **Iconografia**: ícones de 16 px com traço 1,75 (PMDF); ícone dos chips de 14 para 16 px e de “Ver dados em tabela” de 18 para 20 px; seta da seleção em 20 px.
- O botão “voltar ao início” saiu do rodapé para o fim do conteúdo principal, fora da área de contraste.

### Acrescentou

- Arquivo oficial do Modo Contraste do tema claro (`govbr-ds-contraste.css`, sem alteração), gerado pelo mesmo *script* dos *tokens*.
- Teste dos fundamentos (`tests/fundamentos.test.mjs`): primitivos fora dos componentes e dos gráficos, contraste de 42 pares de cor calculado a partir do tema, Modo Contraste, estilos tipográficos, espaçamento, bordas, raios, opacidades, camadas, sombras, transições, movimento reduzido, estados e ícones.
- Documentação: [`docs/fundamentos.md`](docs/fundamentos.md), com a matriz de conformidade, os valores, a correspondência de nomes com o PMDF Design System e as limitações.

### Corrigiu

- Item atual do menu de seções marcado com filete amarelo, que tinha 1,5:1 sobre o branco (WCAG 1.4.11): agora é o estado “Ativo” do gov.br, em azul, com filete de 4 px.
- Anel de foco do botão “voltar ao início” e dos atalhos de teclado: ficava por fora, em amarelo sobre a página clara (1,5:1); agora fica por dentro do controle, sobre o azul (10,9:1).
- “Ver dados em tabela” com alvo de 36 px no celular: agora tem 44 px, o mínimo da PMDF para toque.
- Documentação da cromia: o azul 60 tem 4,4:1 sobre o branco, e não 4,6:1; não é usado como cor de texto.

## [3.1.0] — 2026-11-28

### Mudou

- **Padrões**: o gov.br DS passa a ser o sistema-base, adaptado pelas orientações da PMDF ([ADR-0002](docs/adr/0002-precedencia-dos-padroes-visuais.md), revisto). Em marca, vale a PMDF; em estrutura, comportamento, acessibilidade e código, vale o gov.br.
- **Estilos**: CSS reescrito em Sass (SCSS), em Atomic Design, com cada componente em blocos de *mixins* (*tokens*, padrão e variações), *media queries mobile first* e nenhum valor fixo fora dos *tokens*. O CSS compilado (`painel.css` e `painel.min.css`) continua no repositório, e a página carrega a versão minificada ([ADR-0006](docs/adr/0006-ferramental-e-boas-praticas-do-govbr.md)).
- **Classes**: padrão do gov.br DS, com prefixo `painel-`, *kebab-case* e variações por classe, no lugar da notação BEM. As cores da legenda do plano de ação saíram do *script* para o CSS.
- **JavaScript**: ES6, com os componentes de interface em classes no modelo do gov.br (`componentes.js`: status, menu de seções e filtros), comportamentos ligados por `data-acao` e funções públicas documentadas com JSDoc. O *script* do Apps Script também passou para ES6.
- **HTML**: *doctype* em minúsculas, modo de compatibilidade, formatação do Prettier e meta-descrição de até 155 caracteres.
- **Navegadores suportados** declarados e justificados: Chrome e Edge 87+, Firefox 85+, Safari 15.4+.
- A aparência não mudou: as capturas em seis estados (tela larga, *tablet*, celular, celular com filtro, impressão e planilha não configurada) ficaram idênticas, pixel a pixel, às da versão 3.0.0.

### Acrescentou

- Ferramental de qualidade do gov.br DS v4, nas mesmas versões (exceto o Puppeteer, atualizado por segurança): Biome, Prettier, stylelint, html-validate (*presets* `recommended`, `a11y` e `prettier`), markdownlint, cspell, commitlint, husky e lint-staged; `npm run verificar` reúne tudo.
- Testes de boas práticas (`tests/boas-praticas.test.mjs`) e de acessibilidade com Puppeteer e axe-core (`npm run test:a11y`); a integração contínua também confere se o CSS compilado corresponde aos fontes.
- Atalhos de teclado do eMAG: “Ir para o conteúdo” (1), “Ir para o menu” (2) e “Ir para o rodapé” (4).
- Documentação: [`docs/boas-praticas.md`](docs/boas-praticas.md), com a conformidade a cada guia e manual do gov.br e os desvios justificados; geração de SassDoc e JSDoc (`npm run docs:sass` e `npm run docs:js`).

### Corrigiu

- Matriz de correlações: ao passar o ponteiro sobre uma linha, as células perdiam a cor e o texto branco ficava ilegível.
- Cores com transparência nos gráficos: a função passou a aceitar hexadecimais de três dígitos, porque o CSS minificado encurta `#ffffff` para `#fff`; sem isso, o contorno branco dos rótulos da matriz de prioridade sumiria.
- A mensagem exibida quando a biblioteca de gráficos não carrega passa a mencionar a possibilidade de navegador desatualizado.

## [3.0.0] — 2026-11-27

### Mudou

- **Instituição**: o painel passa a atender a Polícia Militar do Distrito Federal (antes, Sociedade de Transportes Coletivos de Brasília — TCB). Textos institucionais, população de referência (N = 11.300) e rótulos da EIO passam a vir de `config.js`.
- **Identidade visual**: Regulamento de Identidade Visual da PMDF (Portaria nº 1.299/2022) e PMDF Design System sobre o Padrão Digital de Governo (gov.br DS v4, com a v3 subsidiária). Marca oficial extraída do RIV.
- **Arquitetura**: arquivo único dividido em módulos testáveis (UMD), sem etapa de compilação; bibliotecas e fontes hospedadas no repositório com versões fixas.
- **Gráficos**: cores de situação no lugar de cores por tema; minigráficos no lugar do gráfico de cinco linhas; perfil em barras (rosca só para 2 ou 3 partes); par do Venn e tema da dispersão escolhidos pelos dados; rótulos que se adaptam a telas estreitas; legendas para todas as marcas.
- **Faixas de correlação**: legenda completa, com a faixa “desprezível” (Hinkle; Wiersma; Jurs, 2003); a matriz de prioridade passa a falar em ligação “alta” e “baixa”.

### Acrescentou

- *Script* de publicação da planilha pública (`ferramentas/apps-script/`): minimização, sem data e sem texto livre, lotes, k-anonimato (k = 5) e supressão monotônica; abas agregadas “coleta” e “evolucao”.
- Proteções na tela: visões individuais só com 10 ou mais respostas; evolução das médias em blocos de 5.
- Testes automáticos contra NumPy/SciPy, validação de HTML e integração contínua; publicação pelo GitHub Pages.
- Política de segurança de conteúdo; modo intranet (CSV no próprio servidor).
- Documentação: metodologia, dicionário de dados, configuração, privacidade e ética, acessibilidade, Design System, marca, uso de IA, publicação e registros de decisão.

### Corrigiu

- Leitura de colunas: removida a via que, em caso de erro, baixava todas as colunas (inclusive e-mail).
- Letra α exibida como “A” nos cabeçalhos em caixa-alta.
- Rótulo “neutro” sobreposto à primeira barra; rótulos sobrepostos na matriz de prioridade e no Venn; tabela do α cortada.

## [2.0] — 2026-07-14

Painel da pesquisa na TCB, em arquivo HTML único, com leitura ao vivo da planilha (JSONP/gviz), 16 seções, textos “Como ler” e seção de método.
