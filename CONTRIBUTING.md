# Como contribuir

Obrigado pelo interesse. Este é um produto acadêmico ligado a uma pesquisa com participantes humanos; por isso, além de qualidade técnica, toda contribuição precisa preservar o anonimato e a rastreabilidade dos cálculos.

## Antes de começar

- Leia o [README](README.md), a [metodologia](docs/metodologia.md) e a política de [privacidade e ética](docs/privacidade-e-etica.md).
- Para mudanças grandes (novo gráfico, nova regra, mudança de arquitetura), abra primeiro um registro (*issue*) para discussão.
- Siga o [código de conduta](CODE_OF_CONDUCT.md).

## Regras que não podem ser quebradas

1. **Nenhum dado real no repositório**: nada de respostas, exportações do formulário, identificadores de planilhas privadas ou capturas de tela com dados reais. Use os dados sintéticos de `dados/`.
2. **Nenhum resultado gravado no código**: tudo é calculado a partir da planilha.
3. **Proteções de anonimato** (ver [ADR-0004](docs/adr/0004-protecao-do-anonimato.md)): não reduza `minimoGrupo` e `minimoIndividual`, não exiba dados individuais abaixo dos limites, não recalcule séries resposta a resposta.
4. **Só *tokens* semânticos nos componentes**: nada de cores literais nem da cromia da PMDF (`--pmdf-azul` etc.) nos componentes; use as funções do gov.br (`--br-color-*`, `--br-state-*`) e os papéis do tema (`--pmdf-estado-*`, `--pmdf-grafico-*`, `--pmdf-cor-titulo`…). Fontes pelo *mixin* `tipografia()`; espaçamentos, bordas, raios, sombras, camadas e transições por *token*. A cromia fica em `configuracoes/_marca.scss`, e o tema, em `tema/_tema-pmdf.scss` (há testes para tudo isso; ver [`docs/fundamentos.md`](docs/fundamentos.md)).
5. ***Tokens* do próprio componente**: um componente com equivalente no gov.br DS v4 segue a diretriz da v4 e lê os *tokens* de componente oficiais (`--br-button-*`, `--br-message-*` …), não os de fundamento diretamente; valores da PMDF para esses *tokens* vão no tema (seção 10), e a versão de contraste, num bloco `[data-contrast="enabled"] &` com os *tokens* `-contrast-`. Componente novo entra no inventário de [`docs/componentes.md`](docs/componentes.md) (há teste).
6. **Acessibilidade**: todo gráfico novo precisa de descrição acessível gerada dos dados, tabela de dados e explicação de todas as marcas; nenhuma informação só no `title` ou no *hover*; nenhuma animação repetida por 5 s ou mais, e conteúdo que se atualiza sozinho sempre com pausa (WCAG 2.2.2; há testes).

## Ambiente

- Navegador suportado (Chrome ou Edge 87+, Firefox 85+, Safari 15.4+) e Node.js 22.12 ou superior.
- `npm ci` instala as ferramentas de desenvolvimento nas versões travadas em `package-lock.json` e ativa os *hooks* do husky (verificação dos arquivos alterados e da mensagem de cada *commit*).
- Servidor local: `npm run servir` (ou `python3 -m http.server 8000`) e acesse `http://localhost:8000/?demo=1`.
- Quem só muda textos em `index.html` ou em `assets/js/config.js` não precisa de Node: a página abre direto.
- A barra institucional (com a barra de acessibilidade), a cabeça e o rodapé são iguais em `index.html`, `acessibilidade.html` e `404.html`: mudou um, mude os três (um teste confere). A página de erro só usa caminhos que começam por `assets/`, `index.html`, `acessibilidade.html`, `docs/` ou `LICENSE`, porque a publicação os reescreve a partir da raiz do *site*.

## Convenções de código

O código segue os Guias e Boas Práticas do gov.br DS, adaptados pela PMDF; o detalhe de cada regra está em [`docs/boas-praticas.md`](docs/boas-praticas.md).

