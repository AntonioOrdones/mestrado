# ADR-0004 · Proteção do anonimato na publicação dos dados e na tela

- **Situação**: aceita
- **Data**: 2026-11-27

## Contexto

O painel é uma página estática que lê, do Google, uma planilha acessível a qualquer pessoa que tenha o identificador. Na versão anterior, a proteção ficava só na tela (recortes com menos de 5 respostas eram ocultados), mas a planilha lida continha as respostas linha a linha, com carimbo de data e hora, perfil completo, texto livre e, na planilha original do formulário, o e-mail. Proteções apenas na interface não valem contra quem baixa a planilha.

Além disso, foram identificados três vazamentos na própria tela:

1. **Evolução resposta a resposta**: a média acumulada recalculada a cada resposta revela a nota de cada pessoa pela diferença entre dois pontos seguidos (`x_n = n·m_n − (n−1)·m_{n−1}`).
2. **Visões individuais em recortes pequenos**: com 5 respostas, o *box plot* mostra os 5 valores (mínimo, quartis e máximo), e o diagrama de Venn conta pessoas uma a uma.
3. **Atualização ao vivo**: a mudança das médias entre duas leituras revela a resposta de quem acabou de responder, se só uma pessoa respondeu no intervalo.

## Decisão

### Camada 1 — publicação dos dados (`ferramentas/apps-script/publicar-planilha-publica.gs`)

Um *script* do Google Apps Script, instalado na planilha privada, gera diariamente a planilha pública:

| Regra | Implementação |
| --- | --- |
| Minimização | Só as colunas usadas, localizadas pelo título da pergunta; e-mail, Unidade Policial Militar, posto ou graduação e natureza da atividade nunca são lidos |
| Consentimento | Linha sem aceite sai só com a coluna de consentimento |
| Sem texto livre | Categorias agregadas (gênero, escolaridade); opções conhecidas (faixa etária, tempo); notas só da escala |
| Sem data e sem ordem | Aba “respostas” sem carimbo e embaralhada com sal secreto |
| Lotes | Nada antes de 20 respostas válidas; depois, só lotes completos de 5, na ordem de chegada |
| k-anonimato (k = 5) | Supressão local gulosa: em cada combinação de perfil com menos de 5 pessoas, apaga-se o valor de frequência mais baixa, até todas as combinações publicadas terem ao menos 5 pessoas |
| Monotonicidade | Estado da supressão guardado numa aba oculta da planilha privada; um campo apagado nunca volta a ser publicado |
| Evolução sem datas por pessoa | Abas “coleta” (contagem diária) e “evolucao” (médias acumuladas a cada 5 respostas) |

### Camada 2 — tela (`assets/js/analise.js`, `graficos.js`, `interface.js`)

| Regra | Limite padrão (`config.js`) |
| --- | --- |
| Recorte exibido só com n ≥ k | `privacidade.minimoGrupo = 5` |
| Visões que mostram pessoas uma a uma (dispersão, extremos do *box plot*, Venn, evolução, α) só com n ≥ m; os dados nem chegam a ser calculados abaixo disso | `privacidade.minimoIndividual = 10` |
| Evolução das médias só nos pontos n, n − k, n − 2k…: entre dois pontos entram exatamente k pessoas | `privacidade.minimoGrupo = 5` |

## Alternativas consideradas

- **Só proteção na tela** (versão anterior): insuficiente, porque a planilha é pública.
- **Agregar no servidor** (o painel receberia só estatísticas prontas): proteção mais forte, mas exigiria um serviço com estado e reescrever no servidor todos os cálculos que hoje são verificados contra NumPy e SciPy; contraria o princípio de o painel calcular tudo a partir da planilha.
- **Supressão complementar entre filtros na tela** (ocultar também a menor categoria quando outra é pequena): só faria sentido se os microdados não fossem públicos; com k-anonimato na publicação, todo grupo que se possa isolar por subtração é uma união de combinações de perfil que já têm ao menos k pessoas e de registros sem nenhuma característica de perfil publicada, e a regra apenas reduziria a utilidade dos filtros.
- **Privacidade diferencial** (ruído calibrado): protege contra ataques por diferença, mas altera os números exibidos e impede a conferência exata dos cálculos; inadequada a um produto acadêmico que precisa ser auditável.
- **Manter a data como quase-identificador e generalizá-la** (dia → semana → mês): testado; com 387 respostas, ainda apagava cerca de um quarto das faixas etárias. Retirar a data das linhas e publicar a contagem diária em agregado preservou muito mais informação de perfil (menos de 10 % das faixas etárias apagadas com 387 respostas).

## Consequências

- O painel continua calculando tudo a partir da planilha, agora sobre dados anonimizados.
- Com poucas respostas, muitos campos de perfil ficam em branco (“Sem informação”) e os filtros ficam menos úteis; a proteção diminui de intensidade à medida que a coleta cresce.
- A seção “Evolução da coleta” usa as abas agregadas e não muda com os filtros.
- Riscos residuais (homogeneidade dentro de grupos, conhecimento externo forte, configuração indevida) estão descritos em [`../privacidade-e-etica.md`](../privacidade-e-etica.md).
- Os testes `tests/apps-script.test.mjs` e `tests/analise.test.mjs` verificam: ausência de e-mail, data e texto livre; k-anonimato; monotonicidade; lotes; evolução em blocos; e coincidência entre os números do *script* e os do painel.

## Referências

HUNDEPOOL, A. et al. **Statistical disclosure control**. Chichester: Wiley, 2012.

SAMARATI, P.; SWEENEY, L. **Protecting privacy when disclosing information**: k-anonymity and its enforcement through generalization and suppression. Menlo Park: SRI International, 1998. (Technical Report SRI-CSL-98-04).

SWEENEY, L. k-anonymity: a model for protecting privacy. **International Journal of Uncertainty, Fuzziness and Knowledge-Based Systems**, v. 10, n. 5, p. 557-570, 2002.
