# Análises estatísticas da dissertação

Esta pasta reúne os resultados finais da dissertação e, separadamente, o roteiro em R, a memória e as tabelas do recorte histórico associado ao painel — *Políticas e práticas de gestão de pessoas e sua influência na identidade organizacional: percepções dos servidores da Polícia Militar do Distrito Federal* (Ordones Neto, 2026) —, com rastreabilidade de ambos os recortes.

O painel calcula no navegador as estatísticas descritivas, o α de Cronbach, as correlações e a matriz de prioridade, com as fórmulas de [`docs/metodologia.md`](../docs/metodologia.md). As análises inferenciais da versão de defesa foram realizadas fora do painel, com R e Python, sobre os dados privados minimizados da pesquisa.

## Versão de defesa — 179 respostas

A data de corte é 12/12/2026 às 17h00. A planilha privada registrava 183 respostas, 179 válidas e quatro recusas. O painel exibia 175 válidas em 35 lotes; as quatro restantes aguardavam liberação. A análise final usa os 179 casos e os atributos de perfil originais minimizados, não a planilha pública com supressão de perfil.

- [Resultados finais — Tabelas 7 e 9 a 19](RESULTADOS-FINAIS.md).
- [Memória final — Tabelas F1 a F11](MEMORIA-FINAL.md).
- [Plano de intervenção — Tabela 23](../docs/plano-de-intervencao.md).
- [Dissertação e evidências](../docs/dissertacao.md).

Os arquivos finais acima transcrevem resultados agregados da dissertação, sem reexecutar modelos. A Tabela 8 detalhada não foi republicada por proteção de categorias raras. As análises finais incluem Welch, Holm, Brown-Forsythe, Games-Howell, sensibilidade e poder por técnica. O roteiro original completo da execução final, a base de 179 registros e seus resumos criptográficos não foram fornecidos para esta consolidação; sua replicação exata depende do acesso autorizado aos arquivos de pesquisa, não de uma exportação posterior do painel.

## Recorte histórico

Os arquivos a seguir correspondem exclusivamente à execução com 80 respostas públicas válidas, preservada como evidência de desenvolvimento e de conferência do painel. Não reproduzem a versão de defesa.

| Arquivo | Conteúdo |
| --- | --- |
| [`analises_dissertacao.R`](analises_dissertacao.R) | Roteiro histórico: preparação, descritivas, confiabilidade, casos atípicos e normalidade, correlações, matriz de prioridade, regressão, poder, análise fatorial confirmatória e modelos estruturais |
| [`MEMORIA-DE-CALCULO.md`](MEMORIA-DE-CALCULO.md) | Fórmulas e valores intermediários do recorte histórico |
| [`resultados-referencia/`](resultados-referencia/) | Tabelas geradas pelo roteiro histórico, para conferência |

## Dados de entrada

O roteiro lê duas exportações CSV da planilha pública anonimizada, a mesma que alimenta o painel ([`docs/configurar-planilha.md`](../docs/configurar-planilha.md)):

- `respostas.csv`: aba “respostas”, com o consentimento, os 25 itens e as quatro variáveis de perfil publicadas (agregadas e com k-anonimato);
- `evolucao.csv`: aba “evolucao”, com as médias acumuladas a cada bloco de 5 respostas, usada só na verificação da estabilidade das médias.

Nenhum desses arquivos é versionado (veja o [`.gitignore`](../.gitignore)). A planilha de respostas do formulário, que contém e-mail, unidade e posto ou graduação, não é usada neste roteiro histórico. As salvaguardas da publicação estão em [`docs/privacidade-e-etica.md`](../docs/privacidade-e-etica.md).

O recorte histórico é a base pública de 3 de dezembro de 2026, com as respostas liberadas até 2 de dezembro: 83 registros, dos quais 80 com consentimento e 3 recusas. As exportações usadas têm estas impressões digitais SHA-256:

| Arquivo | SHA-256 |
| --- | --- |
| `respostas.csv` | `2dc7e277a702ef6a0f6cc603f3428594e3338d5863e14e2ec39f3239a6ceb5c6` |
| `evolucao.csv` | `91bb339de0103623a83a0d5ca4950307e2fb2ffc120398a3138c1de5d306ee15` |

A coleta continua aberta e a planilha pública é atualizada a cada lote de 5 novas respostas válidas. Uma exportação posterior traz, portanto, mais registros e outros resultados: só arquivos com essas impressões digitais reproduzem exatamente o recorte histórico. Para conferir a impressão digital de um arquivo, use `sha256sum respostas.csv` (Linux), `shasum -a 256 respostas.csv` (macOS) ou `Get-FileHash respostas.csv` (Windows).

## Como executar

1. Instale o R 4.5 ou superior e os pacotes:

   ```r
   install.packages(c("lavaan", "semTools", "psych", "car", "boot", "nortest"))
   ```

2. Na planilha pública, baixe as abas “respostas” e “evolucao” em CSV (*Arquivo > Fazer download > Valores separados por vírgula*) e salve os arquivos nesta pasta como `respostas.csv` e `evolucao.csv`.
3. Nesta pasta, execute:

   ```bash
   Rscript analises_dissertacao.R
   ```

   Para ler arquivos de outro lugar, informe os caminhos: `Rscript analises_dissertacao.R dados/respostas.csv dados/evolucao.csv`.

As tabelas são gravadas em `resultados/` (também fora do controle de versão), com o registro da sessão do R em `resultados/sessao.txt`. A execução leva cerca de 10 segundos.

## Versões e parâmetros

