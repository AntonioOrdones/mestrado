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

  /** Ações sugeridas por dimensão (texto genérico, ligado ao conteúdo da escala). */
  const ACOES = {
    TDE: 'Revisar e ampliar as ações de capacitação e de educação continuada',
    REL: 'Fortalecer canais de participação, diálogo e confiança entre chefias e equipes',
    CDT: 'Melhorar ambiente físico, recursos tecnológicos, bem-estar e segurança no trabalho',
    ACD: 'Revisar critérios, retorno e uso da avaliação de desempenho',
  };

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

  /**
   * @param {Array} respostas  saída de PainelDados.interpretar(...).respostas (já filtrada)
   * @param {object} p  { dims, limiares, privacidade, populacao, amostra }
   */
  function analisar(respostas, p) {
    const dims = p.dims;
    const lim = p.limiares;
    const n = respostas.length;
    // Visões que mostram respostas individuais (pontos, extremos do box plot,
    // contagens de pessoas por situação, evolução) só com recortes maiores:
    // ver docs/adr/0004-protecao-do-anonimato.md.
    const individual = n >= p.privacidade.minimoIndividual;
    const r = {
      n,
      suprimido: n < p.privacidade.minimoGrupo,
      individualPermitido: individual,
      minimoIndividual: p.privacidade.minimoIndividual,
      dimensoes: {},
      ordemDimensoes: dims.map((d) => d.codigo),
    };

    /* Amostra (Barbetta, 2007) */
    const alvos = p.amostra.margensErro.map((e) => ({
      margem: e,
      n: Est.tamanhoAmostra(p.populacao.N, e),
    }));
    const nMeta = Est.tamanhoAmostra(p.populacao.N, p.amostra.margemMeta);
    r.amostra = {
      N: p.populacao.N,
      alvos,
      nMeta,
      progresso: nMeta ? Math.min(1, n / nMeta) : null,
      atingida: nMeta ? n >= nMeta : false,
    };

    /* Notas por respondente e por dimensão */
    const notas = {};
    dims.forEach((d) => {
      notas[d.codigo] = respostas.map((resp) => notaDimensao(resp, d));
    });

    dims.forEach((d) => {
      const vals = notas[d.codigo];
      const validos = vals.filter((v) => v != null);
      const media = Est.media(validos);
      const todosValores = [];
      respostas.forEach((resp) => {
        d.itens.forEach((it) => {
          const v = resp.itens[it.codigo];
          if (v != null) todosValores.push(v);
        });
      });
      const dist = Est.distribuicaoLikert(todosValores);
      const total = todosValores.length;
      const alfa = Est.alfaCronbach(respostas.map((resp) => d.itens.map((it) => resp.itens[it.codigo])));
      r.dimensoes[d.codigo] = {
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
        alfa: alfa && alfa.n >= p.privacidade.minimoIndividual ? alfa : null,
        alfaBruto: alfa,
        respostasItens: total,
        distribuicao: dist,
        concordancia: total
          ? {
              discordam: ((dist[1] + dist[2]) / total) * 100,
              neutros: (dist[3] / total) * 100,
              concordam: ((dist[4] + dist[5]) / total) * 100,
            }
          : null,
        criticos: validos.filter((v) => v < lim.atencao).length,
        itens: d.itens.map((it) => {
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
        }),
      };
    });

    /* Melhor e pior tema; pergunta de menor nota */
    const comMedia = dims.map((d) => r.dimensoes[d.codigo]).filter((x) => x.media != null);
    r.melhorDimensao = comMedia.reduce((a, b) => (!a || b.media > a.media ? b : a), null);
    r.piorDimensao = comMedia.reduce((a, b) => (!a || b.media < a.media ? b : a), null);
    let itens = [];
    dims.forEach((d) => {
      itens = itens.concat(r.dimensoes[d.codigo].itens);
    });
    r.itens = itens;
    r.piorItem = itens.filter((it) => it.media != null).reduce((a, b) => (!a || b.media < a.media ? b : a), null);

    /* Clima geral: todas as respostas de todos os itens */
    const geral = [];
    respostas.forEach((resp) => {
      Object.keys(resp.itens).forEach((k) => {
        if (resp.itens[k] != null) geral.push(resp.itens[k]);
      });
    });
    const distGeral = Est.distribuicaoLikert(geral);
    r.clima = {
      total: geral.length,
      distribuicao: distGeral,
      concordancia: geral.length ? ((distGeral[4] + distGeral[5]) / geral.length) * 100 : null,
    };
    r.clima.situacao =
      r.clima.concordancia == null
        ? null
        : r.clima.concordancia >= lim.concordanciaMeta
          ? 'meta'
          : r.clima.concordancia >= 50
            ? 'atencao'
            : 'critico';

    /* Correlações entre dimensões (exclusão par a par) */
    r.correlacoes = {};
    dims.forEach((a) => {
      r.correlacoes[a.codigo] = {};
      dims.forEach((b) => {
        if (a.codigo === b.codigo) {
          r.correlacoes[a.codigo][b.codigo] = { r: 1, n: null, p: null, ic: null, diagonal: true };
          return;
        }
        const c = Est.pearson(notas[a.codigo], notas[b.codigo]);
        r.correlacoes[a.codigo][b.codigo] = c
          ? {
              r: c.r,
              n: c.n,
              p: Est.pValorPearson(c.r, c.n),
              ic: Est.intervaloFisher(c.r, c.n),
            }
          : null;
      });
    });

    /* Cada prática × identidade: matriz de prioridade e forest plot */
    const resultado = Instrumento.RESULTADO;
    r.comIdentidade = Instrumento.PRATICAS.map((codigo) => {
      const c = r.correlacoes[codigo][resultado];
      const d = r.dimensoes[codigo];
      return {
        codigo,
        nome: d.nome,
        curto: d.curto,
        sigla: d.sigla,
        media: d.media,
        n: c ? c.n : 0,
        r: c ? c.r : null,
        p: c ? c.p : null,
        ic: c ? c.ic : null,
        significativa: c && c.p != null ? c.p < lim.significancia : false,
        quadrante: c ? Est.quadrantePrioridade(d.media, c.r, lim) : null,
      };
    });

    /* Destaques de correlação */
    const praticas = Instrumento.PRATICAS;
    const comR = r.comIdentidade.filter((x) => x.r != null);
    r.maisLigada = comR.reduce((a, b) => (!a || b.r > a.r ? b : a), null);
    r.menosLigada = comR.reduce((a, b) => (!a || b.r < a.r ? b : a), null);
    let parMaisForte = null;
    for (let i = 0; i < praticas.length; i++) {
      for (let j = i + 1; j < praticas.length; j++) {
        const c = r.correlacoes[praticas[i]][praticas[j]];
        if (c && (!parMaisForte || c.r > parMaisForte.r))
          parMaisForte = { a: praticas[i], b: praticas[j], r: c.r, p: c.p, n: c.n };
      }
    }
    r.parPraticasMaisForte = parMaisForte;

    /* Sobreposição de situações críticas (Venn): as duas práticas com mais
       participantes em situação crítica (empate: menor média). */
    const candidatas = praticas
      .map((k) => r.dimensoes[k])
      .filter((d) => d.media != null)
      .sort((a, b) => b.criticos - a.criticos || a.media - b.media);
    if (individual && candidatas.length >= 2) {
      const A = candidatas[0].codigo;
      const B = candidatas[1].codigo;
      const so = { a: 0, b: 0, ambos: 0, nenhum: 0, total: 0 };
      respostas.forEach((_resp, idx) => {
        const va = notas[A][idx];
        const vb = notas[B][idx];
        if (va == null || vb == null) return;
        so.total += 1;
        const ca = va < lim.atencao;
        const cb = vb < lim.atencao;
        if (ca && cb) so.ambos += 1;
        else if (ca) so.a += 1;
        else if (cb) so.b += 1;
        else so.nenhum += 1;
      });
      r.sobreposicao = { a: A, b: B, contagens: so };
    } else {
      r.sobreposicao = null;
    }

    /* Dispersão da relação mais forte com a identidade (ponto a ponto) */
    if (individual && r.maisLigada) {
      const k = r.maisLigada.codigo;
      const pontos = [];
      respostas.forEach((_resp, idx) => {
        const x = notas[k][idx];
        const y = notas[resultado][idx];
        if (x != null && y != null) pontos.push({ x, y });
      });
      r.dispersao = { codigo: k, pontos, reta: Est.regressaoLinear(pontos) };
    } else {
      r.dispersao = null;
    }

    /* Plano de ação sugerido (regra de decisão, não resultado estatístico) */
    const tarefas = r.comIdentidade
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
      acao: 'Manter a coleta aberta e acompanhar os indicadores neste painel',
      quadrante: null,
      prioridade: 'Contínuo',
      ordem: 5,
      inicio: 0,
      fim: 12,
    });
    r.plano = tarefas;
    r.prioritarias = r.comIdentidade.filter((x) => x.quadrante === 'agir' || x.quadrante === 'observar');

    /* Perfil de quem respondeu */
    r.perfil = {
      idade: contar(respostas.map((x) => x.idade)),
      genero: contar(respostas.map((x) => x.genero)),
      escolaridade: contar(respostas.map((x) => x.escolaridade)),
      tempo: contar(respostas.map((x) => x.tempo)),
    };

    /* Evolução: respostas acumuladas por dia e médias acumuladas por ordem */
    const ordenadas = respostas
      .map((resp, idx) => ({
        resp,
        idx,
      }))
      .sort((a, b) => {
        const ta = a.resp.carimbo ? a.resp.carimbo.getTime() : Infinity;
        const tb = b.resp.carimbo ? b.resp.carimbo.getTime() : Infinity;
        return ta - tb || a.idx - b.idx;
      });
    const porDia = {};
    ordenadas.forEach((o) => {
      if (o.resp.carimbo) {
        const k2 = chaveDia(o.resp.carimbo);
        porDia[k2] = (porDia[k2] || 0) + 1;
      }
    });
    let acumulado = 0;
    r.acumuladoPorDia = Object.keys(porDia)
      .sort()
      .map((dia) => {
        acumulado += porDia[dia];
        return { dia, novas: porDia[dia], total: acumulado };
      });
    r.semCarimbo = ordenadas.filter((o) => !o.resp.carimbo).length;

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
    ACOES,
    REGRAS_PLANO,
    pontosDeControle,
    analisar,
  };
});
