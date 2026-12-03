// Testes da publicação anonimizada (ferramentas/apps-script/publicar-planilha-publica.gs).
// As funções puras do script rodam aqui em Node; só as que tocam o Google
// Sheets (publicarPlanilhaPublica, escreverAba, lerEstado, gravarEstado) ficam de fora.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import vm from 'node:vm';
import { CABECALHO_FORMULARIO_PMDF } from './cabecalho-formulario-pmdf.mjs';

const require = createRequire(import.meta.url);
const Dados = require('../assets/js/dados.js');
const Analise = require('../assets/js/analise.js');
const Inst = require('../assets/js/instrumento.js');
const codigo = readFileSync(
  new URL('../ferramentas/apps-script/publicar-planilha-publica.gs', import.meta.url),
  'utf8',
);
const caixa = { module: { exports: {} }, console };
vm.createContext(caixa);
vm.runInContext(codigo, caixa, { filename: 'publicar-planilha-publica.gs' });
const S = caixa.module.exports;

const COLUNAS = { carimbo: 0, consentimento: 1, primeiroItem: 2, idade: 27, genero: 28, escolaridade: 29, tempo: 30 };
const linhasCSV = Dados.lerCSV(readFileSync(new URL('../dados/demonstracao.csv', import.meta.url), 'utf8'));
const cabecalho = linhasCSV[0];
// Simula a planilha privada: carimbo como Date e uma coluna AF de e-mail.
const privadas = linhasCSV
  .slice(1)
  .map((l, i) => l.concat([`pessoa${i}@exemplo.gov.br`]))
  .map((l) => {
    l[0] = S.lerData(l[0]);
    return l;
  });
const CFG = Object.assign({}, S.CONFIG, { MINIMO_INICIAL: 20, LOTE: 5, K: 5 });
const resultado = S.montarPlanilhaPublica(privadas, {}, 'sal-de-teste', CFG);

test('consentimento usa o mesmo critério do painel', () => {
  for (const v of [
    'Li e concordo em participar da pesquisa',
    'Não concordo em participar da pesquisa',
    'NAO concordo em participar',
    '',
    null,
  ]) {
    assert.equal(S.temConsentimento(v), Dados.temConsentimento(v), String(v));
  }
});

test('texto livre nunca é publicado', () => {
  assert.equal(S.categoriaGenero('Outro: não binário'), 'Outro');
  assert.equal(S.categoriaEscolaridade('Mestrado em Direito pela UnB'), 'Pós-graduação');
  assert.equal(S.categoriaConhecida('De 25 a 34 anos', S.OPCOES.idade, 'Outra'), 'De 25 a 34 anos');
  assert.equal(S.categoriaConhecida('tenho 29 anos', S.OPCOES.idade, 'Outra'), 'Outra');
  assert.equal(S.notaLikert('Concordo Totalmente'), 5);
  assert.equal(S.notaLikert('4 - Concordo'), 4);
  assert.equal(S.notaLikert('meu nome é Fulano'), null);
  for (const t of ['Discordo Totalmente', ' discordo ', 'Nem Concordo, Nem Discordo', 'CONCORDO', 7, 'talvez']) {
    assert.equal(S.notaLikert(t), Dados.valorLikert(t), String(t));
  }
});

test('lotes e pontos de controle seguem as mesmas regras do painel', () => {
  const v = Array.from({ length: 23 }, (_, i) => i);
  assert.equal(S.selecionarLotes(v.slice(0, 19), 5, 20).length, 0, 'nada antes do mínimo inicial');
  assert.equal(S.selecionarLotes(v, 5, 20).length, 20, 'só lotes completos');
  for (const [n, k] of [
    [70, 5],
    [12, 5],
    [4, 5],
    [387, 10],
  ]) {
    assert.deepEqual(Array.from(S.pontosDeControle(n, k)), Analise.pontosDeControle(n, k));
  }
});

test('aba "respostas": 31 colunas, sem e-mail, sem data e sem dados de quem não consentiu', () => {
  const todas = resultado.respostas;
  assert.ok(
    todas.every((l) => l.length === 31),
    'colunas A até AE',
  );
  assert.ok(!todas.some((l) => l.some((v) => String(v).includes('@'))), 'nenhum e-mail');
  assert.ok(
    todas.every((l) => l[0] === ''),
    'nenhuma data na linha',
  );
  const sem = todas.filter((l) => !S.temConsentimento(l[1]));
  assert.equal(sem.length, resultado.resumo.semConsentimento);
  assert.ok(
    sem.every((l) => l.every((v, i) => i === 1 || v === '')),
    'só a coluna de consentimento',
  );
  assert.equal(resultado.resumo.publicadas % CFG.LOTE, 0);
  assert.equal(resultado.resumo.publicadas + resultado.resumo.aguardando, resultado.resumo.validas);
});

test('k-anonimato: toda combinação de perfil publicada tem ao menos k pessoas', () => {
  const publicadas = resultado.respostas.filter((l) => S.temConsentimento(l[1]));
  const tamanhos = {};
  publicadas.forEach((l) => {
    const chave = [l[27], l[28], l[29], l[30]].join('|');
    if (chave !== '|||') tamanhos[chave] = (tamanhos[chave] || 0) + 1;
  });
  for (const [c, n] of Object.entries(tamanhos)) assert.ok(n >= CFG.K, `${c}: ${n}`);
  assert.ok(resultado.resumo.menorClasse >= CFG.K);
});

