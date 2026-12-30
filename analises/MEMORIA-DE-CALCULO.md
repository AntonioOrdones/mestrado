# Memória de cálculo — recorte histórico de 80 respostas

Este documento preserva as fórmulas e os valores intermediários do recorte público de 2/12/2026 (80 respostas). A [memória de cálculo pós-defesa](MEMORIA-FINAL.md) explica a amostra de 255 respostas. As remissões ao Apêndice F abaixo pertencem à estrutura anterior da dissertação. O roteiro histórico [`analises_dissertacao.R`](analises_dissertacao.R) e as tabelas em [`resultados-referencia/`](resultados-referencia/) permanecem disponíveis para conferência.

As análises usaram o R 4.5.3 e os pacotes lavaan 0.7-2, semTools 0.5-9, psych 2.6.9, car 3.1-5, boot 1.3-32 e nortest 1.0-4 (R Core Team, 2026; Rosseel, 2012). Os indicadores que o painel também calcula seguem as definições de [`docs/metodologia.md`](../docs/metodologia.md), implementadas em JavaScript e conferidas nos testes automáticos com uma implementação independente em Python. Os valores intermediários têm mais casas decimais que os resultados arredondados do recorte histórico, e as equações são numeradas de F1 a F34, como no apêndice.

## Sumário

