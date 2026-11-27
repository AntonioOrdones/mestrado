/**
 * Gráficos do painel (Chart.js 4 + plugin de box plot).
 *
 * As cores vêm dos tokens CSS (assets/css/tema-pmdf.css), lidos na hora: o
 * gráfico nunca declara cor própria. Semântica de cor do PMDF Design System:
 * verde = meta atingida (concluído), amarelo = atenção (sempre com contorno
 * azul), vermelho = crítico, azul = medida/total, azul-60 = referência.
 * Toda informação de cor também aparece em texto (rótulos, legendas, tabelas).
 */
(function () {
  'use strict';

  var F = window.PainelFormato;
  var instancias = {};
  var cor = {};
  var reduzirMovimento = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function token(nome) {
    return getComputedStyle(document.documentElement).getPropertyValue(nome).trim();
  }

  function comAlfa(hex, alfa) {
    var h = hex.replace('#', '');
    var r = parseInt(h.substring(0, 2), 16), g = parseInt(h.substring(2, 4), 16), b = parseInt(h.substring(4, 6), 16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + alfa + ')';
  }

  function iniciar() {
    cor = {
      azul: token('--pmdf-azul'), azulApoio: token('--pmdf-azul-apoio'), azul80: token('--pmdf-azul-80'),
      azul60: token('--pmdf-azul-60'), azul40: token('--pmdf-azul-40'), azul20: token('--pmdf-azul-20'),
      azul10: token('--pmdf-azul-10'), azul05: token('--pmdf-azul-05'),
      amarelo: token('--pmdf-amarelo'), amarelo10: token('--pmdf-amarelo-10'), amareloInk: token('--pmdf-amarelo-ink'),
      vermelho: token('--pmdf-vermelho'), vermelho10: token('--pmdf-vermelho-10'), vermelhoInk: token('--pmdf-vermelho-ink'),
      verde: token('--pmdf-verde'), verde10: token('--pmdf-verde-10'), verdeInk: token('--pmdf-verde-ink'),
      texto: token('--pmdf-texto'), textoSec: token('--pmdf-texto-secundario'), borda: token('--pmdf-borda'),
      branco: token('--pmdf-branco')
    };
    var d = Chart.defaults;
    d.font.family = token('--pmdf-fonte');
    d.font.size = 13;
    d.color = cor.textoSec;
    d.borderColor = cor.borda;
    d.responsive = true;
    d.maintainAspectRatio = false;
    d.locale = 'pt-BR';
    if (reduzirMovimento) { d.animation = false; } else { d.animation.duration = 350; }
    var t = d.plugins.tooltip;
    t.backgroundColor = cor.azul;
    t.titleColor = cor.branco;
    t.bodyColor = cor.branco;
    t.borderColor = cor.azul;
    t.padding = 10;
    t.cornerRadius = 4;
    t.boxPadding = 4;
    t.titleFont = { weight: '700' };
    d.plugins.legend.labels.boxWidth = 12;
    d.plugins.legend.labels.boxHeight = 12;
    d.plugins.legend.labels.padding = 12;
    d.plugins.legend.labels.color = cor.texto;
  }

  /* ---------- utilitários ------------------------------------------------ */

  function destruir(id) {
    if (instancias[id]) { instancias[id].destroy(); delete instancias[id]; }
  }

  function destruirTudo() {
    Object.keys(instancias).forEach(destruir);
  }

  function criar(id, config) {
    destruir(id);
    var el = document.getElementById(id);
    if (!el) return null;
    instancias[id] = new Chart(el, config);
    return instancias[id];
  }

  function figuraDe(id) {
    var el = document.getElementById(id);
    return el ? el.closest('.grafico') : null;
  }

  /** Mostra o estado "dados ausentes" (gov.br DS v4) no lugar do gráfico. */
  function vazio(id, mensagem) {
    destruir(id);
    var fig = figuraDe(id);
    if (!fig) return;
    fig.classList.add('grafico--vazio');
    var aviso = fig.querySelector('.grafico__vazio');
    if (aviso) { aviso.textContent = mensagem; aviso.hidden = false; }
  }

  function cheio(id) {
    var fig = figuraDe(id);
    if (!fig) return;
    fig.classList.remove('grafico--vazio');
    var aviso = fig.querySelector('.grafico__vazio');
    if (aviso) aviso.hidden = true;
  }

  function rotular(id, texto) {
    var el = document.getElementById(id);
    if (el) el.setAttribute('aria-label', texto);
  }

  function corSituacao(s) {
    if (s === 'meta') return { fundo: cor.verde, borda: cor.verde, texto: cor.verdeInk };
    if (s === 'atencao') return { fundo: cor.amarelo, borda: cor.azul, texto: cor.amareloInk };
    if (s === 'critico') return { fundo: cor.vermelho, borda: cor.vermelho, texto: cor.vermelhoInk };
    return { fundo: cor.azul20, borda: cor.azul40, texto: cor.textoSec };
  }

  function quebrarTexto(texto, largura) {
    var palavras = String(texto).split(' '), linhas = [], atual = '';
    palavras.forEach(function (p) {
      if ((atual + ' ' + p).trim().length > largura) { if (atual) linhas.push(atual); atual = p; }
      else { atual = (atual + ' ' + p).trim(); }
    });
    if (atual) linhas.push(atual);
    return linhas;
  }

  /** Rótulo de eixo em várias linhas (Chart.js aceita uma lista de linhas). */
  function rotuloEmLinhas(texto, largura) {
    var linhas = quebrarTexto(texto, largura);
    return linhas.length > 1 ? linhas : String(texto);
  }

  /** Largura disponível para a figura, para adaptar rótulos a telas estreitas. */
  function larguraFigura(id) {
    var el = document.getElementById(id);
    var fig = el && el.closest('.grafico');
    return fig && fig.clientWidth ? fig.clientWidth : 800;
  }

  /** Linha de referência vertical ou horizontal desenhada sobre o gráfico. */
  function pluginReferencia(id, eixo, valor, rotulo) {
    return {
      id: id,
      afterDatasetsDraw: function (ch) {
        var area = ch.chartArea, escala = ch.scales[eixo];
        if (!escala) return;
        var pos = escala.getPixelForValue(valor);
        var c = ch.ctx;
        c.save();
        c.strokeStyle = cor.azul60;
        c.lineWidth = 1.5;
        c.setLineDash([5, 4]);
        c.beginPath();
        if (eixo === 'x') { c.moveTo(pos, area.top); c.lineTo(pos, area.bottom); }
        else { c.moveTo(area.left, pos); c.lineTo(area.right, pos); }
        c.stroke();
        if (rotulo) {
          // Rótulo fora da área de dados (acima dela, no eixo x) para não cobrir barras;
          // o gráfico que usa rótulo no eixo x reserva espaço com layout.padding.top.
          c.setLineDash([]);
          c.fillStyle = cor.azulApoio;
          c.font = '600 12px ' + Chart.defaults.font.family;
          if (eixo === 'x') { c.textAlign = 'center'; c.textBaseline = 'bottom'; c.fillText(rotulo, pos, area.top - 4); }
          else { c.textAlign = 'right'; c.fillText(rotulo, area.right - 4, pos - 6); }
        }
        c.restore();
      }
    };
  }

  /* ---------- 02 · Clima ------------------------------------------------- */

  function termometro(ctx, lim) {
    var id = 'g-termometro';
    var pct = ctx.clima.concordancia;
    if (pct == null) { vazio(id, 'Ainda não há respostas suficientes.'); return; }
    cheio(id);
    var s = corSituacao(ctx.clima.situacao);
    var nomes = { meta: 'meta atingida', atencao: 'atenção', critico: 'crítico' };
    criar(id, {
      type: 'doughnut',
      data: {
        labels: ['Concordam', 'Demais respostas'],
        datasets: [{ data: [pct, 100 - pct], backgroundColor: [s.fundo, cor.azul10], borderColor: [s.borda, cor.azul20], borderWidth: [ctx.clima.situacao === 'atencao' ? 2 : 0, 0], circumference: 180, rotation: 270 }]
      },
      options: {
        cutout: '70%',
        layout: { padding: { top: 8, bottom: 4 } },
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: function (c) { return ' ' + c.label + ': ' + F.percentual(c.raw, 1); } } }
        }
      },
      plugins: [{
        id: 'centroTermometro',
        afterDraw: function (ch) {
          var arco = ch.getDatasetMeta(0).data[0];
          if (!arco) return;
          var c = ch.ctx, x = arco.x, y = arco.y;
          c.save();
          c.textAlign = 'center';
          c.fillStyle = cor.texto;
          c.font = '700 30px ' + Chart.defaults.font.family;
          c.fillText(F.percentual(pct, 0), x, y - 26);
          c.font = '600 13px ' + Chart.defaults.font.family;
          c.fillStyle = cor.textoSec;
          c.fillText('concordam · ' + nomes[ctx.clima.situacao], x, y - 6);
          var ang = Math.PI + (lim.concordanciaMeta / 100) * Math.PI;
          c.strokeStyle = cor.azul;
          c.lineWidth = 2;
          c.beginPath();
          c.moveTo(x + Math.cos(ang) * (arco.innerRadius - 4), y + Math.sin(ang) * (arco.innerRadius - 4));
          c.lineTo(x + Math.cos(ang) * (arco.outerRadius + 6), y + Math.sin(ang) * (arco.outerRadius + 6));
          c.stroke();
          c.font = '600 11px ' + Chart.defaults.font.family;
          c.fillStyle = cor.azulApoio;
          c.textAlign = Math.cos(ang) >= 0 ? 'left' : 'right';
          c.fillText('meta ' + F.percentual(lim.concordanciaMeta), x + Math.cos(ang) * (arco.outerRadius + 10), y + Math.sin(ang) * (arco.outerRadius + 10));
          c.restore();
        }
      }]
    });
    rotular(id, 'Termômetro: ' + F.percentual(pct, 0) + ' de todas as respostas são de concordância; situação: ' +
      nomes[ctx.clima.situacao] + ' (meta de ' + F.percentual(lim.concordanciaMeta) + ').');
  }

  var ROTULOS_ESCALA = ['1 · Discordo totalmente', '2 · Discordo', '3 · Neutro', '4 · Concordo', '5 · Concordo totalmente'];

  function mistura(ctx) {
    var id = 'g-mistura';
    var total = ctx.clima.total;
    if (!total) { vazio(id, 'Ainda não há respostas suficientes.'); return; }
    cheio(id);
    var dist = ctx.clima.distribuicao;
    var cores = [cor.vermelhoInk, cor.vermelho, cor.azul20, cor.azul60, cor.azul];
    var pcts = [1, 2, 3, 4, 5].map(function (k) { return dist[k] / total * 100; });
    criar(id, {
      type: 'bar',
      data: {
        labels: ['Respostas'],
        datasets: pcts.map(function (p, i) {
          return { label: ROTULOS_ESCALA[i] + ' — ' + F.percentual(p, 0), data: [p], backgroundColor: cores[i], borderColor: cor.branco, borderWidth: 1, borderSkipped: false, barPercentage: 0.9, categoryPercentage: 1 };
        })
      },
      options: {
        indexAxis: 'y',
        scales: {
          x: { stacked: true, min: 0, max: 100, ticks: { callback: function (v) { return F.percentual(v); } }, grid: { color: cor.borda } },
          y: { stacked: true, display: false }
        },
        plugins: {
          legend: { position: 'bottom', align: 'start' },
          tooltip: { callbacks: { title: function () { return 'Todas as respostas'; }, label: function (c) { var k = c.datasetIndex + 1; return ' ' + ROTULOS_ESCALA[c.datasetIndex] + ': ' + F.inteiro(dist[k]) + ' (' + F.percentual(c.raw, 1) + ')'; } } }
        }
      }
    });
    rotular(id, 'Distribuição de todas as respostas: ' + pcts.map(function (p, i) { return ROTULOS_ESCALA[i] + ' ' + F.percentual(p, 0); }).join('; ') + '.');
  }

  /* ---------- 03 · Evolução ---------------------------------------------- */

  function acumulado(ctx) {
    var id = 'g-acumulado';
    var serie = ctx.acumuladoPorDia;
    if (!serie.length) {
      vazio(id, ctx.n ? 'A contagem por dia aparece quando a fonte de dados informa as datas (aba “coleta” da planilha pública).' : 'Ainda não há respostas.');
      return;
    }
    var rotulos = serie.map(function (p) { return F.diaCurto(p.dia); });
    var valores = serie.map(function (p) { return p.total; });
    cheio(id);
    var total = valores[valores.length - 1] || 0;
    var maximo = Math.max(total, ctx.amostra.nMeta || 0) * 1.12;
    var referencias = ctx.amostra.alvos.filter(function (a) { return a.n && a.n <= maximo; }).map(function (a, i) {
      return pluginReferencia('alvo' + i, 'y', a.n, 'mínimo para ±' + F.percentual(a.margem * 100) + ': ' + F.inteiro(a.n));
    });
    criar(id, {
      type: 'line',
      data: { labels: rotulos, datasets: [{ label: 'Total de respostas', data: valores, borderColor: cor.azul, backgroundColor: comAlfa(cor.azul, 0.1), fill: true, tension: 0.2, pointRadius: valores.length > 30 ? 0 : 3, pointBackgroundColor: cor.azul, stepped: false }] },
      options: {
        scales: {
          x: { ticks: { maxTicksLimit: 8 }, grid: { display: false }, title: { display: true, text: 'Dia' } },
          y: { beginAtZero: true, suggestedMax: maximo, ticks: { precision: 0 }, title: { display: true, text: 'Respostas acumuladas' } }
        },
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: function (c) { return ' Total até aqui: ' + F.inteiro(c.raw); } } }
        }
      },
      plugins: referencias
    });
    rotular(id, 'Respostas acumuladas: ' + F.inteiro(total) + ' até agora; mínimo planejado: ' + F.inteiro(ctx.amostra.nMeta) + '.');
  }

  function tendencias(ctx, lim) {
    var area = document.getElementById('g-tendencias');
    var fig = area.closest('.grafico');
    Object.keys(instancias).forEach(function (k) { if (k.indexOf('g-tend-') === 0) destruir(k); });
    area.innerHTML = '';
    var evo = ctx.evolucao;
    if (!evo || evo.pontos.length < 2) {
      fig.classList.add('grafico--vazio');
      var av = fig.querySelector('.grafico__vazio');
      av.textContent = !ctx.n ? 'Ainda não há respostas.' :
        (!ctx.individualPermitido ? 'A evolução só aparece com pelo menos ' + ctx.minimoIndividual + ' respostas no recorte, para proteger o anonimato.'
          : (ctx.semDatas ? 'A evolução depende da ordem de chegada das respostas, que esta fonte de dados não informa (use as abas “coleta” e “evolucao” da planilha pública).'
            : 'A evolução aparece quando houver ao menos dois blocos de respostas.'));
      av.hidden = false;
      return;
    }
    fig.classList.remove('grafico--vazio');
    fig.querySelector('.grafico__vazio').hidden = true;
    ctx.ordemDimensoes.forEach(function (codigo) {
      var dim = ctx.dimensoes[codigo];
      var serie = evo.medias[codigo];
      var bloco = document.createElement('div');
      bloco.className = 'multiplo';
      var titulo = document.createElement('p');
      titulo.className = 'multiplo__titulo';
      titulo.textContent = dim.curto;
      var caixa = document.createElement('div');
      caixa.className = 'multiplo__area';
      var canvas = document.createElement('canvas');
      canvas.id = 'g-tend-' + codigo;
      canvas.setAttribute('role', 'img');
      var final = serie.length ? serie[serie.length - 1] : null;
      canvas.setAttribute('aria-label', dim.curto + ': nota média acumulada atual ' + F.nota(final) + '.');
      caixa.appendChild(canvas);
      bloco.appendChild(titulo);
      bloco.appendChild(caixa);
      area.appendChild(bloco);
      criar(canvas.id, {
        type: 'line',
        data: { labels: evo.pontos, datasets: [{ data: serie, borderColor: cor.azul, borderWidth: 2, pointRadius: evo.pontos.length > 24 ? 0 : 2, pointBackgroundColor: cor.azul, tension: 0.2, spanGaps: true }] },
        options: {
          scales: { x: { display: false }, y: { min: 1, max: 5, ticks: { stepSize: 1, font: { size: 11 } }, grid: { color: cor.borda } } },
          plugins: { legend: { display: false }, tooltip: { callbacks: { title: function (c) { return 'Após ' + F.plural(Number(c[0].label), 'resposta', 'respostas'); }, label: function (c) { return ' Média acumulada: ' + F.nota(c.raw); } } } }
        },
        plugins: [pluginReferencia('meta-' + codigo, 'y', lim.meta, null)]
      });
    });
  }

  /* ---------- 05 · Box plot ---------------------------------------------- */

  function boxplot(ctx) {
    var id = 'g-boxplot';
    if (!safeGetController('boxplot')) { vazio(id, 'O componente do box plot não carregou. As médias continuam disponíveis nos cartões acima.'); return; }
    if (!ctx.individualPermitido) { vazio(id, 'O box plot mostra notas individuais nas pontas e só aparece com pelo menos ' + ctx.minimoIndividual + ' respostas no recorte, para proteger o anonimato. As médias continuam nos cartões acima.'); return; }
    var dados = ctx.ordemDimensoes.map(function (k) { return ctx.dimensoes[k].boxplot; });
    if (dados.every(function (b) { return !b; })) { vazio(id, 'Ainda não há respostas suficientes.'); return; }
    cheio(id);
    var estreito = larguraFigura(id) < 480;
    criar(id, {
      type: 'boxplot',
      data: {
        labels: ctx.ordemDimensoes.map(function (k) { return estreito ? rotuloEmLinhas(ctx.dimensoes[k].curto, 13) : ctx.dimensoes[k].curto; }),
        datasets: [{
          label: 'Notas por participante',
          data: dados.map(function (b) {
            return b ? { min: b.hasteInferior, q1: b.q1, median: b.mediana, q3: b.q3, max: b.hasteSuperior, mean: b.media, outliers: b.discrepantes } : null;
          }),
          backgroundColor: cor.azul10,
          borderColor: cor.azul,
          borderWidth: 2,
          medianColor: cor.azul,
          meanBackgroundColor: cor.amarelo,
          meanBorderColor: cor.azul,
          meanRadius: 4,
          outlierBackgroundColor: cor.azul60,
          outlierBorderColor: cor.azul60,
          outlierRadius: 4,
          itemRadius: 0,
          clip: false // notas iguais a 1 ou 5 ficam sobre a borda e não devem ser cortadas
        }]
      },
      options: {
        indexAxis: 'y',
        scales: { x: { min: 1, max: 5, ticks: { stepSize: 1 }, title: { display: true, text: 'Nota (1 a 5)' } }, y: { grid: { display: false }, ticks: { autoSkip: false } } },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: function (c) {
                var b = dados[c.dataIndex];
                if (!b) return '';
                return [' Mediana: ' + F.nota(b.mediana) + ' · média: ' + F.nota(b.media),
                  ' 50 % do meio: de ' + F.nota(b.q1) + ' a ' + F.nota(b.q3),
                  ' Hastes: de ' + F.nota(b.hasteInferior) + ' a ' + F.nota(b.hasteSuperior),
                  ' Participantes: ' + F.inteiro(b.n)];
              }
            }
          }
        }
      }
    });
    rotular(id, 'Box plot das notas por tema. ' + ctx.ordemDimensoes.map(function (k) {
      var b = ctx.dimensoes[k].boxplot;
      return ctx.dimensoes[k].curto + ': mediana ' + F.nota(b ? b.mediana : null);
    }).join('; ') + '.');
  }

  function safeGetController(nome) {
    try { return Chart.registry.getController(nome); } catch (e) { return null; }
  }

  /* ---------- 06 · Perguntas --------------------------------------------- */

  function perguntas(ctx, lim) {
    var id = 'g-perguntas';
    var itens = ctx.itens;
    if (!itens.some(function (it) { return it.media != null; })) { vazio(id, 'Ainda não há respostas suficientes.'); return; }
    cheio(id);
    // Em telas estreitas o rótulo quebra em linhas e cada barra ganha mais altura.
    var estreito = larguraFigura(id) < 640;
    document.getElementById('area-perguntas').style.height = Math.max(itens.length * (estreito ? 46 : 28) + 80, 320) + 'px';
    var faixas = [];
    var atual = null;
    itens.forEach(function (it, i) {
      if (!atual || atual.dim !== it.dimensao) { atual = { dim: it.dimensao, inicio: i, fim: i }; faixas.push(atual); } else { atual.fim = i; }
    });
    criar(id, {
      type: 'bar',
      data: {
        labels: itens.map(function (it) {
          var texto = ctx.dimensoes[it.dimensao].sigla + ' · ' + it.rotulo;
          return estreito ? rotuloEmLinhas(texto, 22) : texto;
        }),
        datasets: [{
          data: itens.map(function (it) { return it.media; }),
          backgroundColor: itens.map(function (it) { return corSituacao(it.situacao).fundo; }),
          borderColor: itens.map(function (it) { return corSituacao(it.situacao).borda; }),
          borderWidth: itens.map(function (it) { return it.situacao === 'atencao' ? 1.5 : 0; }),
          borderRadius: 3,
          barPercentage: 0.75
        }]
      },
      options: {
        indexAxis: 'y',
        layout: { padding: { top: 20 } },
        scales: { x: { min: 1, max: 5, ticks: { stepSize: 1 }, title: { display: true, text: 'Nota média (1 a 5)' } }, y: { grid: { display: false }, ticks: { autoSkip: false, color: cor.texto } } },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              title: function (c) { return quebrarTexto(itens[c[0].dataIndex].texto, 60); },
              label: function (c) {
                var it = itens[c.dataIndex];
                var nomes = { meta: 'meta atingida', atencao: 'atenção', critico: 'crítico' };
                return ' Nota média: ' + F.nota(it.media) + ' de 5 · ' + F.plural(it.n, 'resposta', 'respostas') + ' · ' + (nomes[it.situacao] || '—');
              }
            }
          }
        }
      },
      plugins: [{
        id: 'faixasTemas',
        beforeDatasetsDraw: function (ch) {
          var y = ch.scales.y, a = ch.chartArea, c = ch.ctx;
          c.save();
          faixas.forEach(function (f, i) {
            if (i % 2 === 1) return;
            var topo = y.getPixelForValue(f.inicio) - (y.getPixelForValue(1) - y.getPixelForValue(0)) / 2;
            var base = y.getPixelForValue(f.fim) + (y.getPixelForValue(1) - y.getPixelForValue(0)) / 2;
            c.fillStyle = cor.azul05;
            c.fillRect(a.left, topo, a.right - a.left, base - topo);
          });
          c.restore();
        }
      }, pluginReferencia('neutro', 'x', lim.neutro, 'neutro')]
    });
    var pior = ctx.piorItem;
    rotular(id, 'Nota média das ' + itens.length + ' perguntas.' + (pior ? ' Menor nota: ' + pior.rotulo + ' (' + F.nota(pior.media) + ').' : ''));
  }

  /* ---------- 07 · Concordância ------------------------------------------ */

  function concordancia(ctx) {
    var id = 'g-concordancia';
    var dims = ctx.ordemDimensoes.map(function (k) { return ctx.dimensoes[k]; });
    if (!dims.some(function (d) { return d.concordancia; })) { vazio(id, 'Ainda não há respostas suficientes.'); return; }
    cheio(id);
    function valor(d, campo) { return d.concordancia ? d.concordancia[campo] : 0; }
    var estreito = larguraFigura(id) < 480;
    criar(id, {
      type: 'bar',
      data: {
        labels: dims.map(function (d) { return estreito ? rotuloEmLinhas(d.curto, 13) : d.curto; }),
        datasets: [
          { label: 'Neutros', data: dims.map(function (d) { return -valor(d, 'neutros') / 2; }), backgroundColor: cor.azul20, stack: 's', meta: 'neutros' },
          { label: 'Discordam', data: dims.map(function (d) { return -valor(d, 'discordam'); }), backgroundColor: cor.vermelho, stack: 's', meta: 'discordam' },
          { label: 'Neutros ', data: dims.map(function (d) { return valor(d, 'neutros') / 2; }), backgroundColor: cor.azul20, stack: 's', meta: 'neutros' },
          { label: 'Concordam', data: dims.map(function (d) { return valor(d, 'concordam'); }), backgroundColor: cor.azul, stack: 's', meta: 'concordam' }
        ]
      },
      options: {
        indexAxis: 'y',
        scales: {
          x: { stacked: true, min: -100, max: 100, ticks: { callback: function (v) { return F.percentual(Math.abs(v)); } } },
          y: { stacked: true, grid: { display: false }, ticks: { autoSkip: false, color: cor.texto, font: { weight: '600' } } }
        },
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              filter: function (item) { return item.text !== 'Neutros '; },
              // Legenda na mesma ordem em que os grupos aparecem no gráfico (esquerda → direita).
              sort: function (a, b) { var ordem = { Discordam: 0, Neutros: 1, Concordam: 2 }; return ordem[a.text.trim()] - ordem[b.text.trim()]; }
            }
          },
          tooltip: {
            filter: function (item) { return item.datasetIndex !== 2; },
            callbacks: {
              label: function (c) {
                var d = dims[c.dataIndex];
                var campo = c.dataset.meta;
                return ' ' + c.dataset.label.trim() + ': ' + F.percentual(valor(d, campo), 1);
              }
            }
          }
        }
      },
      plugins: [pluginReferencia('zero', 'x', 0, null)]
    });
    rotular(id, 'Concordância por tema: ' + dims.map(function (d) {
      return d.curto + ' — concordam ' + F.percentual(valor(d, 'concordam'), 0) + ', discordam ' + F.percentual(valor(d, 'discordam'), 0);
    }).join('; ') + '.');
  }

  /* ---------- 08 · Radar ------------------------------------------------- */

  function radar(ctx, lim) {
    var id = 'g-radar';
    var dims = ctx.ordemDimensoes.map(function (k) { return ctx.dimensoes[k]; });
    if (!dims.some(function (d) { return d.media != null; })) { vazio(id, 'Ainda não há respostas suficientes.'); return; }
    cheio(id);
    var estreito = larguraFigura(id) < 480;
    criar(id, {
      type: 'radar',
      data: {
        labels: dims.map(function (d) { return estreito ? rotuloEmLinhas(d.curto, 12) : d.curto; }),
        datasets: [
          { label: 'Nota média', data: dims.map(function (d) { return d.media; }), backgroundColor: comAlfa(cor.azul, 0.12), borderColor: cor.azul, borderWidth: 2,
            pointBackgroundColor: dims.map(function (d) { return corSituacao(d.situacao).fundo; }), pointBorderColor: cor.azul, pointBorderWidth: 1.5, pointRadius: 6 },
          { label: 'Meta (' + F.numero(lim.meta, 1) + ')', data: dims.map(function () { return lim.meta; }), borderColor: cor.azul60, borderDash: [5, 4], borderWidth: 1.5, pointRadius: 0, fill: false }
        ]
      },
      options: {
        scales: { r: { min: 1, max: 5, ticks: { stepSize: 1, backdropColor: 'transparent', color: cor.textoSec }, grid: { color: cor.borda }, angleLines: { color: cor.borda }, pointLabels: { color: cor.texto, font: { size: estreito ? 11 : 13, weight: '600' } } } },
        plugins: { legend: { position: 'bottom' }, tooltip: { callbacks: { label: function (c) { return ' ' + c.dataset.label + ': ' + F.nota(c.raw); } } } }
      }
    });
    rotular(id, 'Radar dos cinco temas: ' + dims.map(function (d) { return d.curto + ' ' + F.nota(d.media); }).join('; ') + '.');
  }

  /* ---------- 09 · Perfil ------------------------------------------------ */

  function perfil(id, categorias, total) {
    if (!categorias.length) { vazio(id, 'Sem respostas nesta pergunta.'); return; }
    cheio(id);
    var largura = larguraFigura(id) < 420 ? 18 : 15;
    criar(id, {
      type: 'bar',
      data: { labels: categorias.map(function (c) { return rotuloEmLinhas(c.rotulo, largura); }), datasets: [{ data: categorias.map(function (c) { return c.n; }), backgroundColor: categorias.map(function (c) { return c.semInformacao ? cor.azul20 : cor.azul; }), borderRadius: 3, barPercentage: 0.7, maxBarThickness: 28 }] },
      options: {
        indexAxis: 'y',
        layout: { padding: { right: 56 } },
        scales: { x: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: cor.borda } }, y: { grid: { display: false }, ticks: { autoSkip: false, color: cor.texto } } },
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: function (c) { return ' ' + F.plural(c.raw, 'pessoa', 'pessoas') + ' (' + F.percentual(total ? c.raw / total * 100 : null) + ')'; } } } }
      },
      plugins: [{
        id: 'valoresBarras',
        afterDatasetsDraw: function (ch) {
          var c = ch.ctx, meta = ch.getDatasetMeta(0);
          c.save();
          c.font = '600 12px ' + Chart.defaults.font.family;
          c.fillStyle = cor.texto;
          c.textBaseline = 'middle';
          meta.data.forEach(function (barra, i) {
            var v = categorias[i].n;
            c.fillText(F.inteiro(v) + ' (' + F.percentual(total ? v / total * 100 : null) + ')', barra.x + 6, barra.y);
          });
          c.restore();
        }
      }]
    });
    rotular(id, categorias.map(function (c) { return c.rotulo + ': ' + F.inteiro(c.n); }).join('; ') + '.');
  }

  /* ---------- 10 · Funil ------------------------------------------------- */

  function funil(f) {
    var id = 'g-funil';
    if (!f || !f.linhas) { vazio(id, 'Aguardando dados da planilha.'); return; }
    cheio(id);
    var rotulos = ['Linhas recebidas na planilha', 'Consentimento confirmado (TCLE)', 'Todas as perguntas de gestão de pessoas respondidas', 'Também todas as perguntas de identidade respondidas'];
    // Versão curta para telas estreitas; a dica de cada barra mantém o texto completo.
    var rotulosCurtos = ['Linhas na planilha', 'Com consentimento (TCLE)', 'Gestão de pessoas completa', 'Identidade também completa'];
    var valores = [f.linhas, f.consentimento, f.praticasCompletas, f.identidadeCompleta];
    var cores = [cor.azul, cor.azul80, cor.azul60, cor.azul40];
    var estreito = larguraFigura(id) < 640;
    criar(id, {
      type: 'bar',
      data: { labels: (estreito ? rotulosCurtos : rotulos).map(function (r) { return rotuloEmLinhas(r, estreito ? 14 : 30); }), datasets: [{ data: valores, backgroundColor: cores, borderRadius: 3, barPercentage: 0.7, maxBarThickness: 36 }] },
      options: {
        indexAxis: 'y',
        layout: { padding: { right: 80 } },
        scales: { x: { beginAtZero: true, ticks: { precision: 0 }, title: { display: true, text: 'Número de respostas' } }, y: { grid: { display: false }, ticks: { autoSkip: false, color: cor.texto } } },
        plugins: { legend: { display: false }, tooltip: { callbacks: { title: function (c) { return rotulos[c[0].dataIndex]; }, label: function (c) { return ' ' + F.inteiro(c.raw) + ' de ' + F.inteiro(f.linhas) + ' linhas (' + F.percentual(c.raw / f.linhas * 100) + ')'; } } } }
      },
      plugins: [{
        id: 'valoresFunil',
        afterDatasetsDraw: function (ch) {
          var c = ch.ctx, meta = ch.getDatasetMeta(0);
          c.save();
          c.font = '600 12px ' + Chart.defaults.font.family;
          c.fillStyle = cor.texto;
          c.textBaseline = 'middle';
          meta.data.forEach(function (barra, i) {
            c.fillText(F.inteiro(valores[i]) + ' (' + F.percentual(valores[i] / f.linhas * 100) + ')', barra.x + 6, barra.y);
          });
          c.restore();
        }
      }]
    });
    rotular(id, 'Funil de qualidade: ' + rotulos.map(function (r, i) { return r + ' ' + F.inteiro(valores[i]); }).join('; ') + '.');
  }

  /* ---------- 12 · Forest plot e Venn ------------------------------------ */

  function forest(ctx) {
    var id = 'g-forest';
    var itens = ctx.comIdentidade.filter(function (x) { return x.ic; });
    if (!itens.length) { vazio(id, 'São necessárias ao menos 4 respostas com as duas notas para estimar a faixa de incerteza.'); return; }
    cheio(id);
    var estreito = larguraFigura(id) < 480;
    criar(id, {
      type: 'bar',
      data: {
        labels: itens.map(function (x) { return estreito ? rotuloEmLinhas(x.curto, 13) : x.curto; }),
        datasets: [{ data: itens.map(function (x) { return [x.ic.inferior, x.ic.superior]; }), backgroundColor: cor.azul20, borderColor: cor.azul60, borderWidth: 1, borderSkipped: false, borderRadius: 4, barPercentage: 0.35 }]
      },
      options: {
        indexAxis: 'y',
        scales: { x: { min: -1, max: 1, ticks: { stepSize: 0.5, callback: function (v) { return F.numero(v, 1); } }, title: { display: true, text: estreito ? ['Correlação com a Identidade (r)', 'e intervalo de 95 %'] : 'Correlação com a Identidade (r) e intervalo de 95 %' } }, y: { grid: { display: false }, ticks: { autoSkip: false, color: cor.texto } } },
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: function (c) { var x = itens[c.dataIndex]; return [' r = ' + F.correlacao(x.r) + ' (n = ' + F.inteiro(x.n) + ')', ' IC 95 %: de ' + F.correlacao(x.ic.inferior) + ' a ' + F.correlacao(x.ic.superior), ' Valor-p: ' + F.valorP(x.p)]; } } }
        }
      },
      plugins: [pluginReferencia('zeroForest', 'x', 0, null), {
        id: 'pontosForest',
        afterDatasetsDraw: function (ch) {
          var c = ch.ctx, meta = ch.getDatasetMeta(0), x = ch.scales.x;
          c.save();
          meta.data.forEach(function (barra, i) {
            var px = x.getPixelForValue(itens[i].r);
            c.fillStyle = cor.azul;
            c.strokeStyle = cor.branco;
            c.lineWidth = 2;
            c.beginPath();
            c.arc(px, barra.y, 6, 0, Math.PI * 2);
            c.fill();
            c.stroke();
          });
          c.restore();
        }
      }]
    });
    rotular(id, 'Correlação de cada prática com a identidade: ' + itens.map(function (x) {
      return x.curto + ' r = ' + F.correlacao(x.r) + ' (IC 95 % de ' + F.correlacao(x.ic.inferior) + ' a ' + F.correlacao(x.ic.superior) + ')';
    }).join('; ') + '.');
  }

  /** Diagrama de Venn em SVG (dois conjuntos). */
  function venn(ctx) {
    var alvo = document.getElementById('g-venn');
    var fig = alvo.closest('.grafico');
    var s = ctx.sobreposicao;
    var aviso = fig.querySelector('.grafico__vazio');
    if (!s || !s.contagens.total) {
      alvo.innerHTML = '';
      fig.classList.add('grafico--vazio');
      aviso.textContent = ctx.n && ctx.individualPermitido === false
        ? 'Este diagrama conta pessoas uma a uma e só aparece com pelo menos ' + ctx.minimoIndividual + ' respostas no recorte, para proteger o anonimato.'
        : 'Ainda não há respostas suficientes.';
      aviso.hidden = false;
      return;
    }
    fig.classList.remove('grafico--vazio');
    aviso.hidden = true;
    var A = ctx.dimensoes[s.a], B = ctx.dimensoes[s.b], k = s.contagens;
    var ns = 'http://www.w3.org/2000/svg';
    alvo.innerHTML = '';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 320 180');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Diagrama de Venn: ' + F.plural(k.ambos, 'participante', 'participantes') + ' em situação crítica nos dois temas, ' + F.inteiro(k.a) + ' só em ' + A.curto + ', ' + F.inteiro(k.b) + ' só em ' + B.curto + ' e ' + F.inteiro(k.nenhum) + ' em nenhum dos dois.');
    function el(tipo, atrs, texto) {
      var n = document.createElementNS(ns, tipo);
      Object.keys(atrs).forEach(function (a) { n.setAttribute(a, atrs[a]); });
      if (texto != null) n.textContent = texto;
      svg.appendChild(n);
      return n;
    }
    var fonte = Chart.defaults.font.family;
    el('circle', { cx: 122, cy: 90, r: 80, fill: comAlfa(cor.azul, 0.10), stroke: cor.azul, 'stroke-width': 2 });
    el('circle', { cx: 198, cy: 90, r: 80, fill: comAlfa(cor.azul60, 0.16), stroke: cor.azul60, 'stroke-width': 2, 'stroke-dasharray': '6 4' });
    el('text', { x: 84, y: 100, 'text-anchor': 'middle', 'font-family': fonte, 'font-size': 28, 'font-weight': 700, fill: cor.texto }, F.inteiro(k.a));
    el('text', { x: 160, y: 96, 'text-anchor': 'middle', 'font-family': fonte, 'font-size': 28, 'font-weight': 700, fill: cor.texto }, F.inteiro(k.ambos));
    el('text', { x: 236, y: 100, 'text-anchor': 'middle', 'font-family': fonte, 'font-size': 28, 'font-weight': 700, fill: cor.texto }, F.inteiro(k.b));
    el('text', { x: 160, y: 116, 'text-anchor': 'middle', 'font-family': fonte, 'font-size': 11, fill: cor.texto }, 'nos dois');
    alvo.appendChild(svg);
    // Legenda em HTML: nomes longos de temas cabem sem sobreposição em qualquer largura.
    var ul = document.createElement('ul');
    ul.className = 'legenda-venn';
    [['amostra--venn-a', 'Círculo contínuo', A.curto, k.a + k.ambos], ['amostra--venn-b', 'Círculo tracejado', B.curto, k.b + k.ambos]].forEach(function (item) {
      var li = document.createElement('li');
      var amostra = document.createElement('span');
      amostra.className = 'amostra ' + item[0];
      amostra.setAttribute('aria-hidden', 'true');
      var texto = document.createElement('span');
      var forte = document.createElement('strong');
      forte.textContent = item[1];
      texto.appendChild(forte);
      texto.appendChild(document.createTextNode(': crítico em ' + item[2] + ' (' + F.plural(item[3], 'pessoa', 'pessoas') + ' no total)'));
      li.appendChild(amostra);
      li.appendChild(texto);
      ul.appendChild(li);
    });
    alvo.appendChild(ul);
  }

  /* ---------- 13 · Prioridades ------------------------------------------- */

  function prioridade(ctx, lim) {
    var id = 'g-prioridade';
    var pts = ctx.comIdentidade.filter(function (x) { return x.media != null && x.r != null; });
    if (!pts.length) { vazio(id, 'São necessárias ao menos 3 respostas com as duas notas para calcular a ligação com a identidade.'); return; }
    cheio(id);
    var minR = Math.min(-0.2, Math.min.apply(null, pts.map(function (p) { return p.r; })) - 0.1);
    var estreito = larguraFigura(id) < 480;
    var fundo = { agir: cor.vermelho10, forte: cor.verde10, observar: cor.amarelo10, manter: cor.azul05 };
    criar(id, {
      type: 'bubble',
      data: {
        datasets: pts.map(function (p) {
          // Raio fixo: o tamanho da bolha não codifica nada (o n aparece na dica e na tabela).
          var rotulo = estreito ? ctx.dimensoes[p.codigo].sigla : p.curto;
          return { label: rotulo, data: [{ x: p.media, y: p.r, r: 10 }], backgroundColor: comAlfa(cor.azul, 0.9), borderColor: cor.branco, borderWidth: 2, clip: false };
        })
      },
      options: {
        scales: {
          x: { min: 1, max: 5, ticks: { stepSize: 0.5, callback: function (v) { return F.numero(v, 1); } }, title: { display: true, text: 'Nota média do tema (1 a 5)' } },
          y: { min: minR, max: 1, ticks: { callback: function (v) { return F.numero(v, 1); } }, title: { display: true, text: 'Correlação com a Identidade (r)' } }
        },
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: function (c) { var p = pts[c.datasetIndex]; var q = { agir: 'Agir agora', forte: 'Ponto forte', observar: 'Observar', manter: 'Manter' }; return [' ' + p.curto, ' Nota: ' + F.nota(p.media), ' Correlação: ' + F.correlacao(p.r) + ' (n = ' + F.inteiro(p.n) + ')', ' Quadrante: ' + q[p.quadrante]]; } } }
        }
      },
      plugins: [{
        id: 'quadrantes',
        beforeDatasetsDraw: function (ch) {
          var a = ch.chartArea, x = ch.scales.x.getPixelForValue(lim.meta), y = ch.scales.y.getPixelForValue(lim.correlacaoForte), c = ch.ctx;
          c.save();
          c.fillStyle = fundo.agir; c.fillRect(a.left, a.top, x - a.left, y - a.top);
          c.fillStyle = fundo.forte; c.fillRect(x, a.top, a.right - x, y - a.top);
          c.fillStyle = fundo.observar; c.fillRect(a.left, y, x - a.left, a.bottom - y);
          c.fillStyle = fundo.manter; c.fillRect(x, y, a.right - x, a.bottom - y);
          c.strokeStyle = cor.azul60; c.setLineDash([5, 4]); c.lineWidth = 1.5;
          c.beginPath(); c.moveTo(x, a.top); c.lineTo(x, a.bottom); c.moveTo(a.left, y); c.lineTo(a.right, y); c.stroke();
          c.setLineDash([]);
          c.font = '700 11px ' + Chart.defaults.font.family;
          c.fillStyle = cor.vermelhoInk; c.textAlign = 'left'; c.fillText('AGIR AGORA', a.left + 6, a.top + 14);
          c.fillStyle = cor.verdeInk; c.textAlign = 'right'; c.fillText('PONTO FORTE', a.right - 6, a.top + 14);
          c.fillStyle = cor.amareloInk; c.textAlign = 'left'; c.fillText('OBSERVAR', a.left + 6, a.bottom - 8);
          c.fillStyle = cor.azulApoio; c.textAlign = 'right'; c.fillText('MANTER', a.right - 6, a.bottom - 8);
          c.restore();
        },
        afterDatasetsDraw: function (ch) {
          // Rótulos com posicionamento guloso: para cada bolha, escolhe a primeira
          // posição candidata que não cruza outras bolhas nem rótulos já desenhados
          // e que cabe na área do gráfico. Funciona para qualquer combinação de notas.
          var c = ch.ctx, a = ch.chartArea, alturaTexto = 14, folga = 5;
          c.save();
          c.font = '700 12px ' + Chart.defaults.font.family;
          c.textBaseline = 'middle';
          var bolhas = [];
          ch.data.datasets.forEach(function (ds, i) {
            var el = ch.getDatasetMeta(i).data[0];
            if (el) bolhas.push({ x: el.x, y: el.y, r: ds.data[0].r + 2, rotulo: ds.label });
          });
          var rotulosOcupados = [];
          function retangulo(p, w) {
            var x0 = p.al === 'left' ? p.x : (p.al === 'right' ? p.x - w : p.x - w / 2);
            return { x0: x0 - 2, y0: p.y - alturaTexto / 2, x1: x0 + w + 2, y1: p.y + alturaTexto / 2 };
          }
          function cruzaRet(r, s) { return r.x0 < s.x1 && r.x1 > s.x0 && r.y0 < s.y1 && r.y1 > s.y0; }
          function cruzaBolha(r, b) {
            var px = Math.max(r.x0, Math.min(b.x, r.x1)), py = Math.max(r.y0, Math.min(b.y, r.y1));
            return (px - b.x) * (px - b.x) + (py - b.y) * (py - b.y) < b.r * b.r;
          }
          bolhas.forEach(function (b) {
            var w = c.measureText(b.rotulo).width, d = b.r + folga, h = alturaTexto;
            var candidatos = [
              { x: b.x + d, y: b.y, al: 'left' },
              { x: b.x - d, y: b.y, al: 'right' },
              { x: b.x, y: b.y - d - h / 2, al: 'center' },
              { x: b.x, y: b.y + d + h / 2, al: 'center' },
              { x: b.x + d * 0.7, y: b.y - d - h / 2, al: 'left' },
              { x: b.x - d * 0.7, y: b.y - d - h / 2, al: 'right' },
              { x: b.x + d * 0.7, y: b.y + d + h / 2, al: 'left' },
              { x: b.x - d * 0.7, y: b.y + d + h / 2, al: 'right' },
              { x: b.x, y: b.y - d - h * 1.6, al: 'center' },
              { x: b.x, y: b.y + d + h * 1.6, al: 'center' }
            ];
            var melhor = null, menorCusto = Infinity;
            candidatos.forEach(function (p, ordem) {
              var r = retangulo(p, w);
              var conflitos = bolhas.filter(function (o) { return cruzaBolha(r, o); }).length +
                rotulosOcupados.filter(function (o) { return cruzaRet(r, o); }).length;
              var fora = r.x0 < a.left || r.x1 > a.right || r.y0 < a.top || r.y1 > a.bottom ? 1 : 0;
              var custo = conflitos * 100 + fora * 50 + ordem;
              if (custo < menorCusto) { menorCusto = custo; melhor = { p: p, r: r }; }
            });
            rotulosOcupados.push(melhor.r);
            c.textAlign = melhor.p.al;
            c.lineJoin = 'round';
            c.lineWidth = 4;
            c.strokeStyle = comAlfa(cor.branco, 0.9);
            c.strokeText(b.rotulo, melhor.p.x, melhor.p.y);
            c.fillStyle = cor.texto;
            c.fillText(b.rotulo, melhor.p.x, melhor.p.y);
          });
          c.restore();
        }
      }]
    });
    var q = { agir: 'agir agora', forte: 'ponto forte', observar: 'observar', manter: 'manter' };
    rotular(id, 'Matriz de prioridade: ' + pts.map(function (p) { return p.curto + ' — nota ' + F.nota(p.media) + ', correlação ' + F.correlacao(p.r) + ', quadrante ' + q[p.quadrante]; }).join('; ') + '.');
  }

  function dispersao(ctx, lim, privacidade) {
    var id = 'g-dispersao';
    var titulo = document.getElementById('titulo-dispersao');
    if (!ctx.dispersao || !ctx.individualPermitido) {
      titulo.textContent = 'Relação mais forte com a Identidade, pessoa por pessoa';
      vazio(id, ctx.individualPermitido ? 'Ainda não há respostas suficientes.' : 'Este gráfico mostra respostas individuais e só aparece com pelo menos ' + privacidade.minimoIndividual + ' respostas no recorte.');
      return;
    }
    cheio(id);
    var d = ctx.dispersao, dim = ctx.dimensoes[d.codigo];
    titulo.textContent = dim.curto + ' × Identidade, pessoa por pessoa';
    var conjuntos = [{ label: 'Cada ponto é uma pessoa', data: d.pontos, backgroundColor: comAlfa(cor.azul60, 0.45), borderColor: cor.azul, borderWidth: 1, pointRadius: 5, pointHoverRadius: 7, clip: false }];
    if (d.reta) {
      conjuntos.push({ label: 'Tendência geral', type: 'line', data: [{ x: 1, y: d.reta.intercepto + d.reta.inclinacao }, { x: 5, y: d.reta.intercepto + d.reta.inclinacao * 5 }], borderColor: cor.azul, borderWidth: 2, pointRadius: 0, fill: false });
    }
    criar(id, {
      type: 'scatter',
      data: { datasets: conjuntos },
      options: {
        layout: { padding: { top: 8, right: 8 } },
        scales: {
          x: { min: 1, max: 5, ticks: { stepSize: 1 }, title: { display: true, text: 'Nota em ' + dim.curto } },
          y: { min: 1, max: 5, ticks: { stepSize: 1 }, title: { display: true, text: 'Nota em Identidade organizacional' } }
        },
        plugins: {
          legend: { position: 'bottom' },
          tooltip: { filter: function (i) { return i.datasetIndex === 0; }, callbacks: { label: function (c) { return ' ' + dim.curto + ': ' + F.numero(c.raw.x, 1) + ' · Identidade: ' + F.numero(c.raw.y, 1); } } }
        }
      },
      plugins: [pluginReferencia('neutroX', 'x', lim.neutro, null), pluginReferencia('neutroY', 'y', lim.neutro, null)]
    });
    rotular(id, 'Dispersão de ' + d.pontos.length + ' participantes: nota em ' + dim.curto + ' contra nota em Identidade organizacional.');
  }

  /* ---------- 14 · Plano ------------------------------------------------- */

  function plano(ctx) {
    var id = 'g-plano';
    var tarefas = ctx.plano;
    if (!tarefas || tarefas.length <= 1) {
      vazio(id, 'O plano aparece quando a matriz de prioridade puder ser calculada.');
      var legenda = document.getElementById('legenda-plano');
      if (legenda) legenda.textContent = '';
      return;
    }
    cheio(id);
    var estreito = larguraFigura(id) < 480;
    var corPrioridade = {
      'Prioridade máxima': { fundo: cor.vermelho, borda: cor.vermelho },
      'Prioridade alta': { fundo: cor.amarelo, borda: cor.azul },
      'Prioridade média': { fundo: cor.azul60, borda: cor.azul60 },
      'Consolidar': { fundo: cor.azul20, borda: cor.azul },
      'Contínuo': { fundo: cor.azul40, borda: cor.azul40 }
    };
    criar(id, {
      type: 'bar',
      data: {
        labels: tarefas.map(function (t) { return estreito ? rotuloEmLinhas(t.rotulo, 13) : t.rotulo; }),
        datasets: [{
          data: tarefas.map(function (t) { return [t.inicio, t.fim]; }),
          backgroundColor: tarefas.map(function (t) { return corPrioridade[t.prioridade].fundo; }),
          borderColor: tarefas.map(function (t) { return corPrioridade[t.prioridade].borda; }),
          borderWidth: 1.5,
          borderSkipped: false,
          borderRadius: 4,
          barPercentage: 0.6
        }]
      },
      options: {
        indexAxis: 'y',
        scales: {
          x: { min: 0, max: 12, ticks: { stepSize: 2, maxRotation: 0, callback: function (v) { return estreito ? String(v) : 'Mês ' + v; } }, title: { display: true, text: 'Meses após a aprovação do plano' } },
          y: { grid: { display: false }, ticks: { autoSkip: false, color: cor.texto } }
        },
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { title: function (c) { return tarefas[c[0].dataIndex].rotulo; }, label: function (c) { var t = tarefas[c.dataIndex]; return [' ' + t.prioridade + ' · mês ' + t.inicio + ' ao mês ' + t.fim].concat(quebrarTexto(t.acao, 55).map(function (l) { return ' ' + l; })); } } }
        }
      }
    });
    rotular(id, 'Cronograma sugerido: ' + tarefas.map(function (t) { return t.rotulo + ', ' + t.prioridade.toLowerCase() + ', do mês ' + t.inicio + ' ao ' + t.fim; }).join('; ') + '.');
    legendaPlano(tarefas, corPrioridade);
  }

  /** Legenda das cores do cronograma, só com as prioridades presentes no plano atual. */
  function legendaPlano(tarefas, corPrioridade) {
    var ul = document.getElementById('legenda-plano');
    if (!ul) return;
    ul.textContent = '';
    var origem = {
      'Prioridade máxima': 'temas em “Agir agora”',
      'Prioridade alta': 'temas em “Observar”',
      'Prioridade média': 'temas em “Manter”',
      'Consolidar': 'temas em “Ponto forte”',
      'Contínuo': 'acompanhamento pelo painel'
    };
    var vistas = [];
    tarefas.forEach(function (t) { if (vistas.indexOf(t.prioridade) === -1) vistas.push(t.prioridade); });
    vistas.forEach(function (p) {
      var li = document.createElement('li');
      var amostra = document.createElement('span');
      amostra.className = 'amostra';
      amostra.setAttribute('aria-hidden', 'true');
      amostra.style.background = corPrioridade[p].fundo;
      amostra.style.boxShadow = 'inset 0 0 0 1.5px ' + corPrioridade[p].borda;
      var texto = document.createElement('span');
      var forte = document.createElement('strong');
      forte.textContent = p;
      texto.appendChild(forte);
      texto.appendChild(document.createTextNode(' — ' + origem[p]));
      li.appendChild(amostra);
      li.appendChild(texto);
      ul.appendChild(li);
    });
  }

  window.PainelGraficos = {
    iniciar: iniciar,
    destruirTudo: destruirTudo,
    vazio: vazio,
    corSituacao: corSituacao,
    termometro: termometro,
    mistura: mistura,
    acumulado: acumulado,
    tendencias: tendencias,
    boxplot: boxplot,
    perguntas: perguntas,
    concordancia: concordancia,
    radar: radar,
    perfil: perfil,
    funil: funil,
    forest: forest,
    venn: venn,
    prioridade: prioridade,
    dispersao: dispersao,
    plano: plano
  };
}());
