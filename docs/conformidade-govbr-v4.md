# Conformidade com o gov.br DS v4, à luz do PMDF DS

Conferência, item a item, do que a documentação da versão 4 do gov.br DS publica — fundamentos, padrões e componentes, com o uso de cada elemento da anatomia (obrigatório, condicional ou opcional) — com o que o painel faz. Documentação consultada em 30/11/2026 (versão 4 *alpha*, `next-ds.estaleiro.serpro.gov.br`). Decisão em [ADR-0014](adr/0014-revisao-govbr-v4.md).

Precedência ([ADR-0002](adr/0002-precedencia-dos-padroes-visuais.md)): legislação e acessibilidade (eMAG, Lei nº 13.146/2015, WCAG 2.2) primeiro; a **v4 define papéis, anatomia e comportamento** e prevalece sobre a 3.7.0, que fica **subsidiária**; o **PMDF DS dá os valores**, a identidade, o tom e a voz.

Situações usadas nas tabelas:

- **Atende**: todos os elementos obrigatórios e os condicionais cuja condição existe, com o comportamento e a acessibilidade da v4.
- **Atende, com valores da PMDF**: como acima, com cor, fonte, raio, ícone ou movimento da PMDF.
- **Não se aplica**: o painel não tem a função (o motivo está na linha).

## Componentes

### Usados no painel

| Componente | Elementos e uso na v4 | No painel | Situação |
| --- | --- | --- | --- |
| Action Group | Ações de um mesmo contexto, exibidas diretamente ou num menu de transbordamento | Ações do cabeçalho do painel (pausar a atualização automática, atualizar dados, imprimir), exibidas diretamente; no celular, quebram em linhas | Atende |
| Breadcrumbs | Botão Página Inicial (obrigatório), separador (condicional), página ancestral (condicional), página atual (obrigatória), botão de condensação e menu de páginas ancestrais (condicionais) | Botão Página Inicial só com ícone, ênfase terciária, nome “Página inicial do painel” e dica; separador `chevron-right` decorativo; página atual com `aria-current="page"`, que é a única a quebrar linha; sem ancestrais nem condensação (dois níveis); rótulo igual ao do rodapé; abaixo do cabeçalho e acima do título | Atende, com valores da PMDF |
| Button | Superfície (obrigatória); rótulo e ícone (condicionais); ênfases primária, secundária e terciária; alvo mínimo de 24 px, ideal de 44 px | Tipos textual e icônico, três ênfases, 40 px no computador e 44 px no celular; raio de 6 px no lugar da pílula | Atende, com valores da PMDF |
| Card | Superfície (obrigatória); mídia, conteúdo, ações e apoio contextual (opcionais); cartão informativo não recebe foco | Cartões de conteúdo, sem foco, com título quando agrupam assunto; raio de 8 px | Atende, com valores da PMDF |
| Divider | Borda (obrigatória); rótulo (opcional); decorativo fica fora da árvore de acessibilidade | Divisórias em borda de CSS (prateleira do rodapé, sumário, cabeçalho) e separador da barra institucional com `aria-hidden` | Atende |
| Footer | Superfície (obrigatória); assinatura, minimapa, rótulo da categoria, ícone e rótulo do item, *links* sociais, prateleira institucional (fortemente recomendada), identificação institucional (opcionais); separador (condicional) | Superfície de contraste em sangria; colunas de identificação com título (organização, apoio, equipe e contato); prateleira institucional em lista com 5 itens (6 com o código-fonte) que se entendem sozinhos; identificação com licença, CAAE, parecer, versão e avisos; separador sólido, como o *token* `br.footer.borderStyle.default`; sem assinatura (a marca está no cabeçalho de página) e sem *links* sociais (a pesquisa não tem canais oficiais) | Atende, com valores da PMDF |
| Form Label | Rótulo visível associado ao campo | Rótulos dos filtros com `for` | Atende |
| Header | Superfície e identificador principal (obrigatórios); subtítulo (condicional); indicador de status, busca, grupo de ações, *sign-in* e avatar (opcionais); controles de menu, retorno e fechamento e separador (condicionais) | Nome do produto em uma linha, subtítulo, indicador de status da leitura da planilha (um por vez), até 3 ações, separador inferior; sem busca, menu global ou autenticação; nas páginas auxiliares, o nome leva ao painel; `<header>` como marco de banner, com o menu de seções logo abaixo, em `<nav>` com nome | Atende, com valores da PMDF |
| Icon | Contêiner e ícone (obrigatórios); decorativo oculto | Ícones Lucide do PMDF DS em SVG, todos com `aria-hidden` e sempre com texto ou nome acessível | Atende, com valores da PMDF |
| Institutional Bar | Superfície (obrigatória); identificador institucional, identificador complementar e funcionalidades institucionais (opcionais, de 3 a 5); separador (condicional); região com nome próprio, não `<header>` | Nome da corporação e “Governo do Distrito Federal” em texto, com separador; barra de acessibilidade com 3 itens; `<section>` com nome (região), acima do cabeçalho | Atende, com valores da PMDF |
| List | Superfície, item e conteúdo (obrigatórios) | Listas nativas (`ul`, `ol`) nos atalhos, no menu de seções, nas legendas, na prateleira e no sumário | Atende |
| Loading | Indicador animado (obrigatório); status (opcional); não recebe foco; anunciado uma vez; nome acessível obrigatório | Ponto pulsante do status do cabeçalho com o texto “Conectando à planilha…” em `role="status"`; o pulso para depois de algumas repetições | Atende, com valores da PMDF |
| Message | Na v4, só *tokens* e acessibilidade publicados; anatomia da 3.7.0: superfície e mensagem (obrigatórias), ícone, título e fechar (opcionais) | Mensagens globais e contextuais com ícone, título e texto; avisos fixos sem papel de região viva, dinâmicos com `role="alert"` ou `aria-live` | Atende, com valores da PMDF |
| Select | Entrada de dados e painel de opções (obrigatórios) | `<select>` nativo (variante “nativo” do Select da PMDF), com o painel de opções do sistema | Atende, com valores da PMDF |
| Skip Link | Grupo de itens, rótulo do item e véu (obrigatórios); primeiro elemento, oculto até o Tab, no topo e ao centro; coluna em tela estreita; não é região de navegação | Lista com “Ir para o conteúdo”, “Ir para o menu” (só no painel) e “Ir para o rodapé”, com a tecla de acesso do eMAG; o grupo aparece inteiro no primeiro Tab, no nível 4 de elevação, com o véu azul da PMDF; sem salto na entrada | Atende, com valores da PMDF |
| Tag | Superfície (obrigatória); sobreposição, caixa interativa e remover (condicionais ou opcionais); informativa não recebe foco | *Chips* de situação e de etapa, só informativos | Atende, com valores da PMDF |
| Tag Status | Superfície circular (obrigatória); rótulo (opcional); reforço semântico (condicional); `<span>` sem papel | Ponto do status do cabeçalho, sempre acompanhado do texto | Atende |
| Text | Tipos rótulo, título, detalhe e corpo | Estilos tipográficos da PMDF (RIV 1.15) para os mesmos papéis | Atende, com valores da PMDF |
| Tooltip | Superfície e conteúdo (obrigatórios); título (opcional); largura máxima de 256 px, sem rolagem interna; acima e centralizada, trocando de lado na colisão; Esc fecha; aparece no *hover* e no foco | Dica do botão flutuante e do botão Página Inicial: superfície de contraste, sem título, 256 px no máximo, pelo lado livre (à esquerda no botão flutuante; abaixo na trilha, para não cobrir a página atual), porque os botões ficam junto às bordas; Esc esconde; o texto repete o nome acessível, por isso não há `aria-describedby`; dicas dos gráficos com conteúdo curto e os números também na tabela | Atende, com valores da PMDF |