Os resultados históricos foram obtidos com o R 4.5.3 e os pacotes lavaan 0.7-2, semTools 0.5-9, psych 2.6.9, car 3.1-5, boot 1.3-32 e nortest 1.0-4. Parâmetros fixados no roteiro:

- escala de 1 a 5, com qualquer outro conteúdo tratado como ausente, e escore da pessoa igual à média dos itens respondidos, como no painel;
- faixas de leitura de 3,50 e 2,50 e cortes da matriz de prioridade de 3,50 na média e de 0,50 na correlação, os mesmos do painel;
- estimação por máxima verossimilhança robusta (MLR), com máxima verossimilhança com informação completa (FIML) para os dados ausentes;
- 5.000 reamostragens *bootstrap* com semente 2026, para os intervalos com correção de viés e aceleração (BCa) dos coeficientes padronizados;
- análise de poder com 4 preditores, f² = 0,10, α = 0,05 e poder pretendido de 0,95.

Outras versões dos pacotes podem alterar as últimas casas decimais, sobretudo nas estimativas robustas e nos intervalos *bootstrap*.

### Avisos do lavaan

Com 80 participantes, a matriz de covariâncias robusta (sanduíche) do estimador MLR não tem posto completo quando o modelo tem 80 ou mais parâmetros livres — 85 na análise fatorial e no Modelo 1 e 80 no Modelo 2. Por isso o lavaan avisa que a matriz de covariâncias das estimativas não parece positiva definida, com menor autovalor da ordem de 10⁻¹⁷. As estimativas pontuais não são afetadas, mas os erros-padrão e as correções robustas devem ser lidos com cautela, o que recomenda cautela na interpretação das estimativas do recorte histórico.

## Saídas

| Tabela | Conteúdo | Correspondência temática na versão de defesa |
| --- | --- | --- |
| `perfil.csv` | Frequências das variáveis de perfil publicadas | Tabela 8 |
| `itens_descritivas.csv` | n, média, desvio-padrão, mediana, assimetria, curtose e proporções de discordância, neutralidade e concordância por item | Tabela 9 |
| `dimensoes_descritivas.csv` | Estatísticas das dimensões, situação de leitura, concordância, α com intervalo de Feldt e participantes em situação crítica | Tabela 10 |
| `normalidade.csv` | Testes de Lilliefors e de Shapiro-Wilk dos escores | Seção 4.2.3 |
| `afc_ajuste.csv` | Índices de ajuste da análise fatorial confirmatória, inclusive as versões robustas | Tabela 11 |
| `afc_cargas.csv` | Cargas fatoriais padronizadas | Tabela 12 |
| `afc_confiabilidade.csv` | Confiabilidade composta, variância média extraída, sua raiz quadrada e ω de McDonald | Tabelas 12 e F2 |
| `afc_correlacoes_latentes.csv` e `htmt.csv` | Correlações latentes e razão heterotraço-monotraço | Tabela 13 |
| `correlacoes.csv` | Correlações de Pearson (com intervalo de 95 %) e de Spearman entre as dimensões | Tabela 14 |
| `regressao.csv` e `regressao_diagnosticos.csv` | Coeficientes, erros-padrão HC3, intervalos BCa, VIF e diagnósticos da regressão | Tabela 15 |
| `mee_modelo1.csv`, `mee_modelo2.csv` e `mee_comparacao.csv` | Coeficientes padronizados, ajuste, R², diferença escalonada de Satorra e Bentler, AIC e BIC | Tabelas 11 e 16 |
| `prioridades.csv` | Quadrante, prioridade e janela do plano de ação de cada prática | Tabela 18 |
| `poder.csv` | Tamanho mínimo da amostra e poder com o número de respostas analisado | Tabela 7 e F10 |
| `estabilidade.csv` | Amplitude das médias acumuladas nos quatro últimos blocos e variação entre a metade e o total de respostas | Figura 14 |

A numeração indica correspondência temática com a versão de defesa. Os valores CSV são históricos e não coincidem necessariamente com as tabelas finais.

## Resultados de referência

Principais valores do recorte de 2 de dezembro de 2026 (n = 80), arredondados para conferência histórica:

| Resultado | Valor |
| --- | --- |
| Médias: TD&E, REL, CDT, ACD e EIO | 3,89; 3,33; 3,12; 2,87; 4,16 |
| α de Cronbach, na mesma ordem | 0,872; 0,907; 0,923; 0,951; 0,865 |
| Análise fatorial confirmatória (índices robustos) | χ² = 432,34 (gl = 265); CFI = 0,911; TLI = 0,899; RMSEA = 0,084; SRMR = 0,075 |
| Regressão linear múltipla | R² = 0,200; R² ajustado = 0,157; F(4, 75) = 4,69; p = 0,002 |
| Modelo 1 (práticas latentes como preditoras) | R² da identidade organizacional = 0,429 |
| Modelo 2 (fator de segunda ordem) | R² = 0,237; diferença escalonada Δχ²(5) = 13,92; p = 0,016 |
| Poder com 80 respostas (f² = 0,10) | 0,574 |

As tabelas completas estão em [`resultados-referencia/`](resultados-referencia/), com os valores sem arredondamento. A versão de defesa está documentada separadamente nos resultados finais e na memória final.

## Referência

ORDONES NETO, Antonio. **Políticas e práticas de gestão de pessoas e sua influência na identidade organizacional**: percepções dos servidores da Polícia Militar do Distrito Federal. 2026. Dissertação (Mestrado Profissional em Administração Pública) — Programa de Pós-Graduação em Administração Pública, Universidade de Brasília, Brasília, 2026.
