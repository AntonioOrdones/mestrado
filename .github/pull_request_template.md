## O que muda

<!-- Descreva o problema e a solução. -->

## Como foi testado

- [ ] `npm run lint`, `npm test` e `npm run test:a11y` passaram (ou `npm run verificar`)
- [ ] CSS recompilado com `npm run build:css` quando os estilos mudaram
- [ ] Conferido no modo de demonstração (`?demo=1`), em tela larga e estreita

## Lista de verificação

- [ ] Nenhum dado real, identificador de planilha privada ou captura com dados reais
- [ ] Proteções de anonimato preservadas (ADR-0004)
- [ ] Gráficos novos com descrição acessível, tabela e explicação de todas as marcas
- [ ] Só *tokens* semânticos nos componentes (nada da cromia nem de valores soltos); fontes pelo *mixin* `tipografia()`; classes no padrão `painel-*` com variações por classe ([`docs/fundamentos.md`](../docs/fundamentos.md))
- [ ] Componentes com equivalente no gov.br DS v4 seguem a diretriz e leem os *tokens* do próprio componente (`--br-<componente>-*`); componente novo no inventário ([`docs/componentes.md`](../docs/componentes.md))
- [ ] Mensagens de *commit* no padrão do gov.br DS (`tipo(escopo): descrição`)
- [ ] Documentação e `CHANGELOG.md` atualizados
