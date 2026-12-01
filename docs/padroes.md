# Padrões, *templates* e escrita: conferência com o gov.br DS 3.7.0

Como o painel atende aos padrões de *design*, aos *templates*, às diretrizes de escrita, de desenvolvimento *mobile* e de acessibilidade da versão 3.7.0 do Padrão Digital de Governo, e aos modelos de prancheta (Adobe XD) que o acompanham, com destaque para o *template* de *dashboard*. A precedência é a do [ADR-0002](adr/0002-precedencia-dos-padroes-visuais.md): legislação e acessibilidade primeiro; depois o gov.br DS, que define os papéis (a v4 prevalece onde orienta); depois a PMDF, que dá os valores, a identidade e a voz. As decisões desta conferência estão nos ADRs [0010](adr/0010-barra-de-acessibilidade-alto-contraste-e-movimento.md), [0011](adr/0011-vlibras.md) e [0012](adr/0012-templates-e-dashboard.md).

## Fontes conferidas

| Fonte | Versão | O que foi conferido |
| --- | --- | --- |
| gov.br DS, páginas de Introdução, Como começar, Fundamentos visuais (visão geral), Acessibilidade e Downloads | 3.7.0 | Princípios, Padrão Mínimo, fluxos de criação e de desenvolvimento, comunidade e licenças (CC0 1.0 e MIT) |
| gov.br DS, Padrões | 3.7.0 | Ajuda e comunicação, Densidade, *Content overflow*, *Dropdown*, Formulário, Gráfico, *Onboarding*, *Collapse*, Navegação e *Empty states* |
| gov.br DS, *Templates* | 3.7.0 | Base e Erro, com o código de exemplo |
| gov.br DS, *Writing* | 3.7.0 | Princípios de *UX writing* e *microcopy* |
| gov.br DS, Desenvolvimento *mobile* | 3.7.0 | Uso dos fundamentos na *web* responsiva |
| Modelos em Adobe XD do gov.br DS | 3.x | *Dashboard* (29 pranchetas), Base, Erro, Relatórios, Sessão, CRUD, Guia de recolhimento, Consistência visual e os *UI kits* (*web*, *wireframe*, Material e iOS) |
| Pacote de ilustrações do gov.br DS | 1.0.0 | Temas Erro, *Empty space*, Objeto, Personagem e Fundo |
| PMDF DS | 1.x | Padrões Dashboard, Estados, *Shell*; componentes Estado, Breadcrumb, Cabeçalho de página e Tooltip; fundamentos de Conteúdo e voz, Ícones e Gráficos |

Os arquivos XD foram lidos como dados (o JSON das pranchetas, desenhado em SVG para conferência); nada deles entra no repositório.

## Resumo