### Não aplicáveis

| Componente | Motivo |
| --- | --- |
| Avatar, Chat Bubble, Chat Input | O painel não identifica quem acessa nem tem conversa |
| Checkbox, Checkbox Group, Radio Group, Input, Rating | Os filtros são campos de seleção; a página não coleta dados (a seção de rastreabilidade ética é conteúdo documental, sem controles de formulário) |
| Side Menu | Não há navegação global entre seções do site; o menu de seções é navegação por âncoras dentro da página |
| Tag Count | Não há contadores em *tags* |

## Padrões

| Padrão | Elementos e regras da v4 | No painel | Situação |
| --- | --- | --- | --- |
| Collapse | Acionador, identificador e conteúdo (obrigatórios); até dois ou três níveis | “Como ler” e “Ver dados em tabela” (`details` e `summary`), com a seta à direita do rótulo, todos recolhidos por padrão (os gráficos ficam à vista); um nível; na impressão, todos se abrem | Atende, com valores da PMDF |
| Content Overflow | Sombra na borda com conteúdo escondido; barra de rolagem nativa; nada cortado | Tabelas, menu de seções no celular e fórmulas da metodologia; sombra em gradiente na cor de sombra da PMDF | Atende, com valores da PMDF |
| Dados Ausentes | Mensagem (obrigatória); título (condicional); apoio visual e ações (opcionais); recomenda um único estado quando toda a tela está vazia | Estado da PMDF em cada bloco (carregando, sem respostas, sem resultado, oculto, erro, fonte não configurada), com ícone, título e próximo passo; explicação única da tela na mensagem do topo e no status do cabeçalho. O estado por bloco é desvio consciente ([ADR-0014](adr/0014-revisao-govbr-v4.md)) | Atende, com valores da PMDF |
| Dropdown | Acionador e conteúdo flutuante | Não se aplica: sem menus suspensos (os campos de seleção são nativos) | Não se aplica |
| Formulário | Rótulos visíveis, ajuda, retorno | Filtros com rótulo visível, opção “Todos”, “Limpar filtros” e contagem de respostas em região viva | Atende |
| Internacionalização | Idioma da página e das partes, formatos locais, direção do texto | `lang="pt-BR"`, termos em inglês com `lang="en"`, números e datas no padrão brasileiro; sem conteúdo da direita para a esquerda | Atende |
| Sign-in | Autenticação | Não se aplica: o painel é público e não tem conta | Não se aplica |
| Skeleton Screen | Esqueleto para carga de página inteira | Não adotado: a página estática aparece de imediato; a leitura da planilha é sinalizada pelo status do cabeçalho e pelo estado “carregando” de cada bloco (PMDF: “substantivo + reticências, ou esqueleto”) | Atende, com valores da PMDF |
| Tema | Temas claro e escuro; só as cores mudam | Tema claro, Modo Contraste nas áreas escuras e alto contraste do eMAG por escolha do usuário; sem tema escuro ([ADR-0010](adr/0010-barra-de-acessibilidade-alto-contraste-e-movimento.md), [`fundamentos.md`](fundamentos.md#tema)) | Atende, com valores da PMDF |
| Writing | Linguagem simples; *links* descritivos; números em algarismos; ícone em *link* externo; iniciais maiúsculas em botões e títulos; siglas de quatro letras ou mais só com a inicial | Linguagem simples, sem “clique aqui” (teste), ícone e aviso em *links* externos; frases em caixa normal em botões e títulos, como no PMDF DS (Conteúdo e voz); siglas soletradas em maiúsculas (Manual de Comunicação do Senado Federal) | Atende, com valores da PMDF |

## Fundamentos

A conformidade de cada fundamento, com os valores da PMDF e os testes, está em [`fundamentos.md`](fundamentos.md#matriz-de-conformidade) (3.2.0, conferida com a 3.7.0 na 3.4.0). A documentação atual da v4 confirma os papéis já adotados; pontos que ela acrescenta:

| Fundamento | O que a documentação da v4 diz | No painel |
| --- | --- | --- |
| Cor | “Número mágico” entre tons (diferença de 40 dá 3:1; de 50, 4,5:1; de 70, 7:1); cores fixas de alerta | Contraste calculado par a par nos testes (4,5:1 no tema claro, 7:1 no alto contraste), mais exigente que a regra do número mágico; estados com os tons da PMDF |
| Design Token | Camadas global, semântica e de componente | *Tokens* globais e de componente do pacote oficial, papéis semânticos com os valores da PMDF no tema |
| Elevação | Níveis 0 a 4 | Os mesmos níveis, com as sombras da PMDF |
| Espaçamento e *Grid* | Escalas de 8 e 4 px; 4, 8 e 12 colunas; quebras em 576, 992, 1280 e 1600 px | Os do gov.br, com a largura útil e a medianiz da PMDF |
| Estado | Foco visível, alvo mínimo de 24 px (ideal 44), *hover*, pressionado | Anel de foco da PMDF (azul no claro, amarelo no escuro e no alto contraste), alvos de 40 e 44 px |
| Iconografia | Font Awesome 6 | Lucide, do PMDF DS |
| Ilustração | Propriedades da ilustração | Não se aplica: sem ilustrações |
| Movimento | Escala de durações de 50 ms; atenuações, inclusive *bounce* e elástica; movimento reduzido; pausar o que dura mais de 5 s | Durações e atenuações da PMDF, sem *bounce*; tudo zerado sem animações; atualização automática com pausa |
| Superfície | Bordas de 0 a 4 px, raios de 0 a pílula, sobreposição a 60 % | Espessuras do gov.br, raios de 4, 6 e 8 px e véu azul da PMDF a 55 % |
| Tipografia | Noto Sans, escala *Major Second* (1,125) | Myriad Pro, quando instalada, ou Source Sans 3 e PT Sans Narrow, com a escala da PMDF (RIV 1.15) |

## Verificação

- [`tests/componentes.test.mjs`](../tests/componentes.test.mjs) confere na marcação os elementos obrigatórios citados acima: atalhos em lista, sem marco de navegação e com véu; trilha com o botão Página Inicial e a página atual; barra institucional como região com nome; prateleira do rodapé em lista de 3 a 7 itens; dica com largura máxima de 256 px; e que esta matriz cita todos os componentes e padrões da v4.
- [`tests/acessibilidade/axe.test.mjs`](../tests/acessibilidade/axe.test.mjs) audita as sete páginas nos dois temas e confere que o primeiro Tab mostra o grupo de atalhos inteiro, no topo e ao centro, com o véu.
