# ADR-0010 · Barra de acessibilidade, alto contraste e controle de animações

- **Situação**: aceita
- **Data**: 2026-11-29
- **Complementa**: [ADR-0004](0004-protecao-do-anonimato.md), [ADR-0007](0007-fundamentos-visuais.md) e [ADR-0009](0009-conferencia-govbr-3-7-e-utilitarios.md)

## Contexto

O eMAG 3.1 (capítulo 4, “Padronização de acessibilidade nas páginas do governo”) pede, em todas as páginas, uma **barra de acessibilidade** no topo, com os atalhos, o *link* para a página de acessibilidade e a opção de **alto contraste** (seção 4.3); a **primeira folha de contraste**, com fundo preto, texto branco, *links* amarelos (#FFF333) e sublinhados, ícones e contornos brancos e contraste de pelo menos 7:1 (seção 4.2); e uma **página de recursos de acessibilidade** com os atalhos, as opções de contraste e os testes feitos (seção 4.5). A Lei 13.146/2015 (art. 63, § 1º) manda exibir o símbolo de acessibilidade em destaque. A versão 3.7.0 do gov.br DS (Movimento) recomenda oferecer na própria página uma opção para desligar as animações, além de respeitar `prefers-reduced-motion`.

O painel tinha os atalhos (desde a 3.1.0) e respeitava o movimento reduzido do sistema, mas não tinha barra, alto contraste nem página de recursos. O gov.br DS v4 prevê um tema de alto contraste que os *tokens* 4.0.0-next.39 ainda não trazem; a PMDF não define um (modos claro, escuro, painel e impressão).

## Decisão

1. **Barra de acessibilidade** dentro da barra institucional, em todas as páginas (`painel-barra-acessibilidade`): *link* “Acessibilidade” com o símbolo de acessibilidade de 24 px, para [`acessibilidade.html`](../../acessibilidade.html), e dois botões de alternância (`aria-pressed`, rótulo fixo): “Alto contraste” e “Sem animações”. Os atalhos continuam no organismo `painel-atalhos`, que aparece no foco (gov.br DS v4, Skip Link). Os botões ficam escondidos até o *script* de preferências rodar, para não haver controle que não funciona.
2. **Alto contraste do eMAG como camada de *tokens***: `:root[data-theme="light"][data-alto-contraste]`, só na tela, troca os papéis semânticos (cor, estado, gráficos, interação, foco, elevação) pelos valores da seção 4.2. As marcas de dados mantêm o matiz do papel (verde, amarelo, vermelho, azul-claro) em tons com 7:1 ou mais sobre o preto; fundos suaves viram preto e a forma passa a vir do contorno (*token* `--pmdf-contorno-separacao`, 0 no tema claro); as sombras somem e a separação vem das bordas brancas. Componentes só ganham regra própria onde um *token* não alcança: a seta da seleção (imagem embutida), o anel de foco do botão flutuante, as células da matriz de correlações e as faixas de seção. A marca da PMDF fica sobre uma placa branca (RIV 1.1).
3. **Movimento reduzido pelas duas vias**: a preferência do sistema e a escolha “Sem animações” aplicam o mesmo mixin de *tokens* (durações zeradas) e a mesma regra de base; os gráficos zeram a duração da animação.
4. **Escolha no endereço, nada no navegador**: `?contraste=alto` e `?movimento=reduzido`, gravados com `history.replaceState` e levados aos *links* para as outras páginas do painel. O *script* `assets/js/preferencias.js` roda no `<head>`, antes da primeira pintura. Quem quiser manter o modo guarda o endereço nos favoritos.
5. **Gráficos redesenhados**: os gráficos são desenhados em *canvas* com as cores lidas dos *tokens*; cada mudança dispara `painel:preferencias`, e o painel relê as cores e redesenha. Na impressão, o painel tira o alto contraste, redesenha nas cores do papel e volta depois.
6. **Página de recursos de acessibilidade** com os atalhos por navegador, o alto contraste, as animações, a atualização automática, os gráficos e tabelas, a ampliação, Libras ([ADR-0011](0011-vlibras.md)), os testes feitos, os limites conhecidos e o contato.

## Alternativas consideradas

- **Guardar as preferências no navegador** (`localStorage` ou *cookie*). Rejeitada: o painel se compromete a não gravar nada no computador de quem o usa ([`privacidade-e-etica.md`](../privacidade-e-etica.md)); o endereço cumpre o papel sem rastrear ninguém.
- **Folha de estilo de contraste separada**, trocada por *script*. Rejeitada: duplicaria regras e sairia do modelo de *tokens*; a camada no tema reaproveita todos os componentes.
- **Inverter cores com filtro CSS** (`filter: invert()`). Rejeitada: não chega aos valores do eMAG, distorce a marca e as cores de situação dos gráficos.
- **Tema escuro da PMDF no lugar do alto contraste.** Rejeitada: o tema escuro é de conforto, com contraste de 4,5:1; o eMAG pede 7:1 e *links* amarelos.

## Consequências

- O tema ganha um bloco de alto contraste; um teste confere 7:1 nos pares de texto e de interação.
- O axe passa a rodar também no alto contraste e sem animações, nas três páginas.
- Quando o gov.br DS v4 publicar o tema de alto contraste, a camada pode passar a ler os *tokens* oficiais, mantendo os valores do eMAG onde forem mais rígidos.