| Item | Situação | Onde |
| --- | --- | --- |
| *Template* Base | Atendido: barra institucional, cabeçalho, conteúdo, rodapé completo; trilha nas páginas abaixo da inicial | `index.html`, as quatro páginas de documentação ([ADR-0013](adr/0013-paginas-de-documentacao.md)), `acessibilidade.html` e `404.html` |
| *Template* Erro | Atendido: página de erro com fato, próximo passo e três ações, sem busca (o painel não tem busca) | [`404.html`](../404.html) |
| *Template* de *dashboard* | Atendido no que se aplica a um painel público de resultados; a personalização de painéis não se aplica | [Template de dashboard](#template-de-dashboard) |
| Padrão Gráfico | Atendido: cabeçalho com título, área principal, rodapé com descrição e **fonte** (novo), títulos dos eixos, tabela de dados | `graficos.js`, `interface.js` |
| *Empty states* | Atendido com a anatomia do Estado da PMDF: ícone, título, texto; tipos distintos para carregando, sem respostas, sem resultado no recorte, oculto pelo anonimato, erro e fonte não configurada | `graficos.js` (`ESTADOS_VAZIO`) |
| *Content overflow* | Atendido: sombra na borda das rolagens internas (tabelas largas e menu de seções no celular) | molécula `painel-rolagem`, componente `PainelRolagem` |
| Ajuda e comunicação | Atendido: “Como ler” em cada bloco, dica no botão só com ícone, página de recursos de acessibilidade | `index.html`, `painel-dica` |
| Navegação | Atendido: atalhos, menu de seções, trilha, voltar ao início, página de erro | — |
| *Collapse* | Atendido desde a 3.3.0 | `painel-como-ler`, `painel-tabela-dados` |
| Densidade | Atendido: densidade regular; alvos de 44 px no celular e 40 px no computador | tema, seção 9 |
| *Dropdown*, Formulário, *Onboarding* | Não se aplicam (sem elemento flutuante, só filtros nativos, sem contas) | — |
| *Writing* e *microcopy* | Atendido, com a voz da PMDF prevalecendo | [Escrita](#escrita) |
| Desenvolvimento *mobile* | Atendido na *web* responsiva | [Celular](#desenvolvimento-mobile) |
| Acessibilidade | Barra de acessibilidade, alto contraste, controle de animações e página de recursos (eMAG 3.1, seções 4.2 a 4.5) | [`acessibilidade.md`](acessibilidade.md) |

## Templates

### Base

O *template* Base do gov.br organiza a página em cabeçalho, menu, trilha, conteúdo e rodapé, com os atalhos de teclado antes de tudo. No painel:

| Área do *template* | Painel |
| --- | --- |
| Atalhos (1 conteúdo, 2 menu, 3 busca, 4 rodapé) | Os mesmos números; o 3 não é usado, porque não há busca. As páginas auxiliares não têm menu de seções e mostram só 1 e 4 |
| Barra institucional e “assinatura” | Barra institucional em texto (a marca ficaria abaixo do mínimo digital, RIV 1.4), agora com a barra de acessibilidade do eMAG |
| Cabeçalho (título, subtítulo, funcionalidades) | Nome do produto, subtítulo, status e ações (pausar, atualizar, imprimir). Nas páginas auxiliares, o nome do produto leva de volta ao painel |
| Menu | Menu de seções por âncoras (o painel é uma página só) |
| Trilha (*breadcrumb*) | Só nas páginas auxiliares: botão Página Inicial (ícone de casa, obrigatório no Breadcrumbs da v4), separador e página atual, em qualquer largura de tela; a página inicial não tem trilha (PMDF DS, Breadcrumb) |
| Título da página e ações | Cabeçalho de página da PMDF (variante *hero*) com a marca oficial; as ações ficam no cabeçalho do sistema (gov.br DS, Header: funcionalidades) |
| Rodapé | Completo e igual nas sete páginas (teste automático); prateleira institucional em lista, com as páginas da documentação |

### Erro

A página [`404.html`](../404.html) segue a estrutura do *template* Erro (imagem, título, texto, ações) com a voz da PMDF:

- título que diz o fato, “Página não encontrada”, sem exclamação, sem “nós” e sem o código HTTP, que é jargão técnico (PMDF DS, Conteúdo e voz);
- texto com o próximo passo e três ações: “Ir para o painel” (primária), “Voltar à página anterior” (só quando há página anterior) e “Relatar o problema” (e-mail da pesquisa);
- sem campo de busca, porque o painel não tem busca;
- no lugar da ilustração do gov.br, a marca da PMDF no cabeçalho de página: o pacote de ilustrações do gov.br (licença CC0) usa a paleta do governo federal, que a identidade da PMDF não prevê, e o componente Estado da PMDF usa ícone, não ilustração.

No GitHub Pages, a página de erro é servida em qualquer endereço inexistente, em qualquer pasta; a publicação reescreve os caminhos dela a partir da raiz do site ([`publicar-no-github.md`](publicar-no-github.md)).

### Template de dashboard

O modelo `dashboard.xd` traz 29 pranchetas: o painel do usuário (“Meu painel de atividades”) e o do gestor (“Gestão de demandas”), cada um em três arranjos e na versão para celular; seis composições de grade; quatro exemplos personalizados; e as telas de rolagem, dica, gestão, inclusão e exclusão de painéis. O padrão Dashboard da PMDF (“Dashboards analíticos”) completa a referência.

| Elemento do *template* | Situação no painel |
| --- | --- |
| Grade de cartões em quatro módulos de 3/12 colunas, medianiz de 24 px, cartões de 1, 2 ou 3 módulos | Grade do gov.br com as medianizes da v4 e as larguras da PMDF; cartões de 1 a 4 colunas por seção (`painel-grade colunas-*`) |
| Anatomia do cartão: ícone, título, subtítulo, menu de ações (⋮), conteúdo e rodapé com *link* | Título, conteúdo e rodapé (nota, **fonte** e “Ver dados em tabela”). Sem ícone no título nem menu de ações: os cartões não têm ações próprias além da tabela |
| Gráficos: barras com o valor na barra, rosca de até três partes com legenda, número grande no centro | Barras com eixos titulados e tabela; termômetro (meia rosca de duas partes) com o percentual no centro; nenhuma pizza com mais de três partes (PMDF DS) |
| Listas com divisórias e etiquetas de situação | Lista de situação dos temas com *chip* (situação também em texto) |
| Estado vazio em cada cartão | Estado da PMDF em cada gráfico, distinguindo carregando, sem respostas, sem resultado, oculto pelo anonimato, erro e fonte não configurada; o resto da página continua (PMDF DS, Dashboard) |
| Rolagem interna em cartões de altura fixa | Não adotada: em celular e em painéis de leitura o gov.br prefere a rolagem da página (*Content overflow*); a rolagem interna fica só nas tabelas largas e no menu do celular, com a sombra na borda |
| Dica em botões só com ícone (“uso de tooltip”) | Adotada no botão “voltar ao início” (`painel-dica`), no *hover* e no foco, dispensável com Esc |
| Botão de página “Gerenciar painéis”; inclusão, exclusão e reordenação de cartões | Não se aplica: o painel é público, sem contas e sem gravar nada no navegador (compromisso de privacidade); a ordem dos blocos segue o método da pesquisa |
| Cartões de dados pessoais, tarefas, notificações e atividades | Não se aplicam (não há usuário identificado) |
| Selo “atualizado” e botão de atualizar (PMDF DS: nada de “tempo real” fingido) | Status do cabeçalho com a hora da leitura, “Atualizar dados” e pausa da atualização automática |
| Versão para celular: cartões em uma coluna, cabeçalho compacto | Uma coluna abaixo de 576 px; barra de acessibilidade em segunda linha; menu de seções com rolagem horizontal e sombra |

### Relatórios e impressão

O modelo `relatorios.xd` mostra relatórios em A4 com faixa de cabeçalho (marca, título, instituição e período), seções numeradas, gráficos com títulos dos eixos e número da página. A impressão do painel já tinha cabeçalho com a marca e seções numeradas; agora também traz o número da página (“Página n de N”, no canto inferior direito, nos navegadores que desenham as margens da página) e a fonte em cada gráfico. Com o alto contraste ligado, a impressão continua no tema claro: os gráficos são redesenhados nas cores do papel.

### Outros modelos

Sessão (*login* e *logout*), CRUD, Guia de recolhimento e os protótipos de aplicativo não se aplicam: o painel não tem contas, formulários de cadastro nem pagamentos. O modelo de Consistência visual confirma as regras já adotadas (uma fonte, uma grade, os mesmos componentes em todas as telas).

## Padrões

| Padrão | Como o painel atende |
| --- | --- |
| Ajuda e comunicação | Ajuda contextual no próprio bloco (“Como ler”, recolhido por padrão desde a 3.7.0, para a tela começar limpa); dica em botão só com ícone; mensagens globais de situação; página de recursos de acessibilidade; contato no rodapé |
| Densidade | Densidade regular em todos os componentes; alvos de toque de 44 px no celular e de 40 px no computador (acima dos 40 px e 24 px mínimos do padrão) |
| *Content overflow* | Hierarquia: resumo e cartões primeiro, “Como ler” e tabelas recolhíveis; rolagem horizontal só onde o conteúdo exige (tabelas largas e menu do celular), com a sombra de elevação na borda que esconde conteúdo e a barra de rolagem nativa |
| *Dropdown* | Não há elemento flutuante; os filtros usam `<select>` nativo (PMDF, Select “nativo”) |
| Formulário | Só os filtros: rótulo visível, opção “Todos”, “Limpar filtros” com ícone de borracha e contagem de respostas; sem envio de dados |
| Gráfico | Anatomia completa: cabeçalho (título do bloco), área principal, rodapé com descrição (“Como ler” e resumo em texto) e **fonte dos dados com a hora da leitura**; eixos com título; legenda sempre com texto; tabela com os mesmos números |
| *Onboarding* | Não se aplica (sem contas nem fluxo de primeira vez); “Como ler este painel” e “O que este painel mede?” orientam a primeira leitura |
| *Collapse* | “Como ler” e “Ver dados em tabela” (desde a 3.3.0) |
| Navegação | Atalhos de teclado, menu de seções com a seção visível marcada, trilha nas páginas auxiliares, “voltar ao início” e página de erro com o caminho de volta |
| *Empty states* | Ver abaixo |

### Estados sem dados

Cada gráfico mostra, no lugar dele, o Estado da PMDF: ícone de 32 px (24 no celular), título e texto (fato e próximo passo), centralizados na moldura. Os tipos:

| Tipo | Quando | Título |
| --- | --- | --- |
| Carregando | Antes da primeira leitura (nunca um estado vazio antes de os dados chegarem) | “Carregando os dados…” |
| Sem respostas | O recorte ainda não tem respostas suficientes para o gráfico | “Ainda não há respostas suficientes” |
| Sem resultado | Os filtros não deixaram nenhuma resposta | “Nenhuma resposta neste recorte” |
| Oculto | Recorte abaixo do mínimo de anonimato, ou gráfico de pessoas uma a uma abaixo do mínimo individual | “Resultado oculto para proteger o anonimato” |
| Erro | A planilha não respondeu e não há leitura anterior | “Não foi possível ler a planilha” |
| Fonte não configurada | `config.js` ainda sem planilha | “Fonte de dados não configurada” |

O estado substitui toda a estrutura do gráfico (área, legenda, nota, fonte e tabela). Zero não é estado vazio: um valor 0 aparece como número. Dois desvios conscientes:

- **Alinhamento**: centralizado, como manda o Estado da PMDF; o gov.br recomenda alinhar à esquerda em espaços pequenos.
- **Sem região viva**: o Estado da PMDF pede `role="status"` ou `role="alert"`; com 18 gráficos, o leitor de tela anunciaria a mesma coisa 18 vezes. O anúncio único fica no status do cabeçalho e na mensagem do topo da página.

## Escrita

O gov.br pede voz neutra, formal, direta e desburocratizada e cinco princípios (experiência única, eficiência, acessibilidade, reutilização e colaboração); a PMDF fixa a voz da instituição, que prevalece por ser a identidade ([`fundamentos.md`](fundamentos.md)). Regras aplicadas:

| Regra | Origem | No painel |
| --- | --- | --- |
| Frases com a primeira letra maiúscula, não *Title Case* | PMDF DS, Conteúdo e voz (prevalece sobre o *Writing* da v4, que pede iniciais maiúsculas em botões e títulos) | Títulos, botões e rótulos; teste de auditoria |
| Sem exclamação, sem “nós”, sem “você” em título | PMDF DS, Conteúdo e voz | O *template* de erro do gov.br (“Procuramos esta página em todos os lugares!”) virou “Página não encontrada” |
| Verbo no imperativo nos botões, um verbo por ação | PMDF DS; gov.br, *microcopy* de interação | “Atualizar dados”, “Imprimir”, “Limpar filtros”, “Tentar novamente”, “Ir para o painel” |
| Estado vazio: fato e próximo passo | PMDF DS e gov.br, *Empty states* | Tipos acima |
| *Link* que diz o destino, sem “clique aqui” | gov.br, *microcopy* de *hiperlink* | “Acessibilidade”, “Ver dados em tabela”, “Relatar o problema”; *link* para outro *site* com ícone e aviso para leitor de tela |
| Sem jargão; termo técnico explicado | gov.br, clareza; PMDF DS | Sem código HTTP na página de erro; α, r e valor-p explicados em “Como ler” |
| Siglas com o nome por extenso | eMAG 3.1, recomendação 3.12 | `abbr` em UnB, WCAG e nos temas da matriz |
| Grafia das siglas | v4, *Writing* (até três letras em maiúsculas; quatro ou mais só com a inicial), para siglas lidas como palavra; as soletradas em maiúsculas (Manual de Comunicação do Senado Federal) | PMDF, TCLE, LGPD, CAAE e HRMPS em maiúsculas; UnB e FACE na forma oficial |
| Linguagem inclusiva | gov.br, *writing* | “Pessoas”, “participantes”, “quem respondeu”; nenhum masculino genérico nos textos da interface |
| Termos estrangeiros marcados | eMAG; regra do repositório | Itálico com `lang="en"` |
| Texto que não depende da cor nem do tema | WCAG 1.4.1 | “Pontos de cor mais intensa” (antes, “mais escuros”, que não vale no alto contraste) |

## Desenvolvimento *mobile*

O painel é *web* responsiva; a tabela comparativa do gov.br pede, nesse caso, todos os fundamentos do DS. Atende com *mobile first* (Sass), alvos de 44 px, uma coluna abaixo de 576 px, trilha com o botão Página Inicial e a página atual (que quebra linha alinhada ao botão), atalhos em coluna, barra de acessibilidade quebrando em duas linhas, menu de seções com rolagem e sombra, dicas também no foco (nada depende só do *hover*) e refluxo até 400 % de ampliação, exceto nas tabelas largas (WCAG 1.4.10).

## Introdução, princípios e Padrão Mínimo

| Princípio do gov.br | No painel |
| --- | --- |
| Experiência única | Mesmos componentes, *tokens* e textos nas sete páginas; cabeça, atalhos, barra, cabeçalho, trilha e rodapé idênticos (gerador e teste) |
| Eficiência e clareza | Resumo primeiro, leitura em texto de cada bloco, estados sem dados explicativos |
| Acessibilidade | eMAG 3.1, WCAG 2.2 AA e LBI art. 63; barra, alto contraste, controle de animações e página de recursos |
| Reutilização | Componentes por *tokens* (v4) e páginas auxiliares geradas das mesmas partes |
| Colaboração | Código aberto, ADRs, guia de contribuição e canal para relatar barreiras |

O Padrão Mínimo do gov.br (identificação institucional, acessibilidade, código e licenças) está coberto pela barra institucional, pela barra e página de acessibilidade, pelo rodapé com licença e créditos e pelos avisos de terceiros. O painel não usa a marca nem o *link* do gov.br, que são de produtos do governo federal; a PMDF é órgão do Governo do Distrito Federal.

## Verificação

- `tests/formato-e-estrutura.test.mjs`: as sete páginas existem, têm um `h1`, idioma, arquivos locais existentes, barra, rodapé, atalhos e cabeçalho idênticos e a mesma versão; a página de erro só usa caminhos que a publicação sabe reescrever.
- `tests/paginas.test.mjs`: páginas da documentação em dia com o Markdown, tabelas com legenda e cabeçalhos, fórmulas em MathML e texto integral da licença.
- `tests/componentes.test.mjs` e `tests/boas-praticas.test.mjs`: inventário de componentes, classes e componentes JavaScript.
- `tests/fundamentos.test.mjs`: contraste do alto contraste (7:1), movimento reduzido pelas duas vias e grade de ícones da PMDF.
- `tests/acessibilidade/axe.test.mjs`: axe nas sete páginas, no tema claro, no alto contraste e sem animações, e o grupo de atalhos no primeiro Tab.
