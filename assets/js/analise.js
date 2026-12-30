/**
 * Análise — transforma as respostas do recorte em todos os números do painel.
 *
 * Função pura: recebe respostas já interpretadas (dados.js) e parâmetros
 * (config.js) e devolve um objeto com médias, distribuições, correlações,
 * classificações e as sugestões por regra. Nada aqui toca a página, então
 * tudo é testável (tests/analise.test.mjs).
 */
((raiz, fabrica) => {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = fabrica(require('./estatistica.js'), require('./instrumento.js'));
  } else {
    raiz.PainelAnalise = fabrica(raiz.PainelEstatistica, raiz.PainelInstrumento);
  }
})(typeof self !== 'undefined' ? self : this, (Est, Instrumento) => {
  'use strict';

  /** Recomendações e itens de acompanhamento da Tabela 25. */
  const ACOES = {
    TDE: 'Ampliar o acesso regular à capacitação e vincular as trilhas às competências, à ética e aos direitos humanos.',
    REL: 'Criar canais de escuta e comunicar às equipes o que foi feito com as sugestões recebidas.',
    CDT: 'Rever instalações e recursos de trabalho e fortalecer o apoio à saúde mental e à segurança das equipes.',
    ACD: 'Alinhar critérios entre avaliadores, dar retorno regular e combinar metas individuais de desenvolvimento.',
  };

  const ITENS_ACOMPANHAMENTO = {
    TDE: ['TDE5'],
    REL: ['REL1', 'REL2', 'REL4'],
    CDT: ['CDT3', 'CDT4'],
    ACD: ['ACD2', 'ACD3', 'ACD4'],
  };

  function indicadoresDeMonitoramento(ctx, minimo) {
    const medias = ctx.ordemDimensoes
      .map((k) => ctx.dimensoes[k])
      .filter((tema) => tema.n >= minimo)
      .map((tema) => ({ nome: tema.sigla, valor: tema.media }));
    if (medias.length && ctx.clima.concordancia != null) {
      medias.push({ nome: 'Concordância geral', valor: ctx.clima.concordancia, percentual: true });
    }
    return medias;
  }

  /** Somente agregados com o número mínimo de respostas válidas no recorte. */
  function indicadoresDeGestao(ctx, codigo, minimo) {
    if (ctx.suprimido) return [];
    if (codigo === 'PAINEL') return indicadoresDeMonitoramento(ctx, minimo);
    const d = ctx.dimensoes[codigo];
    if (d.n < minimo) return [];
    const medidas = [{ nome: 'Média', valor: d.media }];
    if (['ACD', 'CDT'].includes(codigo) && d.n >= ctx.minimoIndividual && ctx.individualPermitido) {
      medidas.push({ nome: 'Situação crítica', valor: (100 * d.criticos) / d.n, percentual: true });
    }
    for (const item of d.itens) {
      if (ITENS_ACOMPANHAMENTO[codigo].includes(item.codigo) && item.n >= minimo) {
        medidas.push({ nome: item.codigo, valor: item.media });
      }
    }
    return medidas;
  }

  /** Regra de decisão do plano: quadrante da matriz → prioridade e janela (meses). */
  const REGRAS_PLANO = {
    agir: { prioridade: 'Prioridade máxima', ordem: 1, inicio: 0, fim: 8 },
    observar: { prioridade: 'Prioridade alta', ordem: 2, inicio: 1, fim: 9 },
    manter: { prioridade: 'Prioridade média', ordem: 3, inicio: 2, fim: 8 },
    forte: { prioridade: 'Consolidar', ordem: 4, inicio: 0, fim: 12 },
  };

  function chaveDia(data) {
    const m = String(data.getMonth() + 1).padStart(2, '0');
    const d = String(data.getDate()).padStart(2, '0');
    return `${data.getFullYear()}-${m}-${d}`;
  }

  function contar(lista) {
    const mapa = {};
    lista.forEach((v) => {
      if (v) mapa[v] = (mapa[v] || 0) + 1;
    });
    return mapa;
  }

  /** Nota de um respondente numa dimensão = média dos itens respondidos. */
  function notaDimensao(resposta, dim) {
    return Est.media(dim.itens.map((it) => resposta.itens[it.codigo]));
  }

  /**
   * Pontos de controle da evolução: n, n − k, n − 2k, ... (só os ≥ k), em
   * ordem crescente. O primeiro bloco tem de k a 2k − 1 pessoas; os demais, k.
   */
  function pontosDeControle(n, k) {
    const pontos = [];
    for (let c = n; c >= k; c -= k) pontos.unshift(c);
    return pontos;
  }

  function evolucaoEmBlocos(ordenadas, notas, dims, k) {
    const pontos = pontosDeControle(ordenadas.length, k);
    const series = {};
    dims.forEach((d) => {
      let soma = 0;
      let cont = 0;
      let i = 0;
      series[d.codigo] = pontos.map((c) => {
        for (; i < c; i++) {
          const v = notas[d.codigo][ordenadas[i].idx];
          if (v != null) {
            soma += v;
            cont += 1;
          }
        }
        return cont ? soma / cont : null;
      });
    });
    return { passo: k, pontos, medias: series };
  }

  /* ---------- Partes da análise (funções puras, chamadas por analisar) ---------- */

  /** Meta da coleta: o maior valor entre o mínimo calculado e a meta operacional (null sem os dois). */
  function metaDaColeta(nMinimo, metaOperacional) {
    const operacional = Number(metaOperacional) > 0 ? Math.ceil(Number(metaOperacional)) : 0;
    return Math.max(nMinimo || 0, operacional) || null;
  }

  /** Progresso da coleta e marcos alcançados com n respostas. */
  function marcosDaColeta(n, nMinimo, nMeta) {
    return {
      progresso: nMeta ? Math.min(1, n / nMeta) : null,
      minimoAtingido: nMinimo ? n >= nMinimo : false,
      atingida: nMeta ? n >= nMeta : false,
    };
  }

  /**
   * Meta de respostas pela análise de poder (teste F global da regressão linear múltipla;
   * Cohen, 1988, 1992; Faul et al., 2007, 2009) e progresso da coleta com n respostas.
   * O mínimo é calculado com os parâmetros de config.js; a meta é o maior valor entre esse
   * mínimo e a meta operacional. Com parâmetros inválidos, nMinimo fica null.
   * @param {number} n - Respostas válidas
   * @param {object} a - config.amostra {preditores, tamanhoEfeito, alfa, poder, metaOperacional}
   */
  function planoAmostral(n, a) {
    const p = a || {};
    const minimo = Est.tamanhoAmostraRegressao(p.preditores, p.tamanhoEfeito, p.alfa, p.poder) || {
      n: null,
      poder: null,
    };
    const nMeta = metaDaColeta(minimo.n, p.metaOperacional);
    return Object.assign(
      {
        preditores: p.preditores,
        preditoresSaoAsPraticas: p.preditores === Instrumento.PRATICAS.length,
        tamanhoEfeito: p.tamanhoEfeito,
        efeitoCohen: Est.compararEfeitoF2(p.tamanhoEfeito),
        alfa: p.alfa,
        poderPretendido: p.poder,
        nMinimo: minimo.n,
        poderNoMinimo: minimo.poder,
        nMeta,
        poderAtual: Est.poderRegressao(n, p.preditores, p.tamanhoEfeito, p.alfa),
      },
      marcosDaColeta(n, minimo.n, nMeta),
    );
  }

  /** Nota de cada respondente em cada tema (null quando faltam respostas). */
  function notasPorDimensao(respostas, dims) {
    const notas = {};
    dims.forEach((d) => {
      notas[d.codigo] = respostas.map((resp) => notaDimensao(resp, d));
    });
    return notas;
  }

  /** Todas as respostas dadas aos itens de um tema. */
  function valoresDosItens(respostas, d) {
    const todosValores = [];
    respostas.forEach((resp) => {
      d.itens.forEach((it) => {
        const v = resp.itens[it.codigo];
        if (v != null) todosValores.push(v);
      });
    });
    return todosValores;
  }

  /** Percentuais de discordância, neutralidade e concordância de uma distribuição 1–5. */
  function concordanciaDe(dist, total) {
    if (!total) return null;
    return {
      discordam: ((dist[1] + dist[2]) / total) * 100,
      neutros: (dist[3] / total) * 100,
      concordam: ((dist[4] + dist[5]) / total) * 100,
    };
  }

  function resumoItem(it, d, respostas, lim) {
    const v = respostas.map((resp) => resp.itens[it.codigo]).filter((x) => x != null);
    const m = Est.media(v);
    return {
      codigo: it.codigo,
      rotulo: it.rotulo,
      texto: it.texto,
      dimensao: d.codigo,
      n: v.length,
      media: m,
      situacao: Est.classificarNota(m, lim),
    };
  }

  /** Todos os números de um tema: média, dispersão, confiabilidade, distribuição e itens. */
  function resumoDimensao(d, respostas, notas, contexto) {
    const { individual, lim, minimoIndividual } = contexto;
    const validos = notas[d.codigo].filter((v) => v != null);
    const media = Est.media(validos);
    const todosValores = valoresDosItens(respostas, d);
    const dist = Est.distribuicaoLikert(todosValores);
    const total = todosValores.length;
    const alfa = Est.alfaCronbach(respostas.map((resp) => d.itens.map((it) => resp.itens[it.codigo])));
    return {
      codigo: d.codigo,
      nome: d.nome,
      curto: d.curto,
      sigla: d.sigla,
      descricao: d.descricao,
      n: validos.length,
      media,
      desvio: Est.desvioPadrao(validos),
      resumo: individual ? Est.resumoCincoNumeros(validos) : null,
      boxplot: individual ? Est.estatisticasBoxplot(validos) : null,
      situacao: Est.classificarNota(media, lim),
      alfa: alfa && alfa.n >= minimoIndividual ? alfa : null,
      alfaBruto: alfa,
      respostasItens: total,
      distribuicao: dist,
      concordancia: concordanciaDe(dist, total),
      criticos: validos.filter((v) => v < lim.atencao).length,
      itens: d.itens.map((it) => resumoItem(it, d, respostas, lim)),
    };
  }

  /** Maior e menor valor de um campo numa lista (o primeiro, em caso de empate). */
  function extremo(lista, campo, maior) {
    return lista.reduce((a, b) => {
      if (!a) return b;
      return (maior ? b[campo] > a[campo] : b[campo] < a[campo]) ? b : a;
    }, null);
  }

  /** Situação do clima geral pela concordância (meta, atenção a partir de 50 %, crítico). */
  function situacaoClima(concordancia, lim) {
    if (concordancia == null) return null;
    if (concordancia >= lim.concordanciaMeta) return 'meta';
    return concordancia >= 50 ? 'atencao' : 'critico';
  }

  /** Clima geral: todas as respostas de todos os itens. */
  function climaGeral(respostas, lim) {
    const geral = [];
    respostas.forEach((resp) => {
      Object.keys(resp.itens).forEach((k) => {
        if (resp.itens[k] != null) geral.push(resp.itens[k]);
      });
    });
    const distGeral = Est.distribuicaoLikert(geral);
    const clima = {
      total: geral.length,
      distribuicao: distGeral,
      concordancia: geral.length ? ((distGeral[4] + distGeral[5]) / geral.length) * 100 : null,
    };
    clima.situacao = situacaoClima(clima.concordancia, lim);
    return clima;
  }

  /** Correlação de Pearson de um par de temas, com valor-p e intervalo (exclusão par a par). */
  function correlacaoPar(xs, ys) {
    const c = Est.pearson(xs, ys);
    if (!c) return null;
    return { r: c.r, n: c.n, p: Est.pValorPearson(c.r, c.n), ic: Est.intervaloFisher(c.r, c.n) };
  }

  function matrizCorrelacoes(dims, notas) {
    const correlacoes = {};
    dims.forEach((a) => {
      correlacoes[a.codigo] = {};
      dims.forEach((b) => {
        correlacoes[a.codigo][b.codigo] =
          a.codigo === b.codigo
            ? { r: 1, n: null, p: null, ic: null, diagonal: true }
            : correlacaoPar(notas[a.codigo], notas[b.codigo]);
      });
    });
    return correlacoes;
  }

  /** Uma prática × identidade: correlação, significância e quadrante da matriz de prioridade. */
  function ligacaoComIdentidade(codigo, r, lim) {
    const c = r.correlacoes[codigo][Instrumento.RESULTADO];
    const d = r.dimensoes[codigo];
    const base = { codigo, nome: d.nome, curto: d.curto, sigla: d.sigla, media: d.media };
    if (!c) return Object.assign(base, { n: 0, r: null, p: null, ic: null, significativa: false, quadrante: null });
    return Object.assign(base, {
      n: c.n,
      r: c.r,
      p: c.p,
      ic: c.ic,
      significativa: c.p != null ? c.p < lim.significancia : false,
      quadrante: Est.quadrantePrioridade(d.media, c.r, lim),
    });
  }

  /** O par de práticas com a correlação mais forte entre si. */
  function parMaisForte(correlacoes, praticas) {
    let par = null;
    for (let i = 0; i < praticas.length; i++) {
      for (let j = i + 1; j < praticas.length; j++) {
        const c = correlacoes[praticas[i]][praticas[j]];
        if (c && (!par || c.r > par.r)) par = { a: praticas[i], b: praticas[j], r: c.r, p: c.p, n: c.n };
      }
    }
    return par;
  }

  /** Classe de uma pessoa no diagrama de Venn: crítica nas duas práticas, em uma ou em nenhuma. */
  function classeVenn(criticaA, criticaB) {
    if (criticaA && criticaB) return 'ambos';
    if (criticaA) return 'a';
    return criticaB ? 'b' : 'nenhum';
  }

  /** Sobreposição de situações críticas (Venn): as duas práticas com mais participantes em
   *  situação crítica (empate: menor média). */
  function sobreposicaoCriticos(r, respostas, notas, contexto) {
    const candidatas = Instrumento.PRATICAS.map((k) => r.dimensoes[k])
      .filter((d) => d.media != null)
      .sort((a, b) => b.criticos - a.criticos || a.media - b.media);
    if (!contexto.individual || candidatas.length < 2) return null;
    const A = candidatas[0].codigo;
    const B = candidatas[1].codigo;
    const so = { a: 0, b: 0, ambos: 0, nenhum: 0, total: 0 };
    respostas.forEach((_resp, idx) => {
      const va = notas[A][idx];
      const vb = notas[B][idx];
      if (va == null || vb == null) return;
      so.total += 1;
      so[classeVenn(va < contexto.lim.atencao, vb < contexto.lim.atencao)] += 1;
    });
    return { a: A, b: B, contagens: so };
  }

  /** Dispersão, ponto a ponto, da prática mais ligada à identidade. */
  function dispersaoMaisLigada(r, respostas, notas, individual) {
    if (!individual || !r.maisLigada) return null;
    const k = r.maisLigada.codigo;
    const pontos = [];
    respostas.forEach((_resp, idx) => {
      const x = notas[k][idx];
      const y = notas[Instrumento.RESULTADO][idx];
      if (x != null && y != null) pontos.push({ x, y });
    });
    return { codigo: k, pontos, reta: Est.regressaoLinear(pontos) };
  }

  /** Plano de ação sugerido (regra de decisão, não resultado estatístico). */
  function planoDeAcao(comIdentidade) {
    const tarefas = comIdentidade
      .filter((x) => x.quadrante)
      .map((x) => {
        const regra = REGRAS_PLANO[x.quadrante];
        return {
          codigo: x.codigo,
          rotulo: x.curto,
          acao: ACOES[x.codigo],
          quadrante: x.quadrante,
          prioridade: regra.prioridade,
          ordem: regra.ordem,
          inicio: regra.inicio,
          fim: regra.fim,
        };
      })
      .sort((a, b) => a.ordem - b.ordem);
    tarefas.push({
      codigo: 'PAINEL',
      rotulo: 'Monitoramento contínuo',
      acao: 'Designar uma equipe, comparar as médias e o clima geral entre as ondas e divulgar os resultados agregados.',
      quadrante: null,
      prioridade: 'Contínuo',
      ordem: 5,
      inicio: 0,
      fim: 12,
    });
    return tarefas;
  }

  /** Respostas na ordem de chegada (sem carimbo, no fim, na ordem das linhas). */
  function ordemDeChegada(respostas) {
    return respostas
      .map((resp, idx) => ({ resp, idx }))
      .sort((a, b) => {
        const ta = a.resp.carimbo ? a.resp.carimbo.getTime() : Infinity;
        const tb = b.resp.carimbo ? b.resp.carimbo.getTime() : Infinity;
        return ta - tb || a.idx - b.idx;
      });
  }

  /** Respostas novas e acumuladas por dia. */
  function acumuladoPorDia(ordenadas) {
    const porDia = {};
    ordenadas.forEach((o) => {
      if (o.resp.carimbo) {
        const k2 = chaveDia(o.resp.carimbo);
        porDia[k2] = (porDia[k2] || 0) + 1;
      }
    });
    let acumulado = 0;
    return Object.keys(porDia)
      .sort()
      .map((dia) => {
        acumulado += porDia[dia];
        return { dia, novas: porDia[dia], total: acumulado };
      });
  }

  /**
   * Evolução: respostas acumuladas por dia e médias acumuladas em blocos. A média acumulada é
   * calculada só nos pontos n, n − k, n − 2k, ... (k = minimoGrupo): entre dois pontos seguidos
   * entram sempre k pessoas, então a diferença entre eles revela no máximo a média de um grupo
   * de k, nunca a nota de uma única pessoa. Sem nenhuma data, a ordem das linhas não é a ordem
   * de chegada (a planilha pública do script é embaralhada) e a evolução não é calculada.
   */
  function evolucao(r, respostas, notas, contexto) {
    const { dims, individual, p } = contexto;
    const ordenadas = ordemDeChegada(respostas);
    r.acumuladoPorDia = acumuladoPorDia(ordenadas);
    r.semCarimbo = ordenadas.filter((o) => !o.resp.carimbo).length;
    r.semDatas = r.n > 0 && r.semCarimbo === r.n;
    r.evolucao = individual && !r.semDatas ? evolucaoEmBlocos(ordenadas, notas, dims, p.privacidade.minimoGrupo) : null;
    // Com a planilha do script de publicação, as respostas não têm data: a contagem diária e a
    // evolução vêm das abas "coleta" e "evolucao", sempre sobre todas as respostas liberadas
    // (não mudam com os filtros).
    r.evolucaoGeral = false;
    const aux = p.auxiliares;
    if (aux && aux.coleta && aux.coleta.length) {
      r.acumuladoPorDia = aux.coleta;
      r.semCarimbo = 0;
      r.semDatas = false;
      r.evolucaoGeral = true;
    }
    if (aux && aux.evolucao && aux.evolucao.pontos.length) {
      r.evolucao = aux.evolucao;
      r.evolucaoGeral = true;
    }
  }

  /**
   * @param {Array} respostas  saída de PainelDados.interpretar(...).respostas (já filtrada)
   * @param {object} p  { dims, limiares, privacidade, amostra, auxiliares }
   */
  function analisar(respostas, p) {
    const dims = p.dims;
    const lim = p.limiares;
    const n = respostas.length;
    // Visões que mostram respostas individuais (pontos, extremos do box plot,
    // contagens de pessoas por situação, evolução) só com recortes maiores:
    // ver docs/adr/0004-protecao-do-anonimato.md.
    const individual = n >= p.privacidade.minimoIndividual;
    const contexto = { dims, lim, individual, minimoIndividual: p.privacidade.minimoIndividual, p };
    const r = {
      n,
      suprimido: n < p.privacidade.minimoGrupo,
      individualPermitido: individual,
      minimoIndividual: p.privacidade.minimoIndividual,
      dimensoes: {},
      ordemDimensoes: dims.map((d) => d.codigo),
    };
    r.amostra = planoAmostral(n, p.amostra);

    const notas = notasPorDimensao(respostas, dims);
    dims.forEach((d) => {
      r.dimensoes[d.codigo] = resumoDimensao(d, respostas, notas, contexto);
    });

    /* Melhor e pior tema; pergunta de menor nota */
    const comMedia = dims.map((d) => r.dimensoes[d.codigo]).filter((x) => x.media != null);
    r.melhorDimensao = extremo(comMedia, 'media', true);
    r.piorDimensao = extremo(comMedia, 'media', false);
    r.itens = dims.reduce((todos, d) => todos.concat(r.dimensoes[d.codigo].itens), []);
    r.piorItem = extremo(
      r.itens.filter((it) => it.media != null),
      'media',
      false,
    );

    r.clima = climaGeral(respostas, lim);
    r.correlacoes = matrizCorrelacoes(dims, notas);

    /* Cada prática × identidade: matriz de prioridade e forest plot; destaques */
    r.comIdentidade = Instrumento.PRATICAS.map((codigo) => ligacaoComIdentidade(codigo, r, lim));
    const comR = r.comIdentidade.filter((x) => x.r != null);
    r.maisLigada = extremo(comR, 'r', true);
    r.menosLigada = extremo(comR, 'r', false);
    r.parPraticasMaisForte = parMaisForte(r.correlacoes, Instrumento.PRATICAS);

    r.sobreposicao = sobreposicaoCriticos(r, respostas, notas, contexto);
    r.dispersao = dispersaoMaisLigada(r, respostas, notas, individual);
    r.plano = planoDeAcao(r.comIdentidade).map((tarefa) =>
      Object.assign({}, tarefa, { indicadores: indicadoresDeGestao(r, tarefa.codigo, p.privacidade.minimoGrupo) }),
    );
    r.prioritarias = r.comIdentidade.filter((x) => x.quadrante === 'agir' || x.quadrante === 'observar');

    /* Perfil de quem respondeu */
    r.perfil = {
      idade: contar(respostas.map((x) => x.idade)),
      genero: contar(respostas.map((x) => x.genero)),
      escolaridade: contar(respostas.map((x) => x.escolaridade)),
      tempo: contar(respostas.map((x) => x.tempo)),
    };

    evolucao(r, respostas, notas, contexto);
    return r;
  }

  return {
    ACOES,
    REGRAS_PLANO,
    pontosDeControle,
    planoAmostral,
    analisar,
  };
});
