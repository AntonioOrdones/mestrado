# ADR-0015 · *Widget* do VLibras em todas as páginas

- **Situação**: aceita
- **Data**: 2026-11-30
- **Substitui**: [ADR-0011](0011-vlibras.md)
- **Atualização**: 2026-12-05 (integração com o VLibras 7)

## Contexto

A ADR-0011 deixou o VLibras com o usuário (extensão, programa ou aplicativo), sem o *widget* na página, para não carregar código de terceiros a cada visita nem abrir a política de segurança. O autor pediu o *widget* nas páginas: é o que as pessoas surdas encontram nos *sites* do governo, sem precisar instalar nada.

## Decisão

1. **Em todas as páginas**: [`assets/js/libras.js`](../../assets/js/libras.js) carrega `https://vlibras.gov.br/app/vlibras-plugin.js`. Desde a versão 7, o *widget* cria seu próprio botão e se inicia automaticamente, como informa o [manual oficial](https://vlibras.gov.br/doc/widget/installation/webpageintegration.html). Nenhum *script* fica embutido no HTML. O botão aparece na lateral direita da tela.
2. **Política de segurança aberta ao VLibras e ao seu CDN oficial**: `vlibras.gov.br`, seus subdomínios e o caminho `https://cdn.jsdelivr.net/gh/spbgovbr-vlibras/` entram em `script-src`, `connect-src`, `img-src`, `style-src`, `font-src`, `media-src` e `frame-src`. O endereço oficial redireciona arquivos ao CDN (confirmado no navegador em 5/12/2026); os demais projetos do CDN não são liberados como fontes diretas. Consulte a [documentação de CSP do VLibras](https://vlibras.gov.br/doc/widget/installation/content-security-policy.html). A diretiva `worker-src` aceita `blob:`. O avatar é um programa em WebAssembly, que pede `'wasm-unsafe-eval'` (e `'unsafe-eval'` nos navegadores mais antigos da lista de suporte); o *widget* posiciona os elementos com estilo embutido, que pede `'unsafe-inline'` em `style-src`. Qualquer outro destino continua bloqueado, inclusive serviços de estatística que o *widget* tente chamar.
3. **Independência da rede**: sem acesso ao serviço (intranet sem internet, rede que bloqueia o domínio), o carregador remove o arquivo que falhou e o painel segue funcionando. Na impressão, o *widget* some.
4. **Transparência**: a página e o documento de privacidade dizem que o código vem do projeto VLibras e de seu CDN, que o serviço recebe o endereço IP e o texto escolhido para tradução e que o *widget* pode guardar preferências no navegador.

## Alternativas consideradas

- **Manter a ADR-0011**. Rejeitada pelo autor: quem precisa de Libras teria de instalar outro programa.
- **Carregar só quando alguém pedir** (botão “Libras” na barra de acessibilidade). Preserva mais a privacidade, mas foge do botão que as pessoas surdas reconhecem nos *sites* do governo; fica como possibilidade se o Comitê de Ética ou a PMDF pedirem.
- **Copiar o *widget* para o repositório**. Rejeitada: o avatar e o dicionário vêm do serviço a cada uso, e uma cópia ficaria desatualizada.

## Consequências

- A política de segurança ficou mais larga (`'unsafe-eval'`, `'wasm-unsafe-eval'` e estilo embutido). O risco é baixo porque o painel não insere conteúdo de terceiros como HTML (todo texto entra por `textContent`), mas a regra de não usar estilo embutido continua valendo para o código do painel.
- Os testes de acessibilidade bloqueiam o domínio do VLibras: a auditoria fica igual com e sem internet e não avalia a marcação de terceiros. Um teste confere que, sem o serviço, o arquivo que falhou é retirado sem erro. Outro simula o redirecionamento oficial e verifica o botão com a política de segurança ativa.
- O funcionamento do *widget* depende do serviço do Governo Federal e precisa ser conferido no *site* publicado.
