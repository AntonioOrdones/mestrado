# ADR-0011 · Libras pelo VLibras do usuário, sem o *widget* na página

- **Situação**: substituída pela [ADR-0015](0015-widget-vlibras.md) (3.7.0), a pedido do autor
- **Data**: 2026-11-29
- **Complementa**: [ADR-0010](0010-barra-de-acessibilidade-alto-contraste-e-movimento.md)

## Contexto

O gov.br DS (Acessibilidade) recomenda oferecer tradução para a Língua Brasileira de Sinais, e o Governo Federal mantém o VLibras em quatro formas: extensão do Chrome e do Firefox, programa para Windows e Linux, aplicativo para Android e iOS e um *widget* que o *site* embute ([página oficial](https://www.gov.br/governodigital/pt-br/acessibilidade-e-usuario/vlibras)). O *widget* é um *script* carregado de servidor externo a cada visita, que baixa o avatar e o motor de tradução.

O painel tem política de segurança de conteúdo que só aceita *scripts* locais e o endpoint de planilhas do Google ([`SECURITY.md`](../../SECURITY.md)), não usa rastreadores nem grava nada no navegador e precisa funcionar em intranet sem acesso livre à internet.

## Decisão

Não embutir o *widget*. A página de recursos de acessibilidade orienta o uso do VLibras do próprio usuário (extensão, programa ou aplicativo), com o *link* para a página oficial.

## Motivos

- Embutir o *widget* obrigaria a abrir a política de segurança para outro domínio de *scripts*, de imagens e de conexões, e a executar código de terceiros com acesso à página.
- O código do *widget* inclui coleta de métricas de uso, o que contraria o compromisso de não usar rastreadores.
- O *widget* pesa vários megabytes e depende de servidor externo; em intranet, falharia.
- A extensão e os aplicativos traduzem o mesmo conteúdo sem que a página carregue nada, e o usuário os usa em todos os *sites*.

## Consequências

- A tradução para Libras depende de o usuário ter a extensão ou o aplicativo; a página de acessibilidade explica como obtê-los.
- Se a PMDF adotar o *widget* em seus *sites*, a decisão pode ser revista com a política de segurança e a privacidade avaliadas juntas.
