# Memória de cálculo final — Apêndice F

<!-- cspell:disable -->

Transcrição dos componentes agregados das Tabelas F1 a F11 do Apêndice F da dissertação de Antonio Ordones Neto (UnB, 2026), referentes às 179 respostas válidas registradas até 12/12/2026 às 17h00. Não se trata de uma execução nova do roteiro histórico deste repositório.

A dissertação informa R 4.5.3, lavaan 0.7-2, semTools 0.5-9, psych 2.6.9, car 3.1-5, boot 1.3-32 e nortest 1.0-4; análise de poder em Python 3.13 e SciPy 1.18. As equações e as notas completas estão no Apêndice F original. Os valores arredondados permitem conferência das contas, mas não reestimam modelos sem os dados de entrada autorizados.

Veja [resultados finais](RESULTADOS-FINAIS.md) e o [guia de reprodução e limites](README.md).


## Tabela F1 — Componentes das estatísticas descritivas das dimensões

| Componente | TD&E | REL | CDT | ACD | EIO |
| --- | --- | --- | --- | --- | --- |
| Participantes (n) | 179 | 179 | 179 | 179 | 179 |
| Média (x̄) | 3,7592 | 3,1908 | 3,0028 | 2,8447 | 4,0114 |
| Desvio-padrão (s) | 0,8230 | 0,9475 | 1,0150 | 0,9958 | 0,7075 |
| Erro-padrão (s/√n) | 0,0615 | 0,0708 | 0,0759 | 0,0744 | 0,0529 |
| Margem de erro (t × EP) | 0,1214 | 0,1398 | 0,1497 | 0,1469 | 0,1043 |
| IC 95% | [3,64; 3,88] | [3,05; 3,33] | [2,85; 3,15] | [2,70; 2,99] | [3,91; 4,12] |
| Mediana | 4,00 | 3,20 | 3,00 | 2,80 | 4,00 |
| Respostas válidas aos itens (Nj) | 882 | 889 | 712 | 891 | 1.068 |
| Respostas 4 ou 5 (N4,5) | 617 | 402 | 269 | 253 | 835 |
| Concordância (%) | 70,0 | 45,2 | 37,8 | 28,4 | 78,2 |
| Respostas 1 ou 2 (N1,2) | 113 | 256 | 264 | 347 | 93 |
| Discordância (%) | 12,8 | 28,8 | 37,1 | 38,9 | 8,7 |
| Escores inferiores a 2,50 (n) | 15 | 44 | 49 | 68 | 4 |
| Situação crítica (%) | 8,4 | 24,6 | 27,4 | 38,0 | 2,2 |
| Escores iguais ou superiores a 3,50 (n) | 125 | 74 | 66 | 48 | 151 |
| Faixa de meta (%) | 69,8 | 41,3 | 36,9 | 26,8 | 84,4 |
| Situação de leitura da média | Meta | Atenção | Atenção | Atenção | Meta |

## Tabela F2 — Componentes dos cálculos de confiabilidade e de validade convergente

| Componente | TD&E | REL | CDT | ACD | EIO |
| --- | --- | --- | --- | --- | --- |
| Casos completos (n) | 175 | 176 | 177 | 178 | 177 |
| Itens (k) | 5 | 5 | 4 | 5 | 6 |
| Σsi2 | 4,5845 | 6,1798 | 5,3625 | 5,9711 | 5,1327 |
| sT2 | 15,6984 | 21,9708 | 16,4875 | 24,7430 | 17,8882 |
| α | 0,8850 | 0,8984 | 0,8997 | 0,9483 | 0,8557 |
| F0,975 | 1,2550 | 1,2542 | 1,2642 | 1,2526 | 1,2468 |
| F0,025 | 0,7835 | 0,7841 | 0,7794 | 0,7852 | 0,7879 |
| IC 95% de α | [0,856; 0,910] | [0,873; 0,920] | [0,873; 0,922] | [0,935; 0,959] | [0,820; 0,886] |
| Σλ (cargas não padronizadas) | 5,3591 | 5,0490 | 3,8199 | 5,4410 | 7,4111 |
| ψ (variância do fator) | 0,5077 | 0,7873 | 1,0121 | 0,7914 | 0,2644 |
| (Σλ)2ψ | 14,5800 | 20,0690 | 14,7678 | 23,4285 | 14,5234 |
| σ̂T2 | 16,3063 | 22,1128 | 16,4190 | 24,6604 | 17,8517 |
| ω | 0,894 | 0,908 | 0,899 | 0,950 | 0,814 |
| Σλs | 3,9700 | 4,0266 | 3,3343 | 4,4376 | 4,2960 |
| Σ(λs)2 | 3,1708 | 3,2537 | 2,7818 | 3,9392 | 3,2628 |
| CC | 0,896 | 0,903 | 0,901 | 0,949 | 0,871 |
| VME | 0,634 | 0,651 | 0,695 | 0,788 | 0,544 |
| √VME | 0,796 | 0,807 | 0,834 | 0,888 | 0,737 |
| Maior correlação latente | 0,676 (REL) | 0,765 (ACD) | 0,701 (REL) | 0,765 (REL) | 0,496 (TD&E) |

