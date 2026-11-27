// Formatos pt-BR e integridade do repositório.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const require = createRequire(import.meta.url);
const F = require('../assets/js/formato.js');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ler = (rel) => readFileSync(path.join(RAIZ, rel), 'utf8');

test('números, percentuais e datas no padrão pt-BR', () => {
  assert.equal(F.nota(3.456), '3,46');
  assert.equal(F.inteiro(11300), '11.300');
  assert.equal(F.correlacao(-0.4), '−0,40', 'sinal de menos tipográfico');
  assert.equal(F.numero(-0.001, 2), '0,00', 'zero sem sinal');
  assert.equal(F.percentual(75), '75 %', 'espaço fino antes do %');
  assert.equal(F.valorP(0.0004), '< 0,001');
  assert.equal(F.nota(null), '—');
  assert.equal(F.data(new Date(2027, 4, 8)), '08/05/2027');
  assert.equal(F.hora(new Date(2027, 4, 8, 18, 5)), '18:05');
  assert.equal(F.dataIso('2026-11-27'), '27/11/2026');
  assert.equal(F.plural(1, 'resposta', 'respostas'), '1 resposta');
  assert.equal(F.plural(2, 'resposta', 'respostas'), '2 respostas');
});

test('escape de HTML e itálico para termos em inglês', () => {
  assert.equal(F.escapar('<b>"x"</b>'), '&lt;b&gt;&quot;x&quot;&lt;/b&gt;');
  assert.equal(F.italicoIngles('O feedback é dado'), 'O <i lang="en">feedback</i> é dado');
});

test('index.html: idioma, um único h1 e arquivos locais existentes', () => {
  const html = ler('index.html');
  assert.match(html, /<html lang="pt-BR"/);
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
  const refs = [...html.matchAll(/(?:src|href)="([^"#?][^"]*)"/g)].map((m) => m[1])
    .filter((u) => !/^(https?:|mailto:|tel:)/.test(u));
  assert.ok(refs.length > 10);
  for (const u of refs) assert.ok(existsSync(path.join(RAIZ, u)), `arquivo ausente: ${u}`);
});

test('todo canvas tem papel de imagem e rótulo acessível', () => {
  const html = ler('index.html');
  const canvases = html.match(/<canvas[^>]*>/g) || [];
  assert.ok(canvases.length >= 15);
  for (const c of canvases) {
    assert.match(c, /role="img"/, c);
    assert.match(c, /aria-label="[^"]+"/, c);
  }
});

test('CSS do painel não declara cor literal (cores só nos tokens)', () => {
  const css = ler('assets/css/painel.css').replace(/url\("data:[^)]*\)/g, '');
  const cores = (css.match(/#[0-9a-fA-F]{3,8}\b/g) || []).filter((c) => !['#fff', '#000', '#071d49'].includes(c.toLowerCase()));
  assert.deepEqual(cores, [], 'use tokens --pmdf-* ou --br-*');
});

test('config.js não traz resultados e tem os campos obrigatórios', () => {
  globalThis.window = {};
  new Function('window', ler('assets/js/config.js'))(globalThis.window);
  const cfg = globalThis.window.PAINEL_CONFIG;
  for (const k of ['instituicao', 'planilha', 'colunas', 'populacao', 'amostra', 'limiares', 'privacidade', 'pesquisa']) assert.ok(cfg[k], k);
  assert.ok(cfg.privacidade.minimoGrupo >= 3, 'mínimo de anonimato');
  assert.equal(typeof cfg.populacao.N, 'number');
  assert.doesNotMatch(ler('assets/js/config.js'), /media|alfa\s*:\s*['"]?0,/i, 'nenhum resultado gravado');
});

test('arquivos de governança, documentação e licença presentes', () => {
  for (const f of ['README.md', 'LICENSE', 'CITATION.cff', 'CHANGELOG.md', 'CONTRIBUTING.md', 'SECURITY.md',
    'CODE_OF_CONDUCT.md', 'AVISOS-DE-TERCEIROS.md', 'package.json', '.editorconfig', '.gitignore', '.nojekyll',
    'docs/README.md', 'docs/metodologia.md', 'docs/dicionario-de-dados.md', 'docs/configurar-planilha.md',
    'docs/privacidade-e-etica.md', 'docs/uso-de-ia.md', 'docs/design-system.md', 'docs/acessibilidade.md',
    'docs/marca-e-direitos.md', 'docs/publicar-no-github.md', 'docs/adr/README.md',
    'ferramentas/apps-script/publicar-planilha-publica.gs', 'assets/img/LICENCA-ICONES-LUCIDE.txt',
    '.github/workflows/ci.yml', '.github/workflows/pages.yml']) {
    assert.ok(existsSync(path.join(RAIZ, f)), f);
  }
  assert.match(ler('LICENSE'), /Attribution-NonCommercial-ShareAlike 4\.0 International/);
  assert.match(ler('CITATION.cff'), /version: "3\.0\.0"/);
});

test('versão consistente entre config.js, package.json, CITATION.cff e CHANGELOG', () => {
  globalThis.window = {};
  new Function('window', ler('assets/js/config.js'))(globalThis.window);
  const versao = globalThis.window.PAINEL_CONFIG.versao;
  assert.equal(JSON.parse(ler('package.json')).version, versao);
  assert.match(ler('CITATION.cff'), new RegExp('version: "' + versao.replace(/\./g, '\\.') + '"'));
  assert.match(ler('CHANGELOG.md'), new RegExp('## \\[' + versao.replace(/\./g, '\\.') + '\\]'));
});

test('links relativos da documentação apontam para arquivos existentes', () => {
  const docs = ['README.md', 'CONTRIBUTING.md', 'SECURITY.md', 'AVISOS-DE-TERCEIROS.md',
    ...['README.md', 'metodologia.md', 'dicionario-de-dados.md', 'configurar-planilha.md', 'privacidade-e-etica.md',
      'acessibilidade.md', 'design-system.md', 'marca-e-direitos.md', 'uso-de-ia.md', 'publicar-no-github.md'].map((f) => 'docs/' + f),
    'docs/adr/README.md'];
  for (const doc of docs) {
    const base = path.dirname(path.join(RAIZ, doc));
    for (const m of ler(doc).matchAll(/\]\(([^)#\s]+)(#[^)]*)?\)/g)) {
      const alvo = m[1];
      if (/^(https?:|mailto:)/.test(alvo)) continue;
      assert.ok(existsSync(path.join(base, alvo)), `${doc} → ${alvo}`);
    }
  }
});

test('página: política de segurança de conteúdo e nenhum script externo além do Google', () => {
  const html = ler('index.html');
  assert.match(html, /http-equiv="Content-Security-Policy"/);
  const externos = [...html.matchAll(/<script[^>]+src="(https?:[^"]+)"/g)];
  assert.deepEqual(externos, [], 'scripts só locais');
});
