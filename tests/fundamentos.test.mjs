// Conformidade com os fundamentos visuais do gov.br DS v4 adaptados pela PMDF (cor,
// tipografia, espaçamento, grid, elevação, superfície, movimento, estado e iconografia).
// Ver docs/fundamentos.md e docs/adr/0007-fundamentos-visuais.md.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ler = (rel) => readFileSync(path.join(RAIZ, rel), 'utf8');
const semComentarios = (fonte) => fonte.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');

function arquivos(pasta, extensao) {
  const saida = [];
  for (const nome of readdirSync(path.join(RAIZ, pasta))) {
    const rel = path.join(pasta, nome);
    if (statSync(path.join(RAIZ, rel)).isDirectory()) saida.push(...arquivos(rel, extensao));
    else if (rel.endsWith(extensao)) saida.push(rel);
  }
  return saida;
}

const html = ler('index.html');
const tema = ler('assets/scss/tema/_tema-pmdf.scss');
const marca = ler('assets/scss/configuracoes/_marca.scss');
const tipografia = ler('assets/scss/configuracoes/_tipografia.scss');
const contraste = ler('assets/vendor/govbr-ds-tokens-4.0.0-next.39/govbr-ds-contraste.css');
const graficos = ler('assets/js/graficos.js');

// Componentes: tudo o que não é configuração, ferramenta nem tema
const COMPONENTES = ['atomos', 'moleculas', 'organismos', 'templates', 'base', 'utilitarios'].flatMap((p) =>
  arquivos(path.join('assets/scss', p), '.scss'),
);
const fontesComponentes = COMPONENTES.map((f) => [f, semComentarios(ler(f))]);

/** Declarações "propriedade: valor;" de uma fonte Sass, com o número da linha. */
function declaracoes(fonte) {
  const saida = [];
  for (const m of fonte.matchAll(/^\s*([a-z-]+)\s*:\s*([^;{}]+);/gm)) {
    saida.push({
      prop: m[1],
      valor: m[2].trim().replace(/\s+/g, ' '),
      linha: fonte.slice(0, m.index).split('\n').length,
    });
  }
  return saida;
}

// ---- Cromia e resolução dos tokens do tema ------------------------------------------