## Tabela F3 — Componentes da razão heterotraço-monotraço

| Par de dimensões | r̄jl | r̄jj | r̄ll | HTMT |
| --- | --- | --- | --- | --- |
| TD&E e REL | 0,4296 | 0,6159 | 0,6352 | 0,687 |
| TD&E e CDT | 0,3746 | 0,6159 | 0,6853 | 0,577 |
| TD&E e ACD | 0,3846 | 0,6159 | 0,7819 | 0,554 |
| TD&E e EIO | 0,2642 | 0,6159 | 0,5326 | 0,461 |
| REL e CDT | 0,4564 | 0,6352 | 0,6853 | 0,692 |
| REL e ACD | 0,5576 | 0,6352 | 0,7819 | 0,791 |
| REL e EIO | 0,2125 | 0,6352 | 0,5326 | 0,365 |
| CDT e ACD | 0,4578 | 0,6853 | 0,7819 | 0,625 |
| CDT e EIO | 0,2395 | 0,6853 | 0,5326 | 0,396 |
| ACD e EIO | 0,2253 | 0,7819 | 0,5326 | 0,349 |

## Tabela F4 — Componentes das correlações de Pearson e de Spearman

| Par de dimensões | r | t(177) | z | IC 95% (z) | IC 95% (r) | ρ |
| --- | --- | --- | --- | --- | --- | --- |
| TD&E e REL | 0,6061 | 10,137 | 0,7027 | [0,5550; 0,8504] | [0,504; 0,691] | 0,592 |
| TD&E e CDT | 0,5113 | 7,915 | 0,5645 | [0,4167; 0,7122] | [0,394; 0,612] | 0,466 |
| TD&E e ACD | 0,5022 | 7,727 | 0,5523 | [0,4046; 0,7000] | [0,384; 0,604] | 0,493 |
| TD&E e EIO | 0,3738 | 5,362 | 0,3928 | [0,2451; 0,5406] | [0,240; 0,493] | 0,328 |
| REL e CDT | 0,6356 | 10,953 | 0,7507 | [0,6030; 0,8985] | [0,539; 0,716] | 0,630 |
| REL e ACD | 0,7122 | 13,499 | 0,8917 | [0,7440; 1,0394] | [0,632; 0,778] | 0,691 |
| REL e EIO | 0,3140 | 4,401 | 0,3250 | [0,1773; 0,4728] | [0,175; 0,440] | 0,268 |
| CDT e ACD | 0,5782 | 9,428 | 0,6598 | [0,5120; 0,8075] | [0,472; 0,668] | 0,536 |
| CDT e EIO | 0,3518 | 4,999 | 0,3675 | [0,2197; 0,5152] | [0,216; 0,474] | 0,291 |
| ACD e EIO | 0,3033 | 4,235 | 0,3132 | [0,1654; 0,4609] | [0,164; 0,431] | 0,221 |

## Tabela F5 — Componentes da regressão linear múltipla

| Preditor | b | EP (MQO) | EP (HC3) | t (HC3) | p | sx | β | R2j | VIF |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TD&E | 0,2097 | 0,0762 | 0,0841 | 2,492 | 0,014 | 0,8230 | 0,244 | 0,3982 | 1,66 |
| REL | −0,0067 | 0,0841 | 0,0974 | −0,069 | 0,945 | 0,9475 | −0,009 | 0,6274 | 2,68 |
| CDT | 0,1304 | 0,0649 | 0,0666 | 1,956 | 0,052 | 1,0150 | 0,187 | 0,4547 | 1,83 |
| ACD | 0,0562 | 0,0717 | 0,0760 | 0,739 | 0,461 | 0,9958 | 0,079 | 0,5369 | 2,16 |

