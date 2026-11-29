/**
 * Painel People Analytics — publicação da planilha pública anonimizada.
 *
 * Onde roda: Google Apps Script, ligado à planilha PRIVADA de respostas do
 * Google Forms (Extensões > Apps Script). A cada execução, grava numa planilha
 * SEPARADA, compartilhada como "qualquer pessoa com o link pode ver", apenas o
 * que o painel precisa, já protegido. O painel lê só essa planilha pública.
 *
 * Por que existe: o painel é uma página estática e lê a planilha pelo endereço
 * público do Google. Tudo o que estiver nessa planilha fica acessível a quem
 * tiver o identificador dela. Por isso a proteção do anonimato acontece AQUI,
 * antes da publicação, e não só na tela do painel.
 *
 * O que o script grava na planilha pública (detalhes e fundamentos em
 * docs/privacidade-e-etica.md e docs/adr/0004-protecao-do-anonimato.md):
 *
 *  Aba "respostas" — uma linha por participante, nas mesmas 31 colunas (A a AE)
 *  que o painel espera:
 *   1. Minimização (Lei 13.709/2018, art. 6º, III): só as colunas usadas pelo
 *      painel; a coluna AF (e-mail) e qualquer outra nunca são lidas.
 *   2. Sem consentimento, sem dado: a linha de quem não aceitou o TCLE sai só
 *      com a coluna de consentimento (para o funil de qualidade).
 *   3. Sem texto livre: gênero e escolaridade saem nas categorias agregadas do
 *      painel; faixa etária e tempo de serviço, só se forem opções conhecidas;
 *      notas, só se forem uma das cinco opções da escala.
 *   4. Sem data e em ordem embaralhada: carimbo de data/hora e posição da linha
 *      revelariam quando cada pessoa respondeu.
 *   5. Liberação em lotes: só lotes completos de LOTE respostas válidas, na
 *      ordem de chegada, e só a partir de MINIMO_INICIAL. A diferença entre
 *      duas versões publicadas nunca isola uma única pessoa.
 *   6. k-anonimato por supressão local (Samarati; Sweeney, 1998; Sweeney, 2002):
 *      faixa etária, gênero, escolaridade e tempo de serviço são os
 *      quase-identificadores. Em toda combinação com menos de K pessoas, o
 *      script apaga o valor mais raro, até que cada combinação publicada tenha
 *      ao menos K pessoas (ou nenhum quase-identificador).
 *   7. Monotonicidade: um campo apagado continua apagado nas execuções seguintes
 *      (estado numa aba oculta da planilha privada), para que versões
 *      sucessivas não se completem umas às outras.
 *
 *  Aba "coleta" — respostas válidas liberadas por dia (só contagens).
 *  Aba "evolucao" — média acumulada de cada tema a cada K respostas, na ordem
 *  de chegada (cada passo soma exatamente K pessoas).
 *
 * Como usar (passo a passo em docs/configurar-planilha.md):
 *  1. Crie uma planilha nova e vazia (a pública) e copie o identificador dela
 *     para CONFIG.ID_PLANILHA_PUBLICA.
 *  2. Confira CONFIG.COLUNAS, CONFIG.DIMENSOES e OPCOES com o formulário.
 *  3. Execute publicarPlanilhaPublica() uma vez e autorize; depois execute
 *     instalarGatilhoDiario().
 *  4. Compartilhe SÓ a planilha pública como "qualquer pessoa com o link pode
 *     ver". A planilha de respostas continua privada.
 *
 * Licença: CC BY-NC-SA 4.0 (ver LICENSE na raiz do repositório).
 */

const CONFIG = {
  ID_PLANILHA_PUBLICA: '', // planilha separada, só para leitura pública
  NOME_ABA_RESPOSTAS: '', // aba de respostas do Forms; vazio = primeira aba
  ABAS_PUBLICAS: { respostas: 'respostas', coleta: 'coleta', evolucao: 'evolucao' },
  NOME_ABA_ESTADO: '_estado_publicacao',
  K: 5, // igual a privacidade.minimoGrupo no painel
  LOTE: 5, // respostas válidas por lote liberado
  MINIMO_INICIAL: 20, // nada é publicado antes disso
  // Posições (base 0) na planilha de respostas, iguais a "colunas" em config.js
  COLUNAS: {
    carimbo: 0,
    consentimento: 1,
    primeiroItem: 2,
    totalItens: 25,
    idade: 27,
    genero: 28,
    escolaridade: 29,
    tempo: 30,
  },
  TOTAL_COLUNAS: 31, // A até AE; a coluna AF (e-mail) nunca é lida
  // Itens de cada tema, como intervalo [início, fim) dentro dos 25 itens
  DIMENSOES: { TDE: [0, 5], REL: [5, 10], CDT: [10, 14], ACD: [14, 19], EIO: [19, 25] },
};