const PRIMITIVOS = Object.fromEntries(
  [...marca.match(/\$pmdf-cores:\s*\(([\s\S]*?)\n\);/)[1].matchAll(/"([a-z0-9-]+)":\s*(#[0-9a-f]{6})/gi)].map((m) => [
    m[1],
    m[2].toLowerCase(),
  ]),
);

// Bloco principal do tema (antes do complemento do Modo Contraste)
const blocoTema = semComentarios(tema.slice(0, tema.indexOf('COMPLEMENTO DO MODO CONTRASTE')));
const TOKENS_TEMA = Object.fromEntries(
  [...blocoTema.matchAll(/^\s*--([a-z0-9-]+):\s*([^;]+);/gm)].map((m) => [m[1], m[2].trim().replace(/\s+/g, ' ')]),
);
for (const [nome, valor] of Object.entries(PRIMITIVOS)) TOKENS_TEMA[`pmdf-${nome}`] = valor;

/** Resolve um token do tema até a cor hexadecimal (ou null se não for cor sólida). */
function cor(nome, vistos = new Set()) {
  if (vistos.has(nome)) throw new Error(`ciclo em --${nome}`);
  vistos.add(nome);
  const valor = TOKENS_TEMA[nome];
  if (valor === undefined) throw new Error(`token sem valor no tema: --${nome}`);
  if (/^#[0-9a-f]{6}$/i.test(valor)) return valor.toLowerCase();
  const ref = valor.match(/^var\(--([a-z0-9-]+)\)$/);
  return ref ? cor(ref[1], vistos) : null;
}

/** Contraste WCAG 2.x entre duas cores hexadecimais. */
function razao(a, b) {
  const lum = (hex) => {
    const [r, g, b2] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255);
    const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b2);
  };
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

// ---- Cor ---------------------------------------------------------------------------

test('Cor: componentes usam só tokens semânticos; a cromia (primitivos) fica no tema', () => {
  const nomes = Object.keys(PRIMITIVOS).join('|');
  const primitivo = new RegExp(`var\\(--pmdf-(${nomes})\\)`, 'g');
  for (const [f, fonte] of fontesComponentes) assert.deepEqual(fonte.match(primitivo) || [], [], f);
  for (const f of ['ferramentas/_mixins.scss', 'ferramentas/_funcoes.scss'])
    assert.deepEqual(semComentarios(ler(`assets/scss/${f}`)).match(primitivo) || [], [], f);
  // Os gráficos leem os mesmos papéis semânticos (paleta, estados e funções do gov.br)
  assert.deepEqual(graficos.match(new RegExp(`token\\('--pmdf-(${nomes})'\\)`, 'g')) || [], [], 'graficos.js');
});

test('Cor: pares de texto com contraste mínimo de 4,5:1 (WCAG 1.4.3)', () => {
  const pares = [
    ['br-color-foreground-main-primary', 'br-color-background-main-primary'],
    ['br-color-foreground-main-primary', 'br-color-background-main-secondary'],
    ['br-color-foreground-main-secondary', 'br-color-background-main-primary'],
    ['br-color-foreground-main-secondary', 'br-color-background-main-secondary'],
    ['br-color-foreground-contrast-primary', 'br-color-background-contrast-primary'],
    ['br-color-foreground-contrast-primary', 'br-color-background-contrast-secondary'],
    ['br-color-foreground-contrast-secondary', 'br-color-background-contrast-primary'],
    ['br-color-foreground-contrast-secondary', 'br-color-background-contrast-secondary'],
    ['br-state-interactive-color-main', 'br-color-background-main-primary'],
    ['br-state-interactive-color-main', 'br-color-background-main-secondary'],
    ['br-state-interactive-color-foreground-main', 'br-state-interactive-color-main'],
    ['br-state-interactive-color-contrast', 'br-color-background-contrast-primary'],
    ['br-state-interactive-color-contrast', 'br-color-background-contrast-secondary'],
    ['br-state-visited-color-main', 'br-color-background-main-primary'],
    ['br-state-visited-color-contrast', 'br-color-background-contrast-primary'],
    ['br-state-alert-color-foreground', 'br-state-alert-color-default'],
    ['br-state-error-color-foreground', 'br-state-error-color-default'],
    ['pmdf-cor-titulo', 'br-color-background-main-primary'],
    ['pmdf-cor-apoio', 'br-color-background-main-primary'],
    ['pmdf-cor-apoio', 'br-color-background-main-secondary'],
    ['pmdf-destaque', 'br-color-background-contrast-primary'],
    ['pmdf-destaque-texto', 'pmdf-destaque'],
    ['pmdf-estado-erro-texto', 'pmdf-estado-erro-fundo'],
    ['pmdf-estado-alerta-texto', 'pmdf-estado-alerta-fundo'],
    ['pmdf-estado-sucesso-texto', 'pmdf-estado-sucesso-fundo'],
    ['pmdf-estado-informacao-texto', 'pmdf-estado-informacao-fundo'],
    ['br-color-foreground-main-primary', 'pmdf-estado-informacao-fundo'],
    ['br-color-foreground-main-primary', 'pmdf-estado-alerta-fundo'],
    ['br-color-foreground-contrast-primary', 'pmdf-grafico-sequencial-5'],
    ['br-color-foreground-main-primary', 'pmdf-grafico-sequencial-2'],
  ];
  for (const [texto, fundo] of pares) {
    const r = razao(cor(texto), cor(fundo));
    assert.ok(r >= 4.5, `--${texto} sobre --${fundo}: ${r.toFixed(2)}:1`);
  }
});

test('Cor: bordas de campo, anéis de foco e marcas de estado com 3:1 (WCAG 1.4.11)', () => {
  const pares = [
    ['br-color-border-secondary', 'br-color-background-main-primary'],
    ['br-state-focus-color-main', 'br-color-background-main-primary'],
    ['br-state-focus-color-main', 'br-color-background-main-secondary'],
    ['br-state-focus-color-contrast', 'br-color-background-contrast-primary'],
    ['br-state-focus-color-contrast', 'br-color-background-contrast-secondary'],
    // anel interno amarelo sobre o azul dos controles preenchidos (mixin foco-interno)
    ['br-state-focus-color-contrast', 'br-state-interactive-color-main'],
    ['br-state-active-color-main', 'br-color-background-main-primary'],
    ['br-state-active-color-contrast', 'br-color-background-contrast-primary'],
    ['pmdf-estado-erro-traco', 'br-color-background-main-primary'],
    ['pmdf-estado-sucesso-traco', 'br-color-background-main-primary'],
    ['pmdf-estado-informacao-traco', 'br-color-background-main-primary'],
    ['pmdf-cor-terciaria', 'br-color-background-main-primary'],
  ];
  for (const [marcaVisual, fundo] of pares) {
    const r = razao(cor(marcaVisual), cor(fundo));
    assert.ok(r >= 3, `--${marcaVisual} sobre --${fundo}: ${r.toFixed(2)}:1`);
  }
  // O amarelo da PMDF não marca estado sobre o branco (1,5:1): o ativo do fundo claro é azul
  assert.ok(razao(cor('pmdf-amarelo'), cor('br-color-background-main-primary')) < 3);
  assert.notEqual(cor('br-state-active-color-main'), cor('pmdf-amarelo'));
});

// ---- Alto contraste (eMAG 3.1, seção 4.2) -------------------------------------------

const blocoAltoContraste = semComentarios(
  tema.slice(tema.indexOf('ALTO CONTRASTE (eMAG'), tema.indexOf('MOVIMENTO REDUZIDO')),
);
const TOKENS_AC = Object.fromEntries(
  [...blocoAltoContraste.matchAll(/^\s*--([a-z0-9-]+):\s*([^;]+);/gm)].map((m) => [
    m[1],
    m[2].trim().replace(/\s+/g, ' '),
  ]),
);

/** Resolve um token com o alto contraste ligado (o bloco do eMAG sobrepõe o tema claro). */
function corAc(nome, vistos = new Set()) {
  if (vistos.has(nome)) throw new Error(`ciclo em --${nome}`);
  vistos.add(nome);
  const valor = TOKENS_AC[nome] ?? TOKENS_TEMA[nome];
  if (valor === undefined) throw new Error(`token sem valor: --${nome}`);
  if (/^#[0-9a-f]{6}$/i.test(valor)) return valor.toLowerCase();
  const ref = valor.match(/^var\(--([a-z0-9-]+)\)$/);
  return ref ? corAc(ref[1], vistos) : null;
}

test('Alto contraste: valores do eMAG (fundo preto, texto branco, links amarelos) e 7:1 nos textos', () => {
  assert.match(tema, /@media screen \{\s*:root\[data-theme="light"\]\[data-alto-contraste\] \{/, 'só na tela');
  assert.equal(corAc('br-color-background-main-primary'), '#000000');
  assert.equal(corAc('br-color-foreground-main-primary'), '#ffffff');
  assert.equal(corAc('br-state-interactive-color-main'), '#fff333');
  const pares = [
    ['br-color-foreground-main-primary', 'br-color-background-main-primary'],
    ['br-color-foreground-main-secondary', 'br-color-background-main-secondary'],
    ['br-color-foreground-contrast-primary', 'br-color-background-contrast-primary'],
    ['br-state-interactive-color-main', 'br-color-background-main-primary'],
    ['br-state-interactive-color-foreground-main', 'br-state-interactive-color-main'],
    ['br-state-active-color-foreground-main', 'br-state-active-color-main'],
    ['br-state-alert-color-foreground', 'br-state-alert-color-default'],
    ['br-button-color-foreground-main-secondary', 'br-color-background-main-primary'],
    ['br-button-color-foreground-main-tertiary', 'br-color-background-main-primary'],
    ['pmdf-cor-titulo', 'br-color-background-main-primary'],
    ['pmdf-cor-apoio', 'br-color-background-main-primary'],
    ['pmdf-destaque-texto', 'pmdf-destaque'],
    ['pmdf-estado-erro-texto', 'pmdf-estado-erro-fundo'],
    ['pmdf-estado-alerta-texto', 'pmdf-estado-alerta-fundo'],
    ['pmdf-estado-sucesso-texto', 'pmdf-estado-sucesso-fundo'],
    ['pmdf-estado-informacao-texto', 'pmdf-estado-informacao-fundo'],
    ['br-header-color-foreground-status', 'br-header-color-background-status'],
    // células claras da matriz de correlações, com o número em preto
    ['br-color-background-main-primary', 'pmdf-grafico-sequencial-6'],
    ['br-color-background-main-primary', 'pmdf-grafico-sequencial-5'],
    ['br-color-background-main-primary', 'pmdf-grafico-sequencial-2'],
  ];
  for (const [texto, fundo] of pares) {
    const r = razao(corAc(texto), corAc(fundo));
    assert.ok(r >= 7, `alto contraste: --${texto} sobre --${fundo}: ${r.toFixed(2)}:1`);
  }
});

test('Alto contraste: foco, contornos, estados e marcas dos gráficos com 7:1 sobre o preto', () => {
  const fundo = corAc('br-color-background-main-primary');
  const marcas = [
    'br-state-focus-color-main',
    'br-state-focus-color-contrast',
    'br-color-border-primary',
    'br-color-border-secondary',
    'pmdf-estado-erro-traco',
    'pmdf-estado-alerta-traco',
    'pmdf-estado-sucesso-traco',
    'pmdf-estado-informacao-traco',
    'pmdf-cor-terciaria',
    ...[1, 2, 3, 4, 5, 6].map((n) => `pmdf-grafico-${n}`),
    ...[2, 3, 4, 5, 6].map((n) => `pmdf-grafico-sequencial-${n}`),
    ...[1, 2, 3, 4, 5].map((n) => `pmdf-grafico-divergente-${n}`),
  ];
  for (const m of marcas) {
    const r = razao(corAc(m), fundo);
    assert.ok(r >= 7, `alto contraste: --${m}: ${r.toFixed(2)}:1`);
  }
  // Degraus vizinhos das escalas distintos entre si; sombras desligadas; contorno de separação
  const seq = [2, 3, 4, 5, 6].map((n) => corAc(`pmdf-grafico-sequencial-${n}`));
  assert.equal(new Set(seq).size, seq.length, 'escala sequencial sem degraus repetidos');
  const div = [1, 2, 3, 4, 5].map((n) => corAc(`pmdf-grafico-divergente-${n}`));
  assert.equal(new Set(div).size, div.length, 'escala divergente sem degraus repetidos');
  for (const n of [1, 2, 3, 4]) assert.equal(TOKENS_AC[`br-elevation-shadow-style-level${n}`], 'none');
  assert.equal(TOKENS_TEMA['pmdf-contorno-separacao'], '0px');
  assert.equal(TOKENS_AC['pmdf-contorno-separacao'], 'var(--br-surface-border-width-sm)');
});

// ---- Modo Contraste ----------------------------------------------------------------

test('Modo Contraste: arquivo do gov.br carregado por último e áreas escuras marcadas', () => {
  const folhas = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => m[1]);
  assert.match(folhas.at(-1), /govbr-ds-contraste\.css$/, 'o Modo Contraste é o último estilo da página');
  assert.match(contraste, /\[data-theme="light"\] \[data-contrast="enabled"\]/, 'arquivo original do tema claro');
  assert.match(html, /<footer class="painel-rodape"[^>]*\sdata-contrast="enabled"/, 'rodapé');
  const faixas = [...html.matchAll(/<h2 class="painel-secao-faixa"([^>]*)>/g)];
  assert.ok(faixas.length >= 10, 'faixas de seção');
  for (const f of faixas) assert.match(f[1], /\sdata-contrast="enabled"/, `faixa sem Modo Contraste: ${f[0]}`);
  assert.doesNotMatch(
    html.slice(html.indexOf('<footer'), html.indexOf('</footer>')),
    /painel-voltar-topo/,
    'o botão flutuante não fica na área de contraste',
  );
});

test('Modo Contraste: todo token que o painel usa e o modo troca tem valor de contraste da PMDF', () => {
  const trocas = [...contraste.matchAll(/--(br-[a-z0-9-]+):\s*var\(--(br-[a-z0-9-]+),/g)].map((m) => [m[1], m[2]]);
  assert.ok(trocas.length > 20, 'trocas lidas do arquivo do gov.br');
  const usados = new Set();
  for (const [, fonte] of fontesComponentes)
    for (const m of fonte.matchAll(/var\(--(br-[a-z0-9-]+)\)/g)) usados.add(m[1]);
  for (const f of ['ferramentas/_mixins.scss'])
    for (const m of ler(`assets/scss/${f}`).matchAll(/var\(--(br-[a-z0-9-]+)\)/g)) usados.add(m[1]);
  let conferidos = 0;
  for (const [principal, deContraste] of trocas) {
    if (!usados.has(principal)) continue;
    conferidos++;
    assert.ok(deContraste in TOKENS_TEMA, `--${deContraste} (Modo Contraste de --${principal}) sem valor no tema`);
  }
  assert.ok(conferidos >= 6, `${conferidos} tokens conferidos`);
});

// ---- Tipografia --------------------------------------------------------------------

const ESTILOS = Object.fromEntries(
  [...tipografia.matchAll(/"([a-z0-9-]+)":\s*\(([^)]*)\)/g)].map((m) => [
    m[1],
    Object.fromEntries([...m[2].matchAll(/([a-z-]+):\s*"?([a-z0-9.-]+)"?/g)].map((p) => [p[1], p[2]])),
  ]),
);

test('Tipografia: estilos compostos só com a escala e os pesos da PMDF', () => {
  assert.ok(Object.keys(ESTILOS).length >= 15);
  const tamanhos = new Set([...blocoTema.matchAll(/--pmdf-fonte-tamanho-([a-z0-9-]+):/g)].map((m) => m[1]));
  for (const [nome, e] of Object.entries(ESTILOS)) {
    assert.ok(tamanhos.has(e.tamanho), `${nome}: tamanho fora da escala (${e.tamanho})`);
    assert.ok(['regular', 'semi-bold', 'bold'].includes(e.peso), `${nome}: peso ${e.peso} (Myriad Pro: 400, 600, 700)`);
    if (e['caixa-alta'])
      assert.ok(
        ['faixa', 'sobretitulo', 'rotulo-dado', 'chip'].includes(nome),
        `${nome}: caixa-alta só em faixa, sobretítulo, rótulo de dado e chip (PMDF)`,
      );
  }
});

test('Tipografia: todo estilo tem uso, e os componentes não montam fonte fora dos estilos', () => {
  const todos = fontesComponentes.map(([, f]) => f).join('\n');
  for (const nome of Object.keys(ESTILOS)) {
    const usado = todos.includes(`tipografia("${nome}")`) || blocoTema.includes(`var(--pmdf-estilo-${nome})`);
    assert.ok(usado, `estilo sem uso: ${nome}`);
  }
  for (const [f, fonte] of fontesComponentes) {
    for (const d of declaracoes(fonte)) {
      if (d.prop === 'font')
        assert.match(
          d.valor,
          /^(inherit|var\(--(pmdf-estilo|br-[a-z-]*font-style)[a-z0-9-]*\))$/,
          `${f}:${d.linha} font: ${d.valor}`,
        );
      if (d.prop === 'font-size')
        assert.match(
          d.valor,
          /^(inherit|100%|1em|11pt|var\(--(pmdf-fonte-tamanho|painel)-[a-z0-9-]+\))$/,
          `${f}:${d.linha}`,
        );
      if (d.prop === 'text-transform')
        assert.notEqual(d.valor, 'uppercase', `${f}:${d.linha}: caixa-alta só pelo estilo`);
    }
  }
});

// ---- Espaçamento, grid, superfície e elevação ---------------------------------------

const LITERAL = /(?<![\w.-])-?\d*\.?\d+(px|rem|em)\b/;

test('Espaçamento: margens, recuos e vãos só com tokens (escalas do gov.br e espaço mínimo da PMDF)', () => {
  const props = /^(margin|padding|gap|row-gap|column-gap|inset|top|right|bottom|left)(-[a-z]+)*$/;
  for (const [f, fonte] of fontesComponentes)
    for (const d of declaracoes(fonte))
      if (props.test(d.prop)) assert.doesNotMatch(d.valor, LITERAL, `${f}:${d.linha} ${d.prop}: ${d.valor}`);
});

test('Grid: margens e medianizes do grid do gov.br; largura útil da PMDF', () => {
  const leiaute = ler('assets/scss/templates/leiaute/_mixins.scss');
  assert.match(leiaute, /--br-grid-margin-small-spacious/);
  assert.match(leiaute, /--br-grid-margin-large-regular/);
  for (const tela of ['small-regular', 'medium-regular', 'large-compact'])
    assert.match(leiaute, new RegExp(`--br-grid-gutter-${tela}`), `medianiz ${tela}`);
  assert.match(leiaute, /max-width: var\(--pmdf-container-maximo\)/);
});

/** Confere uma declaração de superfície: espessura de borda, raio e opacidade. */
function conferirSuperficie(f, d) {
  const onde = `${f}:${d.linha} ${d.prop}: ${d.valor}`;
  if (/^border(-(top|right|bottom|left|block|inline))?(-width)?$/.test(d.prop))
    assert.doesNotMatch(d.valor, LITERAL, onde);
  if (d.prop === 'border-radius')
    for (const parte of d.valor.split(' '))
      assert.match(parte, /^(0|var\(--(pmdf-raio|br-[a-z-]*rounder|painel)[a-z0-9-]*\))$/, onde);
  if (d.prop === 'opacity') assert.match(d.valor, /^var\(--br-(surface-opacity|state-disabled-opacity)/, onde);
}

test('Superfície: espessuras de borda do gov.br e raios da PMDF, sem valor solto', () => {
  for (const [f, fonte] of fontesComponentes) for (const d of declaracoes(fonte)) conferirSuperficie(f, d);
  // Raios da PMDF ligados aos arredondadores do gov.br onde os valores coincidem
  for (const [raio, gov] of [
    ['marca', 'sm'],
    ['cartao', 'md'],
    ['pilula', 'full'],
  ])
    assert.match(blocoTema, new RegExp(`--pmdf-raio-${raio}: var\\(--br-surface-rounder-${gov}\\)`));
});

test('Elevação: níveis do gov.br com as sombras da PMDF; camadas só por token', () => {
  for (const n of [1, 2, 3, 4])
    assert.match(
      blocoTema,
      new RegExp(`--br-elevation-shadow-style-level${n}: var\\(--pmdf-sombra-[a-z]+\\)`),
      `nível ${n}`,
    );
  for (const [f, fonte] of fontesComponentes) {
    for (const d of declaracoes(fonte)) {
      if (d.prop === 'z-index') assert.match(d.valor, /^var\(--pmdf-camada-[a-z]+\)$/, `${f}:${d.linha}`);
      if (d.prop === 'box-shadow')
        assert.match(
          d.valor,
          /^(none|var\(--(br-elevation-shadow-style-level\d|br-[a-z-]+-shadow-style[a-z-]*|br-state-pressed-shadow-style|painel-[a-z-]+)\)|inset 0 0 0 var\(--br-surface-border-width-[a-z]+\) var\(--[a-z0-9-]+\))$/,
          `${f}:${d.linha} box-shadow: ${d.valor}`,
        );
    }
  }
});

// ---- Movimento e estado ------------------------------------------------------------

test('Movimento: durações e atenuações da PMDF nos tokens do gov.br, sem elástico, e zeradas no movimento reduzido', () => {
  for (const token of [
    'br-state-hover-duration-in-default',
    'br-state-hover-easing-in-default',
    'br-state-hover-easing-in-highlight',
    'br-state-focus-duration-in',
    'br-state-focus-easing-in',
  ])
    assert.match(TOKENS_TEMA[token], /^var\(--pmdf-(duracao|atenuacao)-[a-z]+\)$/, `--${token}`);
  assert.doesNotMatch(blocoTema, /cubic-bezier\([^)]*\b[2-9]\.\d/, 'nenhuma atenuação elástica (PMDF: sem salto)');
  // As durações zeradas ficam num mixin aplicado pela preferência do sistema e pela escolha
  // "Sem animações" da barra de acessibilidade
  const reduzido = tema.slice(tema.indexOf('@mixin tokens-movimento-reduzido'));
  for (const d of ['rapida', 'base', 'lenta']) assert.match(reduzido, new RegExp(`--pmdf-duracao-${d}: 0ms`));
  assert.match(
    tema,
    /@media \(prefers-reduced-motion: reduce\) \{\s*:root\[data-theme="light"\] \{\s*@include tokens-movimento-reduzido;/,
  );
  assert.match(
    tema,
    /:root\[data-theme="light"\]\[data-movimento="reduzido"\] \{\s*@include tokens-movimento-reduzido;/,
  );
  // Transições só com durações e atenuações por token (nada de "200ms" nem cubic-bezier soltos)
  for (const [f, fonte] of fontesComponentes)
    for (const d of declaracoes(fonte))
      if (/^transition/.test(d.prop) && !d.valor.includes('!important')) {
        assert.doesNotMatch(d.valor, /\b\d+(\.\d+)?m?s\b|cubic-bezier|\bease\b|linear/, `${f}:${d.linha} ${d.prop}`);
        if (/^transition$/.test(d.prop))
          assert.match(d.valor, /var\(--(pmdf-duracao|br-[a-z-]*duration)/, `${f}:${d.linha}`);
      }
  assert.match(
    graficos,
    /(token|duracaoDoToken)\('--pmdf-duracao-lenta'/,
    'animação dos gráficos com a duração da PMDF',
  );
});

test('Movimento: nenhuma animação se repete por 5 s ou mais (WCAG 2.2.2; gov.br DS 3.7.0, Movimento)', () => {
  const css = ler('assets/css/painel.css');
  const animacoes = [...css.matchAll(/(?:animation|--painel-[a-z-]+-animacao)\s*:\s*([^;}]+)/g)]
    .map((m) => m[1].trim())
    .filter((v) => v !== 'none' && !v.startsWith('var(') && !/^[a-z-]+$/.test(v));
  assert.ok(animacoes.length >= 1, 'o pulso do carregamento existe');
  for (const a of animacoes) {
    assert.doesNotMatch(a, /\binfinite\b/, `animação sem fim: ${a}`);
    const duracao = Number.parseFloat(a.match(/(\d+(?:\.\d+)?)s\b/)[1]);
    const ciclos = Number.parseFloat(a.trim().split(/\s+/).pop()) || 1;
    assert.ok(duracao * ciclos < 5, `${a}: ${duracao * ciclos} s (precisa ficar abaixo de 5 s)`);
  }
});

test('Elevação: o que fica preso ao topo projeta a sombra para baixo (gov.br DS 3.7.0, Elevação)', () => {
  assert.match(blocoTema, /--br-header-shadow-style-fixed: var\(--pmdf-sombra-fixa-topo\)/);
  const sombra = TOKENS_TEMA['pmdf-sombra-fixa-topo'].match(/^(-?\d+)(?:px)? (-?\d+)px (\d+)px/);
  assert.ok(sombra, 'sombra fixa no topo');
  assert.equal(Number(sombra[1]), 0, 'sem deslocamento lateral');
  assert.ok(Number(sombra[2]) > 0, 'deslocamento para baixo');
});

test('Estado: hover por sobreposição, pressionado por sombra e desabilitado com a opacidade da PMDF', () => {
  assert.equal(TOKENS_TEMA['br-state-disabled-opacity'], '0.5');
  for (const papel of ['fg-main', 'bg-main', 'fg-contrast', 'bg-contrast'])
    assert.match(TOKENS_TEMA[`br-state-hover-color-interactive-${papel}`], /^rgba\(/, `sobreposição ${papel}`);
  const mixins = ler('assets/scss/ferramentas/_mixins.scss');
  assert.match(mixins, /background-image: linear-gradient\(\$sobreposicao, \$sobreposicao\)/);
  for (const [componente, estados] of [
    ['atomos/botao', ['estado-hover', 'estado-pressionado', 'estado-desabilitado']],
    ['organismos/voltar-topo', ['foco-interno']],
    ['organismos/atalhos', ['foco-interno']],
    ['moleculas/como-ler', ['estado-hover']],
    ['moleculas/tabela-dados', ['estado-hover']],
  ])
    for (const e of estados)
      assert.match(ler(`assets/scss/${componente}/_mixins.scss`), new RegExp(`@include ${e}`), `${componente}: ${e}`);
  // O "voltar ao início" é um Botão icônico primário: hover e pressionado vêm do botão
  const voltar = html.match(/<a\b[^>]*class="painel-botao primario icone painel-voltar-topo[^"]*"[^>]*>/);
  assert.ok(voltar, 'botão "voltar ao início" composto do Botão icônico primário');
  assert.match(voltar[0], /aria-label="[^"]+"/, 'botão só-ícone com rótulo');
  const base = ler('assets/scss/base/_base.scss');
  assert.match(
    base,
    /a:not\(\[class\]\) \{[\s\S]*?background-color: var\(--br-state-hover-color-interactive-fg-main\)/,
  );
  assert.match(base, /\[data-contrast="enabled"\] \{\s*color: var\(--br-color-foreground-main-primary\);/);
});

// ---- Iconografia -------------------------------------------------------------------

test('Iconografia: ícones decorativos ocultos do leitor de tela e controles só-ícone com rótulo', () => {
  for (const m of html.matchAll(/<svg class="painel-icone[^"]*"([^>]*)>/g))
    assert.match(m[1], /aria-hidden="true"/, `ícone sem aria-hidden: ${m[0]}`);
  for (const m of html.matchAll(/<(a|button)\b([^>]*)>\s*<svg[^>]*>\s*<use[^>]*\/>\s*<\/svg\s*>\s*<\/\1>/g))
    assert.match(m[2], /aria-label="[^"]+"/, `controle só-ícone sem aria-label: ${m[0].slice(0, 80)}`);
  for (const [f, fonte] of fontesComponentes)
    for (const d of declaracoes(fonte))
      if (d.prop === '--painel-icone-tamanho')
        assert.match(
          d.valor,
          /^var\(--pmdf-icone-(p|m|g|estado)\)$|^var\(--painel-/,
          `${f}:${d.linha}: tamanho fora da grade 16/20/24/32 (PMDF DS, Ícones)`,
        );
  assert.match(blocoTema, /--pmdf-icone-traco-pequeno: 1\.75/, 'traço de 1,75 no ícone de 16 px (PMDF)');
});