## Tabela F6 — Análise de sensibilidade dos coeficientes padronizados

| Cenário | n | R² regressão | β TD&E (regressão) | β CDT (regressão) | R² Modelo 1 (MEE) | β TD&E (MEE) | β CDT (MEE) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Amostra completa | 179 | 0,178 | 0,244 (0,014) | 0,187 (0,052) | 0,276 | 0,391 (< 0,001) | 0,203 (0,073) |
| Sem casos atípicos multivariados | 170 | 0,168 | 0,290 (0,007) | 0,208 (0,027) | 0,256 | 0,446 (< 0,001) | 0,204 (0,059) |
| Sem respostas invariantes | 170 | 0,116 | 0,202 (0,038) | 0,168 (0,078) | 0,223 | 0,343 (0,002) | 0,195 (0,072) |
| Sem ambos os conjuntos | 161 | 0,104 | 0,242 (0,021) | 0,187 (0,048) | 0,192 | 0,388 (< 0,001) | 0,195 (0,065) |

## Tabela F7 — Componentes das análises de variância clássicas e tamanhos de efeito

| Variável e dimensão | N | SQentre | SQdentro | QMdentro | F | p | η2 | ω2 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Faixa etária | Faixa etária | Faixa etária | Faixa etária | Faixa etária | Faixa etária | Faixa etária | Faixa etária | Faixa etária |
| TD&E | 177 | 2,311 | 117,926 | 0,6777 | 1,705 | 0,185 | 0,0192 | 0,0079 |
| REL | 177 | 7,471 | 148,749 | 0,8549 | 4,369 | 0,014 | 0,0478 | 0,0367 |
| CDT | 177 | 15,900 | 167,220 | 0,9610 | 8,272 | < 0,001 | 0,0868 | 0,0759 |
| ACD | 177 | 15,471 | 157,598 | 0,9057 | 8,540 | < 0,001 | 0,0894 | 0,0785 |
| EIO | 177 | 2,347 | 84,923 | 0,4881 | 2,404 | 0,093 | 0,0269 | 0,0156 |
| Tempo na instituição | Tempo na instituição | Tempo na instituição | Tempo na instituição | Tempo na instituição | Tempo na instituição | Tempo na instituição | Tempo na instituição | Tempo na instituição |
| TD&E | 178 | 2,047 | 118,480 | 0,6770 | 1,511 | 0,223 | 0,0170 | 0,0057 |
| REL | 178 | 10,791 | 148,388 | 0,8479 | 6,363 | 0,002 | 0,0678 | 0,0568 |
| CDT | 178 | 15,268 | 167,851 | 0,9591 | 7,959 | < 0,001 | 0,0834 | 0,0725 |
| ACD | 178 | 14,013 | 160,411 | 0,9166 | 7,644 | < 0,001 | 0,0803 | 0,0695 |
| EIO | 178 | 0,785 | 88,064 | 0,5032 | 0,780 | 0,460 | 0,0088 | −0,0025 |
| Escolaridade | Escolaridade | Escolaridade | Escolaridade | Escolaridade | Escolaridade | Escolaridade | Escolaridade | Escolaridade |
| TD&E | 179 | 0,259 | 120,294 | 0,6796 | 0,381 | 0,538 | 0,0021 | −0,0035 |
| REL | 179 | 1,054 | 158,753 | 0,8969 | 1,176 | 0,280 | 0,0066 | 0,0010 |
| CDT | 179 | 0,893 | 182,480 | 1,0310 | 0,867 | 0,353 | 0,0049 | −0,0007 |
| ACD | 179 | 8,228 | 168,295 | 0,9508 | 8,653 | 0,004 | 0,0466 | 0,0410 |
| EIO | 179 | 1,888 | 87,201 | 0,4927 | 3,833 | 0,052 | 0,0212 | 0,0156 |
| Gênero | Gênero | Gênero | Gênero | Gênero | Gênero | Gênero | Gênero | Gênero |
| TD&E | 178 | 1,418 | 116,022 | 0,6592 | 2,152 | 0,144 | 0,0121 | 0,0064 |
| REL | 178 | 4,704 | 150,277 | 0,8538 | 5,509 | 0,020 | 0,0304 | 0,0247 |
| CDT | 178 | 4,094 | 177,009 | 1,0057 | 4,071 | 0,045 | 0,0226 | 0,0170 |
| ACD | 178 | 1,464 | 171,636 | 0,9752 | 1,502 | 0,222 | 0,0085 | 0,0028 |
| EIO | 178 | 0,144 | 85,523 | 0,4859 | 0,297 | 0,586 | 0,0017 | −0,0040 |

