# Metodologia

Este documento descreve, com fórmulas e referências, tudo o que o painel calcula. Os números são recalculados no navegador a cada leitura da planilha; nada fica gravado no código. A implementação está em [`assets/js/estatistica.js`](../assets/js/estatistica.js) e [`assets/js/analise.js`](../assets/js/analise.js) e é conferida, nos testes automáticos, contra uma implementação independente em NumPy 2.5.3 e SciPy 1.18.1 ([`ferramentas/gerar_referencias.py`](../ferramentas/gerar_referencias.py)).

## 1. Instrumentos

<!-- legenda: Temas da pesquisa, siglas, número de itens e instrumento de origem -->

| Tema | Sigla | Itens | Fonte |
| --- | --- | --- | --- |
| Treinamento, Desenvolvimento e Educação | TD&E | 5 | *public* HRMPS (Demo; Costa; Coura, 2024) |
| Relacionamento | REL | 5 | *public* HRMPS |
| Condições de Trabalho | CDT | 4 | *public* HRMPS |
| Avaliação de Competências e Desempenho | ACD | 5 | *public* HRMPS |
| Identidade Organizacional | EIO | 6 | Escala de Identidade Organizacional (Nascimento, 2014) |

A *public* HRMPS foi desenvolvida e validada para o serviço público brasileiro, com 19 itens em 4 fatores (Demo; Costa; Coura, 2024). A EIO, desenvolvida em pesquisa com policiais militares, é unidimensional e mede a identificação da pessoa com a organização (Nascimento, 2014). Os textos integrais estão em [`dicionario-de-dados.md`](dicionario-de-dados.md) e em [`assets/js/instrumento.js`](../assets/js/instrumento.js).

**Escala**: 1 = discordo totalmente; 2 = discordo; 3 = nem concordo, nem discordo; 4 = concordo; 5 = concordo totalmente.

## 2. Preparação dos dados

1. **Consentimento**: entram só as linhas com aceite do TCLE (texto que contém “concordo em participar” e não começa por “não”).
2. **Leitura da escala**: aceita o texto das opções (sem diferenciar maiúsculas, acentos e pontuação), números de 1 a 5 e formatos como “4 - Concordo”. Qualquer outro valor é tratado como ausente.
3. **Perfil**: gênero e escolaridade são agregados (escolaridade em três níveis), e texto livre nunca é exibido.
4. **Nota da pessoa num tema**: média aritmética dos itens do tema que ela respondeu (itens em branco não entram).
5. **Funil de qualidade**: conta as linhas recebidas, as com consentimento, as com todas as perguntas de gestão de pessoas respondidas e as que também responderam todas as de identidade.

> **Limitação**: a nota da pessoa usa todos os itens respondidos, sem número mínimo. O funil mostra quantas respostas são incompletas, para que o leitor avalie o efeito.

## 3. Estatísticas descritivas

**Média do tema**: média das notas das pessoas que têm nota no tema.

$$\bar{x} = \frac{1}{n}\sum_{i=1}^{n} x_i$$

**Desvio-padrão amostral** (divisor n − 1):

$$s = \sqrt{\frac{1}{n-1}\sum_{i=1}^{n}(x_i-\bar{x})^2}$$

**Quantis**: método do tipo 7 de Hyndman e Fan (1996), o padrão do R e do NumPy. Para a proporção $p$ e os valores ordenados $x_{(1)} \le \dots \le x_{(n)}$, com $h = (n-1)p$:

$$Q(p) = x_{(\lfloor h \rfloor + 1)} + (h - \lfloor h \rfloor)\,\bigl(x_{(\lceil h \rceil + 1)} - x_{(\lfloor h \rfloor + 1)}\bigr)$$

***Box plot***: caixa do 1º ao 3º quartil, traço na mediana, bolinha na média. As hastes vão até o valor mais distante dentro de $[Q_1 - 1{,}5\,\mathrm{IIQ};\ Q_3 + 1{,}5\,\mathrm{IIQ}]$, com $\mathrm{IIQ} = Q_3 - Q_1$; valores fora desse intervalo são discrepantes (Tukey, 1977).

**Concordância**: proporção, entre todas as respostas dadas aos itens do tema (pessoas × itens), das notas 4 e 5 (concordam), 3 (neutros) e 1 e 2 (discordam).

**Clima geral**: a mesma proporção de concordância, sobre todas as respostas de todos os 25 itens.

## 4. Faixas de leitura

<!-- legenda: Faixas de leitura das notas e da concordância -->

| Situação | Nota do tema ou da pergunta | Concordância (termômetro) |
| --- | --- | --- |
| Meta atingida | ≥ 3,50 | ≥ 70 % |
| Atenção | de 2,50 a 3,49 | de 50 % a 69 % |
| Crítico | < 2,50 | < 50 % |

