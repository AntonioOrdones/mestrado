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
((raiz, fabrica) => {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = fabrica(require('./instrumento.js'));
  } else {
    raiz.PainelDados = fabrica(raiz.PainelInstrumento);
  }
})(typeof self !== 'undefined' ? self : this, (Instrumento) => {
  'use strict';

  const ORDEM = {
    idade: ['De 18 a 24 anos', 'De 25 a 34 anos', 'De 35 a 44 anos', 'De 45 a 54 anos', '55 anos ou mais'],
    genero: ['Feminino', 'Masculino', 'Outro', 'Prefiro não informar'],
    escolaridade: ['Até o ensino médio', 'Ensino superior', 'Pós-graduação', 'Outra'],
    tempo: [
      'Até 6 meses',
      'Mais de 6 meses até 1 ano',
      'Mais de 1 ano até 3 anos',
      'Mais de 3 anos até 5 anos',
      'Mais de 5 anos',
    ],
  };

  const LIKERT = new Map([
    ['discordo totalmente', 1],
    ['discordo', 2],
    ['nem concordo nem discordo', 3],
    ['concordo', 4],
    ['concordo totalmente', 5],
  ]);

  /** Minúsculas, sem acentos e com espaços simples. */
  function normalizar(valor) {
    return String(valor == null ? '' : valor)
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  }

  function limpar(valor) {
    const s = String(valor == null ? '' : valor)
      .replace(/\s+/g, ' ')
      .trim();
    return s || null;
  }

  /** Converte a resposta textual (ou numérica) da escala Likert em 1–5. */
  function valorLikert(valor) {
    if (typeof valor === 'number') {
      return valor >= 1 && valor <= 5 && Math.round(valor) === valor ? valor : null;
    }
    const s = normalizar(valor)
      .replace(/[,.;:]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!s) return null;
    if (LIKERT.has(s)) return LIKERT.get(s);
    const m = s.match(/^([1-5])(?:\s|$|[-–—)])/);
    return m ? Number(m[1]) : null;
  }

  /** Aceite do TCLE: "Li e concordo em participar…" (e não "Não concordo…"). */
  function temConsentimento(valor) {
    const s = normalizar(valor);
    return s.includes('concordo em participar') && !/^nao\b/.test(s);
  }

  /* Leitor de CSV (RFC 4180): um autômato de dois estados, dentro e fora de aspas. Cada
     passo recebe a posição atual e devolve a posição do último caractere consumido. */

  function fecharCampo(leitor) {
    leitor.linha.push(leitor.campo);
    leitor.campo = '';
  }

  /** Fecha a linha; linhas sem nenhum campo preenchido são descartadas. */
  function fecharLinha(leitor) {
    fecharCampo(leitor);
    if (leitor.linha.some((x) => x !== '')) leitor.linhas.push(leitor.linha);
    leitor.linha = [];
  }

  /** Dentro de aspas: aspas duplicadas viram uma aspa; uma aspa sozinha fecha o campo. */
  function passoDentroDeAspas(t, i, leitor) {
    const c = t[i];
    if (c !== '"') {
      leitor.campo += c;
      return i;
    }
    if (t[i + 1] === '"') {
      leitor.campo += '"';
      return i + 1;
    }
    leitor.aspas = false;
    return i;
  }

  /** Fora de aspas: vírgula fecha o campo; quebra de linha (LF, CR ou CRLF) fecha a linha. */
  function passoForaDeAspas(t, i, leitor) {
    const c = t[i];
    if (c === '"') leitor.aspas = true;
    else if (c === ',') fecharCampo(leitor);
    else if (c === '\n' || c === '\r') {
      fecharLinha(leitor);
      return c === '\r' && t[i + 1] === '\n' ? i + 1 : i;
    } else leitor.campo += c;
    return i;
  }

  /** Leitor de CSV (RFC 4180): aspas, aspas duplicadas, CRLF e BOM. */
  function lerCSV(texto) {
    const t = String(texto == null ? '' : texto).replace(/^\ufeff/, '');
    const leitor = { linhas: [], linha: [], campo: '', aspas: false };
    for (let i = 0; i < t.length; i++) {
      i = leitor.aspas ? passoDentroDeAspas(t, i, leitor) : passoForaDeAspas(t, i, leitor);
    }
    if (leitor.campo !== '' || leitor.linha.length) fecharLinha(leitor);
    return leitor.linhas;
  }

  function dataValida(ano, mes, dia, h, mi, s) {
    const d = new Date(ano, mes, dia, h || 0, mi || 0, s || 0);
    return d.getFullYear() === ano && d.getMonth() === mes && d.getDate() === dia ? d : null;
  }

  /**
   * Formatos de carimbo aceitos, na ordem de tentativa: posição do ano, do mês e do dia nos
   * grupos da expressão e base do mês (o gviz conta os meses de 0 a 11). Hora, minuto e
   * segundo são sempre os grupos 4, 5 e 6.
   */
  const FORMATOS_CARIMBO = [
    { re: /^Date\((\d+),(\d+),(\d+)(?:,(\d+),(\d+)(?:,(\d+))?)?\)$/, ano: 1, mes: 2, dia: 3, mesBase: 0 },
    {
      re: /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[ ,T]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/,
      ano: 3,
      mes: 2,
      dia: 1,
      mesBase: 1,
    },
    { re: /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?/, ano: 1, mes: 2, dia: 3, mesBase: 1 },
  ];

  /** Hora, minuto e segundo de um carimbo (0 quando faltam). */
  function horario(m) {
    return [4, 5, 6].map((g) => +(m[g] || 0));
  }

  /**
   * Carimbo de data/hora do Google Forms. Aceita dd/mm/aaaa[ hh:mm[:ss]],
   * Date(a,m,d,h,mi,s) do gviz (mês de 0 a 11) e aaaa-mm-dd[Thh:mm[:ss]].
   */
  function lerCarimbo(valor) {
    if (valor instanceof Date) return Number.isNaN(valor.getTime()) ? null : valor;
    const s = String(valor == null ? '' : valor).trim();
    if (!s) return null;
    for (const f of FORMATOS_CARIMBO) {
      const m = s.match(f.re);
      if (m) return dataValida(+m[f.ano], +m[f.mes] - f.mesBase, +m[f.dia], ...horario(m));
    }
    return null;
  }

  /** Gênero: respostas livres ("Outro: …") viram "Outro" — o texto não é exibido. */
  function normalizarGenero(valor) {
    const s = normalizar(valor);
    if (!s) return null;
    if (s === 'feminino') return 'Feminino';
    if (s === 'masculino') return 'Masculino';
    if (s.indexOf('prefiro nao') === 0) return 'Prefiro não informar';
    return 'Outro';
  }

  /** Escolaridade agregada em 3 níveis (menos granular = menos risco de identificação). */
  function normalizarEscolaridade(valor) {
    const s = normalizar(valor);
    if (!s) return null;
    if (/\bpos\b|pos-|especializ|mestrad|doutor|\bmba\b/.test(s)) return 'Pós-graduação';
    if (/superior|graduac|faculdade/.test(s)) return 'Ensino superior';
    if (/medio|fundamental/.test(s)) return 'Até o ensino médio';
    return 'Outra';
  }

  /** Ordena categorias: primeiro as conhecidas, depois pelo primeiro número do texto. */
  function ordenarCategorias(valores, ordemConhecida) {
    const unicos = [];
    valores.forEach((v) => {
      if (v && !unicos.includes(v)) unicos.push(v);
    });
    const conhecida = ordemConhecida || [];
    function numero(t) {
      const m = String(t).match(/\d+/);
      return m ? Number(m[0]) : Infinity;
    }
    return unicos.sort((a, b) => {
      const ia = conhecida.indexOf(a);
      const ib = conhecida.indexOf(b);
      if (ia !== -1 || ib !== -1) {
        if (ia === -1) return 1;
        if (ib === -1) return -1;
        return ia - ib;
      }
      const na = numero(a);
      const nb = numero(b);
      if (na !== nb) return na - nb;
      return a.localeCompare(b, 'pt-BR');
    });
  }

  /** Aviso quando a planilha tem menos colunas que o mapa de config.js espera. */
  function avisoColunas(cabecalho, colunas, totalItens) {
    const esperadas =
      Math.max(
        colunas.tempo,
        colunas.escolaridade,
        colunas.genero,
        colunas.idade,
        colunas.primeiroItem + totalItens - 1,
      ) + 1;
    if (!cabecalho.length || cabecalho.length >= esperadas) return null;
    return `A planilha tem ${cabecalho.length} colunas; o painel espera pelo menos ${esperadas}. Confira o mapa de colunas em assets/js/config.js.`;
  }

  function linhaPreenchida(l) {
    return l.some((x) => String(x == null ? '' : x).trim() !== '');
  }

  /** Uma resposta com consentimento: notas dos itens e perfil, e a contagem do funil. */
  function lerResposta(l, colunas, codigos, funil) {
    const nPraticas = codigos.length - 6;
    const itens = {};
    codigos.forEach((codigo, j) => {
      itens[codigo] = valorLikert(l[colunas.primeiroItem + j]);
    });
    const praticasOk = codigos.slice(0, nPraticas).every((k) => itens[k] != null);
    const identidadeOk = codigos.slice(nPraticas).every((k) => itens[k] != null);
    if (praticasOk) funil.praticasCompletas += 1;
    if (praticasOk && identidadeOk) funil.identidadeCompleta += 1;
    return {
      carimbo: lerCarimbo(l[colunas.carimbo]),
      idade: limpar(l[colunas.idade]),
      genero: normalizarGenero(l[colunas.genero]),
      escolaridade: normalizarEscolaridade(l[colunas.escolaridade]),
      tempo: limpar(l[colunas.tempo]),
      itens,
    };
  }

  /**
   * Interpreta as linhas da planilha (a primeira é o cabeçalho).
   * @param {Array<Array<string>>} linhas
   * @param {object} colunas  índices (base 0) definidos em config.js
   * @returns {{respostas:Array, funil:object, avisos:Array<string>}}
   */
  function interpretar(linhas, colunas) {
    const codigos = Instrumento.codigosItens();
    const funil = { linhas: 0, consentimento: 0, praticasCompletas: 0, identidadeCompleta: 0 };
    const respostas = [];
    const aviso = avisoColunas(linhas[0] || [], colunas, codigos.length);
    const avisos = aviso ? [aviso] : [];
    for (let i = 1; i < linhas.length; i++) {
      const l = linhas[i] || [];
      if (!linhaPreenchida(l)) continue;
      funil.linhas += 1;
      if (!temConsentimento(l[colunas.consentimento])) continue;
      funil.consentimento += 1;
      respostas.push(lerResposta(l, colunas, codigos, funil));
    }
    return { respostas, funil, avisos };
  }

  /** Letra da coluna da planilha (0 → A, 26 → AA). */
  function letraColuna(indice) {
    let s = '';
    let n = indice + 1;
    while (n > 0) {
      const resto = (n - 1) % 26;
      s = String.fromCharCode(65 + resto) + s;
      n = Math.floor((n - 1) / 26);
    }
    return s;
  }

  /** Cláusula `select` do gviz com as colunas da primeira até a última usada. */
  function consultaColunas(colunas) {
    const ultima = Math.max(
      colunas.carimbo,
      colunas.consentimento,
      colunas.idade,
      colunas.genero,
      colunas.escolaridade,
      colunas.tempo,
      colunas.primeiroItem + Instrumento.codigosItens().length - 1,
    );
    const letras = [];
    for (let i = 0; i <= ultima; i++) letras.push(letraColuna(i));
    return `select ${letras.join(',')}`;
  }

  /** Impressão digital simples (djb2) das linhas — evita redesenhar sem mudança. */
  function assinatura(linhas) {
    const s = JSON.stringify(linhas);
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return `${(h >>> 0).toString(16)}:${linhas.length}`;
  }

  /** Data "dd/mm/aaaa" (ou Date(...) do gviz) em chave "aaaa-mm-dd". */
  function chaveDeData(valor) {
    const d = lerCarimbo(valor);
    if (!d) return null;
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function numero(valor) {
    if (typeof valor === 'number') return Number.isFinite(valor) ? valor : null;
    let t = String(valor == null ? '' : valor).trim();
    if (!t) return null;
    // Aceita 3.25 (gravado pelo script) e 3,25 (exibição em pt-BR).
    if (/^-?\d+,\d+$/.test(t)) t = t.replace(',', '.');
    const v = Number(t);
    return Number.isFinite(v) ? v : null;
  }

  /**
   * Aba "coleta" do script: Dia | Novas respostas válidas | Total acumulado.
   * @returns {Array|null} [{dia, novas, total}] ou null se a aba não tiver esse formato
   */
  function interpretarColeta(linhas) {
    if (!linhas || !linhas.length || normalizar(linhas[0][0]) !== 'dia') return null;
    const dias = [];
    for (let i = 1; i < linhas.length; i++) {
      const dia = chaveDeData(linhas[i][0]);
      const novas = numero(linhas[i][1]);
      const total = numero(linhas[i][2]);
      if (dia && novas != null && total != null) dias.push({ dia, novas, total });
    }
    return dias;
  }

  /**
   * Aba "evolucao" do script: Respostas acumuladas | TDE | REL | CDT | ACD | EIO.
   * @returns {object|null} {passo, pontos, medias} no mesmo formato de analise.js
   */
  function interpretarEvolucao(linhas, codigos) {
    if (!linhas || !linhas.length || normalizar(linhas[0][0]) !== 'respostas acumuladas') return null;
    const cab = linhas[0].map((c) => String(c).trim());
    const pos = {};
    codigos.forEach((k) => {
      pos[k] = cab.indexOf(k);
    });
    if (codigos.some((k) => pos[k] < 1)) return null;
    const pontos = [];
    const medias = {};
    codigos.forEach((k) => {
      medias[k] = [];
    });
    for (let i = 1; i < linhas.length; i++) {
      const n = numero(linhas[i][0]);
      if (n == null) continue;
      pontos.push(n);
      codigos.forEach((k) => {
        medias[k].push(numero(linhas[i][pos[k]]));
      });
    }
    const passo = pontos.length > 1 ? pontos[pontos.length - 1] - pontos[pontos.length - 2] : null;
    return { passo, pontos, medias };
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
    const partes = [
      `tqx=out:${formato}`,
      aba ? `sheet=${encodeURIComponent(aba)}` : `gid=${encodeURIComponent(planilha.gid || '0')}`,
    ];
    if (formato === 'json') partes.push('headers=1');
    if (consulta) partes.push(`tq=${encodeURIComponent(consulta)}`);
    partes.push(`_=${Date.now()}`);
    return `https://docs.google.com/spreadsheets/d/${encodeURIComponent(planilha.id)}/gviz/tq?${partes.join('&')}`;
  }
  /**
   * Converte a tabela do gviz (cols/rows) em linhas de texto, como as do CSV.
   * @param {{cols: object[], rows: object[]}} tabela
   * @returns {string[][]}
   */

  /** Texto de uma célula do gviz: data no formato Date(…), valor formatado ou valor bruto. */
  function textoCelulaGviz(cel) {
    if (!cel) return '';
    if (typeof cel.v === 'string' && cel.v.indexOf('Date(') === 0) return cel.v;
    if (cel.f != null) return String(cel.f);
    return cel.v != null ? String(cel.v) : '';
  }

  function tabelaGvizParaLinhas(tabela) {
    const linhas = [(tabela.cols || []).map((c) => c.label || c.id || '')];
    (tabela.rows || []).forEach((r) => {
      linhas.push((r.c || []).map(textoCelulaGviz));
    });
    return linhas;
  }

  /**
   * Erro de uma resposta do gviz (status "error" ou resposta vazia), com o motivo informado
   * pelo Google; null quando a resposta é válida.
   * @param {object} resposta
   * @returns {Error|null}
   */
  function erroGviz(resposta) {
    if (resposta && resposta.status !== 'error') return null;
    const detalhe = resposta && resposta.errors && resposta.errors[0];
    const erro = new Error(
      detalhe ? detalhe.detailed_message || detalhe.message || detalhe.reason : 'resposta inválida',
    );
    erro.codigo = detalhe ? detalhe.reason : null;
    return erro;
  }

  let requisicaoAtiva = null;

  /** JSONP no endpoint gviz (resposta chama google.visualization.Query.setResponse). */
  function carregarJSONP(url, tempoLimiteMs) {
    if (requisicaoAtiva) requisicaoAtiva.cancelar();
    return new Promise((resolver, rejeitar) => {
      window.google = window.google || {};
      const g = window.google;
      g.visualization = g.visualization || {};
      g.visualization.Query = g.visualization.Query || {};
      const script = document.createElement('script');
      let concluida = false;
      const temporizador = setTimeout(() => {
        encerrar(new Error('a planilha não respondeu a tempo'));
      }, tempoLimiteMs);
      function encerrar(erro, linhas) {
        if (concluida) return;
        concluida = true;
        clearTimeout(temporizador);
        if (script.parentNode) script.parentNode.removeChild(script);
        requisicaoAtiva = null;
        if (erro) rejeitar(erro);
        else resolver(linhas);
      }
      requisicaoAtiva = {
        cancelar() {
          encerrar(new Error('requisição substituída'));
        },
      };
      g.visualization.Query.setResponse = (resposta) => {
        const erro = erroGviz(resposta);
        if (erro) {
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
      script.onerror = () => {
        encerrar(new Error('o navegador não conseguiu carregar a planilha'));
      };
      script.src = url;
      document.head.appendChild(script);
    });
  }

  /** CSV por fetch — via reserva; costuma falhar por CORS fora de um servidor. */
  function carregarCSV(url, tempoLimiteMs) {
    const controle = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const temporizador = setTimeout(() => {
      if (controle) controle.abort();
    }, tempoLimiteMs);
    // credentials 'same-origin': um CSV na intranet (mesmo servidor) pode exigir
    // a sessão do usuário; endereços de terceiros nunca recebem cookies.
    return fetch(url, {
      cache: 'no-store',
      credentials: 'same-origin',
      referrerPolicy: 'no-referrer',
      signal: controle ? controle.signal : undefined,
    })
      .then((r) => {
        if (!r.ok) throw new Error(`erro HTTP ${r.status}`);
        return r.text();
      })
      .then(
        (texto) => {
          clearTimeout(temporizador);
          if (/^\s*<(!doctype|html)/i.test(texto))
            throw new Error('a planilha devolveu uma página HTML (verifique o compartilhamento)');
          const linhas = lerCSV(texto);
          if (linhas.length < 1) throw new Error('resposta vazia');
          return linhas;
        },
        (erro) => {
          clearTimeout(temporizador);
          throw erro;
        },
      );
  }

  /**
   * Busca as linhas da planilha tentando as vias em ordem.
   * @param {object} config  window.PAINEL_CONFIG
   * @param {function} registrar  recebe {via, ok, mensagem} para o diagnóstico
   * @returns {Promise<{linhas:Array, via:string}>}
   */
  function buscarLinhas(config, registrar) {
    const planilha = config.planilha;
    const limite = (planilha.tempoLimiteSegundos || 15) * 1000;
    const consulta = consultaColunas(config.colunas);
    // Sem via "todas as colunas": se a seleção falhar, o painel avisa em vez de
    // baixar colunas que não usa (que podem conter dado pessoal).
    const vias = [];
    if (planilha.id) {
      vias.push({
        nome: 'leitura direta (JSONP)',
        executar() {
          return carregarJSONP(urlGviz(planilha, 'json', consulta), limite);
        },
      });
      vias.push({
        nome: 'CSV do gviz',
        executar() {
          return carregarCSV(urlGviz(planilha, 'csv', consulta), limite);
        },
      });
    }
    // Modo intranet: sem planilha do Google, só o CSV do próprio servidor.
    if (planilha.urlPublicadaCsv) {
      vias.push({
        nome: 'CSV publicado',
        executar() {
          return carregarCSV(planilha.urlPublicadaCsv, limite);
        },
      });
    }
    let i = 0;
    function proxima() {
      if (i >= vias.length) return Promise.reject(new Error('nenhuma via de leitura funcionou'));
      const via = vias[i++];
      return via.executar().then(
        (linhas) => {
          registrar({ via: via.nome, ok: true, mensagem: `${linhas.length - 1} linha(s) recebida(s)` });
          return { linhas, via: via.nome };
        },
        (erro) => {
          let mensagem = erro && erro.message ? erro.message : String(erro);
          if (erro && erro.codigo === 'invalid_query') {
            mensagem = `a planilha não tem todas as colunas esperadas (${consulta.replace('select ', '')}). Confira o mapa de colunas em assets/js/config.js`;
          }
          registrar({ via: via.nome, ok: false, mensagem });
          return proxima();
        },
      );
    }
    return proxima();
  }

  /**
   * Lê as abas "coleta" e "evolucao" (opcionais). Falha em qualquer uma delas
   * não impede o painel: a evolução passa a ser calculada das respostas.
   * As leituras são sequenciais porque o JSONP do gviz usa um retorno global.
   */
  function buscarAbasAuxiliares(config, codigos, registrar) {
    const planilha = config.planilha;
    const limite = (planilha.tempoLimiteSegundos || 15) * 1000;
    const abas = planilha.id ? planilha.abas || {} : {};
    const resultado = { coleta: null, evolucao: null };
    function ler(nome, interpretar, chave) {
      if (!nome) return Promise.resolve();
      return carregarJSONP(urlGviz(planilha, 'json', null, nome), limite).then(
        (linhas) => {
          resultado[chave] = interpretar(linhas);
          registrar({
            via: `aba "${nome}"`,
            ok: resultado[chave] != null,
            mensagem:
              resultado[chave] != null ? 'lida' : 'formato não reconhecido; a evolução será calculada das respostas',
          });
        },
        (erro) => {
          registrar({ via: `aba "${nome}"`, ok: false, mensagem: (erro && erro.message) || String(erro) });
        },
      );
    }
    return ler(abas.coleta, interpretarColeta, 'coleta')
      .then(() => ler(abas.evolucao, (l) => interpretarEvolucao(l, codigos), 'evolucao'))
      .then(() => resultado);
  }

  return {
    ORDEM,
    normalizar,
    valorLikert,
    temConsentimento,
    lerCSV,
    lerCarimbo,
    normalizarGenero,
    normalizarEscolaridade,
    ordenarCategorias,
    interpretar,
    letraColuna,
    consultaColunas,
    assinatura,
    urlGviz,
    tabelaGvizParaLinhas,
    interpretarColeta,
    interpretarEvolucao,
    buscarLinhas,
    buscarAbasAuxiliares,
  };
});
