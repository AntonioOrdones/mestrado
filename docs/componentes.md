# Componentes: diretrizes do gov.br DS v4 com os valores da PMDF

Como os componentes do painel seguem o gov.br DS v4 e recebem os valores da PMDF. A decisão está registrada no [ADR-0008](adr/0008-componentes-do-govbr.md); a revisão de cada componente, padrão e fundamento publicado na documentação da v4, com os elementos obrigatórios, condicionais e opcionais, está em [`conformidade-govbr-v4.md`](conformidade-govbr-v4.md) ([ADR-0014](adr/0014-revisao-govbr-v4.md)); os fundamentos visuais que os componentes consomem (cor, tipografia, espaçamento, estado, contraste), em [`fundamentos.md`](fundamentos.md); as regras de código, em [`boas-praticas.md`](boas-praticas.md#construção-de-componentes).

## O que o gov.br DS v4 publica hoje

| Fonte | Versão | O que traz para componentes |
| --- | --- | --- |
| Diretrizes no site da v4 (`next-ds.estaleiro.serpro.gov.br`) | 4.0.0-next (pré-lançamento) | Anatomia (elementos obrigatórios, condicionais e opcionais), tipos, ênfases, densidades, estados, comportamento e acessibilidade de 29 componentes e 10 padrões, conferidos um a um na 3.6.0 |
| `@govbr-ds/tokens` | 4.0.0-next.39 | *Tokens* de componente (`--br-<componente>-*`) para 29 componentes. O painel incorpora, sem alteração, os 13 relacionados aos elementos da página: Button, Card, Divider, Footer, Form Label, Header, Institutional Bar, Loading, Message, Select, Skip Link, Tag e Tooltip (Divider, Loading e Select ficam como referência; ver os desvios) |
| `@govbr-ds/design` e `@govbr-ds/core` | 4.0.0-next.39 e 4.0.0-next.11 | Fundamentos, estados, tema, Modo Contraste e utilitários. **Nenhum CSS ou JavaScript de componente** |
| `@govbr-ds/core` (v3) | 3.7.0 | Código dos componentes `br-*`, com os *tokens* e a aparência da v3 |
| `@govbr-ds/webcomponents` | 2.7.0 | Componentes da v3 como módulos ES |

Por isso o painel não troca seus componentes pelos `br-*`: implementa a diretriz da v4 no próprio código, com o prefixo `painel-`, e consome os *tokens* de componente oficiais. O código da v3 não é carregado (motivos no ADR-0008).

## Como um componente consome o gov.br

1. **Diretriz**: a anatomia e o comportamento seguem o componente da v4 (por exemplo, o Botão tem os tipos textual e icônico e as ênfases primária, secundária e terciária). O SassDoc de cada componente cita o componente correspondente (“gov.br DS v4, Button”).
2. ***Tokens* de componente**: recuo, vão, raio, sombra, fonte, cores por ênfase e os estados vêm dos `--br-<componente>-*`. Exemplo: o botão lê `--br-button-padding`, `--br-button-gap`, `--br-button-rounder`, `--br-button-pressed-shadow-style` e `--br-button-disabled-opacity`, nunca os `--br-state-*` diretamente.
3. **Valores da PMDF**: o tema (`assets/scss/tema/_tema-pmdf.scss`, seção 10) dá aos *tokens* de componente os valores dos componentes da PMDF, quando a PMDF os define (raio de 6 px no botão, recuo de 8 px no *chip*, véu azul dos atalhos). Onde a PMDF é silente, fica o valor do gov.br, que já parte dos papéis semânticos do [ADR-0007](adr/0007-fundamentos-visuais.md).
4. **Correspondência por papel**, não por nome: as ênfases secundária e terciária do gov.br são as variantes “contorno” e “fantasma” do botão da PMDF; a *tag* do gov.br é o *chip* da PMDF; a mensagem do gov.br é o alerta da PMDF.
5. **Variações por *tokens* locais** (`--painel-<componente>-*`): cada ênfase, estado ou área de contraste troca só esses *tokens*; as regras do componente ficam iguais.

### Modo Contraste nos componentes

Os *tokens* de componente são declarados em `:root`. Quando o valor de um deles cita um papel de cor (por exemplo, `--br-divider-border-style-solid-sm: 1px solid var(--br-color-border-primary)`), a referência é resolvida na raiz: dentro de uma área com `data-contrast="enabled"`, o *token* continuaria com a cor da página clara. Por isso:

- o botão tem um bloco de contraste explícito (`[data-contrast="enabled"] &`), que troca os *tokens* locais pelos `--br-button-*-contrast-*`;
- divisórias em áreas de contraste (o separador do rodapé) usam a composição no lugar, `--br-surface-border-width-sm` e `--br-color-border-primary`, equivalente ao *token* de divisória, mas resolvida dentro da área;
- texto, *links*, *hover* e foco dentro das áreas de contraste usam os papéis de função (`--br-color-*`, `--br-state-*`), que o arquivo oficial do Modo Contraste troca.

## Inventário

Todos os componentes do painel (pasta em `assets/scss/`, classe `painel-<nome>`), com a referência que cada um segue.

### Com equivalente no gov.br DS v4

| Componente | gov.br DS v4 | Valores da PMDF | *Tokens* de componente consumidos |
| --- | --- | --- | --- |
| `painel-botao` | Button: tipos textual e icônico; ênfases primária, secundária e terciária; densidade regular; estados e versão de contraste | Botão: raio de 6 px, rótulo 14/600, alturas de 40 px (44 px no celular); ênfase secundária na variante “contorno” (fundo transparente, borda de campo de 3:1, texto principal) e terciária na variante “fantasma” (sem fundo nem borda, texto principal) | 27 `--br-button-*`: cores principal e de contraste de cada ênfase, borda da secundária, densidade, recuo, vão, raio, véus de *hover*, sombra do pressionado, opacidade de desabilitado, anel e afastamento do foco |
| `painel-voltar-topo` | Button icônico de ênfase primária (classes `painel-botao primario icone`), com dica (`painel-dica`) | Alvo de 44 px também no computador; nível 2 de elevação; anel de foco por dentro (no alto contraste, por fora) | Os do botão |
| `painel-dica` | Tooltip em superfície de contraste, no botão só com ícone (*template* de *dashboard* do gov.br DS 3.7.0, “uso de tooltip”): superfície e conteúdo, sem título; largura máxima de 256 px, com quebra de linha | Estilo “meta”; aparece no *hover* e no foco, pelo lado livre do botão (à esquerda no botão flutuante, abaixo na trilha); Esc esconde (componente `PainelDica`) | `--br-tooltip-color-background-contrast-primary`, `--br-tooltip-color-foreground-contrast`, `--br-tooltip-density-compact`, `--br-tooltip-density-regular`, `--br-tooltip-font-style`, `--br-tooltip-rounder`, `--br-tooltip-shadow-style` |
| `painel-mensagem` | Message, tipo Global: ícone, título, descrição e ações; estados sucesso, alerta e erro, mais informação | Alerta: tons de cada estado, filete de 4 px, ícone de 20 px, raio de controle | `--br-message-global-padding`, `-gap`, `-rounder`, `-shadow-style`; `--br-message-font-style-description`; `--br-message-color-foreground-description` |
| `painel-destaques` | Coluna de mensagens (Message) geradas pelo *script* | — | Os da mensagem |
| `painel-chip` | Tag de texto, com rótulo e ícone representativo | *Chip*: 22 px de altura, caixa-alta, recuo de 8 px, raio de 4 px | `--br-tag-padding-default`, `--br-tag-rounder-default` |
| `painel-status` | Header, elemento Status | Status de ambiente em amarelo com texto azul; texto de 13 px | `--br-header-padding-status`, `--br-header-rounder-status`, `--br-header-color-background-status`, `--br-header-color-foreground-status` |
| `painel-cabecalho` | Header: identificador (nome do produto), subtítulo, ações e status; densidade regular; sem os modos fixo e compacto | Ações: pausar a atualização automática (só na leitura ao vivo), atualizar e imprimir | 7 `--br-header-*`: fundo, densidade, vãos da identificação e das ações, fonte e cor do subtítulo, sombra |
| `painel-barra-institucional` | Institutional Bar, formato texto, densidade regular | Nome da corporação em texto (a marca ficaria abaixo do mínimo digital, RIV 1.4); abriga a barra de acessibilidade, que desce para a segunda linha no celular | 6 `--br-institutional-bar-*`: fundo, cor, densidade, vão, fonte, sombra |
| `painel-rodape` | Footer: minimapa, suporte institucional (prateleira institucional em lista, licença, identificação) e separador, em superfície de contraste | Sem o elemento “assinatura” (a marca está no cabeçalho de página); prateleira com as páginas de metodologia, privacidade e ética, acessibilidade, integridade e uso de IA e licença (de 3 a 7 itens, como pede a v4); identificação em 13 px | 7 `--br-footer-*`: fundos de contraste, densidades espaçosas, recuo de item, largura mínima das colunas, fonte da identificação |
| `painel-licenca` | Footer, licença no suporte institucional | Selos Creative Commons no traço da cor do texto | — (dentro do rodapé) |
| `painel-atalhos` | Skip Link: grupo de itens em lista horizontal compacta (coluna no celular), rótulos “Ir para + destino” e véu (*scrim*), os três obrigatórios; o grupo aparece inteiro no topo e ao centro no primeiro Tab, no nível 4 de elevação; sem marco de navegação | Véu azul da PMDF a 55 %; entrada de 200 ms sem salto; anel de foco por dentro; tecla de acesso numerada (eMAG) | `--br-skip-link-margin-default`, `--br-skip-link-shadow-style-default`, `--br-skip-link-color-scrim` |
| `painel-cartao` | Card não interativo, densidade espaçosa | Raio de cartão de 8 px; sombra de cartão | `--br-card-density-spacious`, `--br-card-color-background-main-primary`, `--br-card-rounder-default`, `--br-card-shadow-style-default` |
| `painel-campo` | Form Label (rótulo) e Select | Select na variante “nativo” (seleção do sistema) | `--br-form-label-gap`, `--br-form-rounder-primary` |
| `painel-trilha` | Breadcrumbs (3.7.0 subsidiário): botão Página Inicial e página atual (obrigatórios) e separador (condicional); sem página ancestral nem condensação, porque o site tem dois níveis; só a página atual quebra linha | PMDF DS, Breadcrumb: estilo “meta”, separador `chevron-right` de 16 px na cor terciária, página atual em 600 com `aria-current="page"`; só nas páginas auxiliares | — (os *tokens* do Breadcrumbs, espaço e recuo de 4 px, estão só na documentação; a trilha usa `--br-spacing-adjust-1`) |
| `painel-como-ler` | Collapse: acionador, identificador e conteúdo, recolhido por padrão (como “Ver dados em tabela”); os gráficos ficam sempre à vista | Seta do Lucide (`chevron-down`, que gira para `chevron-up` ao abrir, os mesmos ícones do Collapse) | — (os *tokens* do Collapse são nomes de ícone) |
| `painel-tabela-dados` | Collapse com ícone de apoio (tabela) | Alvo de 44 px no celular | — |
| Dica dos gráficos (`graficos.js`) | Tooltip em superfície de contraste, densidade regular | Raio de controle; estilo “meta”; os mesmos números ficam sempre na tabela de dados | `--br-tooltip-color-background-contrast-primary`, `--br-tooltip-color-foreground-contrast`, `--br-tooltip-density-regular`, `--br-tooltip-rounder` |

### Sem equivalente na v4

| Componente | Referência | Observação |
| --- | --- | --- |
| `painel-tabela` | gov.br DS v3, Table (a v4 ainda não define o componente); PMDF DS, Tabela | Cabeçalho em caixa-alta (letras gregas e símbolos estatísticos fora dela), números alinhados à direita; na matriz de correlações, siglas em `abbr` e tabela par a par com n e valor-p; dentro de uma moldura de rolagem (`painel-rolagem`) |
| `painel-rolagem` | gov.br DS 3.7.0, *Content overflow* (“rolagem interna”) | Moldura que não rola, com a área de rolagem dentro; sombra de elevação na borda que esconde conteúdo (filete branco no alto contraste), pelo componente `PainelRolagem`; usada nas tabelas e no menu de seções no celular |
| `painel-barra-acessibilidade` | eMAG 3.1, seção 4.3 (barra de acessibilidade); Lei 13.146/2015, art. 63 (símbolo em destaque) | *Link* para a página de recursos e botões de alternância “Alto contraste” e “Sem animações” (componente `PainelPreferencia`); 44 px no celular, 36 px a partir de telas pequenas; estado “Ativo” do gov.br quando ligado ([ADR-0010](adr/0010-barra-de-acessibilidade-alto-contraste-e-movimento.md)) |
| `painel-erro` | gov.br DS 3.7.0, *Template* de erro; PMDF DS, Estado de página inteira | Fato, próximo passo e três ações, sem ilustração ([ADR-0012](adr/0012-templates-e-dashboard.md)) |
| `painel-secao` | PMDF DS, Seção (variante faixa) | Faixa azul com numeral e título; área de Modo Contraste |
| `painel-hero` | PMDF DS, Cabeçalho de página (variante *hero*) | Marca oficial (RIV 1.1) |
| `painel-titulos` | PMDF DS, Cabeçalho de página | Sobretítulo em caixa-alta |
| `painel-menu-secoes` | Navegação por âncoras na página, com o estado “Ativo” do gov.br; elevação do *sticky header* (gov.br DS 3.7.0) | Não corresponde ao Menu lateral nem às Abas do gov.br; filete azul de 4 px na seção visível; plano no fluxo e com a sombra do Header fixo (`--br-header-shadow-style-fixed`) quando preso ao topo |
| `painel-filtros` | PMDF DS, Filtros (variante compacta) | Campos `painel-campo` e contagem de respostas |
| `painel-kpi` | PMDF DS, KPI | Situação também em texto, no *chip* |
| `painel-progresso` | PMDF DS, Progresso | Largura calculada pelo *script* |
| `painel-lista-situacao` | Padrão de situação da PMDF | Nome, nota, *chip* e barra de cada tema |
| `painel-regua` | Gráfico de bala (padrões de gráficos da PMDF) | Zonas e marcador calculados a partir dos limiares |
| `painel-grafico` | gov.br DS 3.7.0, Gráfico (cabeçalho, área principal e rodapé com descrição e fonte); estado sem dados do PMDF DS (Estado) | Chart.js, com título, nota, fonte dos dados com a hora da leitura e tabela; estados carregando, sem respostas, sem resultado, oculto, erro e fonte não configurada ([`padroes.md`](padroes.md#estados-sem-dados)) |
| `painel-legenda` | Padrões de gráficos da PMDF | Amostra de cor sempre com texto |
| `painel-amostra` | Paleta de gráficos da PMDF | Os mesmos *tokens* que `graficos.js` lê |
| `painel-multiplos` | Pequenos múltiplos (padrões de gráficos da PMDF) | Um minigráfico por tema |
| `painel-leitura` | Texto de leitura gerado a partir dos dados | Some quando está vazio |
| `painel-diagnostico` | Lista de diagnóstico da leitura da planilha | Texto monoespaçado, copiável |
| `painel-linha-tempo` | Linha do tempo das etapas da pesquisa | Etapa atual com borda e marco em azul |
| `painel-icone` | Iconografia da PMDF (Lucide, ADR-0002 do PMDF DS) | No lugar do Font Awesome do gov.br |
| `painel-documento` | Páginas de documentação geradas do Markdown ([ADR-0013](adr/0013-paginas-de-documentacao.md)); tabelas do Table da 3.7.0, mensagens do Message e rolagem do *Content Overflow* | Texto na largura toda do cartão, que acompanha a tela; sumário “Nesta página”; fórmulas em MathML numa rolagem focável; rastreabilidade ética; texto integral da licença com os marcadores do original |

## Desvios conscientes

| Desvio | gov.br DS v4 | Painel | Motivo |
| --- | --- | --- | --- |
| Código e classes | Código do pacote (ainda não publicado na v4; `br-*` na v3) | Código próprio com o prefixo `painel-`, que segue a diretriz e consome os *tokens* oficiais | [ADR-0008](adr/0008-componentes-do-govbr.md) |
| Ênfases secundária e terciária do botão | Texto (e, na secundária, contorno) na cor interativa | Variantes “contorno” e “fantasma” da PMDF: texto principal; na secundária, borda de campo (3:1) | Valores da PMDF para os mesmos papéis; a variante “secundario” da PMDF (preenchida) não tem ênfase correspondente no gov.br |
| Raio do botão | Pílula | 6 px | PMDF DS, Botão (“cantos retos”) |
| Densidades do botão | Compacta, regular e espaçosa | Só a regular | Uma densidade basta à página; alturas da PMDF |
| Título da mensagem | Sem *token* de fonte para o título | Negrito de 16 px, na cor de título da PMDF | Hierarquia legível dentro do alerta |
| Raio da mensagem global | Sem arredondamento | 6 px | PMDF DS, Alerta |
| Seleção | Select do gov.br (lista própria) | `<select>` nativo | Variante “nativo” do Select da PMDF, indicada para filtros densos e celular; acessível por teclado, leitor de tela e toque sem *script* |
| Texto do status do cabeçalho | 10 px | 13 px (estilo “meta-forte”) | 10 px fica abaixo da escala da PMDF e dificulta a leitura |
| Cor do status de ambiente | Dourado claro com texto dourado escuro | Amarelo da PMDF com texto azul | Cromia da PMDF: o amarelo acompanha o azul |
| Altura da *tag* | Entrelinha 1 | 22 px, do estilo “chip” da PMDF | Identidade |
| Assinatura do rodapé | Marca no rodapé | Sem assinatura | A marca da PMDF já está no cabeçalho de página |
| Separador do rodapé | `--br-footer-border-style-default` | Composição no lugar com os papéis de borda | Os *tokens* de componente são resolvidos na raiz e não acompanhariam o Modo Contraste |
| Véu dos atalhos | Preto a 60 % | Azul da PMDF a 55 % | Cromia da PMDF |
| Entrada dos atalhos e da dica | Salto (*bounce*, 200 ms) nos atalhos; elástica (250 ms) na dica | Atenuação de entrada da PMDF, sem salto; zero sem animações | PMDF DS, Movimento: “nada de *bounce*, *spring*” |
| Trilha no celular | Botão Página Inicial, páginas ancestrais condensadas e página atual | A mesma trilha da tela larga | Com dois níveis não há ancestrais; o “‹ Pai” da PMDF supõe páginas ancestrais e não traria o botão obrigatório da v4 |
| Separador da prateleira do rodapé | Anatomia: divisória tracejada; *token* `br.footer.borderStyle.default`: sólido | Sólido e fino | O *token* publicado prevalece sobre a ilustração da anatomia |
| Raio do cartão | 12 px | 8 px | PMDF DS (“cantos retos”) |
| Transição do *hover* | Transição de entrada e de saída (no tema, 120 ms e 100 ms) | Troca imediata nos componentes preenchidos | O véu do *hover* é uma imagem de fundo (gradiente), que o CSS não interpola nos navegadores suportados |
| Estado sem dados sem região viva | PMDF DS, Estado: `role="status"` ou `role="alert"` | Sem papel de região viva | Com 18 gráficos, o leitor de tela anunciaria a mesma situação 18 vezes; o anúncio único fica no status do cabeçalho e na mensagem do topo |
| Alinhamento do estado sem dados | gov.br DS 3.7.0, *Empty states*: à esquerda em espaços pequenos | Centralizado | PMDF DS, Estado (valor da PMDF) |
| Ênfases secundária e terciária no alto contraste | Texto na cor interativa | Amarelo do eMAG (#FFF333) | eMAG 3.1, seção 4.2: tudo o que se aciona fica amarelo |

## Verificação

[`tests/componentes.test.mjs`](../tests/componentes.test.mjs) confere:

- que todo *token* usado no CSS compilado e nos *scripts* tem definição (nos *tokens* oficiais ou no tema);
- que cada componente com equivalente consome os *tokens* de componente oficiais (um mínimo por componente, todos existentes no pacote) e cita o componente do gov.br no SassDoc; a dica dos gráficos lê os *tokens* do Tooltip;
- os elementos obrigatórios da v4 na marcação: atalhos em lista sem marco de navegação, com véu; trilha com o botão Página Inicial e a página atual; barra institucional como região com nome; prateleira do rodapé em lista de 3 a 7 itens; dica com largura máxima;
- que o botão não usa os *tokens* de estado diretamente, tem as quatro classes de ênfase e tipo e uma versão de contraste;
- que o tema dá os valores da PMDF aos *tokens* de componente;
- que nenhum código de componente da v3, fonte de ícones ou *web component* é carregado, e nenhuma classe `br-` aparece na página;
- que este inventário cita todas as pastas de componentes.

A regressão visual, a auditoria automática de acessibilidade (axe) e as verificações de contraste e de fundamentos rodam em `npm run verificar`.

## Limitações e próximos passos

- Quando a v4 publicar o código dos componentes, a troca será avaliada pelos critérios do ADR-0008 (*tokens* da v4, Modo Contraste, funcionamento sem servidor, tamanho, sem fonte de ícones). Como os componentes já falam a língua dos *tokens* da v4, a troca mudaria a marcação e removeria CSS do painel, sem tocar no tema.
- As densidades compacta e espaçosa do botão e os componentes da v4 sem uso na página (Select com lista própria, Divider como componente, Side Menu, Avatar, Chat, Rating) ficam de fora até haver necessidade ([`conformidade-govbr-v4.md`](conformidade-govbr-v4.md#componentes)).
- A sombra de rolagem do gov.br (*content overflow*) foi adotada na 3.5.0, nas tabelas e no menu de seções no celular, e na 3.6.0 nas fórmulas da metodologia.
- Quando o pacote `@govbr-ds/tokens` trouxer os *tokens* do Breadcrumbs e o tema de alto contraste, a trilha e a camada de alto contraste podem passar a lê-los.
