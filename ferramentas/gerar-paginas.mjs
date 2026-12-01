// Gera as páginas HTML da documentação (metodologia, privacidade e ética, integridade e uso de
// IA e licença) a partir dos arquivos Markdown de docs/ e do LICENSE, com as mesmas partes do
// painel (cabeça, atalhos, barra institucional, cabeçalho, trilha e rodapé), e sincroniza essas
// partes nas páginas auxiliares escritas à mão (acessibilidade e erro).
//
// Fontes das partes comuns: index.html (cabeça, folhas de estilo, barra institucional e rodapé)
// e acessibilidade.html (atalhos, cabeçalho e trilha das páginas auxiliares e botão "voltar ao
// início"). Fórmulas em TeX ($…$ e $$…$$) viram MathML (Temml), sem estilo embutido, porque a
// política de segurança da página bloqueia estilos inline.
//
// Uso: node ferramentas/gerar-paginas.mjs              grava as páginas
//      node ferramentas/gerar-paginas.mjs --verificar  só confere (falha se algo mudaria)
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Marked } from 'marked';
import * as prettier from 'prettier';
import temml from 'temml';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ler = (rel) => readFileSync(path.join(RAIZ, rel), 'utf8');

/** Páginas geradas: arquivo, fonte Markdown, rótulo (o mesmo do rodapé), descrição e linha do hero. */
export const PAGINAS = [
  {
    arquivo: 'metodologia.html',
    fonte: 'docs/metodologia.md',
    rotulo: 'Metodologia',
    descricao:
      'Metodologia do Painel People Analytics da PMDF: instrumentos, preparação dos dados, fórmulas, faixas de leitura, confiabilidade, correlações, matriz de prioridade e verificação.',
    meta: 'Fórmulas, regras de leitura e referências de tudo o que o painel calcula, recalculado no navegador a cada leitura da planilha',
  },
  {
    arquivo: 'privacidade-e-etica.html',
    fonte: 'docs/privacidade-e-etica.md',
    rotulo: 'Privacidade e ética',
    descricao:
      'Privacidade, ética em pesquisa e proteção de dados no Painel People Analytics da PMDF: dados usados, proteção do anonimato, fundamentos legais, riscos e decisões de publicação.',
    meta: 'Que dados o painel usa, como o anonimato é protegido, o que diz a norma e o que cabe ao pesquisador decidir antes da publicação',
  },
  {
    arquivo: 'uso-de-ia.html',
    fonte: 'docs/uso-de-ia.md',
    rotulo: 'Integridade e uso de IA',
    descricao:
      'Declaração de integridade e uso de inteligência artificial no Painel People Analytics da PMDF, nos termos da Resolução PGAP nº 04/2026.',
    meta: 'Declaração nos termos da Resolução PGAP nº 04/2026: diretrizes, ferramentas, dados de treinamento e apoio da IA em cada fase',
  },
  {
    arquivo: 'licenca.html',
    fonte: 'docs/licenca.md',
    rotulo: 'Licença',
    descricao:
      'Licença do Painel People Analytics da PMDF (Creative Commons BY-NC-SA 4.0): o que é permitido, o que a licença não cobre, como citar e o texto integral.',
    meta: 'Creative Commons Atribuição-NãoComercial-CompartilhaIgual 4.0 Internacional: resumo, exceções, como citar e texto integral',
  },
];

/** Páginas auxiliares escritas à mão que recebem as partes comuns. */
export const PAGINAS_A_MAO = ['acessibilidade.html', '404.html'];

/** Arquivos do repositório que têm página própria (os links da documentação apontam para ela). */
const PAGINA_DO_ARQUIVO = new Map([...PAGINAS.map((p) => [p.fonte, p.arquivo]), ['LICENSE', 'licenca.html']]);

// ==== Partes comuns ==========================================================================

