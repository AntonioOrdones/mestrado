// Testes da análise completa (assets/js/analise.js) contra a referência Python.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';

const require = createRequire(import.meta.url);
const Dados = require('../assets/js/dados.js');
const Analise = require('../assets/js/analise.js');
const Inst = require('../assets/js/instrumento.js');
const REF = JSON.parse(readFileSync(new URL('./referencias.json', import.meta.url), 'utf8'));

const COLUNAS = { carimbo: 0, consentimento: 1, primeiroItem: 2, idade: 27, genero: 28, escolaridade: 29, tempo: 30 };
const PARAMS = {
  dims: Inst.dimensoes('PMDF', 'a'),
  limiares: {
    meta: 3.5,
    atencao: 2.5,
    neutro: 3,
    concordanciaMeta: 70,
    alfaMinimo: 0.7,
    correlacaoForte: 0.5,
    significancia: 0.05,
  },
  privacidade: { minimoGrupo: 5, minimoIndividual: 10 },
  amostra: { preditores: 4, tamanhoEfeito: 0.1, alfa: 0.05, poder: 0.95, metaOperacional: 200 },
};
const perto = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: esperado ${b}, obtido ${a}`);

const linhas = Dados.lerCSV(readFileSync(new URL('../dados/demonstracao.csv', import.meta.url), 'utf8'));
const respostas = Dados.interpretar(linhas, COLUNAS).respostas;
const ctx = Analise.analisar(respostas, PARAMS);

test('médias, desvios, n e distribuição por tema conferem com NumPy', () => {
  for (const [k, ref] of Object.entries(REF.dimensoes)) {
    const d = ctx.dimensoes[k];
    assert.equal(d.n, ref.n, `${k} n`);
    perto(d.media, ref.media, 1e-12, `${k} média`);
    perto(d.desvio, ref.desvio, 1e-12, `${k} desvio`);
    for (const nota of ['1', '2', '3', '4', '5'])
      assert.equal(d.distribuicao[nota], ref.distribuicao[nota], `${k} nota ${nota}`);
    perto(d.concordancia.concordam, ref.concordancia.concordam, 1e-9, `${k} concordam`);
    perto(d.concordancia.discordam, ref.concordancia.discordam, 1e-9, `${k} discordam`);
  }
});

test('box plot (quantil tipo 7 e hastes de Tukey) confere com NumPy', () => {
  for (const [k, ref] of Object.entries(REF.dimensoes)) {
    const b = ctx.dimensoes[k].boxplot;
    perto(b.q1, ref.boxplot.q1, 1e-12, `${k} Q1`);
    perto(b.mediana, ref.boxplot.mediana, 1e-12, `${k} mediana`);
    perto(b.q3, ref.boxplot.q3, 1e-12, `${k} Q3`);
    perto(b.hasteInferior, ref.boxplot.hasteInferior, 1e-12, `${k} haste inferior`);
    perto(b.hasteSuperior, ref.boxplot.hasteSuperior, 1e-12, `${k} haste superior`);
    assert.equal(b.discrepantes.length, ref.boxplot.discrepantes, `${k} discrepantes`);
  }
});

test('α de Cronbach confere com a fórmula em NumPy', () => {
  for (const [k, ref] of Object.entries(REF.dimensoes)) {
    const a = ctx.dimensoes[k].alfa;
    assert.ok(a, `${k} deveria ter α (n ≥ 10)`);
    perto(a.alfa, ref.alfa.alfa, 1e-12, `${k} α`);
    assert.equal(a.n, ref.alfa.n, `${k} n do α`);
  }
});

test('correlações, valores-p (SciPy pearsonr) e IC de Fisher conferem', () => {
  for (const [par, ref] of Object.entries(REF.correlacoes)) {
    const [a, b] = par.split('-');
    const c = ctx.correlacoes[a][b];
    assert.equal(c.n, ref.n, `${par} n`);
    perto(c.r, ref.r, 1e-12, `${par} r`);
    perto(c.p, ref.p, 1e-9, `${par} p`);
    perto(c.ic.inferior, ref.icInferior, 1e-12, `${par} IC inferior`);
    perto(c.ic.superior, ref.icSuperior, 1e-12, `${par} IC superior`);
    assert.equal(ctx.correlacoes[b][a].r, c.r, `${par} simetria`);
  }
});

test('médias por pergunta conferem', () => {
  ctx.itens.forEach((it, i) => {
    const ref = REF.itens[String(i)];
    assert.equal(it.n, ref.n, `${it.codigo} n`);
    perto(it.media, ref.media, 1e-12, `${it.codigo} média`);
  });
});

test('meta de respostas pela análise de poder: mínimo calculado, meta operacional e progresso', () => {
  const a = ctx.amostra;
  const [pesquisa] = REF.tamanhoMinimo;
  assert.equal(a.nMinimo, pesquisa.n, 'mínimo calculado (191)');
  perto(a.poderNoMinimo, pesquisa.poder, 1e-9, 'poder no mínimo');
  assert.equal(a.nMeta, 200, 'meta operacional acima do mínimo');
  perto(a.progresso, ctx.n / 200, 1e-12, 'progresso');
  assert.equal(a.minimoAtingido, false);
  assert.equal(a.atingida, false);
  assert.equal(ctx.n, REF.poderDemonstracao.n);
  perto(a.poderAtual, REF.poderDemonstracao.poder, 1e-9, 'poder com as respostas atuais');
  assert.equal(a.preditoresSaoAsPraticas, true);
  assert.deepEqual(a.efeitoCohen, { relacao: 'abaixo', referencia: 'medio', valor: 0.15 });
});

test('meta: nunca abaixo do mínimo calculado; marcos de mínimo e meta; parâmetros inválidos', () => {
  const pAmostra = PARAMS.amostra;
  const baixa = Analise.planoAmostral(10, Object.assign({}, pAmostra, { metaOperacional: 150 }));
  assert.equal(baixa.nMeta, baixa.nMinimo, 'meta operacional menor que o mínimo vira o mínimo');
  const entre = Analise.planoAmostral(195, pAmostra);
  assert.equal(entre.minimoAtingido, true);
  assert.equal(entre.atingida, false);
  const cheia = Analise.planoAmostral(250, pAmostra);
  assert.equal(cheia.atingida, true);
  assert.equal(cheia.progresso, 1);
  const invalida = Analise.planoAmostral(10, Object.assign({}, pAmostra, { poder: 95 }));
  assert.equal(invalida.nMinimo, null);
  assert.equal(invalida.nMeta, 200, 'sem mínimo, vale a meta operacional');
  assert.equal(invalida.minimoAtingido, false);
  assert.equal(Analise.planoAmostral(0, pAmostra).poderAtual, null, 'sem graus de liberdade');
});

test('destaques e escolhas automáticas são coerentes com as correlações', () => {
  const comR = ctx.comIdentidade.filter((x) => x.r != null);
  const maior = comR.reduce((a, b) => (b.r > a.r ? b : a));
  assert.equal(ctx.maisLigada.codigo, maior.codigo);
  assert.equal(ctx.dispersao.codigo, maior.codigo, 'dispersão mostra a relação mais forte');
  const criticos = Inst.PRATICAS.map((k) => ctx.dimensoes[k]).sort(
    (a, b) => b.criticos - a.criticos || a.media - b.media,
  );
  assert.deepEqual([ctx.sobreposicao.a, ctx.sobreposicao.b], [criticos[0].codigo, criticos[1].codigo]);
  const s = ctx.sobreposicao.contagens;
  assert.equal(s.a + s.b + s.ambos + s.nenhum, s.total);
});

test('plano de ação segue a regra dos quadrantes e termina no monitoramento', () => {
  const ultimo = ctx.plano[ctx.plano.length - 1];
  assert.equal(ultimo.codigo, 'PAINEL');
  ctx.plano.slice(0, -1).forEach((t) => {
    const regra = Analise.REGRAS_PLANO[t.quadrante];
    assert.equal(t.prioridade, regra.prioridade);
    assert.equal(t.inicio, regra.inicio);
    assert.equal(t.fim, regra.fim);
  });
  const ordens = ctx.plano.map((t) => t.ordem);
  assert.deepEqual(
    ordens,
    [...ordens].sort((a, b) => a - b),
  );
});

test('proteção do anonimato: recortes pequenos são suprimidos', () => {
  const pequeno = Analise.analisar(respostas.slice(0, 4), PARAMS);
  assert.equal(pequeno.suprimido, true);
  assert.equal(pequeno.individualPermitido, false);
  const medio = Analise.analisar(respostas.slice(0, 7), PARAMS);
  assert.equal(medio.suprimido, false);
  assert.equal(medio.individualPermitido, false);
  Object.values(medio.dimensoes).forEach((d) => {
    assert.equal(d.alfa, null, 'α só com 10 ou mais respostas completas');
    assert.equal(d.boxplot, null, 'box plot (extremos individuais) só com 10 ou mais');
  });
  assert.equal(medio.sobreposicao, null, 'Venn conta pessoas: só com 10 ou mais');
  assert.equal(medio.dispersao, null, 'pontos individuais: só com 10 ou mais');
  assert.equal(medio.evolucao, null, 'evolução: só com 10 ou mais');
  assert.equal(ctx.individualPermitido, true);
});

test('evolução: acumulado por dia termina no total de respostas com data', () => {
  const ultimo = ctx.acumuladoPorDia[ctx.acumuladoPorDia.length - 1];
  assert.equal(ultimo.total, ctx.n - ctx.semCarimbo);
});

test('evolução em blocos de k: nenhuma diferença entre pontos isola menos de k pessoas', () => {
  const k = PARAMS.privacidade.minimoGrupo;
  const { pontos, medias } = ctx.evolucao;
  assert.equal(pontos[pontos.length - 1], ctx.n, 'último ponto = total');
  assert.ok(pontos[0] >= k && pontos[0] < 2 * k, 'primeiro bloco entre k e 2k − 1');
  for (let i = 1; i < pontos.length; i++) assert.equal(pontos[i] - pontos[i - 1], k);
  for (const serie of Object.values(medias)) assert.equal(serie.length, pontos.length);
  perto(medias.TDE[pontos.length - 1], ctx.dimensoes.TDE.media, 1e-12, 'média acumulada final = média');
  assert.deepEqual(Analise.pontosDeControle(12, 5), [7, 12]);
  assert.deepEqual(Analise.pontosDeControle(4, 5), []);
});

test('rótulos com a sigla da instituição', () => {
  const eio = PARAMS.dims.find((d) => d.codigo === 'EIO');
  assert.equal(eio.itens[0].rotulo, 'Crítica à PMDF é como crítica a mim');
  assert.equal(eio.itens[1].rotulo, 'Interesse no que pensam da PMDF');
  assert.equal(eio.descricao, 'Orgulho, pertencimento e vínculo com a PMDF');
  const masculino = Inst.dimensoes('TCB', 'o').find((d) => d.codigo === 'EIO');
  assert.equal(masculino.itens[5].rotulo, 'Pertencer ao TCB é parte de quem sou');
});

test('recomendações: itens e indicadores da Tabela 25 acompanham os filtros', () => {
  const esperados = {
    TDE: ['TDE5'],
    REL: ['REL1', 'REL2', 'REL4'],
    CDT: ['CDT3', 'CDT4'],
    ACD: ['ACD2', 'ACD3', 'ACD4'],
  };
  for (const recorte of [ctx, Analise.analisar(respostas.slice(0, 45), PARAMS)]) {
    assert.equal(recorte.plano.length, 5);
    for (const tarefa of recorte.plano.slice(0, -1)) {
      const d = recorte.dimensoes[tarefa.codigo];
      const indicadores = Object.fromEntries(tarefa.indicadores.map((i) => [i.nome, i.valor]));
      assert.equal(indicadores.Média, d.media);
      for (const codigo of esperados[tarefa.codigo]) {
        assert.equal(indicadores[codigo], d.itens.find((item) => item.codigo === codigo).media);
      }
      if (['CDT', 'ACD'].includes(tarefa.codigo)) {
        assert.equal(indicadores['Situação crítica'], (100 * d.criticos) / d.n);
      }
    }
    const monitoramento = recorte.plano.at(-1).indicadores;
    assert.equal(monitoramento.length, 6);
    assert.equal(monitoramento.at(-1).valor, recorte.clima.concordancia);
  }
});

test('recomendações: ocultar recortes pequenos, itens raros e contagens abaixo do limite', () => {
  const fechado = Analise.analisar(respostas.slice(0, 4), PARAMS);
  assert.ok(fechado.plano.every((t) => t.indicadores.length === 0));
  const grupo = structuredClone(respostas.slice(0, 9));
  for (const pessoa of grupo.slice(0, 5)) pessoa.itens.ACD2 = null;
  const parcial = Analise.analisar(grupo, PARAMS);
  const acd = parcial.plano.find((t) => t.codigo === 'ACD');
  assert.ok(acd.indicadores.some((i) => i.nome === 'Média'));
  assert.ok(!acd.indicadores.some((i) => i.nome === 'ACD2' || i.nome === 'Situação crítica'));
});

test('EIO1 mantém a direção dos outros cinco itens da escala adaptada', () => {
  const grupo = structuredClone(respostas.slice(0, 10));
  for (const pessoa of grupo) {
    pessoa.itens.EIO1 = 5;
    for (let i = 2; i <= 6; i++) pessoa.itens[`EIO${i}`] = 2;
  }
  assert.equal(Analise.analisar(grupo, PARAMS).dimensoes.EIO.media, 2.5);
});