/** Opções conhecidas do formulário (ajuste se o formulário mudar). */
const OPCOES = {
  idade: ['De 18 a 24 anos', 'De 25 a 34 anos', 'De 35 a 44 anos', 'De 45 a 54 anos', '55 anos ou mais'],
  tempo: [
    'Até 6 meses',
    'Mais de 6 meses até 1 ano',
    'Mais de 1 ano até 3 anos',
    'Mais de 3 anos até 5 anos',
    'Mais de 5 anos',
  ],
};

const ATRIBUTOS = ['idade', 'genero', 'escolaridade', 'tempo'];
const ESCALA = ['discordo totalmente', 'discordo', 'nem concordo nem discordo', 'concordo', 'concordo totalmente'];
const ESCALA_ROTULOS = [
  'Discordo Totalmente',
  'Discordo',
  'Nem Concordo, Nem Discordo',
  'Concordo',
  'Concordo Totalmente',
];
const ACEITE = 'Li e concordo em participar da pesquisa';

/* ===================== Funções puras (testadas em Node) ===================== */

function normalizar(valor) {
  return String(valor == null ? '' : valor)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/** Mesmo critério do painel (assets/js/dados.js). */
function temConsentimento(valor) {
  const s = normalizar(valor);
  return s.includes('concordo em participar') && !/^nao\b/.test(s);
}

function categoriaGenero(valor) {
  const s = normalizar(valor);
  if (!s) return '';
  if (s === 'feminino') return 'Feminino';
  if (s === 'masculino') return 'Masculino';
  if (s.indexOf('prefiro nao') === 0) return 'Prefiro não informar';
  return 'Outro';
}

function categoriaEscolaridade(valor) {
  const s = normalizar(valor);
  if (!s) return '';
  if (/\bpos\b|pos-|especializ|mestrad|doutor|\bmba\b/.test(s)) return 'Pós-graduação';
  if (/superior|graduac|faculdade/.test(s)) return 'Ensino superior';
  if (/medio|fundamental/.test(s)) return 'Até o ensino médio';
  return 'Outra';
}

/** Só publica uma opção conhecida; qualquer outro texto vira categoria genérica. */
function categoriaConhecida(valor, opcoes, outra) {
  const s = normalizar(valor);
  if (!s) return '';
  for (let i = 0; i < opcoes.length; i++) if (normalizar(opcoes[i]) === s) return opcoes[i];
  return outra;
}

function perfilPublicavel(linha, col) {
  return {
    idade: categoriaConhecida(linha[col.idade], OPCOES.idade, 'Outra'),
    genero: categoriaGenero(linha[col.genero]),
    escolaridade: categoriaEscolaridade(linha[col.escolaridade]),
    tempo: categoriaConhecida(linha[col.tempo], OPCOES.tempo, 'Outra'),
  };
}

/** Nota de 1 a 5 (texto da escala, "4 - Concordo" ou número); qualquer outra coisa é nula. */
function notaLikert(valor) {
  if (typeof valor === 'number') return valor >= 1 && valor <= 5 && Math.round(valor) === valor ? valor : null;
  const s = normalizar(valor)
    .replace(/[,.;:]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!s) return null;
  const i = ESCALA.indexOf(s);
  if (i !== -1) return i + 1;
  const m = s.match(/^([1-5])(?:\s|$|[-–—)])/);
  return m ? Number(m[1]) : null;
}

