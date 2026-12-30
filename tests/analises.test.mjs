// Análises da dissertação (analises/): arquivos da pasta, tabelas de referência citadas no
// README e conferência, com as funções do painel, das contas que o roteiro em R e o painel
// fazem. Os parâmetros são os fixados no roteiro (README da pasta), não os de config.js: as
// tabelas são do recorte de 2/12/2026 e não mudam se a configuração do painel mudar.

import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';

const require = createRequire(import.meta.url);
const Est = require('../assets/js/estatistica.js');
const Analise = require('../assets/js/analise.js');

const PASTA = new URL('../analises/', import.meta.url);
const TABELAS = new URL('resultados-referencia/', PASTA);

/** Análise de poder e regras de leitura fixadas no roteiro em R. */
const PODER = { preditores: 4, f2: 0.1, alfa: 0.05, poder: 0.95 };
const LIMIARES = { meta: 3.5, atencao: 2.5, correlacaoForte: 0.5 };

const perto = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: esperado ${b}, obtido ${a}`);

/** Campos de uma linha CSV gravada pelo R (textos entre aspas, sem aspas internas). */
function campos(linha) {
  const saida = [];
  let atual = '';
  let aspas = false;
  for (const c of linha) {
    if (c === '"') aspas = !aspas;
    else if (c === ',' && !aspas) {
      saida.push(atual);
      atual = '';
    } else atual += c;
  }
  saida.push(atual);
  return saida;
}

function valor(texto) {
  if (texto === '' || texto === 'NA') return null;
  const n = Number(texto);
  return Number.isNaN(n) ? texto : n;
}

/** Tabela de resultados-referencia/ como lista de objetos, um por linha. */
function tabela(nome) {
  const [cabecalho, ...linhas] = readFileSync(new URL(nome, TABELAS), 'utf8').trim().split(/\r?\n/);
  const nomes = campos(cabecalho);
  return linhas.map((linha) => {
    const v = campos(linha);
    return Object.fromEntries(nomes.map((n, i) => [n, valor(v[i])]));
  });
}

/** Tabela de duas colunas (medida e valor) como objeto. */
function medidas(nome) {
  return Object.fromEntries(tabela(nome).map((l) => [l.medida, l.valor]));
}

test('pasta de análises: roteiro, README, memória de cálculo e as tabelas que o README cita', () => {
  for (const f of ['README.md', 'MEMORIA-DE-CALCULO.md', 'analises_dissertacao.R'])
    assert.ok(existsSync(new URL(f, PASTA)), f);
  const readme = readFileSync(new URL('README.md', PASTA), 'utf8');
  const entradas = new Set(['respostas.csv', 'evolucao.csv']);
  const citadas = [...new Set([...readme.matchAll(/`([a-z0-9_]+\.csv)`/g)].map((m) => m[1]))]
    .filter((f) => !entradas.has(f))
    .sort();
  const presentes = readdirSync(TABELAS)
    .filter((f) => f.endsWith('.csv'))
    .sort();
  assert.deepEqual(presentes, citadas);
});

test('poder e tamanho mínimo do roteiro em R conferem com o painel (F32 e F33)', () => {
  const p = medidas('poder.csv');
  const { preditores: u, f2, alfa } = PODER;
  const minimo = Est.tamanhoAmostraRegressao(u, f2, alfa, PODER.poder);
  assert.equal(p['n_minimo_f2_0.10_poder_0.95'], minimo.n);
  perto(p.poder_no_minimo, minimo.poder, 1e-9, 'poder no mínimo');
  perto(p.F_critico_no_minimo, Est.quantilF(1 - alfa, u, minimo.n - u - 1), 1e-9, 'F crítico no mínimo');
  perto(p.lambda_no_minimo, f2 * minimo.n, 1e-12, 'λ no mínimo');
  const n = p.n_analisado;
  perto(p['poder_f2_0.10_n_analisado'], Est.poderRegressao(n, u, f2, alfa), 1e-9, 'poder com as respostas analisadas');
  perto(p.F_critico_n_analisado, Est.quantilF(1 - alfa, u, n - u - 1), 1e-9, 'F crítico com as respostas analisadas');
  perto(
    p.poder_f2_observado_n_analisado,
    Est.poderRegressao(n, u, p.f2_observado, alfa),
    1e-9,
    'poder, efeito observado',
  );
});

test('regressão: R² ajustado, F global e valor-p conferem com o R² (F22 e F23)', () => {
  const d = medidas('regressao_diagnosticos.csv');
  const glResiduo = d.n - d.gl1 - 1;
  assert.equal(d.gl2, glResiduo);
  perto(d.R2_ajustado, 1 - ((1 - d.R2) * (d.n - 1)) / glResiduo, 1e-12, 'R² ajustado');
  const F = d.R2 / d.gl1 / ((1 - d.R2) / glResiduo);
  perto(d.F, F, 1e-9, 'F global');
  perto(d.p, Est.sobrevivenciaFNaoCentral(F, d.gl1, glResiduo, 0), 1e-12, 'valor-p do F global');
  perto(medidas('poder.csv').f2_observado, d.R2 / (1 - d.R2), 1e-12, 'f² observado');
});

test('correlações: valor-p e intervalo de Fisher do R conferem com o painel (F19 e F20)', () => {
  for (const c of tabela('correlacoes.csv')) {
    const par = `${c.a} × ${c.b}`;
    perto(Est.pValorPearson(c.r, c.n) / c.p, 1, 1e-8, `${par}, razão entre os valores-p`);
    const ic = Est.intervaloFisher(c.r, c.n);
    perto(ic.inferior, c.l, 1e-12, `${par}, limite inferior`);
    perto(ic.superior, c.u, 1e-12, `${par}, limite superior`);
  }
});

test('faixas de leitura e matriz de prioridade do R seguem as regras do painel', () => {
  const dims = Object.fromEntries(tabela('dimensoes_descritivas.csv').map((l) => [l.dim, l]));
  for (const [k, d] of Object.entries(dims)) assert.equal(d.situacao, Est.classificarNota(d.M, LIMIARES), k);
  const nomes = { agir: 'Agir agora', observar: 'Observar', manter: 'Manter', forte: 'Ponto forte' };
  const correlacoes = tabela('correlacoes.csv');
  for (const p of tabela('prioridades.csv')) {
    const r = correlacoes.find((c) => c.a === p.pratica && c.b === 'EIO').r;
    assert.equal(p.r_identidade, r, `${p.pratica}: correlação com a identidade`);
    assert.equal(p.media, dims[p.pratica].M, `${p.pratica}: média`);
    const quadrante = Est.quadrantePrioridade(p.media, r, LIMIARES);
    assert.equal(p.quadrante, nomes[quadrante], `${p.pratica}: quadrante`);
    const regra = Analise.REGRAS_PLANO[quadrante];
    assert.ok(regra.prioridade.toLowerCase().endsWith(p.prioridade.toLowerCase()), `${p.pratica}: prioridade`);
    assert.equal(p.janela, `Meses ${regra.inicio} a ${regra.fim}`, `${p.pratica}: janela`);
  }
});

test('pós-defesa: separação das amostras e preservação dos resultados históricos', () => {
  const leia = (f) => readFileSync(new URL(f, PASTA), 'utf8');
  const final = leia('RESULTADOS-FINAIS.md');
  const memoria = leia('MEMORIA-FINAL.md');
  const guia = leia('README.md');
  assert.match(final, /255 respostas válidas/);
  assert.match(final, /23 de dezembro de 2026/);
  assert.match(final, /51 lotes/);
  assert.match(guia, /## Recorte histórico/);
  assert.match(guia, /80 respostas públicas válidas/);
  assert.match(guia, /179 respostas/);
  assert.equal(medidas('poder.csv').n_analisado, 80);
  for (const n of [238, 241, 240, 245, 235]) assert.ok(memoria.includes(String(n)));
  for (const i of [7, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21]) {
    assert.match(final, new RegExp(`^## Tabela ${i} —`, 'm'));
  }
  perto(Est.poderRegressao(240, 4, 0.1, 0.05), 0.985, 0.0005, 'poder da regressão principal');
  assert.equal(Est.tamanhoAmostraRegressao(4, 0.1, 0.05, 0.95).n, 191);
});

test('Tabela 20: prioridades recalculadas com as médias e correlações da conferência', () => {
  const csv = (nome) =>
    readFileSync(new URL(`conferencia/resultados/${nome}.csv`, PASTA), 'utf8')
      .trim()
      .split(/\r?\n/)
      .slice(1)
      .map(campos);
  const medias = new Map(csv('dimensoes').map(([codigo, , m]) => [codigo, Number(m)]));
  const pares = csv('correlacoes').filter(([, b]) => b === 'EIO');
  assert.equal(pares.length, 4);
  const final = readFileSync(new URL('RESULTADOS-FINAIS.md', PASTA), 'utf8');
  for (const [codigo, , , r] of pares) {
    const m = medias.get(codigo);
    const quadrante = Est.quadrantePrioridade(m, Number(r), LIMIARES);
    const rotulo = codigo === 'TDE' ? 'Manter' : 'Observar';
    assert.equal(quadrante, codigo === 'TDE' ? 'manter' : 'observar');
    const registro = [m.toFixed(2), Number(r).toFixed(3), rotulo].join(' | ').replaceAll('.', ',');
    assert.ok(final.includes(registro), codigo);
  }
});