## Tabela F8 — Testes de Welch, Brown-Forsythe e correção de Holm

| Variável e dimensão | FW | gl2 | p | p Holm (variável) | p Holm (20 testes) | FBF | p (BF) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Faixa etária | Faixa etária | Faixa etária | Faixa etária | Faixa etária | Faixa etária | Faixa etária | Faixa etária |
| TD&E | 1,519 | 111,62 | 0,2235 | 0,2235 | 1,0000 | 1,445 | 0,238 |
| REL | 4,784 | 112,54 | 0,0101 | 0,0304 | 0,1318 | 0,788 | 0,456 |
| CDT | 8,402 | 113,60 | 0,0004 | 0,0016 | 0,0071 | 0,271 | 0,763 |
| ACD | 9,374 | 112,23 | 0,0002 | 0,0009 | 0,0034 | 0,722 | 0,487 |
| EIO | 2,318 | 111,40 | 0,1032 | 0,2064 | 1,0000 | 1,905 | 0,152 |
| Tempo na instituição | Tempo na instituição | Tempo na instituição | Tempo na instituição | Tempo na instituição | Tempo na instituição | Tempo na instituição | Tempo na instituição |
| TD&E | 1,855 | 76,60 | 0,1634 | 0,3268 | 1,0000 | 1,705 | 0,185 |
| REL | 7,281 | 79,70 | 0,0012 | 0,0037 | 0,0199 | 3,044 | 0,050 |
| CDT | 9,227 | 76,99 | 0,0003 | 0,0013 | 0,0049 | 1,273 | 0,283 |
| ACD | 7,990 | 76,84 | 0,0007 | 0,0028 | 0,0120 | 0,427 | 0,653 |
| EIO | 0,959 | 81,88 | 0,3874 | 0,3874 | 1,0000 | 2,455 | 0,089 |
| Escolaridade | Escolaridade | Escolaridade | Escolaridade | Escolaridade | Escolaridade | Escolaridade | Escolaridade |
| TD&E | 0,400 | 164,90 | 0,5277 | 0,7880 | 1,0000 | 0,763 | 0,384 |
| REL | 1,263 | 169,15 | 0,2627 | 0,7880 | 1,0000 | 1,574 | 0,211 |
| CDT | 0,913 | 165,16 | 0,3407 | 0,7880 | 1,0000 | 1,660 | 0,199 |
| ACD | 9,380 | 170,73 | 0,0025 | 0,0127 | 0,0382 | 4,815 | 0,030 |
| EIO | 3,990 | 162,45 | 0,0474 | 0,1898 | 0,5693 | 1,564 | 0,213 |
| Gênero | Gênero | Gênero | Gênero | Gênero | Gênero | Gênero | Gênero |
| TD&E | 2,432 | 24,98 | 0,1314 | 0,3943 | 1,0000 | 0,009 | 0,925 |
| REL | 9,240 | 29,39 | 0,0049 | 0,0247 | 0,0691 | 3,167 | 0,077 |
| CDT | 4,215 | 24,31 | 0,0510 | 0,2039 | 0,5693 | 0,421 | 0,517 |
| ACD | 1,625 | 24,64 | 0,2143 | 0,4285 | 1,0000 | 0,079 | 0,779 |
| EIO | 0,424 | 27,25 | 0,5203 | 0,5203 | 1,0000 | 1,638 | 0,202 |

## Tabela F9 — Comparações múltiplas de Games-Howell

