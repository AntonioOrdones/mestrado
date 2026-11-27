/**
 * Leitura e interpretação da planilha de respostas.
 *
 * Duas partes:
 * 1. Funções puras (lerCSV, valorLikert, interpretar…) — testadas em tests/.
 * 2. Funções de rede, só no navegador (buscarLinhas): leem a planilha do Google
 *    ao vivo. A via principal é JSONP no endpoint gviz, porque o navegador
 *    bloqueia `fetch()` dos endpoints CSV por CORS quando o painel é aberto
 *    direto do disco (file://) ou de outro domínio. Ver docs/adr/ADR-0003.
 *
 * Proteção de dados: a consulta pede ao Google SOMENTE as colunas usadas pelo
 * painel (cláusula `select` do gviz). Colunas extras da planilha — como um
 * e-mail opcional — nem chegam ao navegador. Ainda assim, a planilha pública
 * não deve conter dado pessoal: ver docs/configurar-planilha.md.
 */
(function (raiz, fabrica) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = fabrica(require('./instrumento.js'));
  } else {
    raiz.PainelDados = fabrica(raiz.PainelInstrumento);
  }
}(typeof self !== 'undefined' ? self : this, function (Instrumento) {
  'use strict';

  var ORDEM = {
    idade: ['De 18 a 24 anos', 'De 25 a 34 anos', 'De 35 a 44 anos', 'De 45 a 54 anos', '55 anos ou mais'],
    genero: ['Feminino', 'Masculino', 'Outro', 'Prefiro não informar'],
    escolaridade: ['Até o ensino médio', 'Ensino superior', 'Pós-graduação', 'Outra'],
    tempo: ['Até 6 meses', 'Mais de 6 meses até 1 ano', 'Mais de 1 ano até 3 anos', 'Mais de 3 anos até 5 anos', 'Mais de 5 anos']
  };

  var LIKERT = {
    'discordo totalmente': 1,
    'discordo': 2,
    'nem concordo nem discordo': 3,
    'concordo': 4,
    'concordo totalmente': 5
  };

  /** Minúsculas, sem acentos e com espaços simples. */
  function normalizar(valor) {
    return String(valor == null ? '' : valor)
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .toLowerCase().replace(/\s+/g, ' ').trim();
  }

  function limpar(valor) {
    var s = String(valor == null ? '' : valor).replace(/\s+/g, ' ').trim();
    return s || null;
  }

  /** Converte a resposta textual (ou numérica) da escala Likert em 1–5. */
  function valorLikert(valor) {
    if (typeof valor === 'number') {
      return (valor >= 1 && valor <= 5 && Math.round(valor) === valor) ? valor : null;
    }
    var s = normalizar(valor).replace(/[,.;:]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!s) return null;
    if (Object.prototype.hasOwnProperty.call(LIKERT, s)) return LIKERT[s];
    var m = s.match(/^([1-5])(?:\s|$|[-–—)])/);
    return m ? Number(m[1]) : null;
  }

  /** Aceite do TCLE: "Li e concordo em participar…" (e não "Não concordo…"). */
  function temConsentimento(valor) {
    var s = normalizar(valor);
    return s.indexOf('concordo em participar') !== -1 && !/^nao\b/.test(s);
  }

  /** Leitor de CSV (RFC 4180): aspas, aspas duplicadas, CRLF e BOM. */
  function lerCSV(texto) {
    var t = String(texto == null ? '' : texto).replace(/^﻿/, '');
    var linhas = [], linha = [], campo = '', aspas = false;
    for (var i = 0; i < t.length; i++) {
      var c = t[i];
      if (aspas) {
        if (c === '"') {
          if (t[i + 1] === '"') { campo += '"'; i++; } else { aspas = false; }
        } else {
          campo += c;
        }
      } else if (c === '"') {
        aspas = true;
      } else if (c === ',') {
        linha.push(campo); campo = '';
      } else if (c === '\n' || c === '\r') {
        if (c === '\r' && t[i + 1] === '\n') i++;
        linha.push(campo); campo = '';
        if (linha.some(function (x) { return x !== ''; })) linhas.push(linha);
        linha = [];
      } else {
        campo += c;
      }
    }
    if (campo !== '' || linha.length) {
      linha.push(campo);
      if (linha.some(function (x) { return x !== ''; })) linhas.push(linha);
    }
    return linhas;
  }

  function dataValida(ano, mes, dia, h, mi, s) {
    var d = new Date(ano, mes, dia, h || 0, mi || 0, s || 0);
    return (d.getFullYear() === ano && d.getMonth() === mes && d.getDate() === dia) ? d : null;
  }

  /**
   * Carimbo de data/hora do Google Forms. Aceita dd/mm/aaaa[ hh:mm[:ss]],
   * Date(a,m,d,h,mi,s) do gviz (mês de 0 a 11) e aaaa-mm-dd[Thh:mm[:ss]].
   */
  function lerCarimbo(valor) {
    if (valor instanceof Date) return isNaN(valor.getTime()) ? null : valor;
    var s = String(valor == null ? '' : valor).trim();
    if (!s) return null;
    var m = s.match(/^Date\((\d+),(\d+),(\d+)(?:,(\d+),(\d+)(?:,(\d+))?)?\)$/);
    if (m) return dataValida(+m[1], +m[2], +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
    m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[ ,T]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
    if (m) return dataValida(+m[3], +m[2] - 1, +m[1], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
    m = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?/);
    if (m) return dataValida(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
    return null;
  }

  /** Gênero: respostas livres ("Outro: …") viram "Outro" — o texto não é exibido. */
  function normalizarGenero(valor) {
    var s = normalizar(valor);
    if (!s) return null;
    if (s === 'feminino') return 'Feminino';
    if (s === 'masculino') return 'Masculino';
    if (s.indexOf('prefiro nao') === 0) return 'Prefiro não informar';
    return 'Outro';
  }

  /** Escolaridade agregada em 3 níveis (menos granular = menos risco de identificação). */
  function normalizarEscolaridade(valor) {
    var s = normalizar(valor);
    if (!s) return null;
    if (/\bpos\b|pos-|especializ|mestrad|doutor|\bmba\b/.test(s)) return 'Pós-graduação';
    if (/superior|graduac|faculdade/.test(s)) return 'Ensino superior';
    if (/medio|fundamental/.test(s)) return 'Até o ensino médio';
    return 'Outra';
  }

  /** Ordena categorias: primeiro as conhecidas, depois pelo primeiro número do texto. */
  function ordenarCategorias(valores, ordemConhecida) {
    var unicos = [];
    valores.forEach(function (v) { if (v && unicos.indexOf(v) === -1) unicos.push(v); });
    var conhecida = ordemConhecida || [];
    function numero(t) { var m = String(t).match(/\d+/); return m ? Number(m[0]) : Infinity; }
    return unicos.sort(function (a, b) {
      var ia = conhecida.indexOf(a), ib = conhecida.indexOf(b);
      if (ia !== -1 || ib !== -1) {
        if (ia === -1) return 1;
        if (ib === -1) return -1;
        return ia - ib;
      }
      var na = numero(a), nb = numero(b);
      if (na !== nb) return na - nb;
      return a.localeCompare(b, 'pt-BR');
    });
  }

  /**
   * Interpreta as linhas da planilha (a primeira é o cabeçalho).
   * @param {Array<Array<string>>} linhas
   * @param {object} colunas  índices (base 0) definidos em config.js
   * @returns {{respostas:Array, funil:object, avisos:Array<string>}}
   */
  function interpretar(linhas, colunas) {
    var codigos = Instrumento.codigosItens();
    var nPraticas = codigos.length - 6;
    var funil = { linhas: 0, consentimento: 0, praticasCompletas: 0, identidadeCompleta: 0 };
    var respostas = [];
    var avisos = [];
    var esperadas = Math.max(colunas.tempo, colunas.escolaridade, colunas.genero, colunas.idade,
      colunas.primeiroItem + codigos.length - 1) + 1;
    var cabecalho = linhas[0] || [];
    if (cabecalho.length && cabecalho.length < esperadas) {
      avisos.push('A planilha tem ' + cabecalho.length + ' colunas; o painel espera pelo menos ' +
        esperadas + '. Confira o mapa de colunas em assets/js/config.js.');
    }
    for (var i = 1; i < linhas.length; i++) {
      var l = linhas[i] || [];
      var preenchida = l.some(function (x) { return String(x == null ? '' : x).trim() !== ''; });
      if (!preenchida) continue;
      funil.linhas += 1;
      if (!temConsentimento(l[colunas.consentimento])) continue;
      funil.consentimento += 1;
      var itens = {};
      codigos.forEach(function (codigo, j) {
        itens[codigo] = valorLikert(l[colunas.primeiroItem + j]);
      });
      var praticasOk = codigos.slice(0, nPraticas).every(function (k) { return itens[k] != null; });
      var identidadeOk = codigos.slice(nPraticas).every(function (k) { return itens[k] != null; });
      if (praticasOk) {
        funil.praticasCompletas += 1;
        if (identidadeOk) funil.identidadeCompleta += 1;
      }
      respostas.push({
        carimbo: lerCarimbo(l[colunas.carimbo]),
        idade: limpar(l[colunas.idade]),
        genero: normalizarGenero(l[colunas.genero]),
        escolaridade: normalizarEscolaridade(l[colunas.escolaridade]),
        tempo: limpar(l[colunas.tempo]),
        itens: itens
      });
    }
    return { respostas: respostas, funil: funil, avisos: avisos };
  }

  /** Letra da coluna da planilha (0 → A, 26 → AA). */
  function letraColuna(indice) {
    var s = '', n = indice + 1;
    while (n > 0) {
      var resto = (n - 1) % 26;
      s = String.fromCharCode(65 + resto) + s;
      n = Math.floor((n - 1) / 26);
    }
    return s;
  }

  /** Cláusula `select` do gviz com as colunas da primeira até a última usada. */
  function consultaColunas(colunas) {
    var ultima = Math.max(colunas.carimbo, colunas.consentimento, colunas.idade, colunas.genero,
      colunas.escolaridade, colunas.tempo, colunas.primeiroItem + Instrumento.codigosItens().length - 1);
    var letras = [];
    for (var i = 0; i <= ultima; i++) letras.push(letraColuna(i));
    return 'select ' + letras.join(',');
  }

  /** Impressão digital simples (djb2) das linhas — evita redesenhar sem mudança. */
  function assinatura(linhas) {
    var s = JSON.stringify(linhas), h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return (h >>> 0).toString(16) + ':' + linhas.length;
  }

  /** Data "dd/mm/aaaa" (ou Date(...) do gviz) em chave "aaaa-mm-dd". */
  function chaveDeData(valor) {
    var d = lerCarimbo(valor);
    if (!d) return null;
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function numero(valor) {
    if (typeof valor === 'number') return isFinite(valor) ? valor : null;
    var t = String(valor == null ? '' : valor).trim();
    if (!t) return null;
    // Aceita 3.25 (gravado pelo script) e 3,25 (exibição em pt-BR).
    if (/^-?\d+,\d+$/.test(t)) t = t.replace(',', '.');
    var v = Number(t);
    return isFinite(v) ? v : null;
  }

  /**
   * Aba "coleta" do script: Dia | Novas respostas válidas | Total acumulado.
   * @returns {Array|null} [{dia, novas, total}] ou null se a aba não tiver esse formato
   */
  function interpretarColeta(linhas) {
    if (!linhas || !linhas.length || normalizar(linhas[0][0]) !== 'dia') return null;
    var dias = [];
    for (var i = 1; i < linhas.length; i++) {
      var dia = chaveDeData(linhas[i][0]), novas = numero(linhas[i][1]), total = numero(linhas[i][2]);
      if (dia && novas != null && total != null) dias.push({ dia: dia, novas: novas, total: total });
    }
    return dias;
  }

  /**
   * Aba "evolucao" do script: Respostas acumuladas | TDE | REL | CDT | ACD | EIO.
   * @returns {object|null} {passo, pontos, medias} no mesmo formato de analise.js
   */
  function interpretarEvolucao(linhas, codigos) {
    if (!linhas || !linhas.length || normalizar(linhas[0][0]) !== 'respostas acumuladas') return null;
    var cab = linhas[0].map(function (c) { return String(c).trim(); });
    var pos = {};
    codigos.forEach(function (k) { pos[k] = cab.indexOf(k); });
    if (codigos.some(function (k) { return pos[k] < 1; })) return null;
    var pontos = [], medias = {};
    codigos.forEach(function (k) { medias[k] = []; });
    for (var i = 1; i < linhas.length; i++) {
      var n = numero(linhas[i][0]);
      if (n == null) continue;
      pontos.push(n);
      codigos.forEach(function (k) { medias[k].push(numero(linhas[i][pos[k]])); });
    }
    var passo = pontos.length > 1 ? pontos[pontos.length - 1] - pontos[pontos.length - 2] : null;
    return { passo: passo, pontos: pontos, medias: medias };
  }

  /* ---------------------------------------------------------------------- */
  /* Rede (somente navegador)                                                */
  /* ---------------------------------------------------------------------- */

  /**
   * Endereço do gviz. Sem `aba`, usa o gid da aba de respostas; com `aba`,
   * lê a aba pelo nome (abas "coleta" e "evolucao" gravadas pelo script de
   * publicação em ferramentas/apps-script/).
   */
  function urlGviz(planilha, formato, consulta, aba) {
    var partes = [
      'tqx=out:' + formato,
      aba ? 'sheet=' + encodeURIComponent(aba) : 'gid=' + encodeURIComponent(planilha.gid || '0')
    ];
    if (formato === 'json') partes.push('headers=1');
    if (consulta) partes.push('tq=' + encodeURIComponent(consulta));
    partes.push('_=' + Date.now());
    return 'https://docs.google.com/spreadsheets/d/' + encodeURIComponent(planilha.id) + '/gviz/tq?' + partes.join('&');
  }

  function tabelaGvizParaLinhas(tabela) {
    var linhas = [(tabela.cols || []).map(function (c) { return c.label || c.id || ''; })];
    (tabela.rows || []).forEach(function (r) {
      linhas.push((r.c || []).map(function (cel) {
        if (!cel) return '';
        if (typeof cel.v === 'string' && cel.v.indexOf('Date(') === 0) return cel.v;
        if (cel.f != null) return String(cel.f);
        if (cel.v != null) return String(cel.v);
        return '';
      }));
    });
    return linhas;
  }

  var requisicaoAtiva = null;

  /** JSONP no endpoint gviz (resposta chama google.visualization.Query.setResponse). */
  function carregarJSONP(url, tempoLimiteMs) {
    if (requisicaoAtiva) requisicaoAtiva.cancelar();
    return new Promise(function (resolver, rejeitar) {
      var g = window.google = window.google || {};
      g.visualization = g.visualization || {};
      g.visualization.Query = g.visualization.Query || {};
      var script = document.createElement('script');
      var concluida = false;
      var temporizador = setTimeout(function () { encerrar(new Error('a planilha não respondeu a tempo')); }, tempoLimiteMs);
      function encerrar(erro, linhas) {
        if (concluida) return;
        concluida = true;
        clearTimeout(temporizador);
        if (script.parentNode) script.parentNode.removeChild(script);
        requisicaoAtiva = null;
        if (erro) rejeitar(erro); else resolver(linhas);
      }
      requisicaoAtiva = { cancelar: function () { encerrar(new Error('requisição substituída')); } };
      g.visualization.Query.setResponse = function (resposta) {
        if (!resposta || resposta.status === 'error') {
          var detalhe = resposta && resposta.errors && resposta.errors[0];
          var erro = new Error(detalhe ? (detalhe.detailed_message || detalhe.message || detalhe.reason) : 'resposta inválida');
          erro.codigo = detalhe ? detalhe.reason : null;
          encerrar(erro);
          return;
        }
        try {
          encerrar(null, tabelaGvizParaLinhas(resposta.table));
        } catch (e) {
          encerrar(e);
        }
      };
      script.async = true;
      script.referrerPolicy = 'no-referrer';
      script.onerror = function () { encerrar(new Error('o navegador não conseguiu carregar a planilha')); };
      script.src = url;
      document.head.appendChild(script);
    });
  }

  /** CSV por fetch — via reserva; costuma falhar por CORS fora de um servidor. */
  function carregarCSV(url, tempoLimiteMs) {
    var controle = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var temporizador = setTimeout(function () { if (controle) controle.abort(); }, tempoLimiteMs);
    // credentials 'same-origin': um CSV na intranet (mesmo servidor) pode exigir
    // a sessão do usuário; endereços de terceiros nunca recebem cookies.
    return fetch(url, { cache: 'no-store', credentials: 'same-origin', referrerPolicy: 'no-referrer', signal: controle ? controle.signal : undefined })
      .then(function (r) {
        if (!r.ok) throw new Error('erro HTTP ' + r.status);
        return r.text();
      })
      .then(function (texto) {
        clearTimeout(temporizador);
        if (/^\s*<(!doctype|html)/i.test(texto)) throw new Error('a planilha devolveu uma página HTML (verifique o compartilhamento)');
        var linhas = lerCSV(texto);
        if (linhas.length < 1) throw new Error('resposta vazia');
        return linhas;
      }, function (erro) {
        clearTimeout(temporizador);
        throw erro;
      });
  }

  /**
   * Busca as linhas da planilha tentando as vias em ordem.
   * @param {object} config  window.PAINEL_CONFIG
   * @param {function} registrar  recebe {via, ok, mensagem} para o diagnóstico
   * @returns {Promise<{linhas:Array, via:string}>}
   */
  function buscarLinhas(config, registrar) {
    var planilha = config.planilha;
    var limite = (planilha.tempoLimiteSegundos || 15) * 1000;
    var consulta = consultaColunas(config.colunas);
    // Sem via "todas as colunas": se a seleção falhar, o painel avisa em vez de
    // baixar colunas que não usa (que podem conter dado pessoal).
    var vias = [];
    if (planilha.id) {
      vias.push({ nome: 'leitura direta (JSONP)', executar: function () { return carregarJSONP(urlGviz(planilha, 'json', consulta), limite); } });
      vias.push({ nome: 'CSV do gviz', executar: function () { return carregarCSV(urlGviz(planilha, 'csv', consulta), limite); } });
    }
    // Modo intranet: sem planilha do Google, só o CSV do próprio servidor.
    if (planilha.urlPublicadaCsv) {
      vias.push({ nome: 'CSV publicado', executar: function () { return carregarCSV(planilha.urlPublicadaCsv, limite); } });
    }
    var i = 0;
    function proxima() {
      if (i >= vias.length) return Promise.reject(new Error('nenhuma via de leitura funcionou'));
      var via = vias[i++];
      return via.executar().then(function (linhas) {
        registrar({ via: via.nome, ok: true, mensagem: (linhas.length - 1) + ' linha(s) recebida(s)' });
        return { linhas: linhas, via: via.nome };
      }, function (erro) {
        var mensagem = erro && erro.message ? erro.message : String(erro);
        if (erro && erro.codigo === 'invalid_query') {
          mensagem = 'a planilha não tem todas as colunas esperadas (' + consulta.replace('select ', '') +
            '). Confira o mapa de colunas em assets/js/config.js';
        }
        registrar({ via: via.nome, ok: false, mensagem: mensagem });
        return proxima();
      });
    }
    return proxima();
  }

  /**
   * Lê as abas "coleta" e "evolucao" (opcionais). Falha em qualquer uma delas
   * não impede o painel: a evolução passa a ser calculada das respostas.
   * As leituras são sequenciais porque o JSONP do gviz usa um retorno global.
   */
  function buscarAbasAuxiliares(config, codigos, registrar) {
    var planilha = config.planilha;
    var limite = (planilha.tempoLimiteSegundos || 15) * 1000;
    var abas = planilha.id ? (planilha.abas || {}) : {};
    var resultado = { coleta: null, evolucao: null };
    function ler(nome, interpretar, chave) {
      if (!nome) return Promise.resolve();
      return carregarJSONP(urlGviz(planilha, 'json', null, nome), limite).then(function (linhas) {
        resultado[chave] = interpretar(linhas);
        registrar({ via: 'aba "' + nome + '"', ok: resultado[chave] != null, mensagem: resultado[chave] != null ? 'lida' : 'formato não reconhecido; a evolução será calculada das respostas' });
      }, function (erro) {
        registrar({ via: 'aba "' + nome + '"', ok: false, mensagem: (erro && erro.message) || String(erro) });
      });
    }
    return ler(abas.coleta, interpretarColeta, 'coleta')
      .then(function () { return ler(abas.evolucao, function (l) { return interpretarEvolucao(l, codigos); }, 'evolucao'); })
      .then(function () { return resultado; });
  }

  return {
    ORDEM: ORDEM,
    normalizar: normalizar,
    valorLikert: valorLikert,
    temConsentimento: temConsentimento,
    lerCSV: lerCSV,
    lerCarimbo: lerCarimbo,
    normalizarGenero: normalizarGenero,
    normalizarEscolaridade: normalizarEscolaridade,
    ordenarCategorias: ordenarCategorias,
    interpretar: interpretar,
    letraColuna: letraColuna,
    consultaColunas: consultaColunas,
    assinatura: assinatura,
    urlGviz: urlGviz,
    tabelaGvizParaLinhas: tabelaGvizParaLinhas,
    interpretarColeta: interpretarColeta,
    interpretarEvolucao: interpretarEvolucao,
    buscarLinhas: buscarLinhas,
    buscarAbasAuxiliares: buscarAbasAuxiliares
  };
}));
