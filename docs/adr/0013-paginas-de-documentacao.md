# ADR-0013 · Páginas de documentação geradas do Markdown

- **Situação**: aceita
- **Data**: 2026-11-30
- **Complementa**: [ADR-0001](0001-pagina-estatica-sem-compilacao.md) e [ADR-0012](0012-templates-e-dashboard.md)

## Contexto

Os *links* Metodologia, Privacidade e ética, Integridade e uso de IA e Licença, na prateleira institucional do rodapé, apontavam para `docs/*.md` e para `LICENSE`. No GitHub Pages, sem o endereço do repositório em `config.js`, o primeiro abria o Markdown cru e o último baixava o arquivo; só a página de acessibilidade era uma página do painel. O gov.br DS v4 pede, na prateleira do rodapé, destinos institucionais e legais que se entendam sozinhos, e o painel já tinha o modelo de página auxiliar (barra institucional, cabeçalho, trilha, cabeçalho de página e rodapé iguais aos do painel).

Os textos continuam precisando existir em Markdown: são a documentação do repositório, lida no GitHub, citada pelos testes e revisada em *pull requests*.

## Decisão

1. **Uma página por *link***: `metodologia.html`, `privacidade-e-etica.html`, `uso-de-ia.html` e `licenca.html`, na raiz, com a estrutura da página de acessibilidade: seções em faixa numerada, cartões de texto corrido, sumário “Nesta página” e botão “voltar ao início”. O rótulo da prateleira é o mesmo da trilha e do título da janela.
2. **O Markdown é a fonte**: [`ferramentas/gerar-paginas.mjs`](../../ferramentas/gerar-paginas.mjs) converte `docs/metodologia.md`, `docs/privacidade-e-etica.md`, `docs/uso-de-ia.md` e o novo `docs/licenca.md` (resumo, o que a licença não cobre e como citar), e insere o texto integral do `LICENSE`, palavra por palavra, em inglês (`lang="en"`), com as listas do original. As páginas geradas são versionadas (o site continua estático, sem compilação para executar) e trazem o aviso de que não se editam à mão.
3. **Partes comuns sincronizadas**: o gerador copia do painel a cabeça, as folhas de estilo, a barra institucional e o rodapé, e da página de acessibilidade os atalhos, o cabeçalho, a trilha e o botão “voltar ao início”; nas páginas escritas à mão (acessibilidade e erro), troca essas partes pelas atuais. `npm run paginas:verificar` (também na integração contínua e antes da publicação) falha se alguma página estiver desatualizada.
4. **Conversão com regras de acessibilidade**: tabelas com legenda (comentário `<!-- legenda: … -->` antes da tabela, obrigatório), cabeçalho de coluna e de linha e rolagem focável com nome; citações em bloco como mensagem informativa; itálico do Markdown como termo em inglês (`<i lang="en">`); títulos de obras em inglês com `<span lang="en">`, o único HTML aceito no Markdown; *links* para documentos com página própria levam à página, os demais arquivos do repositório levam `data-doc` (com o repositório configurado, abrem no GitHub) e os externos levam o ícone e o aviso “abre em outro site”.
5. **Fórmulas em MathML**: o TeX (`$…$` e `$$…$$`) vira MathML pelo Temml, sem os atributos `style` e `class` que ele acrescenta (a política de segurança bloqueia estilo embutido); as fórmulas em bloco ficam numa rolagem horizontal focável, com o nome tirado do termo em negrito que as apresenta.
6. **Publicação**: o GitHub Pages recebe todas as páginas e as pastas que a documentação cita (`ferramentas`, `CITATION.cff`), e a página de erro reescreve os caminhos de qualquer página `*.html`.

## Alternativas consideradas

- **Converter no navegador** (um *script* que lê o Markdown e monta a página). Rejeitada: a página dependeria de JavaScript para mostrar texto, o leitor de tela receberia o conteúdo depois do carregamento e a política de segurança teria de aceitar a leitura de arquivos locais por `fetch`, que não funciona em `file://`.
- **Escrever as páginas à mão**, como a de acessibilidade. Rejeitada: duas cópias do mesmo texto divergem; o Markdown continua sendo a referência do repositório.
- **Imagens ou KaTeX com folha de estilo para as fórmulas**. Rejeitadas: imagem não é lida pelo leitor de tela nem amplia sem perda; o KaTeX exige folha de estilo e fontes próprias. O MathML é lido pelos leitores de tela e desenhado pelos navegadores atuais sem dependência.
- **Manter os *links* para o GitHub** (configurando o repositório). Insuficiente: o painel também roda em intranet e por arquivo, onde o GitHub pode não estar acessível, e a página do painel mantém barra, atalhos e rodapé.

## Consequências

- Quem altera um desses documentos ou uma parte comum roda `npm run paginas`; o teste e a integração contínua avisam se esquecer.
- O Marked e o Temml entram como ferramentas de desenvolvimento (licença MIT), sem ir para o site.
- As páginas passam a ser verificadas como as demais: html-validate, Prettier, axe nos dois temas, partes comuns idênticas e caminhos existentes.
