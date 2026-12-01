// Conferência textual do instrumento com os títulos do formulário aplicado.
// Fonte: somente o cabeçalho de 35 colunas, sem quaisquer respostas pessoais.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { CABECALHO_FORMULARIO_PMDF } from './cabecalho-formulario-pmdf.mjs';

const require = createRequire(import.meta.url);
const Instrumento = require('../assets/js/instrumento.js');

test('os 25 itens do instrumento coincidem integralmente com o formulário da PMDF', () => {
  const textosInstrumento = Instrumento.dimensoes('PMDF', 'a').flatMap((d) => d.itens.map((item) => item.texto));
  assert.equal(CABECALHO_FORMULARIO_PMDF.length, 35);
  assert.equal(textosInstrumento.length, 25);
  const textosFormulario = CABECALHO_FORMULARIO_PMDF.slice(2, 27).map((titulo, i) => {
    const trecho = /\[([^\]]+)\]$/.exec(titulo);
    assert.ok(trecho, `item ${i + 1} sem texto delimitado no formulário`);
    return trecho[1];
  });
  assert.deepEqual(textosInstrumento, textosFormulario);
});
