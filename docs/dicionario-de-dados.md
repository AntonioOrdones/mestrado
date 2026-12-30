# Dicionário de dados

Descrição das colunas que o painel lê, de como cada valor é interpretado e do que é publicado pela planilha pública. As posições estão em `colunas` ([`assets/js/config.js`](../assets/js/config.js)) e em `CONFIG.COLUNAS` no *script* de publicação.

## Planilha de respostas do formulário (privada, 35 colunas, A a AI)

O *script* de publicação localiza cada coluna pelo título da pergunta (`CONFIG.CABECALHOS`), e não pela posição, e lê só as que o painel usa. Estrutura do formulário aplicado na PMDF:

<!-- legenda: Colunas da planilha de respostas do formulário e o que o script faz com cada uma -->

| Coluna | Pergunta | O *script* |
| --- | --- | --- |
| A | Carimbo de data/hora | Lê (ordem de chegada e contagem diária); não publica a data por pessoa |
| B | Registro do consentimento para participação em ambiente virtual | Lê e publica |
| C–AA | 1 a 5. Dimensões 1 a 5 (25 itens, título “N. Dimensão N: tema [item]”) | Lê e publica a nota |
| AB | 6. Qual é a sua faixa etária? | Lê e publica generalizada (k-anonimato) |
| AC | 7. Qual o seu gênero? | Lê e publica generalizada |
| AD | 8. Qual o seu nível de escolaridade? | Lê e publica generalizada |
| AE | 9. Qual é a natureza predominante da atividade que você exerce atualmente? | **Nunca lê** |
| AF | 10. Em qual Unidade Policial Militar (UPM) você serve atualmente? | **Nunca lê** (texto livre e identificador) |
| AG | 11. Qual é o seu posto ou graduação? | **Nunca lê** (identificador) |
| AH | 12. Há quanto tempo você atua nesta instituição? | Lê e publica generalizada |
| AI | Caso queira receber os resultados dessa pesquisa, em qual e-mail gostaria de recebê-los? | **Nunca lê** (dado pessoal) |

Se o formulário mudar (pergunta nova, removida ou fora de ordem), o *script* para e explica qual pergunta não encontrou, em vez de publicar colunas trocadas.

## Planilha pública: aba “respostas” (31 colunas, A a AE)

| Coluna | Posição | Conteúdo | Tipo | Na planilha pública |
| --- | --- | --- | --- | --- |
| A | 0 | Carimbo de data/hora do Google Forms | data e hora | **Vazia** (a data sai só em agregado, na aba “coleta”) |
| B | 1 | Registro do consentimento (TCLE) | texto | “Li e concordo em participar da pesquisa” ou “Não concordo em participar da pesquisa” |
| C–AA | 2–26 | 25 itens da escala (tabela abaixo) | texto da escala ou número de 1 a 5 | Texto padronizado da escala; vazio se a pessoa não respondeu |
| AB | 27 | Faixa etária | categoria | Uma das opções conhecidas ou “Outra”; **em branco** se apagada pelo k-anonimato |
| AC | 28 | Gênero | categoria | Feminino, Masculino, Outro ou Prefiro não informar; **em branco** se apagado |
| AD | 29 | Escolaridade | categoria | Até o ensino médio, Ensino superior, Pós-graduação ou Outra; **em branco** se apagada |
| AE | 30 | Tempo na instituição | categoria | Uma das opções conhecidas ou “Outra”; **em branco** se apagado |

Linhas de quem não consentiu saem com a coluna B preenchida e todas as demais vazias. A ordem das linhas é embaralhada.

## Itens (colunas C a AA)

Os itens abaixo reproduzem o formulário aplicado. O autor adaptou a redação e a distribuição dos itens das escalas de origem. Todas as respostas conservam a codificação de 1 a 5. Em EIO1, a concordância com a frase sobre receber uma crítica à organização como pessoal indica maior identificação. A [metodologia](metodologia.md) explica o alcance da adaptação.

Na seção 14, os indicadores de acompanhamento por tema usam TDE5, REL1, REL2, REL4, CDT3, CDT4, ACD2, ACD3 e ACD4. A média do tema continua incluindo todos os itens válidos.

