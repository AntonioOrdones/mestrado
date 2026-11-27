# Publicar no GitHub

Passo a passo para colocar o painel no GitHub e no ar pelo GitHub Pages. Não é preciso instalar nada além do Git (ou usar só o navegador).

## 1. Criar o repositório

1. Entre em <https://github.com> e clique em **New repository**.
2. Escolha um nome, por exemplo `painel-people-analytics-pmdf`.
3. Visibilidade: **Public** (necessário para o GitHub Pages gratuito) ou **Private** (o Pages em repositório privado depende do plano da conta).
4. **Não** marque as opções de criar README, `.gitignore` ou licença: o pacote já tem esses arquivos.

## 2. Enviar os arquivos

**Pela linha de comando** (na pasta extraída do ZIP):

```bash
git init
git add .
git commit -m "Painel People Analytics PMDF 3.0.0"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/painel-people-analytics-pmdf.git
git push -u origin main
```

**Pelo navegador**: na página do repositório vazio, clique em **uploading an existing file**, arraste o conteúdo da pasta extraída (não a pasta em si) e confirme. Pastas que começam com ponto (`.github`) podem não ser enviadas pelo arrastar; nesse caso, crie os arquivos de `.github/workflows/` pela opção **Add file > Create new file**, colando o conteúdo.

## 3. Ativar o GitHub Pages

1. No repositório: **Settings > Pages**.
2. Em **Build and deployment > Source**, escolha **GitHub Actions**.
3. O fluxo `.github/workflows/pages.yml` publica o site a cada envio para `main`. Acompanhe em **Actions**.
4. O endereço aparece em **Settings > Pages**: `https://SEU-USUARIO.github.io/painel-people-analytics-pmdf/`.

Teste primeiro a demonstração: `https://SEU-USUARIO.github.io/painel-people-analytics-pmdf/?demo=1`.

## 4. Completar a configuração

Em `assets/js/config.js`:

- `repositorio`: endereço do repositório (os links “Metodologia”, “Privacidade e ética” etc. do rodapé passam a abrir os documentos já formatados pelo GitHub);
- `planilha`: só depois de seguir [`configurar-planilha.md`](configurar-planilha.md).

Atualize também o endereço nas citações do README e em `CITATION.cff` (campo `repository-code`, que pode ser acrescentado).

## 5. Integração contínua

O fluxo `.github/workflows/ci.yml` roda a cada envio e a cada *pull request*:

- `node --test tests/*.test.mjs` — estatística, leitura de dados, análise, formatação, integridade do HTML e *script* de publicação;
- `html-validate` — validação do HTML.

Se algum teste falhar, o GitHub mostra um “X” vermelho no envio; clique para ver o motivo.

## 6. Proteção do repositório (recomendado)

- **Settings > Branches**: proteja `main`, exigindo que a integração contínua passe antes de juntar mudanças.
- **Settings > Code security**: ative os alertas de segurança.
- Nunca envie ao repositório planilhas com respostas reais, exportações do formulário ou identificadores de planilhas privadas. O `.gitignore` bloqueia os nomes mais comuns, mas a responsabilidade é de quem envia.

## 7. Versões

Para marcar uma versão: atualize `versao` e `dataVersao` em `config.js`, `version` e `date-released` em `CITATION.cff` e o `CHANGELOG.md`; depois crie uma *tag* (`git tag v3.0.0 && git push --tags`) e uma *release* no GitHub. Para depósito com DOI, a integração do GitHub com o Zenodo arquiva cada *release*.
