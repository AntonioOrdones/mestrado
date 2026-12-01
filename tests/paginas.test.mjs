// Páginas da documentação (geradas dos arquivos Markdown por ferramentas/gerar-paginas.mjs) e
// partes comuns das páginas auxiliares. Ver docs/adr/0013-paginas-de-documentacao.md.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { gerar, PAGINAS, textoIntegralDaLicenca } from '../ferramentas/gerar-paginas.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ler = (rel) => readFileSync(path.join(RAIZ, rel), 'utf8');

/** Texto visível de um trecho de HTML: sem marcação, com entidades e espaços normalizados. */
const texto = (html) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

test('páginas da documentação em dia com o Markdown e com as partes comuns do painel', async () => {
  assert.deepEqual(await gerar({ verificar: true }), [], 'rode "npm run paginas"');
});

test('rodapé: a prateleira institucional leva às páginas, sem abrir nem baixar arquivos', () => {
  const rodape = ler('index.html').match(/<nav class="painel-rodape-prateleira"[\s\S]*?<\/nav>/)[0];
  for (const { arquivo, rotulo } of PAGINAS) assert.match(rodape, new RegExp(`<a href="${arquivo}">${rotulo}</a>`));
  assert.match(rodape, /<a href="acessibilidade\.html" id="acessibilidade">Acessibilidade<\/a>/);
  assert.doesNotMatch(rodape, /href="(docs\/[^"]*|LICENSE)"/, 'nenhum link para .md ou LICENSE');
});

test('cada página: título próprio, trilha com o rótulo do rodapé, sumário e seções numeradas', () => {
  for (const { arquivo, fonte, rotulo } of PAGINAS) {
    const html = ler(arquivo);
    assert.match(html, new RegExp(`<title>${rotulo} · Painel People Analytics · PMDF</title>`), arquivo);
    assert.match(html, new RegExp(`<li aria-current="page">${rotulo}</li>`), `${arquivo}: trilha`);
    assert.match(html, new RegExp(`gerada por ferramentas/gerar-paginas\\.mjs a partir de ${fonte}`), arquivo);
    const secoes = (ler(fonte).match(/^## /gm) || []).length;
    assert.equal((html.match(/<section\s+class="painel-secao"/g) || []).length, secoes, `${arquivo}: seções`);
    const itens = html.match(/<nav class="painel-documento-sumario"[\s\S]*?<\/nav>/)[0].match(/<li>/g);
    assert.equal(itens.length, secoes, `${arquivo}: sumário`);
    assert.doesNotMatch(html, /\sstyle="/, `${arquivo}: sem estilo embutido (política de segurança)`);
  }
});

test('tabelas: legenda, cabeçalho de coluna e de linha, numa rolagem focável com nome', () => {
  for (const { arquivo } of PAGINAS) {
    const html = ler(arquivo);
    for (const tabela of html.match(/<section\s+class="painel-rolagem-area"[\s\S]*?<\/table>/g) || []) {
      assert.match(tabela, /tabindex="0"/, arquivo);
      assert.match(tabela, /aria-label="[^"]+"/, arquivo);
      assert.match(tabela, /<caption>\s*\S/, arquivo);
      assert.match(tabela, /<th scope="col">/, arquivo);
      assert.match(tabela, /<th scope="row">/, arquivo);
    }
  }
});

test('metodologia: cada fórmula em MathML, as em bloco numa rolagem com nome', () => {
  const fonte = ler('docs/metodologia.md');
  const html = ler('metodologia.html');
  const emBloco = (fonte.match(/^\$\$/gm) || []).length;
  assert.ok(emBloco >= 8, 'fórmulas em bloco no Markdown');
  assert.equal((html.match(/<math display="block"/g) || []).length, emBloco, 'fórmulas em bloco');
  assert.equal((html.match(/role="group"\s+aria-label="Fórmula/g) || []).length, emBloco, 'rolagem com nome');
  assert.doesNotMatch(html, /\$\$|\\frac|\\sum/, 'nenhum TeX sobrando');
});

test('licença: o texto integral do LICENSE, palavra por palavra, em inglês e com as listas do original', () => {
  const licenca = ler('LICENSE');
  const html = ler('licenca.html');
  const trecho = html.match(/<div class="painel-documento-licenca" lang="en">[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/)[0];
  const visivel = texto(trecho);
  for (const linha of licenca.split('\n').filter((l) => l.trim())) {
    const conteudo = linha.trim().replace(/^([a-z]|\d+|[A-Z]|[ivx]+)\.\s+/, '');
    assert.ok(visivel.includes(conteudo.replace(/\s+/g, ' ')), `falta: ${conteudo.slice(0, 60)}`);
  }
  assert.equal((trecho.match(/<h4>/g) || []).length, 8, 'as oito seções');
  for (const tipo of ['a', '1', 'A', 'i']) assert.match(trecho, new RegExp(`<ol type="${tipo}">`), tipo);
  const gerado = textoIntegralDaLicenca(licenca);
  assert.equal((gerado.match(/<ol/g) || []).length, (gerado.match(/<\/ol>/g) || []).length, 'listas fechadas');
  assert.match(html, /creativecommons\.org\/licenses\/by-nc-sa\/4\.0\/legalcode\.pt/, 'tradução em português');
});

test('termos em inglês da documentação marcados com lang="en" (WCAG 3.1.2)', () => {
  const html = ler('metodologia.html') + ler('privacidade-e-etica.html') + ler('uso-de-ia.html');
  for (const termo of ['public', 'listwise', 'survey', 'endpoint', 'cookies', 'script', 'tokens'])
    assert.match(html, new RegExp(`<i lang="en">${termo}</i>`), termo);
  assert.match(html, /<i lang="en"><strong>Box plot<\/strong><\/i\s*>/, 'negrito e itálico');
  assert.match(html, /<span lang="en">Psychometric theory<\/span>/);
  assert.doesNotMatch(html, /<em>/, 'itálico da documentação é termo em inglês, com lang');
});

test('links da documentação: páginas do painel, arquivos do repositório com data-doc e sites externos sinalizados', () => {
  const html = ler('metodologia.html');
  assert.match(html, /<a href="privacidade-e-etica\.html">/, 'documento com página própria');
  assert.match(html, /<a href="assets\/js\/estatistica\.js"\s+data-doc="assets\/js\/estatistica\.js"\s*>/);
  assert.match(html, /<a href="https:\/\/doi\.org\/[^"]+"[\s\S]{0,400}?abre em outro site/, 'link externo sinalizado');
  assert.match(ler('assets/js/pagina.js'), /\(repo\.closest\('li'\) \|\| repo\)\.hidden = false/);
});
