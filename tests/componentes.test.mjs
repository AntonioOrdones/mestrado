// Componentes: os componentes do painel que têm equivalente no gov.br DS v4 seguem a diretriz
// e consomem os tokens de componente oficiais (--br-<componente>-*), com os valores da PMDF
// pelo tema. Ver docs/componentes.md e docs/adr/0008-componentes-do-govbr.md.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ler = (rel) => readFileSync(path.join(RAIZ, rel), 'utf8');
const semComentarios = (fonte) => fonte.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');

const html = ler('index.html');
const css = ler('assets/css/painel.css');
const tema = ler('assets/scss/tema/_tema-pmdf.scss');
const doc = ler('docs/componentes.md');
const VENDOR = 'assets/vendor/govbr-ds-tokens-4.0.0-next.39';
const tokensGov = ler(`${VENDOR}/govbr-ds-tokens.css`) + ler(`${VENDOR}/govbr-ds-contraste.css`);
const JS = readdirSync(path.join(RAIZ, 'assets/js'))
  .filter((f) => f.endsWith('.js'))
  .map((f) => ler(`assets/js/${f}`));

const definidos = new Set([...`${tokensGov}\n${css}`.matchAll(/(--[a-z0-9-]+)\s*:/g)].map((m) => m[1]));

test('todo token usado no CSS compilado e nos scripts tem definição (sem nome digitado errado)', () => {
  const usados = new Set([...css.matchAll(/var\((--[a-z0-9-]+)/g)].map((m) => m[1]));
  for (const fonte of JS)
    for (const m of fonte.matchAll(/(?:token|duracaoDoToken)\('(--[a-z0-9-]+)'/g)) usados.add(m[1]);
  assert.ok(usados.size > 200, `${usados.size} tokens usados`);
  const faltando = [...usados].filter((t) => !definidos.has(t)).sort();
  assert.deepEqual(faltando, [], 'tokens usados sem definição');
});

// Componente do painel → componente do gov.br v4, prefixo dos tokens e uso mínimo
const EQUIVALENTES = [
  ['atomos/botao', 'Button', '--br-button-', 16],
  ['moleculas/mensagem', 'Message', '--br-message-', 6],
  ['atomos/chip', 'Tag', '--br-tag-', 2],
  ['atomos/status', 'Header', '--br-header-', 4],
  ['organismos/cabecalho', 'Header', '--br-header-', 6],
  ['organismos/barra-institucional', 'Institutional Bar', '--br-institutional-bar-', 6],
  ['organismos/rodape', 'Footer', '--br-footer-', 7],
  ['organismos/atalhos', 'Skip Link', '--br-skip-link-', 3],
  ['moleculas/cartao', 'Card', '--br-card-', 4],
  ['atomos/campo', 'Form Label', '--br-form-label-', 1],
  ['moleculas/dica', 'Tooltip', '--br-tooltip-', 6],
  // Os tokens do Breadcrumbs ainda não estão no pacote (só na documentação da v4)
  ['moleculas/trilha', 'Breadcrumbs', '--br-breadcrumbs-', 0],
];

test('componentes com equivalente no gov.br v4 consomem os tokens de componente oficiais', () => {
  for (const [pasta, nome, prefixo, minimo] of EQUIVALENTES) {
    const fonte = ler(`assets/scss/${pasta}/_mixins.scss`);
    const usados = new Set(semComentarios(fonte).match(new RegExp(`var\\(${prefixo}[a-z0-9-]+`, 'g')) || []);
    assert.ok(usados.size >= minimo, `${pasta}: ${usados.size} tokens ${prefixo}* (mínimo ${minimo})`);
    for (const u of usados)
      assert.ok(definidos.has(u.slice(4)), `${pasta}: ${u.slice(4)} não existe nos tokens do gov.br`);
    assert.match(
      fonte,
      new RegExp(`gov\\.br DS v4, ${nome}`),
      `${pasta}: SassDoc cita o componente ${nome} do gov.br v4`,
    );
  }
  const graficos = ler('assets/js/graficos.js');
  assert.ok((graficos.match(/token\('--br-tooltip-[a-z0-9-]+'\)/g) || []).length >= 4, 'dica dos gráficos (Tooltip)');
});

test('Botão: cores, estados e foco só pelos tokens do componente, com versão de contraste', () => {
  const fonte = semComentarios(ler('assets/scss/atomos/botao/_mixins.scss'));
  assert.doesNotMatch(fonte, /var\(--br-state-/, 'o botão usa --br-button-*, não os tokens de estado diretamente');
  assert.match(fonte, /\[data-contrast="enabled"\] &/, 'variante de contraste');
  for (const t of ['background-contrast-primary', 'foreground-contrast-primary', 'focus-border-style-contrast'])
    assert.match(fonte, new RegExp(`--br-button-(color-)?${t}`), t);
  for (const enfase of ['primario', 'secundario', 'terciario', 'icone'])
    assert.match(fonte, new RegExp(`&\\.${enfase}`), enfase);
});

test('tema: valores da PMDF nos tokens de componente do gov.br', () => {
  for (const token of [
    'br-button-rounder',
    'br-button-color-background-main-secondary',
    'br-button-color-foreground-main-secondary',
    'br-button-border-style-main-secondary',
    'br-message-global-rounder',
    'br-tag-padding-default',
    'br-tag-rounder-default',
    'br-header-color-background-status',
    'br-header-color-foreground-status',
    'br-skip-link-color-scrim',
    'br-tooltip-rounder',
    'br-footer-font-style-identification',
  ])
    assert.match(tema, new RegExp(`--${token}:`), `--${token} no tema`);
});

test('ênfases secundária e terciária nas variantes "contorno" e "fantasma" da PMDF (borda de campo de 3:1)', () => {
  assert.match(tema, /--br-button-color-background-main-secondary:\s*transparent;/);
  assert.match(tema, /--br-button-border-style-main-secondary:[^;]*var\(--br-color-border-secondary\)/);
  assert.match(tema, /--br-button-color-foreground-main-secondary:\s*var\(--br-color-foreground-main-primary\)/);
  assert.match(tema, /--br-button-color-foreground-main-tertiary:\s*var\(--br-color-foreground-main-primary\)/);
});

test('o botão flutuante não cobre o fim da página nem o elemento em foco (WCAG 2.4.11)', () => {
  assert.match(tema, /--pmdf-folga-flutuante:\s*calc\(var\(--pmdf-controle-altura-toque\)/);
  assert.match(ler('assets/scss/base/_base.scss'), /scroll-padding-bottom:\s*var\(--pmdf-folga-flutuante\)/);
  assert.match(
    ler('assets/scss/organismos/rodape/_mixins.scss'),
    /padding-block:\s*var\(--br-footer-density-support-spacious\)\s+var\(--pmdf-folga-flutuante\)/,
  );
  assert.match(ler('assets/scss/organismos/voltar-topo/_mixins.scss'), /bottom:\s*var\(--br-spacing-layout-2\)/);
});

test('atualização automática com controle de pausa (WCAG 2.2.2; gov.br DS 3.7.0, Movimento)', () => {
  assert.match(html, /<button type="button" class="painel-botao terciario" data-acao="pausar-atualizacao" hidden>/);
  assert.match(html, /<symbol id="i-pausar"/);
  assert.match(html, /<symbol id="i-retomar"/);
  const componentesJs = ler('assets/js/componentes.js');
  assert.match(componentesJs, /class PainelAtualizacaoAutomatica \{/);
  assert.match(componentesJs, /painel:atualizacao-automatica/);
  const app = ler('assets/js/app.js');
  assert.match(
    app,
    /setInterval\(\(\) => \{\s*if \(!document\.hidden && !estado\.pausada\) carregar\(\);/,
    'leitura periódica respeita a pausa',
  );
  assert.match(app, /visibilitychange[\s\S]{0,120}!estado\.pausada/, 'leitura ao voltar à aba respeita a pausa');
  assert.match(app, /UI\.disponibilizarPausa\(true\)/, 'o botão aparece quando há atualização automática');
});

test('menu de seções: plano no fluxo, sombra do cabeçalho fixo só quando preso ao topo', () => {
  const fonte = semComentarios(ler('assets/scss/organismos/menu-secoes/_mixins.scss'));
  assert.match(fonte, /box-shadow: var\(--br-header-shadow-style-default\)/);
  assert.match(fonte, /&\.fixo \{\s*box-shadow: var\(--br-header-shadow-style-fixed\);/);
  assert.match(ler('assets/js/componentes.js'), /classList\.toggle\('fixo'/);
});

test('matriz de correlações: siglas por extenso e n e valor-p de cada par sem depender do mouse', () => {
  assert.match(
    html,
    /<details class="painel-tabela-dados">\s*<summary>[\s\S]*?<\/summary>\s*<div class="painel-tabela-rolagem" id="t-correlacoes-pares">/,
  );
  const interfaceJs = ler('assets/js/interface.js');
  assert.match(interfaceJs, /function tabelaCorrelacoesPares\(/);
  assert.match(interfaceJs, /criar\('abbr', null, dimensao\.sigla\)/, 'siglas como abreviaturas (eMAG 3.12)');
  assert.doesNotMatch(interfaceJs, /th\.title =/, 'nome do tema não fica só no title do cabeçalho');
});

test('nenhum código de componente da v3, folha de utilitários nem fonte de ícones é carregado', () => {
  for (const m of html.matchAll(/<(link|script)\b[^>]*(href|src)="([^"]+)"/g)) {
    assert.doesNotMatch(m[3], /core(-base)?(\.min)?\.(css|js)$|font-?awesome|webcomponents|utilities/i, m[3]);
  }
  assert.doesNotMatch(html, /class="[^"]*\bbr-/, 'nenhuma classe br- (o painel não traz o código do gov.br)');
});

test('docs/componentes.md inventaria todos os componentes do painel', () => {
  for (const camada of ['atomos', 'moleculas', 'organismos']) {
    for (const nome of readdirSync(path.join(RAIZ, 'assets/scss', camada))) {
      if (!statSync(path.join(RAIZ, 'assets/scss', camada, nome)).isDirectory()) continue;
      assert.match(doc, new RegExp(`\`painel-${nome}\``), `componente ${camada}/${nome} no inventário`);
    }
  }
});

// ---- Elementos obrigatórios da v4 na marcação (docs/conformidade-govbr-v4.md) -------------

const PAGINAS = ['index.html', 'acessibilidade.html', '404.html', 'metodologia.html', 'licenca.html'];

test('Skip Link (v4): grupo de itens em lista, sem marco de navegação, com o véu obrigatório', () => {
  for (const pagina of PAGINAS) {
    const fonte = ler(pagina);
    assert.doesNotMatch(fonte, /<nav class="painel-atalhos"/, `${pagina}: o Skip Link não é região de navegação`);
    assert.match(
      fonte,
      /<div class="painel-atalhos">\s*<ul class="painel-atalhos-lista">\s*<li>\s*<a class="painel-atalhos-item"/,
    );
    for (const m of fonte.matchAll(/<a class="painel-atalhos-item"[^>]*>\s*([^<]+?)\s*</g))
      assert.match(m[1], /^Ir para (o|a) /, `${pagina}: rótulo "Ir para + destino"`);
  }
  assert.match(css, /\.painel-atalhos::before \{[^}]*background: var\(--br-skip-link-color-scrim\)/, 'véu');
  assert.match(css, /\.painel-atalhos:focus-within \.painel-atalhos-lista \{[^}]*transform: translate\(-50%, 0\)/);
});

test('Breadcrumbs (v4): botão Página Inicial e página atual obrigatórios, nas páginas auxiliares', () => {
  for (const pagina of PAGINAS.slice(1)) {
    const trilha = ler(pagina).match(/<nav class="painel-trilha"[\s\S]*?<\/nav>/)[0];
    assert.match(
      trilha,
      /<li class="painel-trilha-inicio">\s*<a\s+class="painel-botao terciario icone painel-dica abaixo"/,
    );
    assert.match(trilha, /href="index\.html"\s+aria-label="Página inicial do painel"\s+data-dica="Página inicial"/);
    assert.match(trilha, /<use href="#i-inicio" \/>/);
    assert.match(trilha, /<li aria-current="page">[^<]+<\/li>\s*<\/ol>/, `${pagina}: página atual por último`);
  }
});

test('Institutional Bar e Footer (v4): região com nome e prateleira institucional em lista de 3 a 7 itens', () => {
  assert.match(html, /<section class="painel-barra-institucional" aria-label="[^"]+">/);
  const prateleira = html.match(/<nav class="painel-rodape-prateleira" aria-label="[^"]+">\s*<ul>([\s\S]*?)<\/ul>/);
  assert.ok(prateleira, 'prateleira em lista');
  const itens = (prateleira[1].match(/<li[\s>]/g) || []).length;
  assert.ok(itens >= 3 && itens <= 7, `${itens} itens`);
});

test('Tooltip (v4): largura máxima de 256 px, com quebra de linha', () => {
  assert.match(tema, /--pmdf-dica-largura-maxima:\s*16rem;/);
  const dica = semComentarios(ler('assets/scss/moleculas/dica/_mixins.scss'));
  assert.match(dica, /max-width: var\(--pmdf-dica-largura-maxima\)/);
  assert.doesNotMatch(dica, /white-space: nowrap/);
});

test('a matriz de conformidade cita todos os componentes e padrões da v4', () => {
  const matriz = ler('docs/conformidade-govbr-v4.md');
  for (const nome of [
    'Action Group',
    'Avatar',
    'Breadcrumbs',
    'Button',
    'Card',
    'Chat Bubble',
    'Chat Input',
    'Checkbox',
    'Checkbox Group',
    'Divider',
    'Footer',
    'Form Label',
    'Header',
    'Icon',
    'Input',
    'Institutional Bar',
    'List',
    'Loading',
    'Message',
    'Radio Group',
    'Rating',
    'Select',
    'Side Menu',
    'Skip Link',
    'Tag',
    'Tag Count',
    'Tag Status',
    'Text',
    'Tooltip',
    'Collapse',
    'Content Overflow',
    'Dados Ausentes',
    'Dropdown',
    'Formulário',
    'Internacionalização',
    'Sign-in',
    'Skeleton Screen',
    'Tema',
    'Writing',
  ])
    assert.match(matriz, new RegExp(`(\\| |, )${nome}[ ,|]`), nome);
});