| Grupos comparados | Diferença | EP | t | gl | q | p |
| --- | --- | --- | --- | --- | --- | --- |
| Faixa etária — Relacionamento | Faixa etária — Relacionamento | Faixa etária — Relacionamento | Faixa etária — Relacionamento | Faixa etária — Relacionamento | Faixa etária — Relacionamento | Faixa etária — Relacionamento |
| Até 34 × 35 a 44 | 0,4890 | 0,1584 | 3,086 | 121,86 | 4,365 | 0,0070 |
| Até 34 × 45 ou mais | 0,1942 | 0,1790 | 1,085 | 104,65 | 1,534 | 0,5256 |
| 35 a 44 × 45 ou mais | −0,2948 | 0,1790 | −1,646 | 102,93 | 2,328 | 0,2310 |
| Faixa etária — Condições de Trabalho | Faixa etária — Condições de Trabalho | Faixa etária — Condições de Trabalho | Faixa etária — Condições de Trabalho | Faixa etária — Condições de Trabalho | Faixa etária — Condições de Trabalho | Faixa etária — Condições de Trabalho |
| Até 34 × 35 a 44 | 0,6469 | 0,1728 | 3,743 | 121,44 | 5,293 | 0,0008 |
| Até 34 × 45 ou mais | 0,0315 | 0,1848 | 0,171 | 108,10 | 0,241 | 0,9841 |
| 35 a 44 × 45 ou mais | −0,6153 | 0,1876 | −3,280 | 107,33 | 4,639 | 0,0040 |
| Faixa etária — Avaliação de Competências e Desempenho | Faixa etária — Avaliação de Competências e Desempenho | Faixa etária — Avaliação de Competências e Desempenho | Faixa etária — Avaliação de Competências e Desempenho | Faixa etária — Avaliação de Competências e Desempenho | Faixa etária — Avaliação de Competências e Desempenho | Faixa etária — Avaliação de Competências e Desempenho |
| Até 34 × 35 a 44 | 0,7060 | 0,1628 | 4,337 | 121,14 | 6,134 | < 0,0001 |
| Até 34 × 45 ou mais | 0,3716 | 0,1829 | 2,031 | 102,69 | 2,873 | 0,1099 |
| 35 a 44 × 45 ou mais | −0,3344 | 0,1866 | −1,792 | 103,78 | 2,534 | 0,1774 |
| Tempo na instituição — Relacionamento | Tempo na instituição — Relacionamento | Tempo na instituição — Relacionamento | Tempo na instituição — Relacionamento | Tempo na instituição — Relacionamento | Tempo na instituição — Relacionamento | Tempo na instituição — Relacionamento |
| Até 3 × 3 a 5 | 0,5306 | 0,1901 | 2,791 | 63,50 | 3,947 | 0,0187 |
| Até 3 × Mais de 5 | 0,5616 | 0,1545 | 3,636 | 110,83 | 5,142 | 0,0012 |
| 3 a 5 × Mais de 5 | 0,0310 | 0,1793 | 0,173 | 59,19 | 0,244 | 0,9837 |
| Tempo na instituição — Condições de Trabalho | Tempo na instituição — Condições de Trabalho | Tempo na instituição — Condições de Trabalho | Tempo na instituição — Condições de Trabalho | Tempo na instituição — Condições de Trabalho | Tempo na instituição — Condições de Trabalho | Tempo na instituição — Condições de Trabalho |
| Até 3 × 3 a 5 | 0,8402 | 0,2130 | 3,945 | 59,18 | 5,579 | 0,0006 |
| Até 3 × Mais de 5 | 0,5415 | 0,1624 | 3,334 | 109,72 | 4,715 | 0,0033 |
| 3 a 5 × Mais de 5 | −0,2987 | 0,2016 | −1,482 | 53,58 | 2,095 | 0,3077 |
| Tempo na instituição — Avaliação de Competências e Desempenho | Tempo na instituição — Avaliação de Competências e Desempenho | Tempo na instituição — Avaliação de Competências e Desempenho | Tempo na instituição — Avaliação de Competências e Desempenho | Tempo na instituição — Avaliação de Competências e Desempenho | Tempo na instituição — Avaliação de Competências e Desempenho | Tempo na instituição — Avaliação de Competências e Desempenho |
| Até 3 × 3 a 5 | 0,5277 | 0,2091 | 2,524 | 64,27 | 3,569 | 0,0370 |
| Até 3 × Mais de 5 | 0,6538 | 0,1649 | 3,965 | 101,11 | 5,607 | 0,0004 |
| 3 a 5 × Mais de 5 | 0,1261 | 0,1911 | 0,660 | 54,49 | 0,933 | 0,7876 |

