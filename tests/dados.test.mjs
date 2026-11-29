// Testes da leitura e interpretação da planilha (assets/js/dados.js).

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';

const require = createRequire(import.meta.url);
const Dados = require('../assets/js/dados.js');
const REF = JSON.parse(readFileSync(new URL('./referencias.json', import.meta.url), 'utf8'));
const COLUNAS = { carimbo: 0, consentimento: 1, primeiroItem: 2, idade: 27, genero: 28, escolaridade: 29, tempo: 30 };

test('CSV: aspas, aspas duplicadas, vírgulas, CRLF, BOM e linhas vazias', () => {
  const texto = '﻿a,b,c\r\n"x, y","diz ""oi""",3\r\n\r\n,,\nfim,,\n';
  assert.deepEqual(Dados.lerCSV(texto), [
    ['a', 'b', 'c'],
    ['x, y', 'diz "oi"', '3'],
    ['fim', '', ''],
  ]);
  assert.deepEqual(Dados.lerCSV(''), []);
});

test('escala Likert: texto com variações de caixa, acento e pontuação', () => {
  assert.equal(Dados.valorLikert('Discordo Totalmente'), 1);
  assert.equal(Dados.valorLikert(' discordo '), 2);
  assert.equal(Dados.valorLikert('Nem Concordo, Nem Discordo'), 3);
  assert.equal(Dados.valorLikert('nem concordo nem discordo'), 3);
  assert.equal(Dados.valorLikert('CONCORDO'), 4);
  assert.equal(Dados.valorLikert('Concordo totalmente'), 5);
  assert.equal(Dados.valorLikert('4 - Concordo'), 4);
  assert.equal(Dados.valorLikert(5), 5);
  assert.equal(Dados.valorLikert(6), null);
  assert.equal(Dados.valorLikert(''), null);
  assert.equal(Dados.valorLikert('talvez'), null);
});

test('consentimento: só o aceite conta', () => {
  assert.equal(Dados.temConsentimento('Li e concordo em participar da pesquisa'), true);
  assert.equal(Dados.temConsentimento('Não concordo em participar da pesquisa'), false);
  assert.equal(Dados.temConsentimento('NAO concordo em participar'), false);
  assert.equal(Dados.temConsentimento(''), false);
});

test('carimbo: formatos do Google Forms e do gviz', () => {
  const d1 = Dados.lerCarimbo('08/06/2026 14:20:05');
  assert.deepEqual(
    [d1.getFullYear(), d1.getMonth(), d1.getDate(), d1.getHours(), d1.getMinutes()],
    [2026, 5, 8, 14, 20],
  );
  const d2 = Dados.lerCarimbo('Date(2026,5,8,14,20,0)');
  assert.equal(d2.getMonth(), 5, 'mês do gviz começa em 0');
  const d3 = Dados.lerCarimbo('08/06/2026');
  assert.equal(d3.getDate(), 8, 'só a data (planilha pública sem hora)');
  assert.equal(Dados.lerCarimbo('2026-06-08T09:30').getHours(), 9);
  assert.equal(Dados.lerCarimbo('31/02/2026'), null, 'data inexistente');
  assert.equal(Dados.lerCarimbo(''), null);
});

test('gênero e escolaridade são agregados (texto livre não é exibido)', () => {
  assert.equal(Dados.normalizarGenero('Feminino'), 'Feminino');
  assert.equal(Dados.normalizarGenero('Prefiro não informar'), 'Prefiro não informar');
  assert.equal(Dados.normalizarGenero('Outro: não binário'), 'Outro');
  assert.equal(Dados.normalizarGenero(''), null);
  assert.equal(Dados.normalizarEscolaridade('Ensino médio completo'), 'Até o ensino médio');
  assert.equal(Dados.normalizarEscolaridade('Ensino fundamental incompleto'), 'Até o ensino médio');
  assert.equal(Dados.normalizarEscolaridade('Ensino superior (graduação) incompleto'), 'Ensino superior');
  assert.equal(
    Dados.normalizarEscolaridade('Pós-graduação (especialização, mestrado ou doutorado) completo'),
    'Pós-graduação',
  );
  assert.equal(Dados.normalizarEscolaridade('Mestrado'), 'Pós-graduação');
  assert.equal(Dados.normalizarEscolaridade('Outro curso'), 'Outra');
});

