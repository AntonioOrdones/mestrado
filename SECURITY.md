# Segurança e privacidade

## Versões cobertas

| Versão | Correções de segurança |
| --- | --- |
| 3.x | Sim |
| 2.0 (TCB) | Não |

## Como relatar

Envie um e-mail para **<neto.antonio@aluno.unb.br>** com o assunto “Segurança — Painel PMDF”, descrevendo o problema, como reproduzi-lo e o impacto. **Não abra registro público** para falhas que possam expor dados de participantes. A resposta inicial será dada em até 10 dias úteis.

Exemplos do que relatar: qualquer forma de reidentificar participantes a partir do painel ou da planilha pública; dados pessoais publicados indevidamente; execução de código não previsto na página.

## Modelo de segurança

- **Página estática**: não há servidor, banco de dados, contas ou formulários. O código do painel não grava nada no navegador (sem *cookies*, `localStorage` ou rastreadores).
- **VLibras** ([ADR-0015](docs/adr/0015-widget-vlibras.md)): o *widget* de Libras do Governo Federal é carregado de `vlibras.gov.br` por `assets/js/libras.js`. Para ele funcionar, a política de segurança libera esse domínio, seus subdomínios e o caminho do projeto oficial no CDN (`https://cdn.jsdelivr.net/gh/spbgovbr-vlibras/`), e aceita `'unsafe-eval'` e `'wasm-unsafe-eval'` (o avatar é WebAssembly) e estilo embutido (`'unsafe-inline'` em `style-src`), usado pelo *widget*. O restante do CDN não é autorizado como fonte direta de recursos. O código do painel continua sem estilo embutido e sem inserir HTML vindo de fora.
- **Leitura por JSONP**: a página executa o JavaScript devolvido pelo endpoint de planilhas do Google (`docs.google.com`). Isso exige confiança nesse domínio. A política de segurança de conteúdo da página (`Content-Security-Policy` em `index.html`) permite os scripts locais, os do Google e os do VLibras descritos acima; as conexões com o Google usam `docs.google.com` e `*.googleusercontent.com` (CSV). A fonte `file:` aparece na política apenas para que o modo de demonstração funcione ao abrir o arquivo direto do disco; páginas servidas por HTTP(S) nunca carregam arquivos locais.
- **Conteúdo da planilha tratado como dado**: valores lidos da planilha são inseridos na página com `textContent` e desenhados em `canvas`; nunca são interpretados como HTML.
- **Dependências locais do painel**: as bibliotecas e fontes do painel ficam no repositório, com versões fixas. O VLibras é uma integração remota e usa seu CDN oficial.
- **Ferramentas de desenvolvimento**: instaladas por `npm ci`, nas versões de `package-lock.json`, e nunca publicadas com o site. Seguem as versões do gov.br DS v4; a exceção é o Puppeteer (25.19.0 no lugar de 25.6.0), atualizado para eliminar um alerta de gravidade alta numa dependência indireta. Em 28/11/2026, `npm audit` ainda aponta alertas de gravidade baixa e moderada na cadeia do markdownlint (negação de serviço ao processar arquivos locais), mantida na versão do gov.br DS até a próxima atualização do padrão.
- **Mesma política em todas as páginas**: o painel, as quatro páginas de documentação, a de acessibilidade e a de erro têm a mesma política de segurança de conteúdo (o gerador das páginas copia a cabeça do `index.html`, e um teste confere que o bloco é idêntico). As fórmulas da metodologia são MathML gerado sem atributos `style`, porque a política bloqueia estilo embutido. As preferências de acessibilidade são lidas de um *script* local (`assets/js/preferencias.js`) e ficam no endereço da página; o carregador local do VLibras é a exceção para a tradução de conteúdo ([ADR-0015](docs/adr/0015-widget-vlibras.md)).
- **Privacidade**: a proteção de dados depende de o painel ler a planilha pública gerada pelo *script* de publicação, nunca a planilha do formulário. Ver [`docs/privacidade-e-etica.md`](docs/privacidade-e-etica.md).

## Recomendações para quem hospeda

- Servir o site por HTTPS (o GitHub Pages já faz isso).
- Num servidor próprio, enviar também os cabeçalhos `Content-Security-Policy` (com `frame-ancestors 'self'`, que não funciona por `<meta>`), `X-Content-Type-Options: nosniff` e `Referrer-Policy: strict-origin-when-cross-origin`.
- Manter a planilha de respostas restrita à equipe de pesquisa e revisar periodicamente quem tem acesso a ela.