- **Páginas da documentação**: `metodologia.html`, `privacidade-e-etica.html`, `uso-de-ia.html` e `licenca.html` são geradas de `docs/*.md` e do `LICENSE`. Edite o Markdown (itálico só para termo em inglês; tabela sempre com o comentário `<!-- legenda: … -->` antes; HTML só `<span lang="en">`) e rode `npm run paginas`. As partes comuns (cabeça, barra institucional, rodapé) se editam no `index.html`, e as das páginas auxiliares (atalhos, cabeçalho, trilha), no `acessibilidade.html`; `npm run paginas` as leva às demais páginas, e a integração contínua falha se alguma ficar para trás.
- **Estilos em Sass**: edite os fontes em `assets/scss/` e rode `npm run build:css`; nunca edite `assets/css/` à mão. Cada componente tem uma pasta com `_mixins.scss` (blocos `configs`, `tokens`, `default` e variações, documentados com SassDoc `///`) e `_componente.scss`. *Media queries* só *mobile first* (`@include a-partir-de("md")`), no arquivo do próprio componente.
- **Estados de interação**: use os *mixins* `estado-hover`, `estado-pressionado` e `estado-desabilitado` (regras do gov.br v4); controles azuis que flutuam sobre fundos variados usam `foco-interno`. Áreas de fundo escuro recebem `data-contrast="enabled"` (Modo Contraste do gov.br) e usam os *tokens* principais, nunca cores fixas.
- **Classes**: prefixo `painel-` (os prefixos `br-` e `pmdf-` são dos design systems), *kebab-case*, elementos com o nome do componente (`painel-secao-corpo`) e variações por classe (`painel-botao primario`). Sem BEM.
- **JavaScript ES6** (até ES2017), *scripts* clássicos (sem `import`/`export`); padrão UMD nos módulos sem acesso à página; nomes em português. Componentes de interface em `componentes.js`, como classes `Painel<Nome>` com `constructor(name, component)` e `_setBehavior()`; comportamentos ligados por atributos `data-*` (`data-acao`, `data-filtro`), só em `<button>` e `<a>`. Funções públicas com JSDoc.
- Um módulo por responsabilidade: estatística pura em `estatistica.js`, regras em `analise.js`, desenho em `graficos.js`, componentes em `componentes.js`, página em `interface.js`.
- Texto inserido na página com `textContent`; HTML só com conteúdo escapado (`PainelFormato.escapar`).
- Números no padrão brasileiro com `PainelFormato` (vírgula decimal, sinal de menos tipográfico, espaço fino antes de %).
- Termos em inglês em itálico e com `lang="en"` no HTML.
- Textos explicativos escritos para quem não é especialista e válidos para qualquer resultado futuro (sem citar números do momento).
- Formatação automática: Biome para JavaScript e Prettier para HTML, SCSS e YAML (`npm run lints` corrige o que for possível); `.editorconfig` define UTF-8, LF e dois espaços.

## Testes

```bash
npm run lint       # Prettier, Biome, stylelint, html-validate, markdownlint e cspell
npm run build:css  # compila assets/scss/ para assets/css/
npm test           # node --test tests/*.test.mjs (lógica, boas práticas e fundamentos visuais)
npm run paginas    # regera as páginas da documentação e sincroniza as partes comuns
npm run test:a11y  # axe-core nas sete páginas e nos estados do painel (usa o Chrome do Puppeteer)
npm run verificar  # tudo acima, em sequência
```

Palavra válida que o corretor não conhece? Acrescente-a, em minúsculas, a `cspell-wordlist.txt`. Mudou a aparência de propósito? Confira as capturas em tela larga, no celular e na impressão antes de abrir o *pull request*.

Mudou uma fórmula? Atualize também `ferramentas/gerar_referencias.py` (implementação independente em NumPy/SciPy), regenere `tests/referencias.json` e explique a mudança em `docs/metodologia.md`.

## Mensagens de *commit* e *pull requests*

- Mensagens no padrão do gov.br DS (Conventional Commits, conferido pelo commitlint): `tipo(escopo): descrição`, com no mínimo 20 caracteres no cabeçalho. Tipos: `feat`, `fix`, `docs`, `refactor`, `perf`, `test`, `build`, `ci`, `lint`, `chore`, `revert`, entre outros. Exemplo: `fix(graficos): corrige rótulo do funil em telas estreitas`.
- Um assunto por *pull request*, com descrição do problema, da solução e de como foi testado (modelo em `.github/pull_request_template.md`).
- Atualize o `CHANGELOG.md` na seção da próxima versão.

## Licença das contribuições

Ao contribuir, você concorda que sua contribuição seja distribuída sob a mesma licença do repositório (CC BY-NC-SA 4.0).