Ponto neutro: 3,00. Os limites são parâmetros de gestão definidos pela pesquisa (configuráveis em `limiares`, em `assets/js/config.js`) e servem para orientar a leitura; não são testes estatísticos.

## 5. Confiabilidade: α de Cronbach

Para um tema com $k$ itens, com exclusão *listwise* (só pessoas que responderam todos os itens):

$$\alpha = \frac{k}{k-1}\left(1 - \frac{\sum_{j=1}^{k} s_j^2}{s_T^2}\right)$$

em que $s_j^2$ é a variância do item $j$ e $s_T^2$, a variância da soma dos itens (Cronbach, 1951). Referência de leitura: α ≥ 0,70 aceitável (Nunnally, 1978); α ≥ 0,90 excelente. O α só é exibido com 10 ou mais respostas completas no recorte.

## 6. Relações entre temas

**Correlação de Pearson** (Pearson, 1895), com exclusão par a par (cada par de temas usa as pessoas que têm nota nos dois):

$$r = \frac{\sum_i (x_i-\bar{x})(y_i-\bar{y})}{\sqrt{\sum_i (x_i-\bar{x})^2}\ \sqrt{\sum_i (y_i-\bar{y})^2}}$$

Exige n ≥ 3 e variância diferente de zero nos dois temas.

**Teste de significância** (bicaudal, H₀: ρ = 0), com $\nu = n - 2$ graus de liberdade:

$$t = r\sqrt{\frac{\nu}{1-r^2}}, \qquad p = I_{\nu/(\nu+t^2)}\!\left(\tfrac{\nu}{2}, \tfrac{1}{2}\right)$$

em que $I_x(a,b)$ é a função beta incompleta regularizada, calculada pela fração continuada de Lentz, com $\ln\Gamma$ pela aproximação de Lanczos (Press et al., 2007). O símbolo † marca p < 0,05.

**Intervalo de confiança de 95 %** pela transformação z de Fisher (1921), com n ≥ 4:

$$z = \operatorname{artanh}(r), \qquad \mathrm{IC} = \tanh\!\left(z \pm \frac{1{,}959964}{\sqrt{n-3}}\right)$$

**Leitura da intensidade** (matriz de correlações): |r| de 0,00 a 0,29, desprezível; de 0,30 a 0,49, fraca; de 0,50 a 0,69, moderada; 0,70 ou mais, forte (Hinkle; Wiersma; Jurs, 2003). Correlações negativas são destacadas à parte.

**Diagrama de Venn**: entre as quatro práticas, as duas com mais pessoas em situação crítica (nota < 2,50; empate pela menor média); conta quantas pessoas estão críticas em uma, na outra, nas duas ou em nenhuma.

**Dispersão**: prática com maior correlação com a identidade; cada ponto é uma pessoa; a linha é a reta de mínimos quadrados de $y$ (identidade) sobre $x$ (prática).

> Correlação indica associação, não causalidade.

## 7. Matriz de prioridade e plano de ação

A matriz adapta a análise importância-desempenho (Martilla; James, 1977): o desempenho é a nota média da prática; a importância é aproximada pela correlação da prática com a identidade organizacional.

<!-- legenda: Quadrantes da matriz de prioridade e regras do plano de ação -->

| Quadrante | Regra | Prioridade no plano | Janela sugerida |
| --- | --- | --- | --- |
| Agir agora | nota < 3,50 e r ≥ 0,50 | Prioridade máxima | meses 0 a 8 |
| Observar | nota < 3,50 e r < 0,50 | Prioridade alta | meses 1 a 9 |
| Manter | nota ≥ 3,50 e r < 0,50 | Prioridade média | meses 2 a 8 |
| Ponto forte | nota ≥ 3,50 e r ≥ 0,50 | Consolidar | meses 0 a 12 |

O plano é uma **regra de decisão** aplicada à matriz, não um resultado medido; os meses contam a partir da aprovação pelo Comando. Encerra sempre com o monitoramento contínuo pelo painel. A regra está em `REGRAS_PLANO` (`assets/js/analise.js`) e é verificada nos testes.

## 8. Evolução da coleta

- **Respostas por dia**: contagem diária das respostas liberadas (aba “coleta” da planilha pública, ou carimbo de data, nos dados de demonstração).
- **Evolução das médias**: média acumulada de cada tema calculada nos pontos $n, n-k, n-2k, \dots$ (com $k = 5$), na ordem de chegada. Entre dois pontos entram exatamente $k$ pessoas, de modo que a diferença entre pontos nunca revela a nota de uma única pessoa (ver [ADR-0004](adr/0004-protecao-do-anonimato.md)).

## 9. Tamanho da amostra

Fórmula para população finita de Barbetta (2007), com 95 % de confiança e proporção conservadora:

