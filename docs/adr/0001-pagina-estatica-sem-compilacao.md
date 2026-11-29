# ADR-0001 · Página estática, sem etapa de compilação

- **Situação**: aceita, com a alteração do [ADR-0006](0006-ferramental-e-boas-praticas-do-govbr.md)
- **Data**: 2026-11-27

## Contexto

O painel precisa funcionar no GitHub Pages, num servidor de intranet e até aberto direto do disco, ser mantido por pessoas sem formação em desenvolvimento e continuar reproduzível daqui a anos. A versão anterior (2.0, TCB) era um único arquivo HTML com todo o código, sem testes.

## Decisão

- HTML5, CSS e JavaScript puros, **sem etapa de compilação** e sem gerenciador de pacotes em tempo de execução.
- Código dividido em módulos com responsabilidade única (`instrumento`, `estatistica`, `dados`, `analise`, `formato`, `graficos`, `interface`, `app`), carregados por `<script>` comum, na ordem de dependência.
- Os módulos sem acesso à página usam o padrão UMD: no navegador viram objetos globais (`window.PainelEstatistica` etc.); no Node.js são carregados com `require`, o que permite testá-los com o executor nativo `node:test`, sem dependências.
- Bibliotecas de terceiros copiadas para `assets/vendor/`, com a versão no nome da pasta e a licença ao lado.
- ~~Sintaxe compatível com ES5 nos módulos~~ — substituída pelo ES6 do gov.br DS no [ADR-0006](0006-ferramental-e-boas-praticas-do-govbr.md).

**Alteração (ADR-0006, versão 3.1.0):** os estilos passaram a ser escritos em Sass, com ferramental de qualidade do gov.br DS v4. A compilação existe só para quem desenvolve: o CSS compilado fica versionado, e a página continua abrindo sem instalar nada, direto do disco ou de qualquer servidor estático.

## Alternativas consideradas

- *Framework* com empacotador (React, Vue, Vite): melhor ergonomia, mas exige Node para publicar e adiciona centenas de dependências transitivas — pior para reprodutibilidade e manutenção por não especialistas.
- Módulos ES (`import`/`export`): não funcionam ao abrir o arquivo direto do disco (`file://`) na maioria dos navegadores.

## Consequências

- Qualquer pessoa edita um arquivo e vê o resultado ao recarregar a página.
- A ordem dos `<script>` em `index.html` importa e precisa ser mantida.
- Os testes cobrem a lógica (estatística, leitura e análise); a interface é conferida por validação de HTML, auditoria de acessibilidade e inspeção visual.
