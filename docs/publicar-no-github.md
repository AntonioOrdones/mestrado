# Publicar no GitHub

O produto está publicado no [repositório institucional e acadêmico](https://github.com/AntonioOrdones/mestrado) e no [GitHub Pages](https://antonioordones.github.io/mestrado/). Este guia registra o procedimento de manutenção e publicação de novas versões.

## 1. Obter o código

```bash
git clone https://github.com/AntonioOrdones/mestrado.git
cd mestrado
```

## 2. Enviar os arquivos

**Pela linha de comando**, trabalhe em uma ramificação de atualização, preserve a configuração institucional e rode as verificações antes de abrir um *pull request* para `main`.

```bash
git switch -c atualizar-painel
npm ci
npm run paginas
npm run verificar
git add .
git commit -m "feat: atualiza o painel People Analytics PMDF"
git push -u origin atualizar-painel
```

A integração à `main` ocorre após as verificações.

## 3. Ativar o GitHub Pages

1. No repositório: **Settings > Pages**.
2. Em **Build and deployment > Source**, escolha **GitHub Actions**.
3. O fluxo `.github/workflows/pages.yml` publica o site a cada envio para `main`. Acompanhe em **Actions**.
4. O endereço aparece em **Settings > Pages**: `https://antonioordones.github.io/mestrado/`.

Teste primeiro a demonstração: `https://antonioordones.github.io/mestrado/?demo=1`.

O fluxo confere se as páginas da documentação estão em dia com o Markdown (`npm run paginas:verificar`) e publica as sete páginas (`index.html`, `metodologia.html`, `privacidade-e-etica.html`, `uso-de-ia.html`, `licenca.html`, `acessibilidade.html` e `404.html`), os arquivos de `assets/` (sem o Sass), os dados de demonstração, a documentação, as ferramentas e o `CITATION.cff`, que as páginas citam. Com o endereço do repositório em `repositorio`, no `config.js`, os *links* para arquivos do repositório abrem no GitHub, já formatados, e o item “Código-fonte” aparece no rodapé. O GitHub Pages serve a página de erro em qualquer endereço inexistente, em qualquer pasta (por exemplo, `/mestrado/pasta/que-nao-existe`); por isso o fluxo reescreve os caminhos dela a partir da raiz do *site*, com o caminho informado pelo próprio GitHub (`steps.pages.outputs.base_path`). As âncoras da página continuam locais. Um teste confere que a página de erro só usa caminhos que essa reescrita cobre.

## 4. Configuração do produto

O endereço do repositório está registrado em `assets/js/config.js`, nas citações do README e em `CITATION.cff`. A fonte pública de dados está configurada conforme [`configurar-planilha.md`](configurar-planilha.md). Preserve esses campos ao integrar uma atualização e nunca publique o identificador da planilha privada do formulário.

## 5. Integração contínua

O fluxo `.github/workflows/ci.yml` roda a cada envio e a cada *pull request*:

- **Lint, compilação e testes**: `npm ci` (versões travadas), `npm run lint` (Prettier, Biome, stylelint, html-validate, markdownlint e cspell), recompilação do CSS com conferência de que o arquivo versionado está em dia e `npm test` (estatística, leitura de dados, análise, formatação, integridade do HTML, *script* de publicação e boas práticas do gov.br DS);
- **Acessibilidade**: `npm run test:a11y` (axe-core no painel em vários estados, no alto contraste e sem animações, e nas páginas de acessibilidade e de erro);
- **Mensagens de *commit***: nos *pull requests*, o commitlint confere o padrão do gov.br DS.

Se algum teste falhar, o GitHub mostra um “X” vermelho no envio; clique para ver o motivo.

## 6. Proteção do repositório (recomendado)

- **Settings > Branches**: proteja `main`, exigindo que a integração contínua passe antes de juntar mudanças.
- **Settings > Code security**: ative os alertas de segurança.
- Nunca envie ao repositório planilhas com respostas reais, exportações do formulário ou identificadores de planilhas privadas. O `.gitignore` bloqueia os nomes mais comuns, mas a responsabilidade é de quem envia.

## 7. Versões

Para marcar uma versão: atualize `versao` e `dataVersao` em `config.js`, a versão em `package.json` (`npm version 3.8.0 --no-git-tag-version`), `version` e `date-released` em `CITATION.cff`, o texto do rodapé no `index.html` (depois rode `npm run paginas`, que leva o rodapé às demais páginas) e o `CHANGELOG.md` (um teste confere a coerência); o fluxo `.github/workflows/release.yml` cria automaticamente uma *tag* e uma *release* no GitHub depois que as verificações da `main` são aprovadas. Para depósito com DOI, a integração do GitHub com o Zenodo arquiva cada *release*.
