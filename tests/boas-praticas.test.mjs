// Conformidade com os guias de boas práticas do gov.br DS (v3.7 "Guias e Boas Práticas",
// ferramental da v4) e com as adaptações da PMDF. Ver docs/boas-praticas.md.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { parse } from 'acorn';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ler = (rel) => readFileSync(path.join(RAIZ, rel), 'utf8');
const html = ler('index.html');

function arquivos(pasta, extensao) {
  const saida = [];
  for (const nome of readdirSync(path.join(RAIZ, pasta))) {
    const rel = path.join(pasta, nome);
    if (statSync(path.join(RAIZ, rel)).isDirectory()) saida.push(...arquivos(rel, extensao));
    else if (rel.endsWith(extensao)) saida.push(rel);
  }
  return saida;
}

const SCSS = arquivos('assets/scss', '.scss');
const JS_NAVEGADOR = arquivos('assets/js', '.js');
const css = ler('assets/css/painel.css');

test('HTML: esqueleto do documento conforme "Boas práticas de HTML"', () => {
  assert.ok(html.startsWith('<!doctype html>\n'), 'doctype HTML5 em minúsculas');
  assert.match(html, /<html lang="pt-BR"/, 'idioma principal');
  assert.match(html, /<meta charset="UTF-8" \/>/, 'codificação UTF-8');
  assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1\.0" \/>/, 'viewport');
  assert.match(html, /<meta http-equiv="X-UA-Compatible" content="ie=edge" \/>/, 'modo de compatibilidade');
  assert.match(html, /<title>[^<]+<\/title>/, 'título');
});

