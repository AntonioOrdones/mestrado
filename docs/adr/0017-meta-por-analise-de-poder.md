# ADR-0017 · Meta de respostas pela análise de poder estatístico

- **Situação**: aceita
- **Data**: 2026-12-02
- **Complementa**: [ADR-0001](0001-pagina-estatica-sem-compilacao.md) (cálculo no navegador, sem resultados gravados)

## Contexto

Até a versão 3.7.1, o painel tirava a meta de respostas da fórmula para população finita de Barbetta (2007): com a referência histórica de 10.476 policiais militares (02/02/2026), eram 100 respostas para margem de erro de 10 % e 386 para 5 %. Essa fórmula dimensiona a estimativa de uma proporção. A pesquisa, porém, testa um modelo: as quatro práticas de gestão de pessoas da *public* HRMPS como preditoras da identidade organizacional, com regressão e modelagem de equações estruturais. O autor refez o dimensionamento por análise de poder estatístico.

## Decisão

1. **Análise de poder** (Cohen, 1988, 1992) para o teste F global da regressão linear múltipla, com a distribuição F não central, na formulação de Faul et al. (2007, 2009): 4 preditores, f² = 0,10 (inferior ao efeito médio de Cohen, de 0,15), α = 0,05 e poder de 0,95. O mínimo é de 191 respostas, com poder de 95,05 %; a meta operacional é de 200 questionários válidos.
2. **Calculada no navegador, não gravada**: [`estatistica.js`](../../assets/js/estatistica.js) traz o quantil da F central, a F não central (mistura de Poisson de funções beta incompletas) e a busca do menor tamanho de amostra; [`config.js`](../../assets/js/config.js) guarda só os parâmetros (`amostra`). Os testes conferem os valores com a SciPy (`scipy.stats.ncf` e `scipy.stats.f`).
3. **Dois marcos na coleta**: abaixo do mínimo calculado, o painel pede leitura como tendência; o progresso é medido em relação à meta, que é o maior valor entre o mínimo e a meta operacional.
4. **População só descritiva**: o efetivo continua no Método, para descrever o público da pesquisa, mas não entra no cálculo.

## Alternativas consideradas

- **Manter a fórmula de Barbetta (2007)**. Rejeitada: dimensiona a margem de erro de uma proporção, não a detecção do efeito que a pesquisa testa.
- **Gravar 191 e 200 em `config.js`**. Rejeitada: o painel não grava resultados; com o cálculo no navegador, mudar um parâmetro atualiza a meta e todos os textos.
- **Ler como tendência até a meta operacional**. Rejeitada: o poder planejado é alcançado com 191 respostas; a meta operacional é folga sobre esse mínimo.

## Consequências

- A meta passa de 100 para 200 respostas, e o aviso de tendência vale enquanto houver menos de 191 respostas.
- O Método do painel mostra a população-alvo, os parâmetros, o mínimo, o poder obtido, a meta e o poder com o número atual de respostas.
- A suficiência para a modelagem de equações estruturais depende ainda da complexidade do modelo, das propriedades psicométricas dos instrumentos e da magnitude dos parâmetros estruturais (Wolf et al., 2013); o teste F global é uma aproximação para o planejamento.
- Um teste confere se a metodologia e o README trazem o mínimo calculado com os parâmetros de `config.js`, e outro, se a meta operacional não fica abaixo do mínimo.