/** Converte o carimbo (Date do Sheets ou texto dd/mm/aaaa [hh:mm[:ss]]) em Date. */
function lerData(valor) {
  if (Object.prototype.toString.call(valor) === '[object Date]')
    return Number.isNaN(valor.getTime()) ? null : new Date(valor.getTime());
  const m = String(valor == null ? '' : valor)
    .trim()
    .match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
  if (!m) return null;
  const d = new Date(+m[3], +m[2] - 1, +m[1], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
  return d.getDate() === +m[1] ? d : null;
}

function formatarData(d) {
  if (!d) return '';
  return `${(`0${d.getDate()}`).slice(-2)}/${(`0${d.getMonth() + 1}`).slice(-2)}/${d.getFullYear()}`;
}

/** Hash djb2 em base 36: identifica linhas no estado e embaralha a ordem publicada. */
function resumo(texto) {
  let h = 5381;
  const s = String(texto);
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

/** Lotes completos, na ordem de chegada; nada antes do mínimo inicial. */
function selecionarLotes(validas, lote, minimoInicial) {
  if (validas.length < minimoInicial) return [];
  const n = lote > 1 ? validas.length - (validas.length % lote) : validas.length;
  return validas.slice(0, n);
}

/** Pontos n, n − k, n − 2k, ... (só os ≥ k), em ordem crescente — igual ao painel. */
function pontosDeControle(n, k) {
  const pontos = [];
  for (let c = n; c >= k; c -= k) pontos.unshift(c);
  return pontos;
}

/**
 * k-anonimato por supressão local, monotônico.
 * @param {Array} registros [{id, perfil: {idade, genero, escolaridade, tempo}}]
 * @param {number} k
 * @param {object} estadoAnterior {id: máscara de campos já apagados} da execução anterior
 * @return {Array} [{id, mascara, chave}] na mesma ordem
 */
function anonimizar(registros, k, estadoAnterior) {
  const estado = estadoAnterior || {};
  const linhas = registros.map((r) => {
    let mascara = Number(estado[r.id]) || 0;
    ATRIBUTOS.forEach((a, i) => {
      if (!r.perfil[a]) mascara |= 1 << i;
    });
    return { id: r.id, perfil: r.perfil, mascara };
  });
  const completa = (1 << ATRIBUTOS.length) - 1;
  function valor(l, i) {
    return l.mascara & (1 << i) ? '' : l.perfil[ATRIBUTOS[i]];
  }
  function chave(l) {
    return ATRIBUTOS.map((_, i) => valor(l, i)).join('|');
  }
  for (let volta = 0; volta <= ATRIBUTOS.length; volta++) {
    const tamanhos = {};
    linhas.forEach((l) => {
      const c = chave(l);
      tamanhos[c] = (tamanhos[c] || 0) + 1;
    });
    const pequenas = linhas.filter((l) => l.mascara !== completa && tamanhos[chave(l)] < k);
    if (!pequenas.length) break;
    const freq = {};
    linhas.forEach((l) => {
      for (let i = 0; i < ATRIBUTOS.length; i++) {
        const v = valor(l, i);
        if (v) freq[`${i}=${v}`] = (freq[`${i}=${v}`] || 0) + 1;
      }
    });
    // Em cada linha de combinação pequena, apaga o valor mais raro (o mais identificador).
    pequenas.forEach((l) => {
      let raro = -1;
      let menor = Infinity;
      for (let i = 0; i < ATRIBUTOS.length; i++) {
        const v = valor(l, i);
        if (v && freq[`${i}=${v}`] < menor) {
          menor = freq[`${i}=${v}`];
          raro = i;
        }
      }
      if (raro >= 0) l.mascara |= 1 << raro;
    });
  }
  return linhas.map((l) => ({
    id: l.id,
    mascara: l.mascara,
    chave: chave(l),
  }));
}

/** Menor combinação publicada entre linhas que ainda têm algum quase-identificador. */
function menorClasse(resultado) {
  const tamanhos = {};
  const vazia = ATRIBUTOS.map(() => '').join('|');
  resultado.forEach((l) => {
    if (l.chave !== vazia) tamanhos[l.chave] = (tamanhos[l.chave] || 0) + 1;
  });
  let menor = null;
  Object.keys(tamanhos).forEach((c) => {
    if (menor === null || tamanhos[c] < menor) menor = tamanhos[c];
  });
  return menor;
}

function linhaVazia(total) {
  const linha = [];
  for (let c = 0; c < total; c++) linha.push('');
  return linha;
}

/**
 * Monta as três abas públicas a partir das linhas da planilha privada.
 * @param {Array} linhas  valores da planilha privada, sem o cabeçalho
 * @param {object} estado {id: máscara} da execução anterior
 * @param {string} sal    texto aleatório guardado só no estado privado
 * @param {object} [configuracao] CONFIG (padrão) ou outra configuração, nos testes
 * @return {{respostas: Array, coleta: Array, evolucao: Array, estado: object, resumo: object}}
 */
function montarPlanilhaPublica(linhas, estado, sal, configuracao) {
  const cfg = configuracao || CONFIG;
  const col = cfg.COLUNAS;
  let semConsentimento = 0;
  const validas = [];
  linhas.forEach((l, indice) => {
    if (!l || !l.some((v) => String(v == null ? '' : v).trim() !== '')) return;
    if (!temConsentimento(l[col.consentimento])) {
      semConsentimento += 1;
      return;
    }
    const data = lerData(l[col.carimbo]);
    const notas = l.slice(col.primeiroItem, col.primeiroItem + col.totalItens).map(notaLikert);
    validas.push({
      id: resumo(`${data ? data.getTime() : 'sem-data'}|${indice}|${notas.join('')}`),
      data,
      ordem: indice,
      notas,
      perfil: perfilPublicavel(l, col),
    });
  });
  // Ordem de chegada: carimbo; empate (ou sem carimbo) pela posição na planilha.
  validas.sort((a, b) => {
    const ta = a.data ? a.data.getTime() : Infinity;
    const tb = b.data ? b.data.getTime() : Infinity;
    return ta - tb || a.ordem - b.ordem;
  });
  const liberadas = selecionarLotes(validas, cfg.LOTE, cfg.MINIMO_INICIAL);
  const anonimas = anonimizar(liberadas, cfg.K, estado);

  const novoEstado = {};
  Object.keys(estado || {}).forEach((id) => {
    novoEstado[id] = Number(estado[id]) || 0;
  });
  const respostas = liberadas.map((r, i) => {
    const a = anonimas[i];
    novoEstado[r.id] = a.mascara;
    const linha = linhaVazia(cfg.TOTAL_COLUNAS);
    linha[col.consentimento] = ACEITE;
    r.notas.forEach((v, j) => {
      linha[col.primeiroItem + j] = v == null ? '' : ESCALA_ROTULOS[v - 1];
    });
    ATRIBUTOS.forEach((atr, j) => {
      linha[col[atr]] = a.mascara & (1 << j) ? '' : r.perfil[atr];
    });
    return { linha, ordem: resumo(`${r.id}|${sal}`) };
  });
  respostas.sort((x, y) => (x.ordem < y.ordem ? -1 : x.ordem > y.ordem ? 1 : 0));
  const linhasRespostas = respostas.map((x) => x.linha);
  for (let s = 0; s < semConsentimento; s++) {
    const vazia = linhaVazia(cfg.TOTAL_COLUNAS);
    vazia[col.consentimento] = 'Não concordo em participar da pesquisa';
    linhasRespostas.push(vazia);
  }

  // Aba "coleta": contagem diária das respostas liberadas.
  const porDia = {};

  const ordemDias = [];
  liberadas.forEach((r) => {
    if (!r.data) return;
    const dia = formatarData(r.data);
    if (!porDia[dia]) {
      porDia[dia] = 0;
      ordemDias.push(dia);
    }
    porDia[dia] += 1;
  });
  let acumulado = 0;
  const coleta = ordemDias.map((dia) => {
    acumulado += porDia[dia];
    return [dia, porDia[dia], acumulado];
  });

  // Aba "evolucao": média acumulada por tema a cada K respostas (ordem de chegada).
  const temas = Object.keys(cfg.DIMENSOES);
  const pontos = pontosDeControle(liberadas.length, cfg.K);
  const somas = {};
  const contagens = {};
  let i = 0;
  temas.forEach((t) => {
    somas[t] = 0;
    contagens[t] = 0;
  });
  const evolucao = pontos.map((c) => {
    for (; i < c; i++) {
      temas.forEach((t) => {
        const faixa = cfg.DIMENSOES[t];
        const vals = liberadas[i].notas.slice(faixa[0], faixa[1]).filter((v) => v != null);
        if (vals.length) {
          somas[t] += vals.reduce((x, y) => x + y, 0) / vals.length;
          contagens[t] += 1;
        }
      });
    }
    return [c].concat(temas.map((t) => (contagens[t] ? somas[t] / contagens[t] : '')));
  });

  return {
    respostas: linhasRespostas,
    coleta,
    evolucao,
    cabecalhoEvolucao: ['Respostas acumuladas'].concat(temas),
    estado: novoEstado,
    resumo: {
      validas: validas.length,
      publicadas: liberadas.length,
      aguardando: validas.length - liberadas.length,
      semConsentimento,
      menorClasse: liberadas.length ? menorClasse(anonimas) : null,
      camposApagados: anonimas.reduce((t, a) => {
        let m = a.mascara;
        let c = 0;
        while (m) {
          c += m & 1;
          m >>= 1;
        }
        return t + c;
      }, 0),
    },
  };
}

/* ===================== Ligação com o Google Sheets ===================== */

// biome-ignore lint/correctness/noUnusedVariables: executada pelo Apps Script (menu Executar e gatilho diário)
function publicarPlanilhaPublica() {
  if (!CONFIG.ID_PLANILHA_PUBLICA) throw new Error('Informe CONFIG.ID_PLANILHA_PUBLICA (planilha separada e vazia).');
  const privada = SpreadsheetApp.getActiveSpreadsheet();
  if (privada.getId() === CONFIG.ID_PLANILHA_PUBLICA)
    throw new Error('A planilha pública precisa ser OUTRA planilha, não a de respostas.');
  const aba = CONFIG.NOME_ABA_RESPOSTAS ? privada.getSheetByName(CONFIG.NOME_ABA_RESPOSTAS) : privada.getSheets()[0];
  const total = aba.getLastRow();
  const cabecalho = aba.getRange(1, 1, 1, CONFIG.TOTAL_COLUNAS).getDisplayValues()[0];
  const linhas = total > 1 ? aba.getRange(2, 1, total - 1, CONFIG.TOTAL_COLUNAS).getValues() : [];

  const guardado = lerEstado(privada);
  const r = montarPlanilhaPublica(linhas, guardado.estado, guardado.sal, CONFIG);

  const publica = SpreadsheetApp.openById(CONFIG.ID_PLANILHA_PUBLICA);
  escreverAba(publica, CONFIG.ABAS_PUBLICAS.respostas, [cabecalho].concat(r.respostas), CONFIG.TOTAL_COLUNAS);
  escreverAba(
    publica,
    CONFIG.ABAS_PUBLICAS.coleta,
    [['Dia', 'Novas respostas válidas', 'Total acumulado']].concat(r.coleta),
    3,
  );
  escreverAba(
    publica,
    CONFIG.ABAS_PUBLICAS.evolucao,
    [r.cabecalhoEvolucao].concat(r.evolucao),
    r.cabecalhoEvolucao.length,
  );
  gravarEstado(privada, r.estado, guardado.sal);
  Logger.log(JSON.stringify(r.resumo));
  return r.resumo;
}

function escreverAba(planilha, nome, valores, colunas) {
  const aba = planilha.getSheetByName(nome) || planilha.insertSheet(nome);
  aba.clearContents();
  if (valores.length)
    aba
      .getRange(1, 1, valores.length, colunas)
      .setNumberFormat('@')
      .setValues(valores.map((l) => l.map(String)));
}

function lerEstado(planilha) {
  const aba = planilha.getSheetByName(CONFIG.NOME_ABA_ESTADO);
  if (!aba) return { estado: {}, sal: Utilities.getUuid() };
  const valores = aba.getDataRange().getValues();
  const sal = String(valores[0][1] || Utilities.getUuid());
  const estado = {};
  for (let i = 1; i < valores.length; i++)
    if (valores[i][0]) estado[String(valores[i][0])] = Number(valores[i][1]) || 0;
  return { estado, sal };
}

function gravarEstado(planilha, estado, sal) {
  const aba = planilha.getSheetByName(CONFIG.NOME_ABA_ESTADO) || planilha.insertSheet(CONFIG.NOME_ABA_ESTADO);
  aba.clearContents();
  const linhas = [['sal', sal]];
  Object.keys(estado).forEach((id) => {
    linhas.push([id, estado[id]]);
  });
  aba.getRange(1, 1, linhas.length, 2).setValues(linhas);
  aba.hideSheet();
}

/** Atualiza a planilha pública uma vez por dia, de madrugada. */
// biome-ignore lint/correctness/noUnusedVariables: executada uma vez pelo menu Executar do Apps Script
function instalarGatilhoDiario() {
  ScriptApp.getProjectTriggers().forEach((g) => {
    if (g.getHandlerFunction() === 'publicarPlanilhaPublica') ScriptApp.deleteTrigger(g);
  });
  ScriptApp.newTrigger('publicarPlanilhaPublica').timeBased().everyDays(1).atHour(5).create();
}

if (typeof module === 'object' && module.exports) {
  module.exports = {
    CONFIG,
    OPCOES,
    temConsentimento,
    categoriaGenero,
    categoriaEscolaridade,
    categoriaConhecida,
    notaLikert,
    lerData,
    formatarData,
    selecionarLotes,
    pontosDeControle,
    anonimizar,
    menorClasse,
    montarPlanilhaPublica,
  };
}
