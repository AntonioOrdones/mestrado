# ADR-0012 · *Templates* Base, Erro e *dashboard* do gov.br no painel

- **Situação**: aceita
- **Data**: 2026-11-29
- **Complementa**: [ADR-0002](0002-precedencia-dos-padroes-visuais.md) e [ADR-0008](0008-componentes-do-govbr.md)

## Contexto

O gov.br DS 3.7.0 publica os *templates* Base e Erro e, nos modelos em Adobe XD, um *template* de *dashboard* com painéis do usuário e do gestor, composições de grade, rolagem, dica e gestão de painéis. O PMDF DS tem os padrões Dashboard (“Dashboards analíticos”), Estados e *Shell* e os componentes Estado, Breadcrumb e Cabeçalho de página. O painel era uma página só, sem página de erro nem de acessibilidade, com estados sem dados de texto simples.

## Decisão

1. **Três páginas com as mesmas partes**: o painel (página inicial, sem trilha), a página de recursos de acessibilidade e a página de erro (`404.html`), com barra institucional, cabeçalho e rodapé idênticos (teste automático) e trilha “Painel › página” nas duas auxiliares (PMDF DS, Breadcrumb: nunca na página inicial).
2. **Página de erro com a estrutura do *template* Erro e a voz da PMDF**: título que diz o fato, próximo passo e três ações; sem busca (o painel não tem), sem o código HTTP (jargão) e com a marca da PMDF no lugar da ilustração do gov.br, cuja paleta é a do governo federal.
3. **Do *template* de *dashboard***, o que serve a um painel público de resultados: anatomia do gráfico com rodapé e fonte dos dados; estados sem dados distintos em cada gráfico (Estado da PMDF), começando por “carregando”; sombra na borda das rolagens internas; dica no botão só com ícone. Fica de fora o que pressupõe usuário identificado ou personalização: gestão, inclusão e exclusão de painéis, cartões de tarefas, notificações e dados pessoais, menu de ações por cartão e cartões de altura fixa com rolagem interna.
4. **Impressão com número de página**, como no modelo de relatórios.

## Alternativas consideradas

- **Personalização de painéis** (escolher, ordenar e esconder blocos). Rejeitada: exigiria guardar escolhas (no navegador ou em servidor), contra o compromisso de privacidade, e a ordem dos blocos segue o método da pesquisa.
- **Ilustrações do pacote do gov.br** (licença CC0) na página de erro e nos estados vazios. Rejeitada: a paleta é a do governo federal e o Estado da PMDF usa ícone; o gov.br também pede imagens sóbrias ou só texto quando há muitos estados vazios na mesma tela.
- **Cartões de altura fixa com rolagem interna**, como nas pranchetas de rolagem. Rejeitada: o próprio gov.br prefere a rolagem da página no celular e desaconselha muitas áreas com rolagem.

## Consequências

- A publicação copia as três páginas e reescreve os caminhos da página de erro a partir da raiz do *site*, porque o GitHub Pages a serve em qualquer pasta.
- A conferência completa fica em [`../padroes.md`](../padroes.md).
