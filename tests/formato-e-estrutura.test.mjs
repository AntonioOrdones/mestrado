// Formatos pt-BR e integridade do repositório.

import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const F = require('../assets/js/formato.js');
const Est = require('../assets/js/estatistica.js');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ler = (rel) => readFileSync(path.join(RAIZ, rel), 'utf8');

test('números, percentuais e datas no padrão pt-BR', () => {
  assert.equal(F.nota(3.456), '3,46');
  assert.equal(F.inteiro(11075), '11.075');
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

const PAGINAS = [
  'index.html',
  'acessibilidade.html',
  '404.html',
  'metodologia.html',
  'privacidade-e-etica.html',
  'uso-de-ia.html',
  'licenca.html',
];

test('páginas: idioma, um único h1, título próprio e arquivos locais existentes', () => {
  const titulos = new Set();
  for (const pagina of PAGINAS) {
    const html = ler(pagina);
    assert.match(html, /<html lang="pt-BR" data-theme="light">/, pagina);
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `${pagina}: um h1`);
    titulos.add(html.match(/<title>([^<]+)<\/title>/)[1]);
    const refs = [...html.matchAll(/(?:src|href)="([^"#?][^"]*)"/g)]
      .map((m) => m[1].replace(/[#?].*$/, ''))
      .filter((u) => !/^(https?:|mailto:|tel:)/.test(u));
    assert.ok(refs.length > 10, pagina);
    for (const u of refs) assert.ok(existsSync(path.join(RAIZ, u)), `${pagina}: arquivo ausente: ${u}`);
  }
  assert.equal(titulos.size, PAGINAS.length, 'cada página com o próprio título');
});

/** Bloco de uma página entre um início e um fim (inclusive). */
function bloco(html, inicio, fim) {
  const i = html.indexOf(inicio);
  return i === -1 ? null : html.slice(i, html.indexOf(fim, i) + fim.length);
}

test('páginas: barra institucional com a de acessibilidade, cabeça e rodapé idênticos em todas', () => {
  const [painel, ...auxiliares] = PAGINAS.map(ler);
  const partes = [
    ['barra', '<section class="painel-barra-institucional"', '</section>'],
    ['rodapé', '<footer class="painel-rodape"', '</footer>'],
    ['folhas de estilo e preferências', '<!-- Camada 1', '<script src="assets/js/preferencias.js"></script>'],
  ];
  for (const [nome, inicio, fim] of partes) {
    const referencia = bloco(painel, inicio, fim);
    assert.ok(referencia, `${nome} no painel`);
    for (const [i, html] of auxiliares.entries())
      assert.equal(bloco(html, inicio, fim), referencia, `${nome} em ${PAGINAS[i + 1]}`);
  }
  // Partes só das páginas auxiliares: atalhos (sem o do menu de seções) e cabeçalho com o link
  // para o painel, iguais em todas
  const [modelo] = auxiliares;
  for (const [nome, inicio, fim] of [
    ['atalhos', '<div class="painel-atalhos">', '</div>'],
    ['cabeçalho', '<header class="painel-cabecalho">', '</header>'],
  ]) {
    for (const [i, html] of auxiliares.entries())
      assert.equal(bloco(html, inicio, fim), bloco(modelo, inicio, fim), `${nome} em ${PAGINAS[i + 1]}`);
  }
  for (const html of auxiliares) {
    assert.match(html, /<body data-pagina="auxiliar">/);
    assert.match(html, /<nav class="painel-trilha" aria-label="Trilha de navegação">[\s\S]*?<li aria-current="page">/);
    for (const js of ['config.js', 'formato.js', 'componentes.js', 'pagina.js'])
      assert.match(html, new RegExp(`<script src="assets/js/${js.replace('.', '\\.')}"></script>`));
    assert.doesNotMatch(html, /chart\.umd\.js|graficos\.js|app\.js/, 'páginas auxiliares sem os gráficos');
  }
  assert.doesNotMatch(painel, /painel-trilha/, 'a página inicial não tem trilha (PMDF DS, Breadcrumb)');
});

test('página de erro: só caminhos que a publicação reescreve a partir da raiz do site', () => {
  const html = ler('404.html');
  assert.doesNotMatch(html, /srcset=/, 'sem srcset (a reescrita trata src e href)');
  const locais = [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
    .map((m) => m[1])
    .filter((u) => !/^(https?:|mailto:|tel:|#)/.test(u));
  for (const u of locais) assert.match(u, /^(assets\/|[a-z0-9-]+\.html|docs\/|LICENSE$)/, u);
  const fluxo = ler('.github/workflows/pages.yml');
  assert.match(fluxo, /cp -r \*\.html assets dados docs ferramentas /, 'publica todas as páginas');
  assert.ok(
    fluxo.includes('sed -i -E "s#(href|src)=\\"(assets/|[a-z0-9-]+\\.html|docs/|LICENSE)#'),
    'reescreve os caminhos de todas as páginas na página de erro',
  );
});

test('escrita: sem exclamação, sem "clique aqui" e sem "você" nos títulos (PMDF DS, Conteúdo e voz)', () => {
  for (const pagina of PAGINAS) {
    const texto = ler(pagina)
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<(script|style)[\s\S]*?<\/\1>/g, '')
      .replace(/<!doctype[^>]*>/i, '');
    // Fórmulas em MathML ficam fora da regra de escrita: o fatorial usa "!".
    const visivel = texto.replace(/<math[\s\S]*?<\/math>/g, ' ').replace(/<[^>]+>/g, ' ');
    assert.doesNotMatch(visivel, /!/, `${pagina}: exclamação`);
    assert.doesNotMatch(visivel, /clique aqui|por favor/i, pagina);
    for (const m of texto.matchAll(/<(h[1-3]|figcaption|summary|button)\b[^>]*>([\s\S]*?)<\/\1>/g))
      assert.doesNotMatch(m[2].replace(/<[^>]+>/g, ''), /\bvocê\b/i, `${pagina}: "você" em ${m[1]}`);
  }
  for (const js of ['interface.js', 'graficos.js', 'app.js', 'pagina.js'])
    assert.doesNotMatch(ler(`assets/js/${js}`), /'[^'\n]*![^'\n=]*'|`[^`\n]*![^`\n=]*`/, `${js}: exclamação em texto`);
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

/** Configuração do painel (assets/js/config.js), lida como no navegador. */
function lerConfig() {
  globalThis.window = {};
  new Function('window', ler('assets/js/config.js'))(globalThis.window);
  return globalThis.window.PAINEL_CONFIG;
}

test('config.js não traz resultados e tem os campos obrigatórios', () => {
  const cfg = lerConfig();
  for (const k of ['instituicao', 'planilha', 'colunas', 'populacao', 'amostra', 'limiares', 'privacidade', 'pesquisa'])
    assert.ok(cfg[k], k);
  assert.ok(cfg.privacidade.minimoGrupo >= 3, 'mínimo de anonimato');
  assert.equal(typeof cfg.populacao.N, 'number');
  assert.doesNotMatch(ler('assets/js/config.js'), /media|alfa\s*:\s*['"]?0,/i, 'nenhum resultado gravado');
  assert.doesNotMatch(ler('assets/js/config.js'), /nMinimo|\b191\b/, 'o mínimo é calculado, não gravado');
});

test('meta de respostas: parâmetros válidos e meta operacional acima do mínimo calculado', () => {
  const a = lerConfig().amostra;
  assert.ok(Number.isInteger(a.preditores) && a.preditores >= 1, 'preditores');
  assert.ok(a.tamanhoEfeito > 0, 'tamanho de efeito');
  assert.ok(a.alfa > 0 && a.alfa < 1 && a.poder > a.alfa && a.poder < 1, 'α e poder');
  const minimo = Est.tamanhoAmostraRegressao(a.preditores, a.tamanhoEfeito, a.alfa, a.poder);
  assert.ok(minimo, 'mínimo calculável');
  assert.ok(a.metaOperacional >= minimo.n, `meta operacional ${a.metaOperacional} abaixo do mínimo ${minimo.n}`);
});

test('metodologia e README trazem a meta calculada com os parâmetros de config.js', () => {
  const a = lerConfig().amostra;
  const minimo = Est.tamanhoAmostraRegressao(a.preditores, a.tamanhoEfeito, a.alfa, a.poder);
  const decimal = (v) => v.toFixed(2).replace('.', ',');
  const esperado = [
    `${minimo.n} respostas`,
    `${decimal(minimo.poder * 100)} %`,
    `${a.metaOperacional} questionários válidos`,
    `f² = ${decimal(a.tamanhoEfeito)}`,
    `α = ${decimal(a.alfa)}`,
  ];
  for (const f of ['docs/metodologia.md', 'README.md', 'ENTREGA-ACADEMICA.md']) {
    const t = ler(f).replace(/\*\*/g, '');
    for (const e of esperado) assert.ok(t.includes(e), `${f}: falta "${e}"`);
    assert.doesNotMatch(t, /Barbetta/, `${f}: cálculo antigo`);
  }
});

test('a entrega preserva o endereço público, a população de referência e a fonte pública configurada', () => {
  const cfg = lerConfig();
  assert.equal(cfg.repositorio, 'https://github.com/AntonioOrdones/mestrado');
  assert.ok(cfg.planilha.id, 'fonte pública configurada');
  assert.ok(cfg.populacao.fonte && cfg.populacao.observacao, 'referência datada');
  const populacao = F.inteiro(cfg.populacao.N);
  const dossie = ler('ENTREGA-ACADEMICA.md');
  assert.ok(dossie.includes(cfg.versao));
  assert.ok(dossie.includes(populacao));
  assert.ok(ler('docs/metodologia.md').includes(populacao));
  assert.ok(ler('CITATION.cff').includes(cfg.repositorio));
  assert.doesNotMatch(ler('README.md'), /Antes de publicar: lista de verificação/);
});

test('arquivos de governança, documentação e licença presentes', () => {
  for (const f of [
    'README.md',
    'LICENSE',
    'CITATION.cff',
    'CHANGELOG.md',
    'CONTRIBUTING.md',
    'SECURITY.md',
    'CODE_OF_CONDUCT.md',
    'AVISOS-DE-TERCEIROS.md',
    'package.json',
    '.editorconfig',
    '.gitignore',
    '.nojekyll',
    'docs/README.md',
    'docs/metodologia.md',
    'docs/dicionario-de-dados.md',
    'docs/configurar-planilha.md',
    'docs/privacidade-e-etica.md',
    'docs/uso-de-ia.md',
    'docs/design-system.md',
    'docs/acessibilidade.md',
    'docs/marca-e-direitos.md',
    'docs/publicar-no-github.md',
    'docs/boas-praticas.md',
    'docs/fundamentos.md',
    'docs/adr/README.md',
    'docs/adr/0006-ferramental-e-boas-praticas-do-govbr.md',
    'docs/adr/0007-fundamentos-visuais.md',
    'docs/componentes.md',
    'docs/adr/0008-componentes-do-govbr.md',
    'docs/utilitarios.md',
    'docs/adr/0009-conferencia-govbr-3-7-e-utilitarios.md',
    'docs/padroes.md',
    'docs/licenca.md',
    'docs/conformidade-govbr-v4.md',
    'docs/adr/0013-paginas-de-documentacao.md',
    'docs/adr/0014-revisao-govbr-v4.md',
    'docs/adr/0015-widget-vlibras.md',
    'docs/adr/0016-publicacao-a-cada-envio.md',
    'assets/js/libras.js',
    'tests/cabecalho-formulario-pmdf.mjs',
    'ferramentas/gerar-paginas.mjs',
    'tests/paginas.test.mjs',
    'tests/fundamentos.test.mjs',
    'tests/componentes.test.mjs',
    'assets/scss/configuracoes/_tipografia.scss',
    'assets/vendor/govbr-ds-tokens-4.0.0-next.39/govbr-ds-contraste.css',
    'biome.json',
    '.prettierrc.yml',
    '.stylelintrc.json',
    '.htmlvalidate.json',
    '.browserslistrc',
    'postcss.config.cjs',
    '.markdownlint.yml',
    'cspell.json',
    'cspell-wordlist.txt',
    'commitlint.config.mjs',
    'lint-staged.config.mjs',
    '.husky/pre-commit',
    '.husky/commit-msg',
    '.sassdocrc.yaml',
    'jsdoc.json',
    'package-lock.json',
    'assets/scss/painel.scss',
    'assets/css/painel.css',
    'assets/css/painel.min.css',
    'ferramentas/apps-script/publicar-planilha-publica.gs',
    'ferramentas/verificar-apps-script.mjs',
    'assets/img/LICENCA-ICONES-LUCIDE.txt',
    '.github/workflows/ci.yml',
    '.github/workflows/pages.yml',
  ]) {
    assert.ok(existsSync(path.join(RAIZ, f)), f);
  }
  assert.match(ler('LICENSE'), /Attribution-NonCommercial-ShareAlike 4\.0 International/);
});

test('versão consistente entre config.js, package.json, CITATION.cff e CHANGELOG', () => {
  globalThis.window = {};
  new Function('window', ler('assets/js/config.js'))(globalThis.window);
  const versao = globalThis.window.PAINEL_CONFIG.versao;
  assert.equal(JSON.parse(ler('package.json')).version, versao);
  assert.match(ler('CITATION.cff'), new RegExp(`version: "${versao.replace(/\./g, '\\.')}"`));
  assert.match(ler('CHANGELOG.md'), new RegExp(`## \\[${versao.replace(/\./g, '\\.')}\\]`));
  for (const pagina of PAGINAS)
    assert.match(ler(pagina), new RegExp(`<span id="versao">Versão ${versao.replace(/\./g, '\\.')}</span>`), pagina);
  const lock = JSON.parse(ler('package-lock.json'));
  assert.equal(lock.version, versao, 'package-lock.json');
});

test('links relativos da documentação apontam para arquivos existentes', () => {
  const docs = [
    'README.md',
    'CONTRIBUTING.md',
    'SECURITY.md',
    'AVISOS-DE-TERCEIROS.md',
    ...[
      'README.md',
      'metodologia.md',
      'dicionario-de-dados.md',
      'configurar-planilha.md',
      'privacidade-e-etica.md',
      'acessibilidade.md',
      'design-system.md',
      'marca-e-direitos.md',
      'uso-de-ia.md',
      'publicar-no-github.md',
      'boas-praticas.md',
      'fundamentos.md',
      'componentes.md',
      'utilitarios.md',
      'padroes.md',
      'licenca.md',
      'conformidade-govbr-v4.md',
    ].map((f) => `docs/${f}`),
    'docs/adr/README.md',
    'docs/adr/0001-pagina-estatica-sem-compilacao.md',
    'docs/adr/0002-precedencia-dos-padroes-visuais.md',
    'docs/adr/0006-ferramental-e-boas-praticas-do-govbr.md',
    'docs/adr/0007-fundamentos-visuais.md',
    'docs/adr/0008-componentes-do-govbr.md',
    'docs/adr/0009-conferencia-govbr-3-7-e-utilitarios.md',
    'docs/adr/0010-barra-de-acessibilidade-alto-contraste-e-movimento.md',
    'docs/adr/0011-vlibras.md',
    'docs/adr/0012-templates-e-dashboard.md',
    'docs/adr/0013-paginas-de-documentacao.md',
    'docs/adr/0014-revisao-govbr-v4.md',
    'docs/adr/0015-widget-vlibras.md',
    'docs/adr/0016-publicacao-a-cada-envio.md',
    'docs/adr/0017-meta-por-analise-de-poder.md',
    'CHANGELOG.md',
    'ENTREGA-ACADEMICA.md',
    'ferramentas/README.md',
    'analises/README.md',
    'analises/MEMORIA-DE-CALCULO.md',
  ];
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

test('blocos recolhíveis começam fechados (os gráficos ficam à vista) e o texto acompanha a largura da tela', () => {
  for (const pagina of PAGINAS)
    assert.doesNotMatch(ler(pagina), /<details\b[^>]*\sopen[\s>]/, `${pagina}: bloco aberto`);
  assert.match(ler('index.html'), /<details class="painel-como-ler">/);
  assert.doesNotMatch(ler('assets/css/painel.css'), /pmdf-medida-/, 'sem medida máxima de linha no texto');
});

test('VLibras: carregador local em todas as páginas e política de segurança com Google, VLibras e CDN oficial', () => {
  for (const pagina of PAGINAS) {
    const html = ler(pagina);
    assert.match(html, /<script src="assets\/js\/libras\.js"><\/script>/, pagina);
    const csp = html.match(/http-equiv="Content-Security-Policy"\s+content="([^"]+)"/)[1];
    const destinos = [...new Set([...csp.matchAll(/https:\/\/([^\s;]+)/g)].map((m) => m[1]))].sort();
    assert.deepEqual(
      destinos,
      [
        '*.googleusercontent.com',
        '*.vlibras.gov.br',
        'cdn.jsdelivr.net/gh/spbgovbr-vlibras/',
        'docs.google.com',
        'vlibras.gov.br',
      ],
      pagina,
    );
    assert.match(csp, /object-src 'none'/);
  }
  assert.match(ler('assets/js/libras.js'), /https:\/\/vlibras\.gov\.br\/app/);
});
