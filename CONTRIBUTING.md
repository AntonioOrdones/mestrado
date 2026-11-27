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
4. **Cores só por variáveis**: `painel.css` não pode ter cores literais (há teste para isso); valores da marca ficam em `tema-pmdf.css`.
5. **Acessibilidade**: todo gráfico novo precisa de descrição acessível gerada dos dados, tabela de dados e explicação de todas as marcas.

## Ambiente

- Navegador atual e, para os testes, Node.js 22 ou superior. Não há dependências a instalar.
- Servidor local: `python3 -m http.server 8000` e acesse `http://localhost:8000/?demo=1`.

## Convenções de código

- JavaScript compatível com ES5 nos módulos de `assets/js/` (funções, `var`), padrão UMD nos módulos sem acesso à página; nomes em português.
- Um módulo por responsabilidade: estatística pura em `estatistica.js`, regras em `analise.js`, desenho em `graficos.js`, página em `interface.js`.
- Texto inserido na página com `textContent`; HTML só com conteúdo escapado (`PainelFormato.escapar`).
- Números no padrão brasileiro com `PainelFormato` (vírgula decimal, sinal de menos tipográfico, espaço fino antes de %).
- Termos em inglês em itálico e com `lang="en"` no HTML.
- Textos explicativos escritos para quem não é especialista e válidos para qualquer resultado futuro (sem citar números do momento).
- Formatação: veja `.editorconfig` (UTF-8, LF, dois espaços).

## Testes

```bash
npm test          # node --test tests/*.test.mjs
npm run validar   # html-validate (baixa a ferramenta na primeira vez)
```

Mudou uma fórmula? Atualize também `ferramentas/gerar_referencias.py` (implementação independente em NumPy/SciPy), regenere `tests/referencias.json` e explique a mudança em `docs/metodologia.md`.

## Mensagens de *commit* e *pull requests*

- Mensagens no imperativo, em português: “Corrige rótulo do funil em telas estreitas”.
- Um assunto por *pull request*, com descrição do problema, da solução e de como foi testado (modelo em `.github/pull_request_template.md`).
- Atualize o `CHANGELOG.md` na seção da próxima versão.

## Licença das contribuições

Ao contribuir, você concorda que sua contribuição seja distribuída sob a mesma licença do repositório (CC BY-NC-SA 4.0).