/** Marcadores (início e fim, inclusive) de cada parte comum e a página de onde ela vem. */
const PARTES = {
  cabeca: { origem: 'index.html', inicio: '<meta name="author"', fim: 'href="assets/img/apple-touch-icon.png" />' },
  estilos: { origem: 'index.html', inicio: '<!-- Camada 1', fim: '<script src="assets/js/preferencias.js"></script>' },
  barra: { origem: 'index.html', inicio: '<!-- gov.br DS v4 · Institutional Bar', fim: '</section>' },
  rodape: { origem: 'index.html', inicio: '<!-- gov.br DS v4 · Footer', fim: '</footer>' },
  atalhos: { origem: 'acessibilidade.html', inicio: '<!-- gov.br DS v4 · Skip Link', fim: '</div>' },
  cabecalho: { origem: 'acessibilidade.html', inicio: '<!-- gov.br DS v4 · Header', fim: '</header>' },
  trilha: { origem: 'acessibilidade.html', inicio: '<!-- gov.br DS v4 · Breadcrumbs', fim: '</nav>' },
};

/** Trecho entre um início e um fim (inclusive), com a posição; null se não houver. */
function localizar(html, inicio, fim) {
  const i = html.indexOf(inicio);
  if (i === -1) return null;
  const j = html.indexOf(fim, i);
  if (j === -1) return null;
  return { i, j: j + fim.length, texto: html.slice(i, j + fim.length) };
}

/** Elemento que contém um marcador: do "<" de abertura que o antecede até o fim indicado. */
function elemento(html, marcador, fim) {
  const k = html.indexOf(marcador);
  if (k === -1) return null;
  return localizar(html.slice(html.lastIndexOf('<', k)), '<', fim);
}

/** Lê as partes comuns das páginas de origem. */
function lerPartes() {
  const partes = {};
  for (const [nome, { origem, inicio, fim }] of Object.entries(PARTES)) {
    const achado = localizar(ler(origem), inicio, fim);
    if (!achado) throw new Error(`Parte "${nome}" não encontrada em ${origem}`);
    partes[nome] = achado.texto;
  }
  return partes;
}

/** Trilha da página: a da página de acessibilidade, com o rótulo da página atual trocado. */
function trilhaDe(partes, rotulo) {
  const atual = /<li aria-current="page">[^<]*<\/li>/;
  if (!atual.test(partes.trilha)) throw new Error('Trilha sem item atual em acessibilidade.html');
  return partes.trilha.replace(atual, `<li aria-current="page">${escapar(rotulo)}</li>`);
}

/** Símbolos de ícone disponíveis: os do painel e os das páginas escritas à mão. */
function lerSimbolos() {
  const simbolos = new Map();
  for (const pagina of ['index.html', ...PAGINAS_A_MAO]) {
    for (const m of ler(pagina).matchAll(/<symbol id="([^"]+)"[\s\S]*?<\/symbol>/g)) {
      if (!simbolos.has(m[1])) simbolos.set(m[1], m[0]);
    }
  }
  return simbolos;
}

/** Sprite só com os ícones usados no corpo, na ordem em que aparecem. */
function sprite(corpo, simbolos) {
  const ids = [...new Set([...corpo.matchAll(/href="#(i-[a-z0-9-]+)"/g)].map((m) => m[1]))];
  const faltando = ids.filter((id) => !simbolos.has(id));
  if (faltando.length) throw new Error(`Ícones sem símbolo: ${faltando.join(', ')}`);
  return [
    '<svg class="painel-sprite-icones" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">',
    '<!-- Ícones Lucide (licença ISC) -->',
    ...ids.map((id) => simbolos.get(id)),
    '</svg>',
  ].join('\n');
}

// ==== Texto, links e fórmulas =================================================================

