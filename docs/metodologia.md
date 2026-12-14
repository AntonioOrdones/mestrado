# Metodologia

Este documento descreve, com fórmulas e referências, tudo o que o painel calcula. Os números são recalculados no navegador a cada leitura da planilha; nada fica gravado no código. A implementação está em [`assets/js/estatistica.js`](../assets/js/estatistica.js) e [`assets/js/analise.js`](../assets/js/analise.js) e é conferida, nos testes automáticos, contra uma implementação independente em NumPy 2.5.3 e SciPy 1.18.1 ([`ferramentas/gerar_referencias.py`](../ferramentas/gerar_referencias.py)).

As análises inferenciais da dissertação — análise fatorial confirmatória, regressão linear múltipla com erros-padrão robustos e intervalos *bootstrap*, modelos de equações estruturais, análises de sensibilidade e de variância — não são calculadas pelo painel. Na versão de defesa, a análise externa considerou 179 respostas válidas até 12/12/2026 às 17h00; o painel exibia 175 respostas em lotes completos, com proteção de perfil. O poder do teste F global para f² = 0,10 foi 93,53%, inferior aos 95% pretendidos. O mínimo de planejamento de 191 e a meta operacional de 200 permanecem. Consulte os [resultados finais](../analises/RESULTADOS-FINAIS.md), os [componentes da memória final](../analises/MEMORIA-FINAL.md) e o [guia de reprodução](../analises/README.md). O roteiro e as tabelas CSV históricos correspondem ao recorte público de 80 respostas; não reproduzem as análises finais.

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

A meta de respostas vem de uma análise de poder estatístico (*statistical power analysis*), fundamentada em Cohen (1988, 1992): determina-se o tamanho de amostra necessário para detectar um efeito de dada magnitude, considerados o nível de significância, o poder estatístico pretendido e o número de variáveis preditoras do modelo. Como aproximação para o planejamento, usa-se o teste F global da regressão linear múltipla (H₀: R² = 0), com a distribuição F não central, na formulação de Faul et al. (2007, 2009), a mesma do G\*Power.

Para $u$ preditores, tamanho de efeito $f^2$, nível de significância $\alpha$ e $N$ respostas:

$$f^2 = \frac{R^2}{1-R^2}, \qquad \lambda = f^2 N, \qquad \nu_1 = u, \qquad \nu_2 = N - u - 1$$

O poder é a probabilidade de a estatística do teste superar o valor crítico da F central quando o efeito existe:

$$1-\beta = P\left(F'_{\nu_1,\nu_2,\lambda} > F_{1-\alpha;\,\nu_1,\nu_2}\right)$$

em que $F_{1-\alpha;\,\nu_1,\nu_2}$ é o quantil $1-\alpha$ da F central, obtido pela inversão numérica (bissecção) de $I_x(\nu_1/2,\,\nu_2/2)$, e $F'$ segue a distribuição F não central, calculada como mistura de Poisson de funções beta incompletas regularizadas (Johnson; Kotz; Balakrishnan, 1995):

$$P\left(F'_{\nu_1,\nu_2,\lambda} > f\right) = \sum_{j=0}^{\infty} \frac{e^{-\lambda/2}\,(\lambda/2)^j}{j!}\; I_{\nu_2/(\nu_2+\nu_1 f)}\!\left(\tfrac{\nu_2}{2},\ \tfrac{\nu_1}{2}+j\right)$$

A soma parte da moda da distribuição de Poisson e segue para os dois lados, até que os pesos fiquem abaixo de 10⁻¹⁷. O tamanho mínimo é o menor $N$ inteiro com poder igual ou superior ao pretendido; como o poder cresce com $N$, a busca dobra $N$ até ultrapassar o alvo e depois faz bissecção.

Na pesquisa, com 4 preditores, f² = 0,10, α = 0,05 e poder de 0,95, o tamanho mínimo é de 191 respostas, com poder obtido de 95,05 %; a meta operacional é de 200 questionários válidos.

<!-- legenda: Parâmetros e resultado da análise de poder da pesquisa -->

| Parâmetro | Valor | Origem |
| --- | --- | --- |
| Preditores (u) | 4 | temas de gestão de pessoas da *public* HRMPS (Demo; Costa; Coura, 2024) |
| Tamanho de efeito (f²) | 0,10 | inferior ao efeito médio de Cohen (1992), de 0,15 |
| Nível de significância (α) | 0,05 | decisão da pesquisa |
| Poder pretendido (1 − β) | 0,95 | decisão da pesquisa |
| Tamanho mínimo | 191 | poder obtido de 95,05 %, com λ = 19,1, ν₂ = 186 e F crítico de 2,42 |
| Meta operacional | 200 | folga sobre o mínimo calculado |

<!-- legenda: Tamanho mínimo da amostra por tamanho de efeito e poder, com 4 preditores e α = 0,05 -->

| Tamanho de efeito (f²) | Poder de 0,80 | Poder de 0,90 | Poder de 0,95 |
| --- | --- | --- | --- |
| 0,02 (efeito pequeno) | 602 | 776 | 934 |
| 0,10 (pesquisa) | 125 | 159 | 191 |
| 0,15 (efeito médio) | 85 | 108 | 129 |
| 0,35 (efeito grande) | 40 | 50 | 59 |

A suficiência da amostra para a Modelagem de Equações Estruturais (MEE) depende, além disso, da complexidade do modelo, das propriedades psicométricas dos instrumentos e da magnitude dos parâmetros estruturais (Wolf et al., 2013); o teste F global é uma aproximação para o planejamento, não uma garantia para qualquer modelo.

O painel recalcula o mínimo a cada leitura com os parâmetros de `amostra` em `assets/js/config.js` (preditores, tamanho de efeito, α, poder e meta operacional) e usa como meta o maior valor entre o mínimo calculado e a meta operacional. Enquanto a coleta não alcança o mínimo, o painel avisa que os resultados indicam tendências; o progresso é medido em relação à meta. O Método do painel informa também o poder do teste com o número atual de respostas, condicionado ao efeito planejado. A meta não garante representatividade, ajuste do modelo ou suficiência de casos completos para a regressão.

A análise de poder não depende do tamanho da população. A população de referência (`populacao.N`) é de 11.075 policiais militares, dos quais 1.242 são oficiais (11,21 %) e 9.833 são praças (88,79 %), conforme dados disponibilizados no [portal institucional da PMDF](https://portal.pm.df.gov.br/perguntas-frequentes-da-pmdf/), extraídos do Almanaque consultado em 10 de novembro de 2026 (PMDF, 2026). A página foi atualizada nessa data às 16h04 e consultada em 3 de dezembro de 2026. O efetivo caracteriza a população e não entra no dimensionamento pela análise de poder. Com a meta de 200 respostas, a fração amostral é de aproximadamente 1,81 %.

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
| Quantil da F central | `scipy.stats.f.ppf` | 10⁻¹⁰ (relativa) |
| F não central e poder do teste F global | `scipy.stats.ncf.sf` (com λ = 0, `scipy.stats.f.sf`) | 10⁻⁹ |
| Tamanho mínimo da amostra | Busca linear em Python, com `scipy.stats.ncf` | exata |

## Referências

COHEN, Jacob. **<span lang="en">Statistical power analysis for the behavioral sciences</span>**. 2. ed. Hillsdale: Lawrence Erlbaum Associates, 1988.

COHEN, Jacob. <span lang="en">A power primer</span>. **Psychological Bulletin**, v. 112, n. 1, p. 155-159, 1992. DOI: <https://doi.org/10.1037/0033-2909.112.1.155>.

CRONBACH, Lee J. <span lang="en">Coefficient alpha and the internal structure of tests</span>. **Psychometrika**, v. 16, n. 3, p. 297-334, 1951.

DEMO, Gisela; COSTA, Ana Carolina Rezende; COURA, Karla Veloso. <span lang="en">HRM practices in the public service: a measurement model</span>. **RAUSP Management Journal**, v. 59, n. 1, p. 50-66, 2024. DOI: <https://doi.org/10.1108/RAUSP-01-2023-0005>.

FAUL, Franz; ERDFELDER, Edgar; BUCHNER, Axel; LANG, Albert-Georg. <span lang="en">Statistical power analyses using G\*Power 3.1: tests for correlation and regression analyses</span>. **Behavior Research Methods**, v. 41, n. 4, p. 1149-1160, 2009. DOI: <https://doi.org/10.3758/BRM.41.4.1149>.

FAUL, Franz; ERDFELDER, Edgar; LANG, Albert-Georg; BUCHNER, Axel. <span lang="en">G\*Power 3: a flexible statistical power analysis program for the social, behavioral, and biomedical sciences</span>. **Behavior Research Methods**, v. 39, n. 2, p. 175-191, 2007. DOI: <https://doi.org/10.3758/BF03193146>.

FISHER, Ronald A. <span lang="en">On the “probable error” of a coefficient of correlation deduced from a small sample</span>. **Metron**, v. 1, p. 3-32, 1921.

HINKLE, Dennis E.; WIERSMA, William; JURS, Stephen G. **<span lang="en">Applied statistics for the behavioral sciences</span>**. 5. ed. Boston: Houghton Mifflin, 2003.

HYNDMAN, Rob J.; FAN, Yanan. <span lang="en">Sample quantiles in statistical packages</span>. **The American Statistician**, v. 50, n. 4, p. 361-365, 1996.

JOHNSON, Norman L.; KOTZ, Samuel; BALAKRISHNAN, Narayanaswamy. **<span lang="en">Continuous univariate distributions</span>**. 2. ed. New York: Wiley, 1995. v. 2.

MARTILLA, John A.; JAMES, John C. <span lang="en">Importance-performance analysis</span>. **Journal of Marketing**, v. 41, n. 1, p. 77-79, 1977.

NASCIMENTO, Thiago Gomes. **Desempenho profissional**: relações com valores, práticas e identidade no serviço policial. 2014. Tese (Doutorado em Administração) – Universidade de Brasília, Brasília; Université d'Aix-Marseille, Marselha, 2014. Tese em cotutela.

NUNNALLY, Jum C. **<span lang="en">Psychometric theory</span>**. 2. ed. New York: McGraw-Hill, 1978.

PEARSON, Karl. <span lang="en">Notes on regression and inheritance in the case of two parents</span>. **Proceedings of the Royal Society of London**, v. 58, p. 240-242, 1895.

POLÍCIA MILITAR DO DISTRITO FEDERAL (PMDF). **Perguntas frequentes da PMDF**. Brasília, DF: PMDF, 10 nov. 2026. Disponível em: <https://portal.pm.df.gov.br/perguntas-frequentes-da-pmdf/>. Acesso em: 3 dez. 2026.

PRESS, William H. et al. **<span lang="en">Numerical recipes</span>**: <span lang="en">the art of scientific computing</span>. 3. ed. Cambridge: Cambridge University Press, 2007.

TUKEY, John W. **<span lang="en">Exploratory data analysis</span>**. Reading: Addison-Wesley, 1977.

WOLF, Erika J.; HARRINGTON, Kelly M.; CLARK, Shaunna L.; MILLER, Mark W. <span lang="en">Sample size requirements for structural equation models: an evaluation of power, bias, and solution propriety</span>. **Educational and Psychological Measurement**, v. 73, n. 6, p. 913-934, 2013. DOI: <https://doi.org/10.1177/0013164413495237>.