test('categorias: ordem conhecida primeiro, depois pelo número do texto', () => {
  const ordem = Dados.ORDEM.tempo;
  assert.deepEqual(
    Dados.ordenarCategorias(['Mais de 5 anos', 'Até 6 meses', 'De 11 a 20 anos', 'De 6 a 10 anos'], ordem),
    ['Até 6 meses', 'Mais de 5 anos', 'De 6 a 10 anos', 'De 11 a 20 anos'],
  );
});

test('consulta gviz pede só as colunas usadas (A até AE), nunca o e-mail (AF)', () => {
  assert.equal(Dados.letraColuna(0), 'A');
  assert.equal(Dados.letraColuna(25), 'Z');
  assert.equal(Dados.letraColuna(26), 'AA');
  assert.equal(Dados.letraColuna(31), 'AF');
  const q = Dados.consultaColunas(COLUNAS);
  assert.ok(q.startsWith('select A,B,C'));
  assert.ok(q.endsWith(',AE'));
  assert.ok(!q.includes('AF'));
});

test('tabela do gviz: prefere Date(...) para datas e o valor formatado para o resto', () => {
  const linhas = Dados.tabelaGvizParaLinhas({
    cols: [{ label: 'Carimbo' }, { label: 'Item' }],
    rows: [
      {
        c: [
          { v: 'Date(2026,5,8,14,20,0)', f: '6/8/2026 14:20:00' },
          { v: 'Concordo', f: null },
        ],
      },
      { c: [null, { v: 4, f: '4' }] },
    ],
  });
  assert.deepEqual(linhas, [
    ['Carimbo', 'Item'],
    ['Date(2026,5,8,14,20,0)', 'Concordo'],
    ['', '4'],
  ]);
});

test('interpretação do arquivo de demonstração confere com a referência', () => {
  const linhas = Dados.lerCSV(readFileSync(new URL('../dados/demonstracao.csv', import.meta.url), 'utf8'));
  const r = Dados.interpretar(linhas, COLUNAS);
  assert.deepEqual(r.funil, REF.funil);
  assert.equal(r.respostas.length, REF.meta.n);
  assert.deepEqual(r.avisos, []);
  assert.ok(r.respostas.every((x) => x.carimbo instanceof Date));
});

test('aviso quando a planilha tem menos colunas que o esperado', () => {
  const r = Dados.interpretar([['A', 'B', 'C']], COLUNAS);
  assert.equal(r.avisos.length, 1);
});

test('assinatura muda quando os dados mudam', () => {
  assert.equal(Dados.assinatura([['a']]), Dados.assinatura([['a']]));
  assert.notEqual(Dados.assinatura([['a']]), Dados.assinatura([['b']]));
});

test('abas do script de publicação: "coleta" e "evolucao"', () => {
  const coleta = Dados.interpretarColeta([
    ['Dia', 'Novas respostas válidas', 'Total acumulado'],
    ['05/11/2026', '3', '3'],
    ['06/11/2026', '2', '5'],
    ['', '', ''],
  ]);
  assert.deepEqual(coleta, [
    { dia: '2026-11-05', novas: 3, total: 3 },
    { dia: '2026-11-06', novas: 2, total: 5 },
  ]);
  assert.equal(Dados.interpretarColeta([['Carimbo de data/hora', 'x']]), null, 'aba com outro formato');
  const evo = Dados.interpretarEvolucao(
    [
      ['Respostas acumuladas', 'TDE', 'REL', 'CDT', 'ACD', 'EIO'],
      ['5', '3.2', '3,4', '2.9', '2.5', '4'],
      ['10', '3.25', '3.5', '3', '2.6', '4.1'],
    ],
    ['TDE', 'REL', 'CDT', 'ACD', 'EIO'],
  );
  assert.deepEqual(evo.pontos, [5, 10]);
  assert.equal(evo.passo, 5);
  assert.deepEqual(evo.medias.REL, [3.4, 3.5], 'aceita ponto ou vírgula decimal');
  assert.equal(Dados.interpretarEvolucao([['Respostas acumuladas', 'TDE']], ['TDE', 'REL']), null, 'falta tema');
});