| Coluna | Código | Tema | Texto do item |
| --- | --- | --- | --- |
| C | TDE1 | TD&E | A organização oferece treinamentos adequados para o desenvolvimento das competências necessárias ao meu trabalho. |
| D | TDE2 | TD&E | São fornecidas oportunidades de educação continuada para os colaboradores. |
| E | TDE3 | TD&E | Os treinamentos disponibilizados contribuem para o meu crescimento profissional. |
| F | TDE4 | TD&E | As ações de capacitação promovidas pela organização melhoram a qualidade do serviço prestado. |
| G | TDE5 | TD&E | Existem programas regulares de desenvolvimento profissional para todos os colaboradores. |
| H | REL1 | REL | A organização estimula a participação dos colaboradores nas decisões que afetam seu trabalho. |
| I | REL2 | REL | A autonomia para execução das minhas tarefas é valorizada pela gestão. |
| J | REL3 | REL | Há incentivo à cooperação e ao trabalho em equipe. |
| K | REL4 | REL | A comunicação entre gestores e colaboradores é clara e aberta. |
| L | REL5 | REL | Existe confiança mútua entre liderança e equipe. |
| M | CDT1 | CDT | A organização proporciona um ambiente físico de trabalho adequado. |
| N | CDT2 | CDT | As condições tecnológicas disponíveis são suficientes para o desempenho das atividades. |
| O | CDT3 | CDT | São oferecidos recursos adequados para o bem-estar no trabalho. |
| P | CDT4 | CDT | Existe segurança física e psicológica no ambiente laboral. |
| Q | ACD1 | ACD | O desempenho dos colaboradores é avaliado de forma justa e transparente. |
| R | ACD2 | ACD | O *feedback* sobre a *performance* individual é fornecido regularmente. |
| S | ACD3 | ACD | As avaliações de desempenho são utilizadas para o desenvolvimento profissional. |
| T | ACD4 | ACD | Há critérios claros para a mensuração das competências dos colaboradores. |
| U | ACD5 | ACD | Os resultados das avaliações contribuem para melhorias nos processos de trabalho. |
| V | EIO1 | EIO | Quando alguém critica minha organização, é como se estivesse me criticando. |
| W | EIO2 | EIO | Tenho muito interesse no que os outros pensam sobre minha organização. |
| X | EIO3 | EIO | Quando me refiro à organização, normalmente falo “nós”, ao invés de “eles”. |
| Y | EIO4 | EIO | O sucesso da organização é motivo de orgulho pessoal para mim. |
| Z | EIO5 | EIO | Sinto-me fortemente ligado(a) à organização. |
| AA | EIO6 | EIO | Pertencer a esta organização é parte importante da minha identidade. |

Rótulos curtos usados nos gráficos (por exemplo, “Critérios claros de avaliação”) estão em [`assets/js/instrumento.js`](../assets/js/instrumento.js). Nos itens da EIO, o rótulo curto usa a sigla da instituição configurada (“Crítica à PMDF é como crítica a mim”).

## Valores aceitos na escala

| Nota | Texto aceito (sem diferenciar maiúsculas, acentos e pontuação) |
| --- | --- |
| 1 | Discordo totalmente |
| 2 | Discordo |
| 3 | Nem concordo, nem discordo |
| 4 | Concordo |
| 5 | Concordo totalmente |

Também são aceitos os números 1 a 5 e formatos como “4 - Concordo”. Qualquer outro valor conta como resposta ausente.

## Categorias de perfil

| Campo | Categorias exibidas | Regra de agregação |
| --- | --- | --- |
| Faixa etária | De 18 a 24 anos; De 25 a 34 anos; De 35 a 44 anos; De 45 a 54 anos; 55 anos ou mais | Opções do formulário |
| Gênero | Feminino; Masculino; Outro; Prefiro não informar | Qualquer texto livre vira “Outro” |
| Escolaridade | Até o ensino médio; Ensino superior; Pós-graduação; Outra | Fundamental e médio são agregados; especialização, mestrado e doutorado viram “Pós-graduação” |
| Tempo na instituição | Até 6 meses; Mais de 6 meses até 1 ano; Mais de 1 ano até 3 anos; Mais de 3 anos até 5 anos; Mais de 5 anos | Opções do formulário |

No painel, campos em branco aparecem como **“Sem informação”** (não respondido ou apagado para proteger o anonimato).

## Aba “coleta”

| Coluna | Conteúdo |
| --- | --- |
| A | Dia (dd/mm/aaaa) |
| B | Novas respostas válidas liberadas naquele dia |
| C | Total acumulado |

## Aba “evolucao”

| Coluna | Conteúdo |
| --- | --- |
| A | Respostas acumuladas no ponto (n, n − 5, n − 10, …) |
| B–F | Média acumulada de TDE, REL, CDT, ACD e EIO naquele ponto |

## Dados de demonstração

[`dados/demonstracao.csv`](../dados/demonstracao.csv) (e a cópia em `dados/demonstracao.js`, usada no modo `?demo=1`) tem 72 linhas **sintéticas**, geradas por um modelo de fatores latentes com semente fixa (2026) em [`ferramentas/gerar_dados_sinteticos.py`](../ferramentas/gerar_dados_sinteticos.py). Não são respostas reais e não descrevem a PMDF. [`dados/modelo-planilha.csv`](../dados/modelo-planilha.csv) contém só o cabeçalho esperado.
