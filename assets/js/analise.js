/**
 * Análise — transforma as respostas do recorte em todos os números do painel.
 *
 * Função pura: recebe respostas já interpretadas (dados.js) e parâmetros
 * (config.js) e devolve um objeto com médias, distribuições, correlações,
 * classificações e as sugestões por regra. Nada aqui toca a página, então
 * tudo é testável (tests/analise.test.mjs).
 */
(function (raiz, fabrica) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = fabrica(require('./estatistica.js'), require('./instrumento.js'));
  } else {
    raiz.PainelAnalise = fabrica(raiz.PainelEstatistica, raiz.PainelInstrumento);
  }
}(typeof self !== 'undefined' ? self : this, function (Est, Instrumento) {
  'use strict';

  /** Ações sugeridas por dimensão (texto genérico, ligado ao conteúdo da escala). */
  var ACOES = {
    TDE: 'Revisar e ampliar as ações de capacitação e de educação continuada',
    REL: 'Fortalecer canais de participação, diálogo e confiança entre chefias e equipes',
    CDT: 'Melhorar ambiente físico, recursos tecnológicos, bem-estar e segurança no trabalho',
    ACD: 'Revisar critérios, retorno e uso da avaliação de desempenho'
  };

  /** Regra de decisão do plano: quadrante da matriz → prioridade e janela (meses). */
  var REGRAS_PLANO = {
    agir: { prioridade: 'Prioridade máxima', ordem: 1, inicio: 0, fim: 8 },
    observar: { prioridade: 'Prioridade alta', ordem: 2, inicio: 1, fim: 9 },
    manter: { prioridade: 'Prioridade média', ordem: 3, inicio: 2, fim: 8 },
    forte: { prioridade: 'Consolidar', ordem: 4, inicio: 0, fim: 12 }
  };

  function chaveDia(data) {
    var m = String(data.getMonth() + 1).padStart(2, '0');
    var d = String(data.getDate()).padStart(2, '0');
    return data.getFullYear() + '-' + m + '-' + d;
  }

  function contar(lista) {
    var mapa = {};
    lista.forEach(function (v) { if (v) mapa[v] = (mapa[v] || 0) + 1; });
    return mapa;
  }

  /** Nota de um respondente numa dimensão = média dos itens respondidos. */
  function notaDimensao(resposta, dim) {
    return Est.media(dim.itens.map(function (it) { return resposta.itens[it.codigo]; }));
  }

  /**
   * Pontos de controle da evolução: n, n − k, n − 2k, ... (só os ≥ k), em
   * ordem crescente. O primeiro bloco tem de k a 2k − 1 pessoas; os demais, k.
   */
  function pontosDeControle(n, k) {
    var pontos = [];
    for (var c = n; c >= k; c -= k) pontos.unshift(c);
    return pontos;
  }

  function evolucaoEmBlocos(ordenadas, notas, dims, k) {
    var pontos = pontosDeControle(ordenadas.length, k);
    var series = {};
    dims.forEach(function (d) {
      var soma = 0, cont = 0, i = 0;
      series[d.codigo] = pontos.map(function (c) {
        for (; i < c; i++) {
          var v = notas[d.codigo][ordenadas[i].idx];
          if (v != null) { soma += v; cont += 1; }
        }
        return cont ? soma / cont : null;
      });
    });
    return { passo: k, pontos: pontos, medias: series };
  }

  /**
   * @param {Array} respostas  saída de PainelDados.interpretar(...).respostas (já filtrada)
   * @param {object} p  { dims, limiares, privacidade, populacao, amostra }
   */
  function analisar(respostas, p) {
    var dims = p.dims;
    var lim = p.limiares;
    var n = respostas.length;
    // Visões que mostram respostas individuais (pontos, extremos do box plot,
    // contagens de pessoas por situação, evolução) só com recortes maiores:
    // ver docs/adr/0004-protecao-do-anonimato.md.
    var individual = n >= p.privacidade.minimoIndividual;
    var r = {
      n: n,
      suprimido: n < p.privacidade.minimoGrupo,
      individualPermitido: individual,
      minimoIndividual: p.privacidade.minimoIndividual,
      dimensoes: {},
      ordemDimensoes: dims.map(function (d) { return d.codigo; })
    };

    /* Amostra (Barbetta, 2007) */
    var alvos = p.amostra.margensErro.map(function (e) {
      return { margem: e, n: Est.tamanhoAmostra(p.populacao.N, e) };
    });
    var nMeta = Est.tamanhoAmostra(p.populacao.N, p.amostra.margemMeta);
    r.amostra = {
      N: p.populacao.N,
      alvos: alvos,
      nMeta: nMeta,
      progresso: nMeta ? Math.min(1, n / nMeta) : null,
      atingida: nMeta ? n >= nMeta : false
    };

    /* Notas por respondente e por dimensão */
    var notas = {};
    dims.forEach(function (d) {
      notas[d.codigo] = respostas.map(function (resp) { return notaDimensao(resp, d); });
    });

    dims.forEach(function (d) {
      var vals = notas[d.codigo];
      var validos = vals.filter(function (v) { return v != null; });
      var media = Est.media(validos);
      var todosValores = [];
      respostas.forEach(function (resp) {
        d.itens.forEach(function (it) {
          var v = resp.itens[it.codigo];
          if (v != null) todosValores.push(v);
        });
      });
      var dist = Est.distribuicaoLikert(todosValores);
      var total = todosValores.length;
      var alfa = Est.alfaCronbach(respostas.map(function (resp) {
        return d.itens.map(function (it) { return resp.itens[it.codigo]; });
      }));
      r.dimensoes[d.codigo] = {
        codigo: d.codigo,
        nome: d.nome,
        curto: d.curto,
        sigla: d.sigla,
        descricao: d.descricao,
        n: validos.length,
        media: media,
        desvio: Est.desvioPadrao(validos),
        resumo: individual ? Est.resumoCincoNumeros(validos) : null,
        boxplot: individual ? Est.estatisticasBoxplot(validos) : null,
        situacao: Est.classificarNota(media, lim),
        alfa: (alfa && alfa.n >= p.privacidade.minimoIndividual) ? alfa : null,
        alfaBruto: alfa,
        respostasItens: total,
        distribuicao: dist,
        concordancia: total ? {
          discordam: (dist[1] + dist[2]) / total * 100,
          neutros: dist[3] / total * 100,
          concordam: (dist[4] + dist[5]) / total * 100
        } : null,
        criticos: validos.filter(function (v) { return v < lim.atencao; }).length,
        itens: d.itens.map(function (it) {
          var v = respostas.map(function (resp) { return resp.itens[it.codigo]; }).filter(function (x) { return x != null; });
          var m = Est.media(v);
          return { codigo: it.codigo, rotulo: it.rotulo, texto: it.texto, dimensao: d.codigo, n: v.length, media: m, situacao: Est.classificarNota(m, lim) };
        })
      };
    });

    /* Melhor e pior tema; pergunta de menor nota */
    var comMedia = dims.map(function (d) { return r.dimensoes[d.codigo]; }).filter(function (x) { return x.media != null; });
    r.melhorDimensao = comMedia.reduce(function (a, b) { return (!a || b.media > a.media) ? b : a; }, null);
    r.piorDimensao = comMedia.reduce(function (a, b) { return (!a || b.media < a.media) ? b : a; }, null);
    var itens = [];
    dims.forEach(function (d) { itens = itens.concat(r.dimensoes[d.codigo].itens); });
    r.itens = itens;
    r.piorItem = itens.filter(function (it) { return it.media != null; })
      .reduce(function (a, b) { return (!a || b.media < a.media) ? b : a; }, null);

    /* Clima geral: todas as respostas de todos os itens */
    var geral = [];
    respostas.forEach(function (resp) {
      Object.keys(resp.itens).forEach(function (k) { if (resp.itens[k] != null) geral.push(resp.itens[k]); });
    });
    var distGeral = Est.distribuicaoLikert(geral);
    r.clima = {
      total: geral.length,
      distribuicao: distGeral,
      concordancia: geral.length ? (distGeral[4] + distGeral[5]) / geral.length * 100 : null
    };
    r.clima.situacao = r.clima.concordancia == null ? null :
      (r.clima.concordancia >= lim.concordanciaMeta ? 'meta' : (r.clima.concordancia >= 50 ? 'atencao' : 'critico'));

    /* Correlações entre dimensões (exclusão par a par) */
    r.correlacoes = {};
    dims.forEach(function (a) {
      r.correlacoes[a.codigo] = {};
      dims.forEach(function (b) {
        if (a.codigo === b.codigo) { r.correlacoes[a.codigo][b.codigo] = { r: 1, n: null, p: null, ic: null, diagonal: true }; return; }
        var c = Est.pearson(notas[a.codigo], notas[b.codigo]);
        r.correlacoes[a.codigo][b.codigo] = c ? {
          r: c.r,
          n: c.n,
          p: Est.pValorPearson(c.r, c.n),
          ic: Est.intervaloFisher(c.r, c.n)
        } : null;
      });
    });

    /* Cada prática × identidade: matriz de prioridade e forest plot */
    var resultado = Instrumento.RESULTADO;
    r.comIdentidade = Instrumento.PRATICAS.map(function (codigo) {
      var c = r.correlacoes[codigo][resultado];
      var d = r.dimensoes[codigo];
      return {
        codigo: codigo,
        nome: d.nome,
        curto: d.curto,
        sigla: d.sigla,
        media: d.media,
        n: c ? c.n : 0,
        r: c ? c.r : null,
        p: c ? c.p : null,
        ic: c ? c.ic : null,
        significativa: c && c.p != null ? c.p < lim.significancia : false,
        quadrante: c ? Est.quadrantePrioridade(d.media, c.r, lim) : null
      };
    });

    /* Destaques de correlação */
    var praticas = Instrumento.PRATICAS;
    var comR = r.comIdentidade.filter(function (x) { return x.r != null; });
    r.maisLigada = comR.reduce(function (a, b) { return (!a || b.r > a.r) ? b : a; }, null);
    r.menosLigada = comR.reduce(function (a, b) { return (!a || b.r < a.r) ? b : a; }, null);
    var parMaisForte = null;
    for (var i = 0; i < praticas.length; i++) {
      for (var j = i + 1; j < praticas.length; j++) {
        var c = r.correlacoes[praticas[i]][praticas[j]];
        if (c && (!parMaisForte || c.r > parMaisForte.r)) parMaisForte = { a: praticas[i], b: praticas[j], r: c.r, p: c.p, n: c.n };
      }
    }
    r.parPraticasMaisForte = parMaisForte;

    /* Sobreposição de situações críticas (Venn): as duas práticas com mais
       participantes em situação crítica (empate: menor média). */
    var candidatas = praticas.map(function (k) { return r.dimensoes[k]; })
      .filter(function (d) { return d.media != null; })
      .sort(function (a, b) { return (b.criticos - a.criticos) || (a.media - b.media); });
    if (individual && candidatas.length >= 2) {
      var A = candidatas[0].codigo, B = candidatas[1].codigo;
      var so = { a: 0, b: 0, ambos: 0, nenhum: 0, total: 0 };
      respostas.forEach(function (resp, idx) {
        var va = notas[A][idx], vb = notas[B][idx];
        if (va == null || vb == null) return;
        so.total += 1;
        var ca = va < lim.atencao, cb = vb < lim.atencao;
        if (ca && cb) so.ambos += 1; else if (ca) so.a += 1; else if (cb) so.b += 1; else so.nenhum += 1;
      });
      r.sobreposicao = { a: A, b: B, contagens: so };
    } else {
      r.sobreposicao = null;
    }

    /* Dispersão da relação mais forte com a identidade (ponto a ponto) */
    if (individual && r.maisLigada) {
      var k = r.maisLigada.codigo;
      var pontos = [];
      respostas.forEach(function (resp, idx) {
        var x = notas[k][idx], y = notas[resultado][idx];
        if (x != null && y != null) pontos.push({ x: x, y: y });
      });
      r.dispersao = { codigo: k, pontos: pontos, reta: Est.regressaoLinear(pontos) };
    } else {
      r.dispersao = null;
    }

    /* Plano de ação sugerido (regra de decisão, não resultado estatístico) */
    var tarefas = r.comIdentidade.filter(function (x) { return x.quadrante; }).map(function (x) {
      var regra = REGRAS_PLANO[x.quadrante];
      return {
        codigo: x.codigo,
        rotulo: x.curto,
        acao: ACOES[x.codigo],
        quadrante: x.quadrante,
        prioridade: regra.prioridade,
        ordem: regra.ordem,
        inicio: regra.inicio,
        fim: regra.fim
      };
    }).sort(function (a, b) { return a.ordem - b.ordem; });
    tarefas.push({ codigo: 'PAINEL', rotulo: 'Monitoramento contínuo', acao: 'Manter a coleta aberta e acompanhar os indicadores neste painel', quadrante: null, prioridade: 'Contínuo', ordem: 5, inicio: 0, fim: 12 });
    r.plano = tarefas;
    r.prioritarias = r.comIdentidade.filter(function (x) { return x.quadrante === 'agir' || x.quadrante === 'observar'; });

    /* Perfil de quem respondeu */
    r.perfil = {
      idade: contar(respostas.map(function (x) { return x.idade; })),
      genero: contar(respostas.map(function (x) { return x.genero; })),
      escolaridade: contar(respostas.map(function (x) { return x.escolaridade; })),
      tempo: contar(respostas.map(function (x) { return x.tempo; }))
    };

    /* Evolução: respostas acumuladas por dia e médias acumuladas por ordem */
    var ordenadas = respostas.map(function (resp, idx) { return { resp: resp, idx: idx }; })
      .sort(function (a, b) {
        var ta = a.resp.carimbo ? a.resp.carimbo.getTime() : Infinity;
        var tb = b.resp.carimbo ? b.resp.carimbo.getTime() : Infinity;
        return (ta - tb) || (a.idx - b.idx);
      });
    var porDia = {};
    ordenadas.forEach(function (o) {
      if (o.resp.carimbo) { var k2 = chaveDia(o.resp.carimbo); porDia[k2] = (porDia[k2] || 0) + 1; }
    });
    var acumulado = 0;
    r.acumuladoPorDia = Object.keys(porDia).sort().map(function (dia) {
      acumulado += porDia[dia];
      return { dia: dia, novas: porDia[dia], total: acumulado };
    });
    r.semCarimbo = ordenadas.filter(function (o) { return !o.resp.carimbo; }).length;

    /* Evolução das médias em blocos: a média acumulada é calculada só nos
       pontos n, n − k, n − 2k, ... (k = minimoGrupo). Entre dois pontos
       seguidos entram sempre k pessoas, então a diferença entre eles revela
       no máximo a média de um grupo de k — nunca a nota de uma única pessoa,
       como aconteceria com a média recalculada resposta a resposta. */
    // Sem nenhuma data, a ordem das linhas não é a ordem de chegada (a planilha
    // pública do script é embaralhada): a evolução não seria interpretável.
    r.semDatas = n > 0 && r.semCarimbo === n;
    r.evolucao = individual && !r.semDatas ? evolucaoEmBlocos(ordenadas, notas, dims, p.privacidade.minimoGrupo) : null;

    /* Com a planilha do script de publicação, as respostas não têm data: a
       contagem diária e a evolução vêm das abas "coleta" e "evolucao", sempre
       sobre todas as respostas liberadas (não mudam com os filtros). */
    r.evolucaoGeral = false;
    if (p.auxiliares && p.auxiliares.coleta && p.auxiliares.coleta.length) {
      r.acumuladoPorDia = p.auxiliares.coleta;
      r.semCarimbo = 0;
      r.semDatas = false;
      r.evolucaoGeral = true;
    }
    if (p.auxiliares && p.auxiliares.evolucao && p.auxiliares.evolucao.pontos.length) {
      r.evolucao = p.auxiliares.evolucao;
      r.evolucaoGeral = true;
    }

    return r;
  }

  return {
    ACOES: ACOES,
    REGRAS_PLANO: REGRAS_PLANO,
    pontosDeControle: pontosDeControle,
    analisar: analisar
  };
}));
