# ADR-0009 · Conferência com o gov.br DS 3.7.0 e utilitários

- **Situação**: aceita
- **Data**: 2026-11-29
- **Complementa**: [ADR-0002](0002-precedencia-dos-padroes-visuais.md), [ADR-0007](0007-fundamentos-visuais.md) e [ADR-0008](0008-componentes-do-govbr.md)

## Contexto

Os fundamentos visuais do painel foram aplicados na versão 3.2.0 a partir dos *tokens* e dos documentos do monorrepositório da v4, porque as diretrizes do sítio da v4 são uma aplicação de página única. Em 29/11/2026, o autor enviou as páginas de fundamentos visuais (Cores, Espaçamento, *Grid*, Superfície, Elevação, Movimento e Tipografia) e de utilitários (CSS e JavaScript) da versão 3.7.0, a publicada em `gov.br/ds`.

A 3.7.0 é a fonte subsidiária do painel: vale onde a v4 não orienta. A v4 publica utilitários CSS (`@govbr-ds/design` 4.0.0-next.39, versões completa e *lite*), mas não os comportamentos JavaScript, que só a 3.7.0 documenta. A conferência regra a regra mostrou que a maior parte já estava conforme ou tinha valor da PMDF documentado, e encontrou quatro lacunas:

1. **Atualização automática sem pausa.** A leitura ao vivo se repete a cada 5 minutos e redesenha o painel quando a planilha muda, sem meio de pausar. A 3.7.0 (Movimento, Acessibilidade) pede controle de pausa para “conteúdos dinâmicos com atualizações automáticas”, e a WCAG 2.2.2 (nível A) o exige.
2. **Pulso do carregamento sem fim.** O indicador “carregando” pulsava enquanto a planilha não respondia (até 15 s), acima dos 5 s a partir dos quais um movimento automático precisa de pausa.
3. **Número de respostas e valor-p só com o mouse.** Na matriz de correlações, n e valor-p de cada par estavam só no `title` das células, que o teclado e o toque não alcançam, e os nomes dos temas, só no `title` das siglas.
4. **Elevação do menu preso ao topo.** O menu de seções tinha o nível 1 o tempo todo. A 3.7.0 põe o *sticky header* na camada 3 e manda subir de camada só enquanto o conteúdo fica oculto (*content overflow*); a v4 dá o nível 3 ao Header no modo fixo.

## Decisão

1. **A 3.7.0 como fonte subsidiária dos fundamentos e dos utilitários**, com a precedência de sempre: a v4 onde orienta, a 3.7.0 onde a v4 é silente, os valores da PMDF onde a PMDF tem orientação, e a acessibilidade podendo endurecer qualquer valor. A conferência fica em [`../fundamentos.md`](../fundamentos.md#conferência-com-o-govbr-ds-370); os utilitários, em [`../utilitarios.md`](../utilitarios.md).
2. **Pausa da atualização automática**: botão “Pausar atualização automática” no grupo de ações do cabeçalho, visível só na leitura ao vivo (a demonstração não se atualiza sozinha). O rótulo e o ícone dizem a ação que o botão fará; o status passa a “Atualização pausada”, anunciado pelo leitor de tela; a leitura a pedido (“Atualizar dados”) continua disponível. A pausa vale até a página ser recarregada: nada é gravado no navegador.
3. **Pulso finito**: três ciclos (3,6 s); depois o ponto para, e o texto continua dizendo que o painel está conectando. Teste automático: nenhuma animação se repete por 5 s ou mais.
4. **Matriz de correlações sem depender do mouse**: “Ver dados em tabela” com r, número de respostas, valor-p e leitura de cada par, e siglas como `abbr` com o nome por extenso (eMAG 3.1, recomendação 3.12). O `title` das células fica como conveniência para o mouse.
5. **Menu preso ao topo**: plano no fluxo da página; com a classe `fixo` (posta pelo *script* quando uma marca sem altura logo antes do menu sai da tela), recebe a sombra do Header fixo da v4 (`--br-header-shadow-style-fixed`). A sombra de nível 3 da PMDF é a da gaveta, projetada para a lateral; no que fica preso ao topo, a mesma sombra vai para baixo (`--pmdf-sombra-fixa-topo`), como pede a 3.7.0 (a direção da sombra acompanha a borda da tela).
6. **Utilitários não carregados**: nem a folha da v4 nem a da 3.7.0. A marcação usa só classes de componente, que leem os mesmos *tokens*; os utilitários não têm prefixo; e nenhuma regra da página precisa deles. Os comportamentos JavaScript da 3.7.0 têm equivalentes nativos (Collapse → `<details>`) ou não se aplicam (Accordion, Checkgroup, Dropdown); o Scrim e o Tooltip têm correspondentes próprios, sem o Popper.

## Alternativas consideradas

- **Atualização automática desligada por padrão**, ligada por quem quisesse. Rejeitada: a leitura ao vivo é o propósito do painel durante a coleta, e a WCAG pede um meio de pausar, não que a atualização comece desligada.
- **Guardar a escolha de pausa no navegador** (`localStorage`). Rejeitada: o painel não grava nada no computador de quem o usa (privacidade e LGPD), e a pausa é uma decisão de leitura, não uma preferência duradoura.
- **Dica acessível nas células da matriz** (foco em cada célula, como o Tooltip da 3.7.0). Rejeitada: seriam 20 paradas de tabulação a mais; a tabela par a par dá a mesma informação a todos, como nos demais gráficos.
- **Carregar os utilitários *lite* da v4** (53 KB). Rejeitada: nenhuma regra da página os usaria, e classes sem prefixo contrariam a convenção do painel.
- **Sombra flutuante (nível 2) no menu preso**. Rejeitada: o papel do gov.br para a navegação presa ao topo é o nível 3, nas duas versões; o valor é que vem da PMDF.

## Consequências

- O painel atende à WCAG 2.2.2 (pausar, parar, ocultar) também na leitura ao vivo, e o teste de acessibilidade passa a cobrir esse modo (CSV sintético do próprio servidor, sem rede externa).
- O cabeçalho ganha um terceiro botão na leitura ao vivo; no celular, as ações ocupam duas linhas.
- A matriz de correlações tem a mesma alternativa em tabela que os demais gráficos.
- Ficam registrados como pendentes: o controle de animações na própria página (a 3.7.0 o recomenda; hoje vale a preferência do sistema), que entra com a barra de acessibilidade na etapa de padrões.
