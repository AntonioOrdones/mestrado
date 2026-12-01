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

test('tamanho de amostra de Barbetta (2007) para população finita', () => {
  assert.equal(Est.tamanhoAmostra(10476, 0.05), REF.amostra.N10476_e05);
  assert.equal(Est.tamanhoAmostra(10476, 0.1), REF.amostra.N10476_e10);
  assert.equal(Est.tamanhoAmostra(146, 0.05), REF.amostra.N146_e05);
  assert.equal(Est.tamanhoAmostra(146, 0.1), REF.amostra.N146_e10);
  assert.equal(Est.tamanhoAmostra(146, 0.05), 107, 'valor do cálculo original da TCB');
  assert.equal(Est.tamanhoAmostra(146, 0.1), 60, 'valor do cálculo original da TCB');
  assert.equal(Est.tamanhoAmostra(0, 0.05), null);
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
