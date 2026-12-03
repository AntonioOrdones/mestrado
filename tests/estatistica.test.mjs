// Testes das funções estatísticas (assets/js/estatistica.js).
// Valores de referência: tests/referencias.json, gerado com NumPy/SciPy por
// ferramentas/gerar_referencias.py (implementação independente).

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';

const require = createRequire(import.meta.url);
const Est = require('../assets/js/estatistica.js');
const REF = JSON.parse(readFileSync(new URL('./referencias.json', import.meta.url), 'utf8'));

const perto = (a, b, tol = 1e-9, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg || ''} esperado ${b}, obtido ${a}`);

test('média e desvio-padrão ignoram vazios e usam divisor n − 1', () => {
  assert.equal(Est.media([1, 2, 3, null, NaN, undefined]), 2);
  assert.equal(Est.media([]), null);
  perto(Est.desvioPadrao([2, 4, 4, 4, 5, 5, 7, 9]), 2.138089935299395);
  assert.equal(Est.desvioPadrao([3]), null);
});

test('quantil tipo 7 (igual ao R e ao NumPy)', () => {
  const v = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  perto(Est.quantil(v, 0.25), 3.25);
  perto(Est.quantil(v, 0.5), 5.5);
  perto(Est.quantil(v, 0.75), 7.75);
  assert.equal(Est.quantil([], 0.5), null);
});

test('box plot segue o critério de Tukey', () => {
  const b = Est.estatisticasBoxplot([1, 2, 2, 3, 3, 3, 4, 4, 5, 15]);
  perto(b.q1, 2.25);
  perto(b.q3, 4);
  assert.equal(b.hasteSuperior, 5);
  assert.deepEqual(b.discrepantes, [15]);
});

test('Pearson: exclusão par a par e casos degenerados', () => {
  const r = Est.pearson([1, 2, 3, 4, null], [2, 4, 6, 8, 10]);
  perto(r.r, 1);
  assert.equal(r.n, 4);
  assert.equal(Est.pearson([1, 2], [1, 2]), null, 'n < 3');
  assert.equal(Est.pearson([3, 3, 3], [1, 2, 3]), null, 'variância zero');
});

test('valor-p do teste t da correlação confere com o SciPy', () => {
  for (const ref of REF.pValores) {
    perto(Est.pValorPearson(ref.r, ref.n), ref.p, 1e-10, `r=${ref.r}, n=${ref.n}:`);
  }
  assert.equal(Est.pValorPearson(1, 10), 0);
  assert.equal(Est.pValorPearson(0.5, 2), null);
});

test('intervalo de Fisher: simétrico em z e dentro de (−1, 1)', () => {
  const ic = Est.intervaloFisher(0.5, 30);
  const z = Math.atanh(0.5);
  perto(Math.atanh(ic.inferior), z - Est.Z_975 / Math.sqrt(27));
  perto(Math.atanh(ic.superior), z + Est.Z_975 / Math.sqrt(27));
  assert.equal(Est.intervaloFisher(0.5, 3), null);
});

test('α de Cronbach com exclusão listwise', () => {
  // Exemplo com resultado conhecido: itens idênticos → α = 1
  const iguais = [
    [1, 1, 1],
    [2, 2, 2],
    [4, 4, 4],
    [5, 5, 5],
  ];
  perto(Est.alfaCronbach(iguais).alfa, 1);
  const comVazio = [
    [1, 2],
    [2, 3],
    [3, 3],
    [null, 5],
    [4, 5],
  ];
  assert.equal(Est.alfaCronbach(comVazio).n, 4);
  assert.equal(Est.alfaCronbach([[1, 2]]), null);
});

test('quantil da F central confere com scipy.stats.f.ppf', () => {
  for (const c of REF.quantisF) {
    const q = Est.quantilF(c.p, c.gl1, c.gl2);
    perto(q / c.f, 1, 1e-10, `F⁻¹(${c.p}; ${c.gl1}, ${c.gl2})`);
  }
  assert.equal(Est.quantilF(1, 4, 10), null);
  assert.equal(Est.quantilF(0.95, 0, 10), null);
});

test('F não central confere com scipy.stats.ncf.sf, inclusive com λ grande', () => {
  for (const c of REF.sobrevivenciaFNaoCentral) {
    perto(Est.sobrevivenciaFNaoCentral(c.f, c.gl1, c.gl2, c.lambda), c.p, 1e-9, `P(F' > ${c.f}; λ = ${c.lambda})`);
  }
  assert.equal(Est.sobrevivenciaFNaoCentral(0, 4, 10, 5), 1);
  assert.equal(Est.sobrevivenciaFNaoCentral(2, 4, 10, -1), null);
});