## Tabela F10 — Parâmetros de entrada e de saída das análises de poder estatístico

| Análise e cenário | 1 − β pretendido | N | gl | Não centralidade | Valor crítico | Poder obtido |
| --- | --- | --- | --- | --- | --- | --- |
| Correlação de Pearson — Exact: Correlation: Bivariate normal model (ρ = 0,30; ρ0 = 0) | Correlação de Pearson — Exact: Correlation: Bivariate normal model (ρ = 0,30; ρ0 = 0) | Correlação de Pearson — Exact: Correlation: Bivariate normal model (ρ = 0,30; ρ0 = 0) | Correlação de Pearson — Exact: Correlation: Bivariate normal model (ρ = 0,30; ρ0 = 0) | Correlação de Pearson — Exact: Correlation: Bivariate normal model (ρ = 0,30; ρ0 = 0) | Correlação de Pearson — Exact: Correlation: Bivariate normal model (ρ = 0,30; ρ0 = 0) | Correlação de Pearson — Exact: Correlation: Bivariate normal model (ρ = 0,30; ρ0 = 0) |
| Poder pretendido de 0,80 | 0,80 | 84 | 82 | — | r = 0,2146 | 0,8003 |
| Poder pretendido de 0,95 | 0,95 | 138 | 136 | — | r = 0,1672 | 0,9504 |
| Amostra analisada | — | 179 | 177 | — | r = 0,1467 | 0,9844 |
| Regressão — Linear multiple regression: Fixed model, R² deviation from zero (4 preditores) | Regressão — Linear multiple regression: Fixed model, R² deviation from zero (4 preditores) | Regressão — Linear multiple regression: Fixed model, R² deviation from zero (4 preditores) | Regressão — Linear multiple regression: Fixed model, R² deviation from zero (4 preditores) | Regressão — Linear multiple regression: Fixed model, R² deviation from zero (4 preditores) | Regressão — Linear multiple regression: Fixed model, R² deviation from zero (4 preditores) | Regressão — Linear multiple regression: Fixed model, R² deviation from zero (4 preditores) |
| f2 = 0,15; poder de 0,80 | 0,80 | 85 | 4; 80 | 12,75 | 2,4859 | 0,8031 |
| f2 = 0,15; poder de 0,95 | 0,95 | 129 | 4; 124 | 19,35 | 2,4448 | 0,9506 |
| f2 = 0,15; amostra analisada | — | 179 | 4; 174 | 26,85 | 2,4236 | 0,9920 |
| f2 = 0,10; poder de 0,80 | 0,80 | 125 | 4; 120 | 12,50 | 2,4472 | 0,8030 |
| f2 = 0,10; poder de 0,95 | 0,95 | 191 | 4; 186 | 19,10 | 2,4202 | 0,9505 |
| f2 = 0,10; amostra analisada | — | 179 | 4; 174 | 17,90 | 2,4236 | 0,9353 |
| Coeficiente singular — Linear multiple regression: Fixed model, single regression coefficient | Coeficiente singular — Linear multiple regression: Fixed model, single regression coefficient | Coeficiente singular — Linear multiple regression: Fixed model, single regression coefficient | Coeficiente singular — Linear multiple regression: Fixed model, single regression coefficient | Coeficiente singular — Linear multiple regression: Fixed model, single regression coefficient | Coeficiente singular — Linear multiple regression: Fixed model, single regression coefficient | Coeficiente singular — Linear multiple regression: Fixed model, single regression coefficient |
| f2 = 0,15; poder de 0,80 | 0,80 | 55 | 50 | 2,8723 | 2,0086 | 0,8042 |
| f2 = 0,15; poder de 0,95 | 0,95 | 89 | 84 | 3,6538 | 1,9886 | 0,9507 |
| f2 = 0,15; amostra analisada | — | 179 | 174 | 5,1817 | 1,9737 | 0,9993 |
| f2 = 0,02; amostra analisada | — | 179 | 174 | 1,8921 | 1,9737 | 0,4688 |
| Análise de variância — ANOVA: Fixed effects, omnibus, one-way (f = 0,25) | Análise de variância — ANOVA: Fixed effects, omnibus, one-way (f = 0,25) | Análise de variância — ANOVA: Fixed effects, omnibus, one-way (f = 0,25) | Análise de variância — ANOVA: Fixed effects, omnibus, one-way (f = 0,25) | Análise de variância — ANOVA: Fixed effects, omnibus, one-way (f = 0,25) | Análise de variância — ANOVA: Fixed effects, omnibus, one-way (f = 0,25) | Análise de variância — ANOVA: Fixed effects, omnibus, one-way (f = 0,25) |
| 2 grupos; poder de 0,80 | 0,80 | 128 | 1; 126 | 8,0000 | 3,9163 | 0,8015 |
| 2 grupos; poder de 0,95 | 0,95 | 210 | 1; 208 | 13,1250 | 3,8866 | 0,9501 |
| 2 grupos; amostra analisada | — | 179 | 1; 177 | 11,1875 | 3,8945 | 0,9141 |
| 3 grupos; poder de 0,80 | 0,80 | 159 | 2; 156 | 9,9375 | 3,0540 | 0,8049 |
| 3 grupos; poder de 0,95 | 0,95 | 252 | 2; 249 | 15,7500 | 3,0321 | 0,9515 |
| 3 grupos; amostra analisada | — | 179 | 2; 176 | 11,1875 | 3,0473 | 0,8525 |
| Gênero — teste t para amostras independentes (d = 0,50; 158 e 20 participantes) | Gênero — teste t para amostras independentes (d = 0,50; 158 e 20 participantes) | Gênero — teste t para amostras independentes (d = 0,50; 158 e 20 participantes) | Gênero — teste t para amostras independentes (d = 0,50; 158 e 20 participantes) | Gênero — teste t para amostras independentes (d = 0,50; 158 e 20 participantes) | Gênero — teste t para amostras independentes (d = 0,50; 158 e 20 participantes) | Gênero — teste t para amostras independentes (d = 0,50; 158 e 20 participantes) |
| Amostra analisada | — | 178 | 176 | 2,1067 | 1,9735 | 0,5538 |
| Análise fatorial confirmatória — ajuste aproximado (ε0 = 0,05; ε1 = 0,08; gl = 265) | Análise fatorial confirmatória — ajuste aproximado (ε0 = 0,05; ε1 = 0,08; gl = 265) | Análise fatorial confirmatória — ajuste aproximado (ε0 = 0,05; ε1 = 0,08; gl = 265) | Análise fatorial confirmatória — ajuste aproximado (ε0 = 0,05; ε1 = 0,08; gl = 265) | Análise fatorial confirmatória — ajuste aproximado (ε0 = 0,05; ε1 = 0,08; gl = 265) | Análise fatorial confirmatória — ajuste aproximado (ε0 = 0,05; ε1 = 0,08; gl = 265) | Análise fatorial confirmatória — ajuste aproximado (ε0 = 0,05; ε1 = 0,08; gl = 265) |
| Poder pretendido de 0,80 | 0,80 | 71 | 265 | 46,375 118,720 | 356,62 | 0,8019 |
| Poder pretendido de 0,95 | 0,95 | 102 | 265 | 66,913 171,296 | 379,66 | 0,9525 |
| Amostra analisada | — | 179 | 265 | 117,925 301,888 | 436,35 | 0,9996 |

A comparação da sensibilidade e os procedimentos de Holm e Games-Howell seguem a descrição do Apêndice F. As regras seguintes são transcritas da dissertação; o painel usa o rótulo equivalente “Consolidar” no quadrante Ponto forte. Não houve prática nesse quadrante na amostra final.

## Tabela F11 — Regras da matriz de prioridade e do plano de ação

| Quadrante | Regra | Prioridade | Janela |
| --- | --- | --- | --- |
| Agir agora | média < 3,50 e r ≥ 0,50 | Máxima | Meses 0 a 8 |
| Observar | média < 3,50 e r < 0,50 | Alta | Meses 1 a 9 |
| Manter | média ≥ 3,50 e r < 0,50 | Média | Meses 2 a 8 |
| Ponto forte | média ≥ 3,50 e r ≥ 0,50 | Consolidação | Meses 0 a 12 |