1. [Preparação dos dados e escores](#1-preparação-dos-dados-e-escores)
2. [Estatísticas descritivas e faixas de leitura](#2-estatísticas-descritivas-e-faixas-de-leitura)
3. [Casos atípicos e distribuição dos dados](#3-casos-atípicos-e-distribuição-dos-dados)
4. [Confiabilidade e validade de construto](#4-confiabilidade-e-validade-de-construto)
5. [Análise fatorial confirmatória e índices de ajuste](#5-análise-fatorial-confirmatória-e-índices-de-ajuste)
6. [Correlações](#6-correlações)
7. [Regressão linear múltipla](#7-regressão-linear-múltipla)
8. [Modelos estruturais](#8-modelos-estruturais)
9. [Poder estatístico e tamanho da amostra](#9-poder-estatístico-e-tamanho-da-amostra)
10. [Matriz de prioridade e plano de ação](#10-matriz-de-prioridade-e-plano-de-ação)
11. [Indicadores de acompanhamento e proteção do anonimato](#11-indicadores-de-acompanhamento-e-proteção-do-anonimato)

## 1. Preparação dos dados e escores

As respostas aos itens foram convertidas em valores de 1 (discordo totalmente) a 5 (concordo totalmente); qualquer outro conteúdo foi tratado como ausente. Dos 83 registros da base pública, 80 tinham consentimento válido e formaram a base de análise; os 3 restantes eram recusas, publicadas sem respostas. Das 2.000 respostas esperadas aos itens (80 participantes × 25 itens), 27 estavam ausentes, distribuídas entre 5 participantes; 75 responderam a todos os itens. O escore de cada participante em cada dimensão é a média dos itens que respondeu:

$$\bar{x}_{ij} = \frac{1}{m_{ij}} \sum_{k} y_{ijk} \qquad (\mathrm{F1})$$

em que $y_{ijk}$ é a resposta do participante $i$ ao item $k$ da dimensão $j$, e a soma percorre os $m_{ij}$ itens dessa dimensão que ele respondeu. Não houve número mínimo de itens, e todos os participantes obtiveram escore nas cinco dimensões.

## 2. Estatísticas descritivas e faixas de leitura

Para cada dimensão, calcularam-se a média, o desvio-padrão amostral e o intervalo de confiança de 95 % da média, pela distribuição $t$ de Student:

$$\bar{x}_j = \frac{1}{n} \sum_{i} \bar{x}_{ij}, \qquad s_j = \sqrt{\frac{\sum_{i} (\bar{x}_{ij} - \bar{x}_j)^2}{n - 1}} \qquad (\mathrm{F2})$$

$$\mathrm{IC}_{95\%} = \bar{x}_j \pm t_{0{,}975;\, n-1} \, \frac{s_j}{\sqrt{n}} \qquad (\mathrm{F3})$$

Em Avaliação de Competências e Desempenho, com $n = 80$, média de 2,8725 e desvio-padrão de 1,0420, o erro-padrão foi 1,0420/√80 = 0,1165; com o quantil $t$ de 1,9905 (79 graus de liberdade), a margem foi de 0,2319 e o intervalo, [2,64; 3,10].

A concordância de cada dimensão é a proporção das respostas 4 ou 5 entre todas as respostas válidas aos seus itens (participantes × itens):

$$C_j = 100 \, \frac{N_{4,5}}{N_j} \qquad (\mathrm{F4})$$

em que $N_{4,5}$ é o número de respostas 4 ou 5 aos itens da dimensão $j$ e $N_j$, o total de respostas válidas a esses itens; a discordância usa as respostas 1 ou 2. Em Avaliação de Competências e Desempenho, 125 das 396 respostas válidas foram 4 ou 5 (concordância de 31,6 %) e 164 foram 1 ou 2 (discordância de 41,4 %). A situação de cada dimensão segue as faixas de leitura do painel: meta atingida a partir de 3,50, atenção de 2,50 a 3,49 e situação crítica abaixo de 2,50, às quais correspondem, no termômetro de concordância, os limites de 70 % e 50 %. O percentual de participantes em situação crítica conta os escores individuais abaixo de 2,50: em Avaliação de Competências e Desempenho, 33 dos 80 participantes (41,3 %).

## 3. Casos atípicos e distribuição dos dados

Os casos atípicos univariados foram identificados pelos escores padronizados dos itens, com o limite $|z| > 3{,}29$ (p < 0,001 bicaudal), e os multivariados pela distância de Mahalanobis, calculada sobre os participantes com todos os itens respondidos e comparada ao quantil 0,999 da distribuição qui-quadrado com 25 graus de liberdade, igual a 52,62 (Tabachnick; Fidell, 2019):

$$z_{ik} = \frac{y_{ik} - \bar{y}_k}{s_k}, \qquad D^2_i = (\mathbf{y}_i - \bar{\mathbf{y}})^{\prime} \, \mathbf{S}^{-1} (\mathbf{y}_i - \bar{\mathbf{y}}) \qquad (\mathrm{F5})$$

em que $\mathbf{y}_i$ é o vetor das 25 respostas do participante $i$, $\bar{\mathbf{y}}$ é o vetor das médias dos itens e $\mathbf{S}$ é a matriz de covariâncias amostral. A assimetria e a curtose dos itens e dos escores usam as versões amostrais ajustadas (tipo 2 do pacote psych), com os momentos centrais $m_r = \frac{1}{n} \sum (y - \bar{y})^r$:

$$G_1 = \frac{\sqrt{n(n-1)}}{n-2} \cdot \frac{m_3}{m_2^{3/2}} \qquad (\mathrm{F6})$$

$$G_2 = \frac{n-1}{(n-2)(n-3)} \left[ (n+1) \left( \frac{m_4}{m_2^2} - 3 \right) + 6 \right] \qquad (\mathrm{F7})$$

A normalidade dos escores foi testada pelas estatísticas de Lilliefors (1967), a maior distância entre a distribuição empírica $F_n$ e a normal com a média e o desvio-padrão amostrais, e de Shapiro-Wilk, que compara as observações ordenadas $x_{(i)}$ com coeficientes $a_i$ derivados das estatísticas de ordem esperadas da normal padrão:

$$D = \max_x \left| F_n(x) - \Phi\left( \frac{x - \bar{x}}{s} \right) \right|, \qquad W = \frac{\left( \sum_i a_i x_{(i)} \right)^2}{\sum_i (x_i - \bar{x})^2} \qquad (\mathrm{F8})$$

A normalidade multivariada foi examinada pelos coeficientes de Mardia (1970), com $d_{ij} = (\mathbf{y}_i - \bar{\mathbf{y}})^{\prime} \mathbf{S}^{-1} (\mathbf{y}_j - \bar{\mathbf{y}})$ e $p = 25$ itens. A assimetria é referida à distribuição qui-quadrado, por $n b_{1,p}/6$, com $p(p+1)(p+2)/6$ graus de liberdade, e a curtose, à normal padrão, por $[b_{2,p} - p(p+2)] / \sqrt{8p(p+2)/n}$:

$$b_{1,p} = \frac{1}{n^2} \sum_i \sum_j d_{ij}^3, \qquad b_{2,p} = \frac{1}{n} \sum_i d_{ii}^2 \qquad (\mathrm{F9})$$

Resultados: seis escores padronizados acima de 3,29 em módulo; distância de Mahalanobis máxima de 49,47 entre os 75 casos completos, abaixo do valor crítico; assimetrias dos itens até 1,51 e curtoses até 4,54, em módulo, aquém dos limites de 2 e 7 de Curran, West e Finch (1996). As estatísticas por dimensão estão em [`normalidade.csv`](resultados-referencia/normalidade.csv).

## 4. Confiabilidade e validade de construto

A consistência interna foi estimada pelo coeficiente alfa (Cronbach, 1951), com os participantes que responderam a todos os itens de cada dimensão, e seu intervalo de confiança de 95 % pelo método de Feldt (1965):

$$\alpha = \frac{k}{k-1} \left( 1 - \frac{\sum_i s_i^2}{s_T^2} \right) \qquad (\mathrm{F10})$$

$$\mathrm{LI} = 1 - (1 - \alpha) \, F_{0{,}975}, \qquad \mathrm{LS} = 1 - (1 - \alpha) \, F_{0{,}025} \qquad (\mathrm{F11})$$

em que $k$ é o número de itens, $s_i^2$ é a variância do item $i$, $s_T^2$ é a variância da soma dos itens e $F_{0{,}975}$ e $F_{0{,}025}$ são quantis da distribuição $F$ com $n - 1$ e $(n - 1)(k - 1)$ graus de liberdade. Na Escala de Identidade Organizacional, com 6 itens e 79 participantes com respostas completas, a soma das variâncias dos itens foi 4,6608 e a variância da soma, 16,6761; logo, α = (6/5) × (1 − 4,6608/16,6761) = 0,8646. Com 78 e 390 graus de liberdade, os quantis foram 1,3850 e 0,6936, e o intervalo, [0,812; 0,906].

A partir da análise fatorial confirmatória (seção 5), calcularam-se o ômega de McDonald (1999), a confiabilidade composta (CC) e a variância média extraída (VME), estas segundo Fornell e Larcker (1981):

$$\omega = \frac{\left( \sum_i \lambda_i \right)^2 \psi}{\hat{\sigma}_T^2} \qquad (\mathrm{F12})$$

$$\mathrm{CC} = \frac{\left( \sum_i \lambda^s_i \right)^2}{\left( \sum_i \lambda^s_i \right)^2 + \sum_i \left[ 1 - (\lambda^s_i)^2 \right]}, \qquad \mathrm{VME} = \frac{1}{k} \sum_i (\lambda^s_i)^2 \qquad (\mathrm{F13})$$

em que $\lambda_i$ são as cargas não padronizadas, $\psi$ é a variância do fator, $\hat{\sigma}_T^2$ é a variância da soma dos itens estimada sem restrições, como faz a função `compRelSEM` do semTools, e $\lambda^s_i$ são as cargas padronizadas. Na Escala de Identidade Organizacional, a soma das cargas não padronizadas foi 6,4377 e a variância do fator, 0,3190, de modo que o numerador do ômega foi 13,2195; com a variância da soma de 16,5239, ω = 0,800. Esse valor é menor que a confiabilidade composta porque a variância observada da soma supera a reproduzida pelo modelo (15,5023): parte da covariância entre os itens não é explicada pelo fator, padrão compatível com a covariância residual entre EIO1 e EIO3 observada na análise histórica.

Com as cargas padronizadas da mesma escala (0,518; 0,684; 0,428; 0,764; 0,889; 0,964), a soma das cargas foi 4,2478, seu quadrado, 18,0436, a soma dos quadrados das cargas, 3,2241, e a soma das variâncias residuais padronizadas, 2,7759. Assim, CC = 18,0436/(18,0436 + 2,7759) = 0,867 e VME = 3,2241/6 = 0,537. A raiz quadrada da VME (0,733) superou todas as correlações latentes da identidade organizacional com as práticas, a maior delas de 0,558, com Treinamento, Desenvolvimento e Educação, o que atende ao critério de Fornell e Larcker (1981). A tabela reúne os componentes desses cálculos:

| Dimensão | n | k | Σ variâncias dos itens | Variância da soma | α | Σ cargas | Σ cargas² | CC | VME | ω |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TD&E | 78 | 5 | 4,324 | 14,305 | 0,872 | 3,876 | 3,078 | 0,887 | 0,616 | 0,874 |
| REL | 77 | 5 | 6,419 | 23,404 | 0,907 | 4,117 | 3,396 | 0,914 | 0,679 | 0,916 |
| CDT | 78 | 4 | 5,560 | 18,081 | 0,923 | 3,473 | 3,018 | 0,925 | 0,755 | 0,923 |
| ACD | 79 | 5 | 6,487 | 27,081 | 0,951 | 4,457 | 3,977 | 0,951 | 0,795 | 0,953 |
| EIO | 79 | 6 | 4,661 | 16,676 | 0,865 | 4,248 | 3,224 | 0,867 | 0,537 | 0,800 |

*Nota.* n = participantes com todos os itens da dimensão respondidos (base do α); k = número de itens; cargas padronizadas da análise fatorial confirmatória (N = 80, FIML).

A validade discriminante também foi examinada pela razão heterotraço-monotraço (Henseler; Ringle; Sarstedt, 2015), com as correlações entre os itens dos participantes com respostas completas:

$$\mathrm{HTMT}_{jl} = \frac{\bar{r}_{jl}}{\sqrt{\bar{r}_{jj} \, \bar{r}_{ll}}} \qquad (\mathrm{F14})$$

em que $\bar{r}_{jl}$ é a média das correlações entre os itens das dimensões $j$ e $l$, e $\bar{r}_{jj}$ e $\bar{r}_{ll}$, as médias das correlações entre os itens de cada dimensão. Para Relacionamento e Avaliação de Competências e Desempenho, o par de maior valor, com 75 participantes, as médias foram 0,5576 (entre dimensões), 0,6685 e 0,7987 (dentro de cada uma); logo, HTMT = 0,5576/√(0,6685 × 0,7987) = 0,763, abaixo do limiar de 0,85.

## 5. Análise fatorial confirmatória e índices de ajuste

O modelo de mensuração tem cinco fatores correlacionados, cada item ligado só à sua dimensão:

$$\mathbf{y} = \boldsymbol{\Lambda} \boldsymbol{\eta} + \boldsymbol{\varepsilon} \qquad (\mathrm{F15})$$

em que $\mathbf{y}$ é o vetor dos 25 itens, $\boldsymbol{\Lambda}$ é a matriz de cargas, $\boldsymbol{\eta}$ é o vetor dos fatores e $\boldsymbol{\varepsilon}$ é o vetor dos erros de mensuração. A estimação usou máxima verossimilhança robusta (MLR), com os dados ausentes tratados por máxima verossimilhança com informação completa (FIML) (Enders; Bandalos, 2001; Yuan; Bentler, 2000). Os índices de ajuste derivam das estatísticas qui-quadrado do modelo estimado (M) e do modelo de independência (B), com $N$ participantes:

$$\mathrm{RMSEA} = \sqrt{\frac{\max(\chi^2_M - \mathrm{gl}_M,\, 0)}{\mathrm{gl}_M \, N}} \qquad (\mathrm{F16})$$

$$\mathrm{CFI} = 1 - \frac{\max(\chi^2_M - \mathrm{gl}_M,\, 0)}{\max(\chi^2_B - \mathrm{gl}_B,\, \chi^2_M - \mathrm{gl}_M,\, 0)} \qquad (\mathrm{F17})$$

$$\mathrm{TLI} = \frac{\chi^2_B / \mathrm{gl}_B - \chi^2_M / \mathrm{gl}_M}{\chi^2_B / \mathrm{gl}_B - 1} \qquad (\mathrm{F18})$$

O SRMR é a raiz quadrada da média dos quadrados das diferenças entre as correlações observadas e as reproduzidas pelo modelo. Com χ² = 432,343 e 265 graus de liberdade no modelo estimado, χ² = 1.955,919 e 300 graus de liberdade no de independência e N = 80:

- RMSEA = √(167,343/21.200) = 0,089;
- CFI = 1 − 167,343/1.655,919 = 0,899;
- TLI = (6,5197 − 1,6315)/(6,5197 − 1) = 0,886.

Esses valores usam a estatística de máxima verossimilhança. Os índices reportados no recorte histórico (CFI = 0,911; TLI = 0,899; RMSEA = 0,084; SRMR = 0,075) são as versões robustas dessas fórmulas, calculadas pelo lavaan com a estatística escalonada do estimador MLR (χ² = 431,670; fator de escala de 1,0016). Com 80 participantes e 85 parâmetros livres, a matriz de covariâncias robusta não tem posto completo (veja o [README](README.md#avisos-do-lavaan)), o que recomenda cautela com os erros-padrão e as correções robustas.

## 6. Correlações

As correlações de Pearson entre os escores das dimensões têm intervalos de confiança de 95 % pela transformação $z$ de Fisher (1921):

$$r_{jl} = \frac{\sum_i (\bar{x}_{ij} - \bar{x}_j)(\bar{x}_{il} - \bar{x}_l)}{\sqrt{\sum_i (\bar{x}_{ij} - \bar{x}_j)^2 \, \sum_i (\bar{x}_{il} - \bar{x}_l)^2}} \qquad (\mathrm{F19})$$

$$z = \operatorname{artanh}(r), \qquad \mathrm{EP}_z = \frac{1}{\sqrt{n - 3}}, \qquad \mathrm{IC}_{95\%}(r) = \tanh\left( z \pm 1{,}96 \, \mathrm{EP}_z \right) \qquad (\mathrm{F20})$$

Para Condições de Trabalho e Identidade Organizacional, r = 0,3772 e n = 80; logo, z = 0,3968, o erro-padrão foi 1/√77 = 0,1140 e o intervalo de z, [0,1734; 0,6201], que, pela tangente hiperbólica, resulta em [0,17; 0,55] para r. As magnitudes seguem Hinkle, Wiersma e Jurs (2003).

## 7. Regressão linear múltipla

$$\mathrm{EIO}_i = b_0 + b_1 \, \mathrm{TD\&E}_i + b_2 \, \mathrm{REL}_i + b_3 \, \mathrm{CDT}_i + b_4 \, \mathrm{ACD}_i + e_i \qquad (\mathrm{F21})$$

Os coeficientes foram estimados por mínimos quadrados ordinários, $\mathbf{b} = (\mathbf{X}^{\prime}\mathbf{X})^{-1}\mathbf{X}^{\prime}\mathbf{y}$, com $n = 80$ participantes e $u = 4$ preditores. Qualidade do ajuste e teste global:

$$R^2 = 1 - \frac{\mathrm{SQ}_{\mathrm{res}}}{\mathrm{SQ}_{\mathrm{tot}}}, \qquad R^2_{\mathrm{aj}} = 1 - (1 - R^2) \, \frac{n - 1}{n - u - 1} \qquad (\mathrm{F22})$$

$$F = \frac{R^2 / u}{(1 - R^2) / (n - u - 1)} \qquad (\mathrm{F23})$$

Com R² = 0,19992, obtêm-se R² ajustado = 1 − 0,80008 × 79/75 = 0,157 e F(4, 75) = (0,19992/4)/(0,80008/75) = 4,69 (p = 0,002). Os erros-padrão robustos à heterocedasticidade seguem o estimador HC3 (Long; Ervin, 2000):

$$\hat{\mathbf{V}}_{\mathrm{HC3}} = (\mathbf{X}^{\prime}\mathbf{X})^{-1} \, \mathbf{X}^{\prime} \operatorname{diag}\left[ \frac{e_i^2}{(1 - h_{ii})^2} \right] \mathbf{X} \, (\mathbf{X}^{\prime}\mathbf{X})^{-1} \qquad (\mathrm{F24})$$

em que $e_i$ são os resíduos e $h_{ii}$, os elementos da diagonal da matriz de projeção (máximo de 0,246); as estatísticas $t = b_j / \mathrm{EP}_{\mathrm{HC3}}$ foram referidas à distribuição $t$ com 75 graus de liberdade. Os coeficientes padronizados são:

$$\beta_j = b_j \, \frac{s_{x_j}}{s_y} \qquad (\mathrm{F25})$$

Para Condições de Trabalho, β = 0,1974 × 1,0591/0,6830 = 0,306. Os intervalos de confiança dos coeficientes padronizados vêm de 5.000 reamostragens *bootstrap* dos participantes, com semente 2026 e padronização das variáveis em cada reamostra. Seus limites são os quantis de ordens $q_{0{,}025}$ e $q_{0{,}975}$ da distribuição das réplicas, ajustados pela correção de viés e pela aceleração (BCa) (Efron; Tibshirani, 1993):

$$q_c = \Phi\left( \hat{z}_0 + \frac{\hat{z}_0 + z_c}{1 - \hat{a} \, (\hat{z}_0 + z_c)} \right), \qquad c \in \{0{,}025;\ 0{,}975\} \qquad (\mathrm{F26})$$

em que $\Phi$ é a função de distribuição normal padrão, $z_c$ é o quantil normal de ordem $c$, $\hat{z}_0 = \Phi^{-1}(\cdot)$ da proporção de réplicas menores que a estimativa original é a correção de viés e $\hat{a}$ é a constante de aceleração, estimada pelo pacote boot a partir dos valores de influência empíricos. A multicolinearidade foi avaliada pelo fator de inflação da variância:

$$\mathrm{VIF}_j = \frac{1}{1 - R^2_j} \qquad (\mathrm{F27})$$

em que $R^2_j$ é o coeficiente de determinação da regressão do preditor $j$ sobre os demais. Para Relacionamento, $R^2_j$ = 0,6311 e VIF = 1/(1 − 0,6311) = 2,71; para Treinamento, Desenvolvimento e Educação, Condições de Trabalho e Avaliação de Competências e Desempenho, 1,68, 1,58 e 1,98; a tolerância é o inverso do VIF. Os demais pressupostos foram verificados pelo teste de Breusch e Pagan (1979), na forma do escore de variância não constante em função dos valores ajustados (χ²(1) = 1,37; p = 0,242), pelo teste de Shapiro-Wilk dos resíduos (W = 0,972; p = 0,079), pela distância de Cook (máximo de 0,214) e pela estatística de Durbin-Watson (2,13).

## 8. Modelos estruturais

No Modelo 1, a identidade organizacional latente é regredida sobre as quatro práticas latentes; no Modelo 2, as práticas são indicadores de um fator de segunda ordem (PPGP), preditor da identidade:

$$\eta_{\mathrm{EIO}} = \gamma_1 \eta_{\mathrm{TD\&E}} + \gamma_2 \eta_{\mathrm{REL}} + \gamma_3 \eta_{\mathrm{CDT}} + \gamma_4 \eta_{\mathrm{ACD}} + \zeta_{\mathrm{EIO}} \qquad (\mathrm{F28})$$

$$\eta_p = \lambda_p \, \xi_{\mathrm{PPGP}} + \zeta_p, \qquad \eta_{\mathrm{EIO}} = \gamma \, \xi_{\mathrm{PPGP}} + \zeta_{\mathrm{EIO}} \qquad (\mathrm{F29})$$

em que $p$ designa cada prática e $\lambda_p$, as cargas de segunda ordem. O coeficiente de determinação da identidade é $R^2 = 1 - \psi^{*}$, em que $\psi^{*}$ é a variância residual padronizada de $\eta_{\mathrm{EIO}}$: no Modelo 1, $\psi^{*}$ = 0,571 e R² = 0,429. A parte estrutural do Modelo 1 é saturada, de modo que seu ajuste coincide com o da análise fatorial confirmatória; o Modelo 2, nele aninhado, impõe cinco restrições. Os modelos foram comparados pela diferença escalonada de Satorra e Bentler (2001) e pelos critérios de informação:

$$c_d = \frac{\mathrm{gl}_0 \, c_0 - \mathrm{gl}_1 \, c_1}{\mathrm{gl}_0 - \mathrm{gl}_1}, \qquad \Delta\chi^2_{\mathrm{SB}} = \frac{T_0 - T_1}{c_d} \qquad (\mathrm{F30})$$

$$\mathrm{AIC} = -2 \ln L + 2q, \qquad \mathrm{BIC} = -2 \ln L + q \ln N \qquad (\mathrm{F31})$$

em que $T$ são as estatísticas qui-quadrado de máxima verossimilhança, $c$ são os fatores de escala, $\ln L$ é o logaritmo da verossimilhança e $q$ é o número de parâmetros livres.

| Modelo | T | gl | c | ln L | q | AIC | BIC |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Modelo 1 (termos com índice 1 em F30) | 432,343 | 265 | 1,0016 | −2.070,573 | 85 | 4.311,146 | 4.513,618 |
| Modelo 2, aninhado (termos com índice 0) | 452,709 | 270 | 1,0101 | −2.080,756 | 80 | 4.321,512 | 4.512,074 |

Assim, $c_d$ = (270 × 1,0101 − 265 × 1,0016)/5 = 1,463 e Δχ²(5) = 20,366/1,463 = 13,92 (p = 0,016), com N = 80 nos critérios de informação.

## 9. Poder estatístico e tamanho da amostra

O tamanho da amostra foi dimensionado pelo teste F global da regressão linear múltipla, com a distribuição F não central (Cohen, 1988; Faul et al., 2009), como em [`docs/metodologia.md`](../docs/metodologia.md#9-tamanho-da-amostra):

$$f^2 = \frac{R^2}{1 - R^2}, \qquad \lambda = f^2 N, \qquad \nu_1 = u, \qquad \nu_2 = N - u - 1 \qquad (\mathrm{F32})$$

$$1 - \beta = P\left[ F^{\prime}(\nu_1, \nu_2, \lambda) > F_{\text{crít}} \right] \qquad (\mathrm{F33})$$

em que $F^{\prime}$ segue a distribuição F não central com parâmetro $\lambda$ e $F_{\text{crít}}$ é o quantil $1 - \alpha$ da F central com $\nu_1$ e $\nu_2$ graus de liberdade. No planejamento, com 4 preditores, f² = 0,10, α = 0,05 e poder de 0,95, o menor N que satisfaz a condição é 191 (λ = 19,1; ν₂ = 186; F crítico de 2,42; poder de 0,9505). Com as 80 respostas analisadas, λ = 8,0, ν₂ = 75 e F crítico de 2,49, o poder para o efeito planejado foi de 0,574. Para o efeito observado na regressão, f² = 0,19992/0,80008 = 0,250, o poder seria de 0,952; esse valor, porém, decorre do próprio resultado e não substitui o dimensionamento prévio.

## 10. Matriz de prioridade e plano de ação

A matriz de prioridade adapta a análise importância-desempenho (Martilla; James, 1977): o desempenho de cada prática é a média de seus escores, e a importância é aproximada pela correlação de Pearson entre a prática e a identidade organizacional. Os cortes são 3,50 na média e 0,50 na correlação, e cada quadrante corresponde a uma prioridade e a uma janela no plano de ação, contada em meses a partir da aprovação do plano pelo Comando ([`docs/metodologia.md`](../docs/metodologia.md#7-matriz-de-prioridade-e-plano-de-ação)):

| Quadrante | Regra | Prioridade | Janela |
| --- | --- | --- | --- |
| Agir agora | média < 3,50 e r ≥ 0,50 | Máxima | meses 0 a 8 |
| Observar | média < 3,50 e r < 0,50 | Alta | meses 1 a 9 |
| Manter | média ≥ 3,50 e r < 0,50 | Média | meses 2 a 8 |
| Ponto forte | média ≥ 3,50 e r ≥ 0,50 | Consolidar | meses 0 a 12 |

O plano termina sempre com o monitoramento contínuo pelo painel. Aplicada aos resultados, a regra pôs Treinamento, Desenvolvimento e Educação no quadrante Manter (média de 3,89; r = 0,347) e as demais práticas no quadrante Observar: Relacionamento (3,33; r = 0,306), Condições de Trabalho (3,12; r = 0,377) e Avaliação de Competências e Desempenho (2,87; r = 0,295).

## 11. Indicadores de acompanhamento e proteção do anonimato

A evolução das médias é a média acumulada dos escores de cada dimensão a cada bloco de 5 respostas, na ordem de chegada, calculada pelo *script* de publicação ([`publicar-planilha-publica.gs`](../ferramentas/apps-script/publicar-planilha-publica.gs)):

$$\bar{x}_j^{(b)} = \frac{1}{5b} \sum_{i=1}^{5b} \bar{x}_{ij}, \qquad b = 1, 2, \ldots, B \qquad (\mathrm{F34})$$

Dois pontos consecutivos diferem por exatamente 5 respostas, de modo que a diferença entre eles nunca revela o escore de uma única pessoa. O *script* publica, a cada execução, o maior múltiplo de 5 que não excede o número de respostas válidas, e nada antes de 20 respostas válidas; no recorte, as 80 respostas válidas foram publicadas e geraram 16 pontos de evolução. Nos quatro últimos blocos, a amplitude das médias foi de 0,13 em Avaliação de Competências e Desempenho e de no máximo 0,08 nas demais dimensões; entre a 40ª e a 80ª resposta, a maior variação foi a de Condições de Trabalho (−0,36).

O k-anonimato (k = 5) opera por supressão local sobre os quatro atributos de perfil publicados: em toda combinação de faixa etária, gênero, escolaridade e tempo na instituição com menos de 5 pessoas, apaga-se, em cada registro, o valor mais raro, até que toda combinação publicada reúna ao menos 5 pessoas ou não conserve nenhum desses atributos; um valor apagado continua apagado nas execuções seguintes (Sweeney, 2002). No recorte, ficaram sem informação, por ausência de resposta ou por supressão, 51 registros na faixa etária (63,8 %), 30 no gênero (37,5 %) e 39 na escolaridade e no tempo na instituição (48,8 %), como em [`perfil.csv`](resultados-referencia/perfil.csv). O painel não exibe recortes com menos de 5 respostas, exige ao menos 10 para as visões que mostram pessoas uma a uma e só exibe o α com ao menos 10 respostas completas no recorte.

## Referências

BREUSCH, Trevor S.; PAGAN, Adrian R. <span lang="en">A simple test for heteroscedasticity and random coefficient variation</span>. **Econometrica**, v. 47, n. 5, p. 1287-1294, 1979. DOI: <https://doi.org/10.2307/1911963>.

COHEN, Jacob. **<span lang="en">Statistical power analysis for the behavioral sciences</span>**. 2. ed. Hillsdale: Lawrence Erlbaum Associates, 1988.

CRONBACH, Lee J. <span lang="en">Coefficient alpha and the internal structure of tests</span>. **Psychometrika**, v. 16, n. 3, p. 297-334, 1951. DOI: <https://doi.org/10.1007/BF02310555>.

CURRAN, Patrick J.; WEST, Stephen G.; FINCH, John F. <span lang="en">The robustness of test statistics to nonnormality and specification error in confirmatory factor analysis</span>. **Psychological Methods**, v. 1, n. 1, p. 16-29, 1996. DOI: <https://doi.org/10.1037/1082-989X.1.1.16>.

EFRON, Bradley; TIBSHIRANI, Robert J. **<span lang="en">An introduction to the bootstrap</span>**. New York: Chapman & Hall, 1993. DOI: <https://doi.org/10.1007/978-1-4899-4541-9>.

ENDERS, Craig K.; BANDALOS, Deborah L. <span lang="en">The relative performance of full information maximum likelihood estimation for missing data in structural equation models</span>. **Structural Equation Modeling**, v. 8, n. 3, p. 430-457, 2001. DOI: <https://doi.org/10.1207/S15328007SEM0803_5>.

FAUL, Franz; ERDFELDER, Edgar; BUCHNER, Axel; LANG, Albert-Georg. <span lang="en">Statistical power analyses using G\*Power 3.1: tests for correlation and regression analyses</span>. **Behavior Research Methods**, v. 41, n. 4, p. 1149-1160, 2009. DOI: <https://doi.org/10.3758/BRM.41.4.1149>.

FELDT, Leonard S. <span lang="en">The approximate sampling distribution of Kuder-Richardson reliability coefficient twenty</span>. **Psychometrika**, v. 30, n. 3, p. 357-370, 1965. DOI: <https://doi.org/10.1007/BF02289499>.

FISHER, Ronald A. <span lang="en">On the “probable error” of a coefficient of correlation deduced from a small sample</span>. **Metron**, v. 1, p. 3-32, 1921.

FORNELL, Claes; LARCKER, David F. <span lang="en">Evaluating structural equation models with unobservable variables and measurement error</span>. **Journal of Marketing Research**, v. 18, n. 1, p. 39-50, 1981. DOI: <https://doi.org/10.1177/002224378101800104>.

HENSELER, Jörg; RINGLE, Christian M.; SARSTEDT, Marko. <span lang="en">A new criterion for assessing discriminant validity in variance-based structural equation modeling</span>. **Journal of the Academy of Marketing Science**, v. 43, n. 1, p. 115-135, 2015. DOI: <https://doi.org/10.1007/s11747-014-0403-8>.

HINKLE, Dennis E.; WIERSMA, William; JURS, Stephen G. **<span lang="en">Applied statistics for the behavioral sciences</span>**. 5. ed. Boston: Houghton Mifflin, 2003.

LILLIEFORS, Hubert W. <span lang="en">On the Kolmogorov-Smirnov test for normality with mean and variance unknown</span>. **Journal of the American Statistical Association**, v. 62, n. 318, p. 399-402, 1967. DOI: <https://doi.org/10.1080/01621459.1967.10482916>.

LONG, J. Scott; ERVIN, Laurie H. <span lang="en">Using heteroscedasticity consistent standard errors in the linear regression model</span>. **The American Statistician**, v. 54, n. 3, p. 217-224, 2000. DOI: <https://doi.org/10.1080/00031305.2000.10474549>.

MARDIA, Kanti V. <span lang="en">Measures of multivariate skewness and kurtosis with applications</span>. **Biometrika**, v. 57, n. 3, p. 519-530, 1970. DOI: <https://doi.org/10.1093/biomet/57.3.519>.

MARTILLA, John A.; JAMES, John C. <span lang="en">Importance-performance analysis</span>. **Journal of Marketing**, v. 41, n. 1, p. 77-79, 1977.

MCDONALD, Roderick P. **<span lang="en">Test theory</span>**: <span lang="en">a unified treatment</span>. Mahwah: Lawrence Erlbaum Associates, 1999.

ORDONES NETO, Antonio. **Políticas e práticas de gestão de pessoas e sua influência na identidade organizacional**: percepções dos servidores da Polícia Militar do Distrito Federal. 2026. Dissertação (Mestrado Profissional em Administração Pública) – Universidade de Brasília, Brasília, 2026.

R CORE TEAM. **<span lang="en">R: a language and environment for statistical computing</span>**. Versão 4.5.3. Viena: R Foundation for Statistical Computing, 2026. Disponível em: <https://www.R-project.org/>. Acesso em: 3 dez. 2026.

ROSSEEL, Yves. <span lang="en">lavaan: an R package for structural equation modeling</span>. **Journal of Statistical Software**, v. 48, n. 2, p. 1-36, 2012. DOI: <https://doi.org/10.18637/jss.v048.i02>.

SATORRA, Albert; BENTLER, Peter M. <span lang="en">A scaled difference chi-square test statistic for moment structure analysis</span>. **Psychometrika**, v. 66, n. 4, p. 507-514, 2001. DOI: <https://doi.org/10.1007/BF02296192>.

SWEENEY, Latanya. <span lang="en">k-anonymity: a model for protecting privacy</span>. **International Journal of Uncertainty, Fuzziness and Knowledge-Based Systems**, v. 10, n. 5, p. 557-570, 2002. DOI: <https://doi.org/10.1142/S0218488502001648>.

TABACHNICK, Barbara G.; FIDELL, Linda S. **<span lang="en">Using multivariate statistics</span>**. 7. ed. Boston: Pearson, 2019.

YUAN, Ke-Hai; BENTLER, Peter M. <span lang="en">Three likelihood-based methods for mean and covariance structure analysis with nonnormal missing data</span>. **Sociological Methodology**, v. 30, n. 1, p. 165-200, 2000. DOI: <https://doi.org/10.1111/0081-1750.00078>.
