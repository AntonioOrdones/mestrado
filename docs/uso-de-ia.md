# Integridade e uso de IA

Declaração elaborada nos termos da **Resolução PGAP nº 04/2026** (Programa de Pós-Graduação Profissional em Administração Pública da UnB), que exige, numa seção própria intitulada “Integridade e Uso de IA”, a confirmação das diretrizes do art. 2º e, havendo uso de IA, a indicação das ferramentas, dos dados de treinamento (quando conhecidos) e de como elas apoiaram cada fase, com os principais comandos (art. 3º).

## Confirmação das diretrizes (art. 2º)

- **Transparência (inciso I)**: o uso de IA neste produto está descrito abaixo, por fase.
- **Autoria (inciso II)**: o painel não é apresentado como produção exclusivamente humana; o rodapé do painel e o README informam o apoio de IA generativa. O autor revisou o produto e responde por ele.
- **Responsabilidade (inciso III)**: o autor responde integralmente pelo conteúdo, inclusive por eventuais imprecisões. Os cálculos são verificáveis pelos testes automáticos, que comparam o painel com uma implementação independente em NumPy e SciPy.
- **Gestão de dados (inciso IV)**: na construção desta versão (3.0.0), a ferramenta de IA trabalhou apenas com o código, os textos do painel, documentos públicos de referência (regulamentos da PMDF fornecidos pelo autor, documentação do gov.br DS e normas) e **dados sintéticos**. Nenhuma resposta real de participante foi lida, processada ou enviada à ferramenta.
- **Vedações de dados (inciso V)**: nenhum dado pessoal, sigiloso ou institucional restrito foi submetido à ferramenta.
- **Referências (parágrafo único)**: as referências citadas na documentação foram conferidas nas fontes originais (artigos, normas e regulamentos), e o resultado dessa conferência está registrado no próprio texto quando algum dado precisou de ajuste.

## Ferramentas (art. 3º, I)

| Ferramenta | Fornecedor | Uso |
|---|---|---|
| Claude (modelo configurado na sessão: Claude Opus 5.5), em ambiente de trabalho com execução de código | Anthropic | Programação, testes, revisão visual e de acessibilidade, redação da documentação |

## Dados de treinamento (art. 3º, II)

Os dados de treinamento do modelo não são conhecidos em detalhe pelo autor. A Anthropic descreve, em termos gerais, o uso de dados públicos da internet, dados licenciados e outros conjuntos em suas publicações sobre os modelos. O modelo não foi treinado nem ajustado com dados desta pesquisa.

## Fases e principais comandos (art. 3º, III)

| Fase | Apoio da IA | Principais comandos do autor |
|---|---|---|
| Versão 2.0 (TCB, 2026) | Construção do painel em arquivo único, gráficos e textos explicativos | Pedidos de gráficos autoexplicativos, válidos com dados futuros; sem dados fixos no código |
| Mudança de instituição e de padrão visual (3.0.0) | Leitura do RIV, do RIB e do PMDF Design System; aplicação do gov.br DS v4 (v3 subsidiária); extração da marca oficial | “vamos aplicar o padrão digital do governo federal, o design system versão mais atual […] Aplique a versão 3 apenas subsidiariamente”; “vamos mudar a instituição […] precisaremos observar também o padrão visual da PMDF” |
| Pacote para o GitHub (3.0.0) | Divisão do código em módulos, testes, integração contínua, documentação, licenças | “faça o pacote completo para eu colocar no github, com leia-me e etc. precisa ser reprodutível, com rigor técnico-científico, acadêmico e jurídico-legal” |
| Verificação | Comparação com NumPy/SciPy, auditoria com axe-core e html-validate, inspeção visual em computador e celular | Pedido de rigor técnico-científico |
| Privacidade | Identificação de riscos de reidentificação e desenho das proteções (k-anonimato, lotes, evolução em blocos) | Pedido de rigor jurídico-legal |

Os trechos entre aspas reproduzem, com correção ortográfica, os pedidos do autor.

## Revisão humana

O autor deve revisar, antes da publicação: os textos institucionais e da pesquisa (`assets/js/config.js`), os itens do instrumento (`assets/js/instrumento.js`), a lista de verificação do [README](../README.md#antes-de-publicar-lista-de-verificação) e esta declaração, completando-a com o que tiver ocorrido em versões anteriores.