test('poder do teste F global da regressão (λ = f²·n) confere com a SciPy', () => {
  for (const c of REF.poder) {
    const rotulo = `n = ${c.n}, u = ${c.preditores}, f² = ${c.f2}, α = ${c.alfa}`;
    perto(Est.poderRegressao(c.n, c.preditores, c.f2, c.alfa), c.poder, 1e-9, rotulo);
  }
  assert.equal(Est.poderRegressao(5, 4, 0.1, 0.05), null, 'n ≤ u + 1 não deixa graus de liberdade');
  assert.equal(Est.poderRegressao(100, 4, 0, 0.05), null);
  assert.equal(Est.poderRegressao(100, 4, 0.1, 1), null);
  assert.equal(Est.poderRegressao(100.5, 4, 0.1, 0.05), null);
});

test('tamanho mínimo: 191 respostas para 4 preditores, f² = 0,10, α = 0,05 e poder de 0,95', () => {
  const [pesquisa] = REF.tamanhoMinimo;
  const r = Est.tamanhoAmostraRegressao(4, 0.1, 0.05, 0.95);
  assert.equal(r.n, pesquisa.n);
  assert.equal(r.n, 191, 'valor do dimensionamento da pesquisa');
  perto(r.poder, pesquisa.poder, 1e-9, 'poder obtido');
  assert.equal(Math.round(r.poder * 10000) / 100, 95.05, 'poder de 95,05 %');
  for (const c of REF.tamanhoMinimo) {
    const t = Est.tamanhoAmostraRegressao(c.preditores, c.f2, c.alfa, c.poderPretendido);
    assert.equal(t.n, c.n, `u = ${c.preditores}, f² = ${c.f2}, α = ${c.alfa}, poder ${c.poderPretendido}`);
    assert.ok(c.poderAnterior < c.poderPretendido && c.poder >= c.poderPretendido, 'n é o menor que basta');
  }
  assert.equal(Est.tamanhoAmostraRegressao(4, 0.1, 0.05, 1), null);
  assert.equal(Est.tamanhoAmostraRegressao(0, 0.1, 0.05, 0.95), null);
});

test('tamanho de efeito situado nas convenções de Cohen (1992)', () => {
  assert.deepEqual(Est.compararEfeitoF2(0.1), { relacao: 'abaixo', referencia: 'medio', valor: 0.15 });
  assert.deepEqual(Est.compararEfeitoF2(0.15), { relacao: 'igual', referencia: 'medio', valor: 0.15 });
  assert.deepEqual(Est.compararEfeitoF2(0.2), { relacao: 'acima', referencia: 'medio', valor: 0.15 });
  assert.deepEqual(Est.compararEfeitoF2(0.01), { relacao: 'abaixo', referencia: 'pequeno', valor: 0.02 });
  assert.deepEqual(Est.compararEfeitoF2(0.5), { relacao: 'acima', referencia: 'grande', valor: 0.35 });
  assert.equal(Est.compararEfeitoF2(null), null);
});

test('faixas de leitura e quadrantes', () => {
  const lim = { meta: 3.5, atencao: 2.5, correlacaoForte: 0.5 };
  assert.equal(Est.classificarNota(3.5, lim), 'meta');
  assert.equal(Est.classificarNota(3.4999, lim), 'atencao');
  assert.equal(Est.classificarNota(2.5, lim), 'atencao');
  assert.equal(Est.classificarNota(2.49, lim), 'critico');
  assert.equal(Est.classificarNota(null, lim), null);
  assert.equal(Est.quadrantePrioridade(3.0, 0.6, lim), 'agir');
  assert.equal(Est.quadrantePrioridade(4.0, 0.6, lim), 'forte');
  assert.equal(Est.quadrantePrioridade(3.0, 0.2, lim), 'observar');
  assert.equal(Est.quadrantePrioridade(4.0, 0.2, lim), 'manter');
});

test('regressão linear de mínimos quadrados', () => {
  const r = Est.regressaoLinear([
    { x: 1, y: 3 },
    { x: 2, y: 5 },
    { x: 3, y: 7 },
  ]);
  perto(r.inclinacao, 2);
  perto(r.intercepto, 1);
});