test('HTML: estilos e scripts em arquivos próprios, sem atributo type', () => {
  assert.doesNotMatch(html, /<style[\s>]/, 'sem bloco <style>');
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    assert.match(m[1], /\ssrc="/, `script com arquivo próprio: ${m[0].slice(0, 60)}`);
    assert.doesNotMatch(m[1], /\stype=/, 'script sem type');
    assert.equal(m[2].trim(), '', 'script sem código embutido');
  }
  for (const m of html.matchAll(/<link rel="stylesheet"[^>]*>/g)) assert.doesNotMatch(m[0], /\stype=/, m[0]);
  assert.doesNotMatch(html, /\sstyle="/, 'sem estilo embutido em atributo');
  assert.doesNotMatch(html, /\son[a-z]+="/, 'sem manipulador de evento embutido');
});

test('HTML: meta-descrição com até 155 caracteres (Manual de Diretrizes, tagueamento)', () => {
  const m = html.match(/<meta\s+name="description"\s+content="([^"]+)"/);
  assert.ok(m, 'meta-descrição presente');
  assert.ok(m[1].length <= 155, `${m[1].length} caracteres`);
});

test('HTML: atalhos de teclado do eMAG (1 conteúdo, 2 menu, 4 rodapé) apontam para destinos existentes', () => {
  const atalhos = [...html.matchAll(/<a class="painel-atalhos-item" href="#([^"]+)" accesskey="(\d)">/g)];
  assert.deepEqual(
    atalhos.map((a) => a[2]),
    ['1', '2', '4'],
  );
  for (const [, alvo] of atalhos) assert.match(html, new RegExp(`id="${alvo}"[^>]*tabindex="-1"`), `#${alvo} focável`);
});

test('HTML: ações (data-acao) só em <button> ou <a> (Construção de Componentes)', () => {
  const comAcao = [...html.matchAll(/<(\w+)\b[^>]*\sdata-acao="/g)].map((m) => m[1]);
  assert.ok(comAcao.length >= 3);
  for (const tag of comAcao) assert.ok(['button', 'a'].includes(tag), tag);
});

test('classes: prefixo do produto, kebab-case e variações por classe (sem BEM)', () => {
  const classes = new Set();
  for (const m of html.matchAll(/class="([^"]+)"/g)) for (const c of m[1].split(/\s+/)) classes.add(c);
  for (const c of classes) {
    assert.match(c, /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/, `kebab-case: ${c}`);
    assert.doesNotMatch(c, /^(br|pmdf)-/, `prefixos br- e pmdf- são dos design systems: ${c}`);
  }
  for (const f of JS_NAVEGADOR) assert.doesNotMatch(ler(f), /['"`][a-z-]+(__|--)[a-z]/, `sem classe BEM em ${f}`);
});

test('classes: toda classe painel-* usada no HTML e no JavaScript existe no CSS compilado', () => {
  const usadas = new Set();
  for (const m of html.matchAll(/class="([^"]+)"/g)) for (const c of m[1].split(/\s+/)) usadas.add(c);
  for (const f of JS_NAVEGADOR) for (const m of ler(f).matchAll(/painel-[a-z0-9-]*[a-z0-9]/g)) usadas.add(m[0]);
  // ganchos de script, nomes de evento e nome de componente sem classe própria (o botão de pausa usa painel-botao)
  // e contêiner das tabelas, que vira moldura de rolagem (painel-rolagem) quando recebe a tabela
  const ganchos = new Set([
    'painel-status-texto',
    'painel-filtrar',
    'painel-atualizar',
    'painel-atualizacao-automatica',
    'painel-preferencia',
    'painel-tabela-rolagem',
  ]);
  for (const c of usadas) {
    if (!c.startsWith('painel-') || ganchos.has(c)) continue;
    assert.ok(new RegExp(`\\.${c}(?![a-z0-9-])`).test(css), `classe sem regra no CSS: ${c}`);
  }
});

test('Sass: cores literais só na cromia da PMDF e no tema (Construa pensando em temas)', () => {
  const permitidos = new Set(['assets/scss/configuracoes/_marca.scss', 'assets/scss/tema/_tema-pmdf.scss']);
  for (const f of SCSS) {
    if (permitidos.has(f)) continue;
    const fonte = ler(f).replace(/\/\/.*$/gm, '');
    assert.deepEqual(fonte.match(/#[0-9a-fA-F]{3,8}\b|rgba?\(/g) || [], [], `use tokens --pmdf-* ou --br-* em ${f}`);
  }
});

test('Sass: arquivo principal só carrega módulos (Organize seus arquivos)', () => {
  const principal = ler('assets/scss/painel.scss')
    .replace(/\/\/.*$/gm, '')
    .trim();
  for (const linha of principal.split('\n').filter((l) => l.trim()))
    assert.match(linha.trim(), /^@use "[a-z-]+";$/, linha);
});

test('Sass: media queries mobile first, só com min-width (Boas práticas de CSS)', () => {
  assert.doesNotMatch(css, /@media[^{]*max-width/, 'sem media query max-width no CSS compilado');
  for (const f of SCSS) assert.doesNotMatch(ler(f), /@media[^{]*max-width/, f);
});

test('Sass: pontos de quebra iguais aos tokens --br-grid-breakpoint-* do gov.br DS v4', () => {
  const tokens = ler('assets/vendor/govbr-ds-tokens-4.0.0-next.39/govbr-ds-tokens.css');
  const valor = (nome) => tokens.match(new RegExp(`--br-grid-breakpoint-${nome}:\\s*([0-9]+px)`))[1];
  const sass = ler('assets/scss/configuracoes/_variaveis.scss');
  const mapa = Object.fromEntries([...sass.matchAll(/"(sm|md|lg|xl)":\s*([0-9]+px)/g)].map((m) => [m[1], m[2]]));
  assert.deepEqual(mapa, {
    sm: valor('small-extra'),
    md: valor('medium-default'),
    lg: valor('large-default'),
    xl: valor('large-extra'),
  });
});

test('Sass: cada componente tem _mixins.scss e o arquivo do componente (Codificação Sass)', () => {
  for (const camada of ['atomos', 'moleculas', 'organismos', 'templates']) {
    for (const nome of readdirSync(path.join(RAIZ, 'assets/scss', camada))) {
      const pasta = path.join('assets/scss', camada, nome);
      if (!statSync(path.join(RAIZ, pasta)).isDirectory()) continue;
      const itens = readdirSync(path.join(RAIZ, pasta));
      assert.ok(itens.includes('_mixins.scss'), `${pasta}/_mixins.scss`);
      assert.ok(itens.includes(`_${nome}.scss`), `${pasta}/_${nome}.scss`);
      assert.match(
        ler(path.join(pasta, '_mixins.scss')),
        /^\/\/\/ /m,
        `${pasta}: mixins documentados com SassDoc (///)`,
      );
    }
  }
});

test('JavaScript do navegador: sintaxe até ES2017 (ES6 do guia v3 + vírgulas finais do formatador v4)', () => {
  for (const f of [...JS_NAVEGADOR, 'ferramentas/apps-script/publicar-planilha-publica.gs']) {
    assert.doesNotThrow(() => parse(ler(f), { ecmaVersion: 2017, sourceType: 'script' }), f);
  }
});

test('JavaScript: componentes no modelo do gov.br DS (constructor(name, component))', () => {
  const fonte = ler('assets/js/componentes.js');
  const classes = [...fonte.matchAll(/class (Painel\w+) \{/g)].map((m) => m[1]);
  assert.deepEqual(classes, [
    'PainelStatus',
    'PainelMenuSecoes',
    'PainelAtualizacaoAutomatica',
    'PainelFiltros',
    'PainelPreferencia',
    'PainelRolagem',
    'PainelDica',
  ]);
  assert.equal((fonte.match(/constructor\(name, component\) \{/g) || []).length, classes.length);
  assert.ok((fonte.match(/_setBehavior\(\) \{/g) || []).length >= 2, '_setBehavior nos componentes com comportamento');
});