$$n_0 = \frac{1}{E_0^2}, \qquad n = \left\lceil \frac{N\,n_0}{N+n_0} \right\rceil$$

<!-- legenda: Tamanho mínimo da amostra por população e margem de erro, com 95 % de confiança -->

| População (N) | E₀ = 5 % | E₀ = 10 % |
| --- | --- | --- |
| 10.476 (efetivo da PMDF em 02/02/2026) | 386 | 100 |

A referência histórica de 10.476 policiais militares da ativa (1.230 oficiais e 9.246 praças) corresponde aos dados do [portal da PMDF divulgados em 02/02/2026](https://portal.pm.df.gov.br/perguntas-frequentes-da-pmdf/), reproduzidos à época em [notícia de 15/02/2026](https://bsbtimes.com.br/pmdf-trabalha-com-apenas-56-do-efetivo-determinado-em-lei/). A página institucional é atualizada periodicamente e pode exibir números posteriores. Este é o recorte temporal documentado em `populacao.N`. Margem de erro e nível de confiança são parâmetros distintos; enquanto a coleta não alcança o mínimo calculado, o painel sinaliza a precisão amostral correspondente.

## 10. Proteção do anonimato

Recortes com menos de 5 respostas não são exibidos; visões que mostram pessoas uma a uma exigem ao menos 10; os dados publicados passam por k-anonimato (k = 5). Detalhes em [`privacidade-e-etica.md`](privacidade-e-etica.md) e no [ADR-0004](adr/0004-protecao-do-anonimato.md).

## 11. Verificação

<!-- legenda: Conferência dos cálculos com uma implementação independente em Python -->

| O que | Como | Tolerância |
| --- | --- | --- |
| Médias, desvios, distribuições, n | NumPy (`mean`, `std(ddof=1)`) | 10⁻¹² |
| Quartis e hastes | `numpy.percentile` (linear = tipo 7) | 10⁻¹² |
| α de Cronbach | Fórmula em NumPy | 10⁻¹² |
| r, valor-p | `scipy.stats.pearsonr` | 10⁻¹² (r) e 10⁻⁹ (p) |
| Valor-p em casos-limite | `scipy.stats.t.sf` | 10⁻¹⁰ |
| IC de Fisher | `math.atanh`/`math.tanh` | 10⁻¹² |
| Tamanho de amostra | Fórmula de Barbetta em Python | exata |

## Referências

BARBETTA, Pedro Alberto. **Estatística aplicada às ciências sociais**. 7. ed. Florianópolis: Ed. da UFSC, 2007.

CRONBACH, Lee J. <span lang="en">Coefficient alpha and the internal structure of tests</span>. **Psychometrika**, v. 16, n. 3, p. 297-334, 1951.

DEMO, Gisela; COSTA, Ana Carolina Rezende; COURA, Karla Veloso. <span lang="en">HRM practices in the public service: a measurement model</span>. **RAUSP Management Journal**, v. 59, n. 1, p. 50-66, 2024. DOI: <https://doi.org/10.1108/RAUSP-01-2023-0005>.

FISHER, Ronald A. <span lang="en">On the “probable error” of a coefficient of correlation deduced from a small sample</span>. **Metron**, v. 1, p. 3-32, 1921.

HINKLE, Dennis E.; WIERSMA, William; JURS, Stephen G. **<span lang="en">Applied statistics for the behavioral sciences</span>**. 5. ed. Boston: Houghton Mifflin, 2003.

HYNDMAN, Rob J.; FAN, Yanan. <span lang="en">Sample quantiles in statistical packages</span>. **The American Statistician**, v. 50, n. 4, p. 361-365, 1996.

MARTILLA, John A.; JAMES, John C. <span lang="en">Importance-performance analysis</span>. **Journal of Marketing**, v. 41, n. 1, p. 77-79, 1977.

NASCIMENTO, Thiago Gomes. **Desempenho profissional**: relações com valores, práticas e identidade no serviço policial. 2014. Tese (Doutorado em Administração) – Universidade de Brasília, Brasília; Université d'Aix-Marseille, Marselha, 2014. Tese em cotutela.

NUNNALLY, Jum C. **<span lang="en">Psychometric theory</span>**. 2. ed. New York: McGraw-Hill, 1978.

PEARSON, Karl. <span lang="en">Notes on regression and inheritance in the case of two parents</span>. **Proceedings of the Royal Society of London**, v. 58, p. 240-242, 1895.

PRESS, William H. et al. **<span lang="en">Numerical recipes</span>**: <span lang="en">the art of scientific computing</span>. 3. ed. Cambridge: Cambridge University Press, 2007.

TUKEY, John W. **<span lang="en">Exploratory data analysis</span>**. Reading: Addison-Wesley, 1977.