test('monotonicidade: com mais respostas, campo apagado continua apagado', () => {
  const parcial = S.montarPlanilhaPublica(privadas.slice(0, 40), {}, 'sal-de-teste', CFG);
  const depois = S.montarPlanilhaPublica(privadas, parcial.estado, 'sal-de-teste', CFG);
  for (const [id, mascara] of Object.entries(parcial.estado)) assert.equal(depois.estado[id] & mascara, mascara, id);
});

test('o painel lê a planilha publicada e calcula sobre as mesmas respostas', () => {
  const r = Dados.interpretar([cabecalho.slice(0, 31)].concat(resultado.respostas), COLUNAS);
  assert.deepEqual(r.avisos, []);
  assert.equal(r.respostas.length, resultado.resumo.publicadas);
  assert.equal(r.funil.linhas, resultado.resumo.publicadas + resultado.resumo.semConsentimento);
});

test('abas "coleta" e "evolucao" conferem com o cálculo do painel', () => {
  const ultima = resultado.coleta[resultado.coleta.length - 1];
  assert.equal(ultima[2], resultado.resumo.publicadas, 'total acumulado = respostas liberadas');
  assert.ok(resultado.coleta.every((l) => /^\d{2}\/\d{2}\/\d{4}$/.test(l[0])));
  // Médias finais da evolução = médias calculadas pelo painel sobre a aba "respostas"
  const r = Dados.interpretar([cabecalho.slice(0, 31)].concat(resultado.respostas), COLUNAS);
  const ctx = Analise.analisar(r.respostas, {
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
  });
  const final = resultado.evolucao[resultado.evolucao.length - 1];
  assert.equal(final[0], resultado.resumo.publicadas);
  Array.from(resultado.cabecalhoEvolucao)
    .slice(1)
    .forEach((tema, i) => {
      assert.ok(Math.abs(final[i + 1] - ctx.dimensoes[tema].media) < 1e-12, tema);
    });
});

// ---- Leitura pelo título das perguntas (formulário aplicado na PMDF, 35 colunas) ----------

test('localiza as colunas pelo título e nunca lê e-mail, UPM, posto ou natureza da atividade', () => {
  const ordem = Array.from(S.localizarColunas(CABECALHO_FORMULARIO_PMDF));
  const esperado = [0, 1].concat(
    Array.from({ length: 25 }, (_, i) => i + 2),
    [27, 28, 29, 33],
  );
  assert.deepEqual(ordem, esperado, 'carimbo, consentimento, 25 itens, idade, gênero, escolaridade e tempo (AH)');
  for (const proibida of [30, 31, 32, 34]) assert.ok(!ordem.includes(proibida), CABECALHO_FORMULARIO_PMDF[proibida]);
  assert.deepEqual(
    Array.from(S.blocosContiguos(ordem), (b) => Array.from(b)),
    [
      [0, 30],
      [33, 1],
    ],
  );
});

test('formulário diferente do esperado: o script para com mensagem clara', () => {
  const semTempo = CABECALHO_FORMULARIO_PMDF.filter((_, i) => i !== 33);
  assert.throws(() => S.localizarColunas(semTempo), /Pergunta "tempo"/);
  const semItem = CABECALHO_FORMULARIO_PMDF.filter((_, i) => i !== 5);
  assert.throws(() => S.localizarColunas(semItem), /itens do formulário não batem/);
  const emailNoLugar = CABECALHO_FORMULARIO_PMDF.slice();
  emailNoLugar[33] = 'Há quanto tempo você atua? Informe seu e-mail';
  assert.throws(() => S.localizarColunas(emailNoLugar), /nunca pode ser lida/);
});

test('linhas montadas da leitura em blocos = linhas na ordem da planilha pública', () => {
  // Simula a planilha do formulário: as linhas de demonstração (31 colunas na ordem pública)
  // espalhadas nas 35 colunas do formulário, com natureza, UPM, posto e e-mail fictícios
  const formulario = privadas.map((l, i) => {
    const linha = l.slice(0, 30).concat(['Operacional', `UPM ${i}`, 'Soldado', l[30], `pessoa${i}@exemplo.gov.br`]);
    return linha;
  });
  const ordem = S.localizarColunas(CABECALHO_FORMULARIO_PMDF);
  const blocos = S.blocosContiguos(ordem);
  const valores = blocos.map(([inicio, quantidade]) => formulario.map((l) => l.slice(inicio, inicio + quantidade)));
  const linhas = S.linhasNaOrdemPublica(ordem, blocos, valores);
  // Array.from: as listas criadas dentro do vm têm outro protótipo
  assert.deepEqual(
    Array.from(linhas, (l) => Array.from(l, String)),
    privadas.map((l) => l.slice(0, 31).map(String)),
  );
  const publicada = S.montarPlanilhaPublica(linhas, {}, 'sal-de-teste', CFG);
  assert.deepEqual(publicada.respostas, resultado.respostas, 'mesma planilha pública');
  const texto = JSON.stringify(publicada);
  assert.doesNotMatch(texto, /@exemplo|UPM \d|Soldado|Operacional/, 'nada das colunas não lidas');
});