/** Escapa texto para HTML. */
export function escapar(texto) {
  return String(texto).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Identificador de seção a partir do título ("1. Instrumentos" → "sec-instrumentos"). */
export function identificador(titulo) {
  const base = titulo
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/^\d+(\.\d+)*\.?\s+/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `sec-${base}`;
}

/** Ícone de link externo com o aviso para leitor de tela (mesmo padrão do rodapé). */
const AVISO_EXTERNO = ` <svg class="painel-icone pequeno" aria-hidden="true"><use href="#i-externo" /></svg><span class="painel-visualmente-oculto">(abre em outro site)</span>`;

/**
 * Destino de um link da documentação: página do painel quando o arquivo tem página própria,
 * arquivo do repositório (com data-doc, que pagina.js troca pelo endereço no GitHub) ou site
 * externo.
 * @returns {{href: string, doc?: string, externo?: boolean}}
 */
export function destino(href, fonte) {
  if (/^https?:/.test(href)) return { href, externo: true };
  if (/^mailto:/.test(href)) return { href };
  const [alvo, fragmento = ''] = href.split('#');
  const caminho = path.posix.normalize(path.posix.join(path.posix.dirname(fonte), alvo));
  const sufixo = fragmento ? `#${fragmento}` : '';
  const pagina = PAGINA_DO_ARQUIVO.get(caminho);
  if (pagina) return { href: `${pagina}${sufixo}` };
  return { href: `${caminho}${sufixo}`, doc: `${caminho}${sufixo}` };
}

/** TeX → MathML (MathML Core), sem os atributos style e class que o Temml acrescenta. */
export function formula(tex, emBloco) {
  const mathml = temml.renderToString(tex, { displayMode: emBloco, annotate: false, throwOnError: true });
  return mathml.replace(/\s(?:style|class)="[^"]*"/g, '');
}

/** Extensões do Marked para reconhecer fórmulas em bloco ($$…$$) e em linha ($…$). */
const EXTENSOES = [
  {
    name: 'formulaBloco',
    level: 'block',
    start(src) {
      const i = src.indexOf('$$');
      return i === -1 ? undefined : i;
    },
    tokenizer(src) {
      const m = /^\$\$([\s\S]+?)\$\$(?:\n+|$)/.exec(src);
      return m ? { type: 'formulaBloco', raw: m[0], tex: m[1].trim() } : undefined;
    },
  },
  {
    name: 'formulaLinha',
    level: 'inline',
    start(src) {
      const i = src.indexOf('$');
      return i === -1 ? undefined : i;
    },
    tokenizer(src) {
      const m = /^\$((?:\\.|[^\\$\n])+?)\$/.exec(src);
      return m ? { type: 'formulaLinha', raw: m[0], tex: m[1] } : undefined;
    },
  },
];

/** Leitor de Markdown (GFM: tabelas e listas de tarefas) com as extensões de fórmula. */
const leitor = new Marked({ gfm: true });
leitor.use({ extensions: EXTENSOES });

/** Lê o Markdown em tokens. */
export function tokens(markdown) {
  return leitor.lexer(markdown);
}

// ==== Markdown → HTML ========================================================================

/** HTML em linha permitido no Markdown: só o idioma de trechos em inglês. */
const HTML_PERMITIDO = /^(?:<span lang="en">|<\/span>)$/;

/** Renderizador do conteúdo de um documento, com o contexto da página (fonte e seção atual). */
class Documento {
  constructor(fonte) {
    this.fonte = fonte;
    this.secao = '';
    this.formulas = 0;
  }

  /** Converte tokens em linha. */
  linha(lista = []) {
    return lista.map((t) => this.tokenEmLinha(t)).join('');
  }

  tokenEmLinha(t) {
    switch (t.type) {
      case 'text':
        return t.tokens ? this.linha(t.tokens) : escapar(t.text);
      case 'escape':
        return escapar(t.text);
      case 'strong':
        return `<strong>${this.linha(t.tokens)}</strong>`;
      case 'em':
        // Convenção da documentação: itálico marca termo em inglês (WCAG 3.1.2)
        return `<i lang="en">${this.linha(t.tokens)}</i>`;
      case 'codespan':
        return `<code>${escapar(t.text)}</code>`;
      case 'br':
        return '<br />';
      case 'link':
        return this.link(t);
      case 'formulaLinha':
        return formula(t.tex, false);
      case 'html':
        return this.htmlEmLinha(t.text);
      default:
        throw new Error(`${this.fonte}: elemento em linha não tratado (${t.type})`);
    }
  }

  htmlEmLinha(texto) {
    if (!HTML_PERMITIDO.test(texto.trim())) throw new Error(`${this.fonte}: HTML não permitido: ${texto}`);
    return texto.trim();
  }

  link(t) {
    const alvo = destino(t.href, this.fonte);
    const texto = this.linha(t.tokens);
    const doc = alvo.doc ? ` data-doc="${escapar(alvo.doc)}"` : '';
    const aviso = alvo.externo ? AVISO_EXTERNO : '';
    return `<a href="${escapar(alvo.href)}"${doc}>${texto}${aviso}</a>`;
  }

  /** Converte tokens de bloco; a legenda de tabela vem do comentário logo antes dela. */
  blocos(lista = []) {
    const partes = [];
    let legenda = null;
    for (const t of lista) {
      if (t.type === 'html') {
        legenda = this.comentario(t.text, partes) ?? legenda;
        continue;
      }
      if (t.type === 'table') {
        partes.push(this.tabela(t, legenda));
        legenda = null;
        continue;
      }
      if (t.type !== 'space') partes.push(this.bloco(t, partes));
    }
    return partes.join('\n');
  }

  /** Comentário HTML: legenda da tabela seguinte ou marcador de conteúdo gerado. */
  comentario(texto, partes) {
    const legenda = /^<!--\s*legenda:\s*([\s\S]+?)\s*-->\s*$/.exec(texto.trim());
    if (legenda) return legenda[1];
    if (/^<!--\s*texto integral do LICENSE\s*-->\s*$/.test(texto.trim())) {
      partes.push(textoIntegralDaLicenca(ler('LICENSE')));
      return null;
    }
    if (/^<!--[\s\S]*-->\s*$/.test(texto.trim())) return null;
    throw new Error(`${this.fonte}: bloco HTML não permitido: ${texto.trim().slice(0, 60)}`);
  }

  bloco(t, anteriores) {
    switch (t.type) {
      case 'paragraph':
        return `<p>${this.linha(t.tokens)}</p>`;
      case 'text':
        return t.tokens ? this.linha(t.tokens) : escapar(t.text);
      case 'heading':
        return this.subtitulo(t);
      case 'list':
        return this.listaHtml(t);
      case 'blockquote':
        return this.mensagem(t);
      case 'formulaBloco':
        return this.formulaEmBloco(t, anteriores);
      default:
        throw new Error(`${this.fonte}: bloco não tratado (${t.type})`);
    }
  }

  subtitulo(t) {
    if (t.depth !== 3) throw new Error(`${this.fonte}: título de nível ${t.depth} dentro de seção`);
    return `<h3 class="painel-titulo-cartao">${this.linha(t.tokens)}</h3>`;
  }

  listaHtml(t) {
    const tarefa = t.items.some((item) => item.task);
    const tag = t.ordered ? 'ol' : 'ul';
    const classe = tarefa ? ' class="painel-documento-verificacao"' : '';
    const inicio = t.ordered && t.start !== 1 && t.start !== '' ? ` start="${t.start}"` : '';
    const itens = t.items.map((item) => `<li>${this.itemDeLista(item)}</li>`);
    return `<${tag}${classe}${inicio}>\n${itens.join('\n')}\n</${tag}>`;
  }

  itemDeLista(item) {
    const conteudo = item.tokens.filter((t) => t.type !== 'checkbox');
    if (conteudo.length === 1 && conteudo[0].type === 'text') return this.linha(conteudo[0].tokens);
    return this.blocos(conteudo);
  }

  /** Citação em bloco → mensagem informativa (gov.br DS, Message; sem papel ARIA: é fixa). */
  mensagem(t) {
    return [
      '<div class="painel-mensagem informacao">',
      '<svg class="painel-icone painel-mensagem-icone" aria-hidden="true"><use href="#i-info" /></svg>',
      `<div class="painel-mensagem-conteudo">${this.blocos(t.tokens)}</div>`,
      '</div>',
    ].join('\n');
  }

  /**
   * Fórmula em bloco, numa área de rolagem horizontal (a fórmula não quebra; no celular, rola
   * sem rolar a página, WCAG 1.4.10), focável e com nome: o termo em negrito do parágrafo
   * anterior ou, sem ele, o título da seção.
   */
  formulaEmBloco(t, anteriores) {
    this.formulas += 1;
    const anterior = anteriores.at(-1) || '';
    const termo = /^<p><strong>([^<]+)<\/strong>/.exec(anterior);
    const nome = termo ? `Fórmula: ${termo[1]}` : `Fórmula da seção ${this.secao}`;
    return [
      '<div class="painel-rolagem painel-documento-formula">',
      `<div class="painel-rolagem-area" data-rolagem-area tabindex="0" role="group" aria-label="${escapar(nome)}">`,
      formula(t.tex, true),
      '</div>',
      '</div>',
    ].join('\n');
  }

  /** Tabela com legenda, cabeçalho de coluna e de linha, numa rolagem horizontal focável. */
  tabela(t, legenda) {
    if (!legenda) throw new Error(`${this.fonte}: tabela sem o comentário <!-- legenda: … --> antes dela`);
    const cabecalho = t.header.map((c) => `<th scope="col">${this.linha(c.tokens)}</th>`).join('');
    const linhas = t.rows.map((linha) => {
      const [primeira, ...resto] = linha;
      const celulas = resto.map((c) => `<td>${this.linha(c.tokens)}</td>`).join('');
      return `<tr><th scope="row">${this.linha(primeira.tokens)}</th>${celulas}</tr>`;
    });
    return [
      '<div class="painel-rolagem painel-tabela-rolagem">',
      `<section class="painel-rolagem-area" data-rolagem-area tabindex="0" aria-label="${escapar(legenda)}">`,
      '<table class="painel-tabela">',
      `<caption>${escapar(legenda)}</caption>`,
      `<thead><tr>${cabecalho}</tr></thead>`,
      `<tbody>${linhas.join('')}</tbody>`,
      '</table>',
      '</section>',
      '</div>',
    ].join('\n');
  }
}

// ==== Texto integral da licença ===============================================================

/** Tipo de marcador de cada nível de recuo do texto da Creative Commons (5 espaços por nível). */
const TIPO_DO_NIVEL = { 1: 'a', 2: '1', 3: 'A', 4: 'i' };

/** Classifica uma linha do LICENSE: título de seção, título, item de lista, continuação ou parágrafo. */
function linhaDaLicenca(linha) {
  const recuo = linha.length - linha.trimStart().length;
  const texto = linha.trim();
  if (/^Section \d+ – .+\.$/.test(texto)) return { tipo: 'secao', texto };
  const item = /^([a-z]|\d+|[A-Z]|[ivx]+)\.\s+(.+)$/.exec(texto);
  if (item && recuo >= 5) return { tipo: 'item', nivel: Math.round(recuo / 5), texto: item[2] };
  if (recuo >= 5) return { tipo: 'continuacao', texto };
  if (texto.length < 100 && !/[.:;]$/.test(texto)) return { tipo: 'titulo', texto };
  return { tipo: 'paragrafo', texto };
}

/** Montagem do HTML do texto da licença, com a pilha das listas abertas. */
class TextoDaLicenca {
  constructor() {
    this.saida = [];
    this.pilha = []; // níveis de lista abertos, cada um com um item aberto
  }

  /** Fecha as listas mais fundas que o nível indicado. */
  fechar(nivel) {
    while (this.pilha.length > nivel) {
      this.saida.push('</li></ol>');
      this.pilha.pop();
    }
  }

  item({ nivel, texto }) {
    this.fechar(nivel);
    if (this.pilha.length === nivel) this.saida.push('</li>');
    else {
      this.saida.push(`<ol type="${TIPO_DO_NIVEL[nivel]}">`);
      this.pilha.push(nivel);
    }
    this.saida.push(`<li>${escapar(texto)}`);
  }

  /** Parágrafo que continua o item de primeiro nível (Section 6, b). */
  continuacao({ texto }) {
    this.fechar(1);
    this.saida.push(`<p>${escapar(texto)}</p>`);
  }

  solto({ tipo, texto }) {
    this.fechar(0);
    if (tipo === 'secao') this.saida.push(`<h4>${escapar(texto)}</h4>`);
    else if (tipo === 'titulo') this.saida.push(`<h3 class="painel-titulo-cartao">${escapar(texto)}</h3>`);
    else this.saida.push(`<p>${escapar(texto)}</p>`);
  }

  html() {
    this.fechar(0);
    return `<div class="painel-documento-licenca" lang="en">\n${this.saida.join('\n')}\n</div>`;
  }
}

/**
 * Texto integral do LICENSE em HTML, sem mudar uma palavra: títulos, seções e listas
 * aninhadas (a., 1., A., i.), em inglês (lang="en").
 * @param {string} licenca - Conteúdo do arquivo LICENSE
 */
export function textoIntegralDaLicenca(licenca) {
  const texto = new TextoDaLicenca();
  for (const bruta of licenca.split('\n')) {
    if (!bruta.trim()) continue;
    const linha = linhaDaLicenca(bruta);
    if (linha.tipo === 'item') texto.item(linha);
    else if (linha.tipo === 'continuacao') texto.continuacao(linha);
    else texto.solto(linha);
  }
  return texto.html();
}

// ==== Página ==================================================================================

/** Divide os tokens do documento em título (h1), introdução e seções (h2). */
function dividir(lista, fonte) {
  const titulo = lista.find((t) => t.type === 'heading' && t.depth === 1);
  if (!titulo) throw new Error(`${fonte}: sem título de nível 1`);
  const introducao = [];
  const secoes = [];
  for (const t of lista) {
    if (t === titulo) continue;
    if (t.type === 'heading' && t.depth === 2) secoes.push({ titulo: t, tokens: [] });
    else if (secoes.length) secoes.at(-1).tokens.push(t);
    else introducao.push(t);
  }
  return { titulo, introducao, secoes };
}

/** Título da seção sem o número do Markdown ("1. Instrumentos" → "Instrumentos"). */
const semNumero = (html) => html.replace(/^\d+(\.\d+)*\.?\s+/, '');

function htmlDaSecao(doc, secao, indice) {
  const id = identificador(secao.titulo.text);
  const titulo = semNumero(doc.linha(secao.titulo.tokens));
  doc.secao = semNumero(secao.titulo.text);
  const numeral = String(indice + 1).padStart(2, '0');
  return {
    id,
    titulo,
    html: [
      `<!-- ${numeral} -->`,
      `<section class="painel-secao" id="${id}" aria-labelledby="${id}-titulo">`,
      `<h2 class="painel-secao-faixa" data-contrast="enabled" id="${id}-titulo">`,
      `<span class="painel-secao-numeral" aria-hidden="true">${numeral}</span>`,
      `<span class="painel-secao-titulo">${titulo}</span>`,
      '</h2>',
      '<div class="painel-secao-corpo">',
      `<div class="painel-cartao painel-texto-corrido painel-documento">${doc.blocos(secao.tokens)}</div>`,
      '</div>',
      '</section>',
    ].join('\n'),
  };
}

/** Introdução e sumário ("Nesta página"), no primeiro cartão do conteúdo. */
function htmlDaIntroducao(doc, introducao, secoes) {
  const itens = secoes.map((s) => `<li><a href="#${s.id}">${s.titulo}</a></li>`).join('\n');
  return [
    '<div class="painel-cartao painel-texto-corrido painel-documento painel-documento-introducao">',
    doc.blocos(introducao),
    '<nav class="painel-documento-sumario" aria-labelledby="sumario-titulo">',
    '<h2 class="painel-sobretitulo" id="sumario-titulo">Nesta página</h2>',
    `<ol>\n${itens}\n</ol>`,
    '</nav>',
    '</div>',
  ].join('\n');
}

/** Monta o HTML (ainda sem formatação) de uma página da documentação. */
export function montarPagina(pagina, partes, simbolos) {
  const { titulo, introducao, secoes } = dividir(tokens(ler(pagina.fonte)), pagina.fonte);
  const doc = new Documento(pagina.fonte);
  const h1 = doc.linha(titulo.tokens);
  const secoesHtml = secoes.map((s, i) => htmlDaSecao(doc, s, i));
  const voltarTopo = elemento(
    ler('acessibilidade.html'),
    'class="painel-botao primario icone painel-voltar-topo',
    '></a>',
  );
  if (!voltarTopo) throw new Error('Botão "voltar ao início" não encontrado em acessibilidade.html');
  const corpo = [
    partes.atalhos,
    partes.barra,
    partes.cabecalho,
    '<main id="conteudo" tabindex="-1">',
    trilhaDe(partes, pagina.rotulo),
    '<!-- PMDF DS · Cabeçalho de página (variante hero) com a marca oficial (RIV, item 1.1) -->',
    '<section class="painel-hero" aria-labelledby="titulo-pagina">',
    '<div class="painel-quadriculado" aria-hidden="true"></div>',
    '<div class="painel-container painel-hero-interno">',
    '<div class="painel-hero-marca">',
    '<img src="assets/img/pmdf-marca-vertical-240.png" width="102" height="120" alt="Marca da Polícia Militar do Distrito Federal: símbolo e logotipo" />',
    '</div>',
    '<div class="painel-hero-texto">',
    '<p class="painel-sobretitulo">Painel <i lang="en">People Analytics</i></p>',
    `<h1 id="titulo-pagina" class="painel-titulo-pagina">${h1}</h1>`,
    `<p class="painel-hero-meta">${escapar(pagina.meta)}</p>`,
    '</div>',
    '</div>',
    '</section>',
    '<div class="painel-container painel-conteudo">',
    htmlDaIntroducao(doc, introducao, secoesHtml),
    ...secoesHtml.map((s) => s.html),
    '</div>',
    voltarTopo.texto,
    '</main>',
    partes.rodape,
    ...['config.js', 'formato.js', 'componentes.js', 'pagina.js', 'libras.js'].map(
      (js) => `<script src="assets/js/${js}"></script>`,
    ),
  ].join('\n');
  return [
    '<!doctype html>',
    '<html lang="pt-BR" data-theme="light">',
    '<head>',
    '<meta charset="UTF-8" />',
    '<meta name="viewport" content="width=device-width, initial-scale=1.0" />',
    '<meta http-equiv="X-UA-Compatible" content="ie=edge" />',
    `<title>${escapar(pagina.rotulo)} · Painel People Analytics · PMDF</title>`,
    `<meta name="description" content="${escapar(pagina.descricao)}" />`,
    partes.cabeca,
    '',
    partes.estilos,
    '</head>',
    '<body data-pagina="auxiliar">',
    `<!-- Página gerada por ferramentas/gerar-paginas.mjs a partir de ${pagina.fonte}: edite o Markdown e rode "npm run paginas" -->`,
    sprite(corpo, simbolos),
    corpo,
    '</body>',
    '</html>',
  ].join('\n');
}

/** Troca, numa página escrita à mão, as partes comuns pelas da origem. */
export function sincronizar(html, partes, arquivo) {
  let resultado = html;
  for (const nome of ['cabeca', 'estilos', 'atalhos', 'barra', 'cabecalho', 'rodape', 'trilha']) {
    if (arquivo === PARTES[nome].origem) continue;
    const { inicio, fim } = PARTES[nome];
    const achado = localizar(resultado, inicio, fim);
    if (!achado) throw new Error(`Parte "${nome}" não encontrada em ${arquivo}`);
    const rotulo = /<li aria-current="page">([^<]*)<\/li>/.exec(achado.texto);
    const novo = nome === 'trilha' ? trilhaDe(partes, rotulo ? rotulo[1] : '') : partes[nome];
    resultado = resultado.slice(0, achado.i) + novo + resultado.slice(achado.j);
  }
  return resultado;
}

/** Formata como o Prettier do repositório (o mesmo do "npm run lint:markup"). */
async function formatar(html, arquivo) {
  const destinoArquivo = path.join(RAIZ, arquivo);
  const opcoes = (await prettier.resolveConfig(destinoArquivo)) || {};
  return prettier.format(html, { ...opcoes, filepath: destinoArquivo });
}

/** Gera (ou confere) todas as páginas. Devolve a lista das que estavam desatualizadas. */
export async function gerar({ verificar = false } = {}) {
  const partes = lerPartes();
  const simbolos = lerSimbolos();
  const resultados = [];
  for (const pagina of PAGINAS) {
    resultados.push([pagina.arquivo, await formatar(montarPagina(pagina, partes, simbolos), pagina.arquivo)]);
  }
  for (const arquivo of PAGINAS_A_MAO) {
    resultados.push([arquivo, await formatar(sincronizar(ler(arquivo), partes, arquivo), arquivo)]);
  }
  const desatualizadas = [];
  for (const [arquivo, html] of resultados) {
    let atual = '';
    try {
      atual = ler(arquivo);
    } catch {
      atual = '';
    }
    if (atual === html) continue;
    desatualizadas.push(arquivo);
    if (!verificar) writeFileSync(path.join(RAIZ, arquivo), html);
  }
  return desatualizadas;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const verificar = process.argv.includes('--verificar');
  const desatualizadas = await gerar({ verificar });
  if (verificar && desatualizadas.length) {
    console.error(`Páginas desatualizadas (rode "npm run paginas"): ${desatualizadas.join(', ')}`);
    process.exitCode = 1;
  }
}
