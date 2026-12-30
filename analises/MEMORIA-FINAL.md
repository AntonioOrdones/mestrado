# Memória de cálculo da versão pós-defesa

Os Capítulos 3 e 4 descrevem os procedimentos e resultados. Este guia relaciona o corte de 23/12/2026 às 15h40 aos [resultados agregados](RESULTADOS-FINAIS.md) e aos [arquivos da conferência](conferencia/README.md). A versão pós-defesa termina no Apêndice E. O antigo Apêndice F permanece no [histórico da versão 3.9.2](https://github.com/AntonioOrdones/mestrado/blob/v3.9.2/analises/MEMORIA-FINAL.md).

## Participantes em cada análise

| Etapa | n | Critério |
| --- | ---: | --- |
| Registros até o corte | 266 | Data e hora locais da coleta |
| Amostra descritiva | 255 | 11 recusas excluídas. As 255 válidas formaram 51 lotes de cinco |
| Itens completos | 238 | 17 questionários tinham ao menos uma omissão. Houve 89 itens ausentes em 6.375 respostas possíveis |
| Análise fatorial confirmatória e modelos estruturais | 241 | 255 menos 14 casos atípicos. Os 17 incompletos são mantidos por máxima verossimilhança com informação completa (FIML) |
| Regressão principal | 240 | Entre os 241, uma pessoa não tinha escore de Avaliação de Competências e Desempenho (ACD) |
| Regressão com controles | 235 | Também requer os atributos de perfil usados como controles |
| Comparação multivariada entre grupos | 245 | Parte dos 255 e requer os seis atributos de perfil e cinco escores nos modelos isolados e ajustados |

Regressão e modelos estruturais partem da mesma amostra. As técnicas são complementares e não configuram validação em duas amostras independentes. As comparações de grupos são exploratórias. Não houve teste de invariância de mensuração.

## Preparação e qualidade dos dados

A nota individual é a média dos itens respondidos, sem imputação ou inversão. A média da dimensão usa os participantes com escore disponível (254 para ACD e 255 para os demais temas). Correlações usam exclusão por par. A faixa crítica começa abaixo de 2,50 e a meta em 3,50.

Os 15 valores univariados com |z| acima de 3,29 eram respostas possíveis e foram mantidos. A distância quadrática de Mahalanobis usou os 25 itens completos de 238 pessoas, a covariância amostral e o quantil 0,999 do qui-quadrado com 25 graus de liberdade (52,62). Os 14 casos acima desse valor saíram uma vez dos modelos principais. As descritivas, correlações, comparações de grupos e a matriz de prioridades os mantêm.

Os 19 casos com uma única categoria em pelo menos 20 itens respondidos não coincidiram com os 14 atípicos. Entraram nos modelos principais. A Tabela 17 compara cinco cenários, inclusive a retirada de respostas invariantes e de respostas mínimas.

A assimetria e a curtose de excesso usam os coeficientes corrigidos de Joanes e Gill (1998), Equações 2 e 3. Ambas admitem valores negativos. Os intervalos observados nos 25 itens foram de −1,16 a 0,27 e de −1,04 a 1,94, respectivamente. Os pares de Curran et al. (1996) são condições simuladas, e não limites de aceitação.

## Estimação e conferência

- **Planejamento.** Com quatro preditores, f² de 0,10 e α de 0,05, o teste F global exige 191 casos para o poder pretendido de 95%. A meta operacional era de 200. Com 240 casos, o poder calculado foi de 98,5%. A contagem dinâmica do painel responde a outra pergunta.
- **Regressão.** Erros-padrão robustos HC3 e intervalos BCa de 95% com 5.000 reamostragens. Na conferência independente, a padronização foi refeita em cada reamostra, com gerador PCG64, semente 20261223 e aceleração por exclusão sucessiva de um participante. A Tabela 15 usa esses limites. Reamostragens em plataformas distintas podem produzir pequenas diferenças.
- **Modelos latentes.** Estimação robusta MLR com FIML. No Modelo 1 as quatro práticas correlacionadas predizem a identidade (R² = 0,229). No Modelo 2 um fator de segunda ordem prediz a identidade (β = 0,425 e R² = 0,181). As Figuras 15 e 16 apresentam os modelos. O painel não estima esses coeficientes.
- **Grupos.** A Tabela 18 registra testes de Welch e ajustes de Holm. A Tabela 19 compara o traço de Pillai nos modelos isolados e ajustados. Os arquivos contêm resultados agregados, sem combinações individuais de perfil.

A dissertação informa análises em R e conferência independente em Python. Conferir números publicados com arquivos de referência é diferente de reestimar os modelos na base privada. A amostra de conveniência e a coleta transversal impedem atribuir efeitos causais ou generalizar os resultados automaticamente à corporação.
