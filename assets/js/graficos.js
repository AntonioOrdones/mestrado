/**
 * Gráficos do painel (Chart.js 4 + plugin de box plot).
 *
 * As cores vêm dos tokens CSS (tema em assets/scss/tema/_tema-pmdf.scss), lidos na hora: o
 * gráfico nunca declara cor própria. Semântica de cor do PMDF Design System:
 * verde = meta atingida (concluído), amarelo = atenção (sempre com contorno
 * azul), vermelho = crítico, azul = medida/total, azul-60 = referência.
 * Toda informação de cor também aparece em texto (rótulos, legendas, tabelas).
 */
(() => {
  'use strict';

  const F = window.PainelFormato;
  const instancias = {};
  let cor = {};

  /**
   * Movimento reduzido pelo sistema operacional ou pela escolha "Sem animações" da barra de
   * acessibilidade (assets/js/preferencias.js). Lido a cada iniciar(), porque pode mudar com
   * a página aberta.
   * @returns {boolean}
   */
  function reduzirMovimento() {
    if (window.PainelPreferencias) return window.PainelPreferencias.movimentoReduzido();
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function token(nome) {
    return getComputedStyle(document.documentElement).getPropertyValue(nome).trim();
  }

  /**
   * Cor hexadecimal (#rgb ou #rrggbb, como vem dos tokens) com transparência, em rgba().
   * O CSS minificado pode encurtar #ffffff para #fff; uma cor em outro formato volta inalterada.
   * @param {string} hex - Cor em hexadecimal
   * @param {number} alfa - Opacidade, de 0 a 1
   * @returns {string}
   */
  function comAlfa(hex, alfa) {
    let h = String(hex).trim().replace('#', '');
    if (h.length === 3) {
      h = h
        .split('')
        .map((c) => c + c)
        .join('');
    }
    if (!/^[0-9a-f]{6}$/i.test(h)) return hex;
    const r = parseInt(h.substring(0, 2), 16);
    const g = parseInt(h.substring(2, 4), 16);
    const b = parseInt(h.substring(4, 6), 16);
    return `rgba(${r},${g},${b},${alfa})`;
  }
  /**
   * Cores dos gráficos, lidas dos papéis semânticos do tema (paleta de gráficos, função
   * "Estado" e funções de cor do gov.br), nunca dos primitivos da cromia: um tema novo (o
   * alto contraste, por exemplo) muda as cores sem mexer aqui. As chaves descrevem a cor que
   * cada papel tem no tema claro da PMDF.
   * @returns {object}
   */
  function lerCores() {
    return {
      azul: token('--pmdf-grafico-1'),
      azulApoio: token('--pmdf-cor-apoio'),
      azul80: token('--pmdf-grafico-sequencial-5'),
      azul60: token('--pmdf-grafico-5'),
      azul40: token('--pmdf-grafico-sequencial-3'),
      azul20: token('--pmdf-grafico-6'),
      azul10: token('--pmdf-grafico-sequencial-1'),
      azul05: token('--br-color-background-main-secondary'),
      amarelo: token('--pmdf-grafico-3'),
      amarelo10: token('--pmdf-estado-alerta-fundo'),
      amareloInk: token('--pmdf-estado-alerta-texto'),
      vermelho: token('--pmdf-grafico-4'),
      vermelho10: token('--pmdf-estado-erro-fundo'),
      vermelhoInk: token('--pmdf-estado-erro-texto'),
      verde: token('--pmdf-grafico-2'),
      verde10: token('--pmdf-estado-sucesso-fundo'),
      verdeInk: token('--pmdf-estado-sucesso-texto'),
      // Escala divergente das respostas de 1 a 5 (discordância → concordância)
      divergente: [1, 2, 3, 4, 5].map((n) => token(`--pmdf-grafico-divergente-${n}`)),
      texto: token('--br-color-foreground-main-primary'),
      textoSec: token('--br-color-foreground-main-secondary'),
      borda: token('--br-color-border-primary'),
      branco: token('--br-color-background-main-primary'),
      // Contorno de separação: 0 no tema claro; no alto contraste, o contorno que separa do
      // fundo preto as partes preenchidas com a cor do próprio fundo
      contorno: Number.parseFloat(token('--pmdf-contorno-separacao')) || 0,
    };
  }

  /**
   * Movimento: duração "lenta" da PMDF no desenho do gráfico e a "base" na transição do
   * destaque; nenhuma com movimento reduzido. A duração vai a zero em vez de desligar o objeto
   * de animação, porque a escolha pode voltar atrás com a página aberta.
   * @param {object} d - Chart.defaults
   */
  function configurarMovimento(d) {
    const lenta = duracaoDoToken('--pmdf-duracao-lenta', 300);
    const semMovimento = reduzirMovimento() || lenta === 0;
    if (!d.animation || typeof d.animation !== 'object') d.animation = {};
    d.animation.duration = semMovimento ? 0 : lenta;
    const ativa = d.transitions && d.transitions.active;
    if (ativa && ativa.animation)
      ativa.animation.duration = semMovimento ? 0 : duracaoDoToken('--pmdf-duracao-base', 0);
  }

  /**
   * Duração (ms) lida de um token de movimento, ou o valor padrão quando o token falta.
   * @param {string} nome - Token
   * @param {number} padrao - Duração padrão
   * @returns {number}
   */
  function duracaoDoToken(nome, padrao) {
    const v = Number.parseFloat(token(nome));
    return Number.isFinite(v) ? v : padrao;
  }

  /**
   * Dica (gov.br DS v4, Tooltip, versão de contraste; PMDF DS, Tooltip "escuro"): tokens de
   * componente --br-tooltip-*, com o raio de controle da PMDF e a densidade regular. A borda
   * é invisível no tema claro (cor do fundo) e branca no alto contraste.
   * @param {object} t - Chart.defaults.plugins.tooltip
   */
  function configurarDica(t) {
    const textoDica = token('--br-tooltip-color-foreground-contrast');
    t.backgroundColor = token('--br-tooltip-color-background-contrast-primary');
    t.titleColor = textoDica;
    t.bodyColor = textoDica;
    t.borderColor = token('--pmdf-dica-borda');
    t.borderWidth = 1;
    t.padding = Number.parseFloat(token('--br-tooltip-density-regular')) || 8;
    t.cornerRadius = Number.parseFloat(token('--br-tooltip-rounder')) || 6;
    t.boxPadding = 4;
    t.titleFont = { weight: '700' };
  }

  /**
   * Lê as cores dos tokens CSS e configura os padrões do Chart.js (fonte, cores, animação e
   * dicas). O painel chama de novo quando o alto contraste ou o movimento mudam.
   */
  function iniciar() {
    cor = lerCores();
    const d = Chart.defaults;
    d.font.family = token('--br-typography-font-family-primary');
    // 13 px (--pmdf-fonte-tamanho-sm). A PMDF indica 12 px nos rótulos de gráfico; o painel
    // usa 13 px para leitura em telas densas (docs/fundamentos.md, Tipografia).
    d.font.size = 13;
    d.color = cor.textoSec;
    d.borderColor = cor.borda;
    d.responsive = true;
    d.maintainAspectRatio = false;
    d.locale = 'pt-BR';
    configurarMovimento(d);
    configurarDica(d.plugins.tooltip);
    d.plugins.legend.labels.boxWidth = 12;
    d.plugins.legend.labels.boxHeight = 12;
    d.plugins.legend.labels.padding = 12;
    d.plugins.legend.labels.color = cor.texto;
  }

  /* ---------- utilitários ------------------------------------------------ */

  function destruir(id) {
    if (instancias[id]) {
      instancias[id].destroy();
      delete instancias[id];
    }
  }
  /**
   * Destrói todos os gráficos desenhados.
   */

  function destruirTudo() {
    Object.keys(instancias).forEach(destruir);
  }

  function criar(id, config) {
    destruir(id);
    const el = document.getElementById(id);
    if (!el) return null;
    instancias[id] = new Chart(el, config);
    return instancias[id];
  }

  function figuraDe(id) {
    const el = document.getElementById(id);
    return el ? el.closest('.painel-grafico') : null;
  }

  /**
   * Estados de um gráfico sem dados (PMDF DS, Estado; gov.br DS 3.7.0, Empty States): cada
   * tipo tem ícone, título e texto padrão (fato e próximo passo). Zero não é estado vazio: um
   * valor 0 aparece como número. Nenhum estado tem papel de região viva: com 18 gráficos, o
   * leitor de tela anunciaria a mesma coisa 18 vezes; o anúncio único fica no status do
   * cabeçalho e na mensagem do topo da página.
   */
  const ESTADOS_VAZIO = {
    carregando: {
      icone: 'i-atualizar',
      titulo: 'Carregando os dados…',
      texto: 'O gráfico aparece quando a leitura da planilha terminar.',
    },
    vazio: {
      icone: 'i-caixa-vazia',
      titulo: 'Ainda não há respostas suficientes',
      texto: 'O gráfico aparece quando houver respostas suficientes no recorte.',
    },
    'sem-resultado': {
      icone: 'i-filtro',
      titulo: 'Nenhuma resposta neste recorte',
      texto: 'Ajuste os filtros ou use “Limpar filtros”.',
    },
    suprimido: {
      icone: 'i-cadeado',
      titulo: 'Resultado oculto para proteger o anonimato',
      texto: 'Amplie o recorte nos filtros para ver o resultado.',
    },
    erro: {
      icone: 'i-erro',
      titulo: 'Não foi possível ler a planilha',
      texto: 'Use “Tentar novamente”, no aviso do topo da página, para ler de novo; o diagnóstico está no mesmo aviso.',
    },
    configuracao: {
      icone: 'i-configurar',
      titulo: 'Fonte de dados não configurada',
      texto: 'O gráfico aparece quando a planilha for indicada na configuração; veja o aviso do topo da página.',
    },
  };

  /**
   * Mostra um estado sem dados no lugar do gráfico: esconde a área, a legenda, a nota e a
   * tabela da figura (gov.br DS 3.7.0: o estado vazio substitui toda a estrutura).
   * @param {string} id - Elemento do gráfico (canvas ou área)
   * @param {{tipo: string, titulo: string, texto: string}|string} [estado] - Tipo de
   *   ESTADOS_VAZIO e, se for o caso, título e texto próprios; um texto solto é do tipo "vazio"
   */
  function vazio(id, estado) {
    destruir(id);
    const fig = figuraDe(id);
    if (!fig) return;
    const e = typeof estado === 'string' ? { texto: estado } : estado || {};
    const tipo = ESTADOS_VAZIO[e.tipo] ? e.tipo : 'vazio';
    const padrao = ESTADOS_VAZIO[tipo];
    fig.classList.add('vazio');
    const aviso = fig.querySelector('.painel-grafico-vazio');
    if (!aviso) return;
    aviso.className = `painel-grafico-vazio ${tipo}`;
    aviso.textContent = '';
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'painel-icone');
    svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS(ns, 'use');
    use.setAttribute('href', `#${padrao.icone}`);
    svg.appendChild(use);
    const titulo = document.createElement('strong');
    titulo.className = 'painel-grafico-vazio-titulo';
    titulo.textContent = e.titulo || padrao.titulo;
    const texto = document.createElement('span');
    texto.className = 'painel-grafico-vazio-texto';
    texto.textContent = e.texto || padrao.texto;
    aviso.appendChild(svg);
    aviso.appendChild(titulo);
    aviso.appendChild(texto);
    aviso.hidden = false;
  }

  function cheio(id) {
    const fig = figuraDe(id);
    if (!fig) return;
    fig.classList.remove('vazio');
    const aviso = fig.querySelector('.painel-grafico-vazio');
    if (aviso) aviso.hidden = true;
  }

  function rotular(id, texto) {
    const el = document.getElementById(id);
    if (el) el.setAttribute('aria-label', texto);
  }
  /**
   * Cores de uma situação (meta, atenção ou crítico) para fundo, borda e texto.
   * @param {string|null} s - meta, atencao, critico ou null
   * @returns {{fundo: string, borda: string, texto: string}}
   */

  function corSituacao(s) {
    if (s === 'meta') return { fundo: cor.verde, borda: cor.verde, texto: cor.verdeInk };
    if (s === 'atencao') return { fundo: cor.amarelo, borda: cor.azul, texto: cor.amareloInk };
    if (s === 'critico') return { fundo: cor.vermelho, borda: cor.vermelho, texto: cor.vermelhoInk };
    return { fundo: cor.azul20, borda: cor.azul40, texto: cor.textoSec };
  }

  function quebrarTexto(texto, largura) {
    const palavras = String(texto).split(' ');
    const linhas = [];
    let atual = '';
    palavras.forEach((p) => {
      if (`${atual} ${p}`.trim().length > largura) {
        if (atual) linhas.push(atual);
        atual = p;
      } else {
        atual = `${atual} ${p}`.trim();
      }
    });
    if (atual) linhas.push(atual);
    return linhas;
  }

  /** Rótulo de eixo em várias linhas (Chart.js aceita uma lista de linhas). */
  function rotuloEmLinhas(texto, largura) {
    const linhas = quebrarTexto(texto, largura);
    return linhas.length > 1 ? linhas : String(texto);
  }

  /** Largura disponível para a figura, para adaptar rótulos a telas estreitas. */
  function larguraFigura(id) {
    const el = document.getElementById(id);
    const fig = el && el.closest('.painel-grafico');
    return fig && fig.clientWidth ? fig.clientWidth : 800;
  }

  /** Linha de referência vertical ou horizontal desenhada sobre o gráfico. */
  function pluginReferencia(id, eixo, valor, rotulo) {
    return {
      id,
      afterDatasetsDraw(ch) {
        const area = ch.chartArea;
        const escala = ch.scales[eixo];
        if (!escala) return;
        const pos = escala.getPixelForValue(valor);
        const c = ch.ctx;
        c.save();
        c.strokeStyle = cor.azul60;
        c.lineWidth = 1.5;
        c.setLineDash([5, 4]);
        c.beginPath();
        if (eixo === 'x') {
          c.moveTo(pos, area.top);
          c.lineTo(pos, area.bottom);
        } else {
          c.moveTo(area.left, pos);
          c.lineTo(area.right, pos);
        }
        c.stroke();
        if (rotulo) {
          // Rótulo fora da área de dados (acima dela, no eixo x) para não cobrir barras;
          // o gráfico que usa rótulo no eixo x reserva espaço com layout.padding.top.
          c.setLineDash([]);
          c.fillStyle = cor.azulApoio;
          c.font = `600 12px ${Chart.defaults.font.family}`;
          if (eixo === 'x') {
            c.textAlign = 'center';
            c.textBaseline = 'bottom';
            c.fillText(rotulo, pos, area.top - 4);
          } else {
            c.textAlign = 'right';
            c.fillText(rotulo, area.right - 4, pos - 6);
          }
        }
        c.restore();
      },
    };
  }

  /* ---------- 02 · Clima ------------------------------------------------- */

  function termometro(ctx, lim) {
    const id = 'g-termometro';
    const pct = ctx.clima.concordancia;
    if (pct == null) {
      vazio(id);
      return;
    }
    cheio(id);
    const s = corSituacao(ctx.clima.situacao);
    const nomes = { meta: 'meta atingida', atencao: 'atenção', critico: 'crítico' };
    criar(id, {
      type: 'doughnut',
      data: {
        labels: ['Concordam', 'Demais respostas'],
        datasets: [
          {
            data: [pct, 100 - pct],
            backgroundColor: [s.fundo, cor.azul10],
            borderColor: [s.borda, cor.borda],
            borderWidth: [ctx.clima.situacao === 'atencao' ? 2 : 0, cor.contorno],
            circumference: 180,
            rotation: 270,
          },
        ],
      },
      options: {
        cutout: '70%',
        layout: { padding: { top: 8, bottom: 4 } },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label(c) {
                return ` ${c.label}: ${F.percentual(c.raw, 1)}`;
              },
            },
          },
        },
      },
      plugins: [
        {
          id: 'centroTermometro',
          afterDraw(ch) {
            const arco = ch.getDatasetMeta(0).data[0];
            if (!arco) return;
            const c = ch.ctx;
            const x = arco.x;
            const y = arco.y;
            c.save();
            c.textAlign = 'center';
            c.fillStyle = cor.texto;
            c.font = `700 30px ${Chart.defaults.font.family}`;
            c.fillText(F.percentual(pct, 0), x, y - 26);
            c.font = `600 13px ${Chart.defaults.font.family}`;
            c.fillStyle = cor.textoSec;
            c.fillText(`concordam · ${nomes[ctx.clima.situacao]}`, x, y - 6);
            const ang = Math.PI + (lim.concordanciaMeta / 100) * Math.PI;
            c.strokeStyle = cor.azul;
            c.lineWidth = 2;
            c.beginPath();
            c.moveTo(x + Math.cos(ang) * (arco.innerRadius - 4), y + Math.sin(ang) * (arco.innerRadius - 4));
            c.lineTo(x + Math.cos(ang) * (arco.outerRadius + 6), y + Math.sin(ang) * (arco.outerRadius + 6));
            c.stroke();
            c.font = `600 11px ${Chart.defaults.font.family}`;
            c.fillStyle = cor.azulApoio;
            c.textAlign = Math.cos(ang) >= 0 ? 'left' : 'right';
            c.fillText(
              `meta ${F.percentual(lim.concordanciaMeta)}`,
              x + Math.cos(ang) * (arco.outerRadius + 10),
              y + Math.sin(ang) * (arco.outerRadius + 10),
            );
            c.restore();
          },
        },
      ],
    });
    rotular(
      id,
      `Termômetro: ${F.percentual(pct, 0)} de todas as respostas são de concordância; situação: ${nomes[ctx.clima.situacao]} (meta de ${F.percentual(lim.concordanciaMeta)}).`,
    );
  }

  const ROTULOS_ESCALA = [
    '1 · Discordo totalmente',
    '2 · Discordo',
    '3 · Neutro',
    '4 · Concordo',
    '5 · Concordo totalmente',
  ];
  /**
   * Barra com todas as respostas, nota a nota (1 a 5).
   * @param {object} ctx - Resultado de PainelAnalise.analisar
   */

  function mistura(ctx) {
    const id = 'g-mistura';
    const total = ctx.clima.total;
    if (!total) {
      vazio(id);
      return;
    }
    cheio(id);
    const dist = ctx.clima.distribuicao;
    const cores = cor.divergente;
    const pcts = [1, 2, 3, 4, 5].map((k) => (dist[k] / total) * 100);
    criar(id, {
      type: 'bar',
      data: {
        labels: ['Respostas'],
        datasets: pcts.map((p, i) => ({
          label: `${ROTULOS_ESCALA[i]} — ${F.percentual(p, 0)}`,
          data: [p],
          backgroundColor: cores[i],
          borderColor: cor.branco,
          borderWidth: 1,
          borderSkipped: false,
          barPercentage: 0.9,
          categoryPercentage: 1,
        })),
      },
      options: {
        indexAxis: 'y',
        scales: {
          x: {
            stacked: true,
            min: 0,
            max: 100,
            ticks: {
              callback(v) {
                return F.percentual(v);
              },
            },
            grid: { color: cor.borda },
            title: { display: true, text: 'Percentual de todas as respostas' },
          },
          y: { stacked: true, display: false },
        },
        plugins: {
          legend: { position: 'bottom', align: 'start' },
          tooltip: {
            callbacks: {
              title() {
                return 'Todas as respostas';
              },
              label(c) {
                const k = c.datasetIndex + 1;
                return ` ${ROTULOS_ESCALA[c.datasetIndex]}: ${F.inteiro(dist[k])} (${F.percentual(c.raw, 1)})`;
              },
            },
          },
        },
      },
    });
    rotular(
      id,
      `Distribuição de todas as respostas: ${pcts.map((p, i) => `${ROTULOS_ESCALA[i]} ${F.percentual(p, 0)}`).join('; ')}.`,
    );
  }

  /* ---------- 03 · Evolução ---------------------------------------------- */

  function acumulado(ctx) {
    const id = 'g-acumulado';
    const serie = ctx.acumuladoPorDia;
    if (!serie.length) {
      vazio(
        id,
        ctx.n
          ? {
              titulo: 'Contagem por dia indisponível nesta fonte',
              texto: 'Ela aparece quando a fonte de dados informa as datas (aba “coleta” da planilha pública).',
            }
          : { titulo: 'Ainda não há respostas' },
      );
      return;
    }
    const rotulos = serie.map((p) => F.diaCurto(p.dia));
    const valores = serie.map((p) => p.total);
    cheio(id);
    const total = valores[valores.length - 1] || 0;
    const a = ctx.amostra;
    const maximo = Math.max(total, a.nMeta || 0) * 1.12;
    const referencias = a.nMeta
      ? [pluginReferencia('meta', 'y', a.nMeta, `meta: ${F.inteiro(a.nMeta)} respostas`)]
      : [];
    criar(id, {
      type: 'line',
      data: {
        labels: rotulos,
        datasets: [
          {
            label: 'Total de respostas',
            data: valores,
            borderColor: cor.azul,
            backgroundColor: comAlfa(cor.azul, 0.1),
            fill: true,
            tension: 0.2,
            pointRadius: valores.length > 30 ? 0 : 3,
            pointBackgroundColor: cor.azul,
            stepped: false,
          },
        ],
      },
      options: {
        scales: {
          x: { ticks: { maxTicksLimit: 8 }, grid: { display: false }, title: { display: true, text: 'Dia' } },
          y: {
            beginAtZero: true,
            suggestedMax: maximo,
            ticks: { precision: 0 },
            title: { display: true, text: 'Respostas acumuladas' },
          },
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label(c) {
                return ` Total até aqui: ${F.inteiro(c.raw)}`;
              },
            },
          },
        },
      },
      plugins: referencias,
    });
    const minimo = a.nMinimo ? ` (mínimo calculado pela análise de poder: ${F.inteiro(a.nMinimo)})` : '';
    rotular(
      id,
      `Respostas acumuladas: ${F.inteiro(total)} até agora; meta: ${F.inteiro(a.nMeta)} questionários válidos${minimo}.`,
    );
  }
  /**
   * Minigráficos da nota média de cada tema, recalculada em blocos de k respostas.
   * @param {object} ctx - Resultado de PainelAnalise.analisar
   * @param {object} lim - Limiares de config.js
   */

  /**
   * Estado sem dados da evolução por tema, conforme o motivo.
   * @param {object} ctx - Resultado da análise do recorte
   * @returns {{tipo: string, titulo: string, texto: string}}
   */
  function estadoTendencias(ctx) {
    if (!ctx.n) return { titulo: 'Ainda não há respostas' };
    if (!ctx.individualPermitido) {
      return {
        tipo: 'suprimido',
        titulo: 'Evolução oculta para proteger o anonimato',
        texto: `A evolução só aparece com pelo menos ${ctx.minimoIndividual} respostas no recorte.`,
      };
    }
    if (ctx.semDatas) {
      return {
        titulo: 'Evolução indisponível nesta fonte',
        texto:
          'A evolução depende da ordem de chegada das respostas, que esta fonte de dados não informa (use as abas “coleta” e “evolucao” da planilha pública).',
      };
    }
    return { texto: 'A evolução aparece quando houver ao menos dois blocos de respostas.' };
  }

  function tendencias(ctx, lim) {
    const area = document.getElementById('g-tendencias');
    const fig = area.closest('.painel-grafico');
    Object.keys(instancias).forEach((k) => {
      if (k.indexOf('g-tend-') === 0) destruir(k);
    });
    area.innerHTML = '';
    const evo = ctx.evolucao;
    if (!evo || evo.pontos.length < 2) {
      vazio('g-tendencias', estadoTendencias(ctx));
      return;
    }
    fig.classList.remove('vazio');
    fig.querySelector('.painel-grafico-vazio').hidden = true;
    ctx.ordemDimensoes.forEach((codigo) => {
      const dim = ctx.dimensoes[codigo];
      const serie = evo.medias[codigo];
      const bloco = document.createElement('div');
      bloco.className = 'painel-multiplo';
      const titulo = document.createElement('p');
      titulo.className = 'painel-multiplo-titulo';
      titulo.textContent = dim.curto;
      const caixa = document.createElement('div');
      caixa.className = 'painel-multiplo-area';
      const canvas = document.createElement('canvas');
      canvas.id = `g-tend-${codigo}`;
      canvas.setAttribute('role', 'img');
      const final = serie.length ? serie[serie.length - 1] : null;
      canvas.setAttribute('aria-label', `${dim.curto}: nota média acumulada atual ${F.nota(final)}.`);
      caixa.appendChild(canvas);
      bloco.appendChild(titulo);
      bloco.appendChild(caixa);
      area.appendChild(bloco);
      criar(canvas.id, {
        type: 'line',
        data: {
          labels: evo.pontos,
          datasets: [
            {
              data: serie,
              borderColor: cor.azul,
              borderWidth: 2,
              pointRadius: evo.pontos.length > 24 ? 0 : 2,
              pointBackgroundColor: cor.azul,
              tension: 0.2,
              spanGaps: true,
            },
          ],
        },
        options: {
          scales: {
            x: { display: false },
            y: { min: 1, max: 5, ticks: { stepSize: 1, font: { size: 11 } }, grid: { color: cor.borda } },
          },
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                title(c) {
                  return `Após ${F.plural(Number(c[0].label), 'resposta', 'respostas')}`;
                },
                label(c) {
                  return ` Média acumulada: ${F.nota(c.raw)}`;
                },
              },
            },
          },
        },
        plugins: [pluginReferencia(`meta-${codigo}`, 'y', lim.meta, null)],
      });
    });
  }

  /* ---------- 05 · Box plot ---------------------------------------------- */

  function boxplot(ctx) {
    const id = 'g-boxplot';
    if (!safeGetController('boxplot')) {
      vazio(id, {
        tipo: 'erro',
        titulo: 'Não foi possível desenhar este gráfico',
        texto: 'O componente do box plot não carregou. As médias continuam nos cartões acima.',
      });
      return;
    }
    if (!ctx.individualPermitido) {
      vazio(id, {
        tipo: 'suprimido',
        titulo: 'Gráfico oculto para proteger o anonimato',
        texto: `O box plot mostra notas individuais nas pontas e só aparece com pelo menos ${ctx.minimoIndividual} respostas no recorte. As médias continuam nos cartões acima.`,
      });
      return;
    }
    const dados = ctx.ordemDimensoes.map((k) => ctx.dimensoes[k].boxplot);
    if (dados.every((b) => !b)) {
      vazio(id);
      return;
    }
    cheio(id);
    const estreito = larguraFigura(id) < 480;
    criar(id, {
      type: 'boxplot',
      data: {
        labels: ctx.ordemDimensoes.map((k) =>
          estreito ? rotuloEmLinhas(ctx.dimensoes[k].curto, 13) : ctx.dimensoes[k].curto,
        ),
        datasets: [
          {
            label: 'Notas por participante',
            data: dados.map((b) =>
              b
                ? {
                    min: b.hasteInferior,
                    q1: b.q1,
                    median: b.mediana,
                    q3: b.q3,
                    max: b.hasteSuperior,
                    mean: b.media,
                    outliers: b.discrepantes,
                  }
                : null,
            ),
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
            clip: false, // notas iguais a 1 ou 5 ficam sobre a borda e não devem ser cortadas
          },
        ],
      },
      options: {
        indexAxis: 'y',
        scales: {
          x: { min: 1, max: 5, ticks: { stepSize: 1 }, title: { display: true, text: 'Nota (1 a 5)' } },
          y: { grid: { display: false }, ticks: { autoSkip: false } },
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label(c) {
                const b = dados[c.dataIndex];
                if (!b) return '';
                return [
                  ` Mediana: ${F.nota(b.mediana)} · média: ${F.nota(b.media)}`,
                  ` 50 % do meio: de ${F.nota(b.q1)} a ${F.nota(b.q3)}`,
                  ` Hastes: de ${F.nota(b.hasteInferior)} a ${F.nota(b.hasteSuperior)}`,
                  ` Participantes: ${F.inteiro(b.n)}`,
                ];
              },
            },
          },
        },
      },
    });
    rotular(
      id,
      `Box plot das notas por tema. ${ctx.ordemDimensoes
        .map((k) => {
          const b = ctx.dimensoes[k].boxplot;
          return `${ctx.dimensoes[k].curto}: mediana ${F.nota(b ? b.mediana : null)}`;
        })
        .join('; ')}.`,
    );
  }

  function safeGetController(nome) {
    try {
      return Chart.registry.getController(nome);
    } catch (_erro) {
      return null;
    }
  }

  /* ---------- 06 · Perguntas --------------------------------------------- */

  function perguntas(ctx, lim) {
    const id = 'g-perguntas';
    const itens = ctx.itens;
    if (!itens.some((it) => it.media != null)) {
      vazio(id);
      return;
    }
    cheio(id);
    // Em telas estreitas o rótulo quebra em linhas e cada barra ganha mais altura.
    const estreito = larguraFigura(id) < 640;
    document.getElementById('area-perguntas').style.height =
      `${Math.max(itens.length * (estreito ? 46 : 28) + 80, 320)}px`;
    const faixas = [];
    let atual = null;
    itens.forEach((it, i) => {
      if (!atual || atual.dim !== it.dimensao) {
        atual = { dim: it.dimensao, inicio: i, fim: i };
        faixas.push(atual);
      } else {
        atual.fim = i;
      }
    });
    criar(id, {
      type: 'bar',
      data: {
        labels: itens.map((it) => {
          const texto = `${ctx.dimensoes[it.dimensao].sigla} · ${it.rotulo}`;
          return estreito ? rotuloEmLinhas(texto, 22) : texto;
        }),
        datasets: [
          {
            data: itens.map((it) => it.media),
            backgroundColor: itens.map((it) => corSituacao(it.situacao).fundo),
            borderColor: itens.map((it) => corSituacao(it.situacao).borda),
            borderWidth: itens.map((it) => (it.situacao === 'atencao' ? 1.5 : 0)),
            borderRadius: 3,
            barPercentage: 0.75,
          },
        ],
      },
      options: {
        indexAxis: 'y',
        layout: { padding: { top: 20 } },
        scales: {
          x: { min: 1, max: 5, ticks: { stepSize: 1 }, title: { display: true, text: 'Nota média (1 a 5)' } },
          y: { grid: { display: false }, ticks: { autoSkip: false, color: cor.texto } },
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              title(c) {
                return quebrarTexto(itens[c[0].dataIndex].texto, 60);
              },
              label(c) {
                const it = itens[c.dataIndex];
                const nomes = { meta: 'meta atingida', atencao: 'atenção', critico: 'crítico' };
                return ` Nota média: ${F.nota(it.media)} de 5 · ${F.plural(it.n, 'resposta', 'respostas')} · ${nomes[it.situacao] || '—'}`;
              },
            },
          },
        },
      },
      plugins: [
        {
          id: 'faixasTemas',
          beforeDatasetsDraw(ch) {
            const y = ch.scales.y;
            const a = ch.chartArea;
            const c = ch.ctx;
            c.save();
            faixas.forEach((f, i) => {
              if (i % 2 === 1) return;
              const topo = y.getPixelForValue(f.inicio) - (y.getPixelForValue(1) - y.getPixelForValue(0)) / 2;
              const base = y.getPixelForValue(f.fim) + (y.getPixelForValue(1) - y.getPixelForValue(0)) / 2;
              c.fillStyle = cor.azul05;
              c.fillRect(a.left, topo, a.right - a.left, base - topo);
            });
            c.restore();
          },
        },
        pluginReferencia('neutro', 'x', lim.neutro, 'neutro'),
      ],
    });
    const pior = ctx.piorItem;
    rotular(
      id,
      `Nota média das ${itens.length} perguntas.${pior ? ` Menor nota: ${pior.rotulo} (${F.nota(pior.media)}).` : ''}`,
    );
  }

  /* ---------- 07 · Concordância ------------------------------------------ */

  function concordancia(ctx) {
    const id = 'g-concordancia';
    const dims = ctx.ordemDimensoes.map((k) => ctx.dimensoes[k]);
    if (!dims.some((d) => d.concordancia)) {
      vazio(id);
      return;
    }
    cheio(id);
    function valor(d, campo) {
      return d.concordancia ? d.concordancia[campo] : 0;
    }
    const estreito = larguraFigura(id) < 480;
    criar(id, {
      type: 'bar',
      data: {
        labels: dims.map((d) => (estreito ? rotuloEmLinhas(d.curto, 13) : d.curto)),
        datasets: [
          {
            label: 'Neutros',
            data: dims.map((d) => -valor(d, 'neutros') / 2),
            backgroundColor: cor.azul20,
            stack: 's',
            meta: 'neutros',
          },
          {
            label: 'Discordam',
            data: dims.map((d) => -valor(d, 'discordam')),
            backgroundColor: cor.vermelho,
            stack: 's',
            meta: 'discordam',
          },
          {
            label: 'Neutros ',
            data: dims.map((d) => valor(d, 'neutros') / 2),
            backgroundColor: cor.azul20,
            stack: 's',
            meta: 'neutros',
          },
          {
            label: 'Concordam',
            data: dims.map((d) => valor(d, 'concordam')),
            backgroundColor: cor.azul,
            stack: 's',
            meta: 'concordam',
          },
        ],
      },
      options: {
        indexAxis: 'y',
        scales: {
          x: {
            stacked: true,
            min: -100,
            max: 100,
            ticks: {
              callback(v) {
                return F.percentual(Math.abs(v));
              },
            },
            title: { display: true, text: '% das respostas do tema: discordam à esquerda, concordam à direita' },
          },
          y: {
            stacked: true,
            grid: { display: false },
            ticks: { autoSkip: false, color: cor.texto, font: { weight: '600' } },
          },
        },
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              filter(item) {
                return item.text !== 'Neutros ';
              },
              // Legenda na mesma ordem em que os grupos aparecem no gráfico (esquerda → direita).
              sort(a, b) {
                const ordem = { Discordam: 0, Neutros: 1, Concordam: 2 };
                return ordem[a.text.trim()] - ordem[b.text.trim()];
              },
            },
          },
          tooltip: {
            filter(item) {
              return item.datasetIndex !== 2;
            },
            callbacks: {
              label(c) {
                const d = dims[c.dataIndex];
                const campo = c.dataset.meta;
                return ` ${c.dataset.label.trim()}: ${F.percentual(valor(d, campo), 1)}`;
              },
            },
          },
        },
      },
      plugins: [pluginReferencia('zero', 'x', 0, null)],
    });
    rotular(
      id,
      `Concordância por tema: ${dims.map((d) => `${d.curto} — concordam ${F.percentual(valor(d, 'concordam'), 0)}, discordam ${F.percentual(valor(d, 'discordam'), 0)}`).join('; ')}.`,
    );
  }

  /* ---------- 08 · Radar ------------------------------------------------- */

  function radar(ctx, lim) {
    const id = 'g-radar';
    const dims = ctx.ordemDimensoes.map((k) => ctx.dimensoes[k]);
    if (!dims.some((d) => d.media != null)) {
      vazio(id);
      return;
    }
    cheio(id);
    const estreito = larguraFigura(id) < 480;
    criar(id, {
      type: 'radar',
      data: {
        labels: dims.map((d) => (estreito ? rotuloEmLinhas(d.curto, 12) : d.curto)),
        datasets: [
          {
            label: 'Nota média',
            data: dims.map((d) => d.media),
            backgroundColor: comAlfa(cor.azul, 0.12),
            borderColor: cor.azul,
            borderWidth: 2,
            pointBackgroundColor: dims.map((d) => corSituacao(d.situacao).fundo),
            pointBorderColor: cor.azul,
            pointBorderWidth: 1.5,
            pointRadius: 6,
          },
          {
            label: `Meta (${F.numero(lim.meta, 1)})`,
            data: dims.map(() => lim.meta),
            borderColor: cor.azul60,
            borderDash: [5, 4],
            borderWidth: 1.5,
            pointRadius: 0,
            fill: false,
          },
        ],
      },
      options: {
        scales: {
          r: {
            min: 1,
            max: 5,
            ticks: { stepSize: 1, backdropColor: 'transparent', color: cor.textoSec },
            grid: { color: cor.borda },
            angleLines: { color: cor.borda },
            pointLabels: { color: cor.texto, font: { size: estreito ? 11 : 13, weight: '600' } },
          },
        },
        plugins: {
          legend: { position: 'bottom' },
          tooltip: {
            callbacks: {
              label(c) {
                return ` ${c.dataset.label}: ${F.nota(c.raw)}`;
              },
            },
          },
        },
      },
    });
    rotular(id, `Radar dos cinco temas: ${dims.map((d) => `${d.curto} ${F.nota(d.media)}`).join('; ')}.`);
  }

  /* ---------- 09 · Perfil ------------------------------------------------ */

  function perfil(id, categorias, total) {
    if (!categorias.length) {
      vazio(id, {
        titulo: 'Sem respostas nesta pergunta',
        texto: 'O gráfico aparece quando a pergunta tiver respostas no recorte.',
      });
      return;
    }
    cheio(id);
    const largura = larguraFigura(id) < 420 ? 18 : 15;
    criar(id, {
      type: 'bar',
      data: {
        labels: categorias.map((c) => rotuloEmLinhas(c.rotulo, largura)),
        datasets: [
          {
            data: categorias.map((c) => c.n),
            backgroundColor: categorias.map((c) => (c.semInformacao ? cor.azul20 : cor.azul)),
            borderRadius: 3,
            barPercentage: 0.7,
            maxBarThickness: 28,
          },
        ],
      },
      options: {
        indexAxis: 'y',
        layout: { padding: { right: 56 } },
        scales: {
          x: {
            beginAtZero: true,
            ticks: { precision: 0 },
            grid: { color: cor.borda },
            title: { display: true, text: 'Número de respostas' },
          },
          y: { grid: { display: false }, ticks: { autoSkip: false, color: cor.texto } },
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label(c) {
                return ` ${F.plural(c.raw, 'pessoa', 'pessoas')} (${F.percentual(total ? (c.raw / total) * 100 : null)})`;
              },
            },
          },
        },
      },
      plugins: [
        {
          id: 'valoresBarras',
          afterDatasetsDraw(ch) {
            const c = ch.ctx;
            const meta = ch.getDatasetMeta(0);
            c.save();
            c.font = `600 12px ${Chart.defaults.font.family}`;
            c.fillStyle = cor.texto;
            c.textBaseline = 'middle';
            meta.data.forEach((barra, i) => {
              const v = categorias[i].n;
              c.fillText(`${F.inteiro(v)} (${F.percentual(total ? (v / total) * 100 : null)})`, barra.x + 6, barra.y);
            });
            c.restore();
          },
        },
      ],
    });
    rotular(id, `${categorias.map((c) => `${c.rotulo}: ${F.inteiro(c.n)}`).join('; ')}.`);
  }

  /* ---------- 10 · Funil ------------------------------------------------- */

  function funil(f) {
    const id = 'g-funil';
    if (!f || !f.linhas) {
      vazio(id, { tipo: 'carregando' });
      return;
    }
    cheio(id);
    const rotulos = [
      'Linhas recebidas na planilha',
      'Consentimento confirmado (TCLE)',
      'Todas as perguntas de gestão de pessoas respondidas',
      'Também todas as perguntas de identidade respondidas',
    ];
    // Versão curta para telas estreitas; a dica de cada barra mantém o texto completo.
    const rotulosCurtos = [
      'Linhas na planilha',
      'Com consentimento (TCLE)',
      'Gestão de pessoas completa',
      'Identidade também completa',
    ];
    const valores = [f.linhas, f.consentimento, f.praticasCompletas, f.identidadeCompleta];
    const cores = [cor.azul, cor.azul80, cor.azul60, cor.azul40];
    const estreito = larguraFigura(id) < 640;
    criar(id, {
      type: 'bar',
      data: {
        labels: (estreito ? rotulosCurtos : rotulos).map((r) => rotuloEmLinhas(r, estreito ? 14 : 30)),
        datasets: [{ data: valores, backgroundColor: cores, borderRadius: 3, barPercentage: 0.7, maxBarThickness: 36 }],
      },
      options: {
        indexAxis: 'y',
        layout: { padding: { right: 80 } },
        scales: {
          x: { beginAtZero: true, ticks: { precision: 0 }, title: { display: true, text: 'Número de respostas' } },
          y: { grid: { display: false }, ticks: { autoSkip: false, color: cor.texto } },
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              title(c) {
                return rotulos[c[0].dataIndex];
              },
              label(c) {
                return ` ${F.inteiro(c.raw)} de ${F.inteiro(f.linhas)} linhas (${F.percentual((c.raw / f.linhas) * 100)})`;
              },
            },
          },
        },
      },
      plugins: [
        {
          id: 'valoresFunil',
          afterDatasetsDraw(ch) {
            const c = ch.ctx;
            const meta = ch.getDatasetMeta(0);
            c.save();
            c.font = `600 12px ${Chart.defaults.font.family}`;
            c.fillStyle = cor.texto;
            c.textBaseline = 'middle';
            meta.data.forEach((barra, i) => {
              c.fillText(
                `${F.inteiro(valores[i])} (${F.percentual((valores[i] / f.linhas) * 100)})`,
                barra.x + 6,
                barra.y,
              );
            });
            c.restore();
          },
        },
      ],
    });
    rotular(id, `Funil de qualidade: ${rotulos.map((r, i) => `${r} ${F.inteiro(valores[i])}`).join('; ')}.`);
  }

  /* ---------- 12 · Forest plot e Venn ------------------------------------ */

  function forest(ctx) {
    const id = 'g-forest';
    const itens = ctx.comIdentidade.filter((x) => x.ic);
    if (!itens.length) {
      vazio(id, { texto: 'São necessárias ao menos 4 respostas com as duas notas para estimar a faixa de incerteza.' });
      return;
    }
    cheio(id);
    const estreito = larguraFigura(id) < 480;
    criar(id, {
      type: 'bar',
      data: {
        labels: itens.map((x) => (estreito ? rotuloEmLinhas(x.curto, 13) : x.curto)),
        datasets: [
          {
            data: itens.map((x) => [x.ic.inferior, x.ic.superior]),
            backgroundColor: cor.azul20,
            borderColor: cor.azul60,
            borderWidth: 1,
            borderSkipped: false,
            borderRadius: 4,
            barPercentage: 0.35,
          },
        ],
      },
      options: {
        indexAxis: 'y',
        scales: {
          x: {
            min: -1,
            max: 1,
            ticks: {
              stepSize: 0.5,
              callback(v) {
                return F.numero(v, 1);
              },
            },
            title: {
              display: true,
              text: estreito
                ? ['Correlação com a Identidade (r)', 'e intervalo de 95 %']
                : 'Correlação com a Identidade (r) e intervalo de 95 %',
            },
          },
          y: { grid: { display: false }, ticks: { autoSkip: false, color: cor.texto } },
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label(c) {
                const x = itens[c.dataIndex];
                return [
                  ` r = ${F.correlacao(x.r)} (n = ${F.inteiro(x.n)})`,
                  ` IC 95 %: de ${F.correlacao(x.ic.inferior)} a ${F.correlacao(x.ic.superior)}`,
                  ` Valor-p: ${F.valorP(x.p)}`,
                ];
              },
            },
          },
        },
      },
      plugins: [
        pluginReferencia('zeroForest', 'x', 0, null),
        {
          id: 'pontosForest',
          afterDatasetsDraw(ch) {
            const c = ch.ctx;
            const meta = ch.getDatasetMeta(0);
            const x = ch.scales.x;
            c.save();
            meta.data.forEach((barra, i) => {
              const px = x.getPixelForValue(itens[i].r);
              c.fillStyle = cor.azul;
              c.strokeStyle = cor.branco;
              c.lineWidth = 2;
              c.beginPath();
              c.arc(px, barra.y, 6, 0, Math.PI * 2);
              c.fill();
              c.stroke();
            });
            c.restore();
          },
        },
      ],
    });
    rotular(
      id,
      `Correlação de cada prática com a identidade: ${itens.map((x) => `${x.curto} r = ${F.correlacao(x.r)} (IC 95 % de ${F.correlacao(x.ic.inferior)} a ${F.correlacao(x.ic.superior)})`).join('; ')}.`,
    );
  }

  /** Diagrama de Venn em SVG (dois conjuntos). */
  function venn(ctx) {
    const alvo = document.getElementById('g-venn');
    const fig = alvo.closest('.painel-grafico');
    const s = ctx.sobreposicao;
    const aviso = fig.querySelector('.painel-grafico-vazio');
    if (!s || !s.contagens.total) {
      alvo.innerHTML = '';
      vazio(
        'g-venn',
        ctx.n && ctx.individualPermitido === false
          ? {
              tipo: 'suprimido',
              titulo: 'Diagrama oculto para proteger o anonimato',
              texto: `Ele conta pessoas uma a uma e só aparece com pelo menos ${ctx.minimoIndividual} respostas no recorte.`,
            }
          : {},
      );
      return;
    }
    fig.classList.remove('vazio');
    aviso.hidden = true;
    const A = ctx.dimensoes[s.a];
    const B = ctx.dimensoes[s.b];
    const k = s.contagens;
    const ns = 'http://www.w3.org/2000/svg';
    alvo.innerHTML = '';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 320 180');
    svg.setAttribute('role', 'img');
    svg.setAttribute(
      'aria-label',
      `Diagrama de Venn: ${F.plural(k.ambos, 'participante', 'participantes')} em situação crítica nos dois temas, ${F.inteiro(k.a)} só em ${A.curto}, ${F.inteiro(k.b)} só em ${B.curto} e ${F.inteiro(k.nenhum)} em nenhum dos dois.`,
    );
    function el(tipo, atrs, texto) {
      const n = document.createElementNS(ns, tipo);
      Object.keys(atrs).forEach((a) => {
        n.setAttribute(a, atrs[a]);
      });
      if (texto != null) n.textContent = texto;
      svg.appendChild(n);
      return n;
    }
    const fonte = Chart.defaults.font.family;
    el('circle', { cx: 122, cy: 90, r: 80, fill: comAlfa(cor.azul, 0.1), stroke: cor.azul, 'stroke-width': 2 });
    el('circle', {
      cx: 198,
      cy: 90,
      r: 80,
      fill: comAlfa(cor.azul60, 0.16),
      stroke: cor.azul60,
      'stroke-width': 2,
      'stroke-dasharray': '6 4',
    });
    el(
      'text',
      {
        x: 84,
        y: 100,
        'text-anchor': 'middle',
        'font-family': fonte,
        'font-size': 28,
        'font-weight': 700,
        fill: cor.texto,
      },
      F.inteiro(k.a),
    );
    el(
      'text',
      {
        x: 160,
        y: 96,
        'text-anchor': 'middle',
        'font-family': fonte,
        'font-size': 28,
        'font-weight': 700,
        fill: cor.texto,
      },
      F.inteiro(k.ambos),
    );
    el(
      'text',
      {
        x: 236,
        y: 100,
        'text-anchor': 'middle',
        'font-family': fonte,
        'font-size': 28,
        'font-weight': 700,
        fill: cor.texto,
      },
      F.inteiro(k.b),
    );
    el(
      'text',
      { x: 160, y: 116, 'text-anchor': 'middle', 'font-family': fonte, 'font-size': 11, fill: cor.texto },
      'nos dois',
    );
    alvo.appendChild(svg);
    // Legenda em HTML: nomes longos de temas cabem sem sobreposição em qualquer largura.
    const ul = document.createElement('ul');
    ul.className = 'painel-legenda coluna realce';
    [
      ['venn-a', 'Círculo contínuo', A.curto, k.a + k.ambos],
      ['venn-b', 'Círculo tracejado', B.curto, k.b + k.ambos],
    ].forEach((item) => {
      const li = document.createElement('li');
      const amostra = document.createElement('span');
      amostra.className = `painel-amostra ${item[0]}`;
      amostra.setAttribute('aria-hidden', 'true');
      const texto = document.createElement('span');
      const forte = document.createElement('strong');
      forte.textContent = item[1];
      texto.appendChild(forte);
      texto.appendChild(
        document.createTextNode(`: crítico em ${item[2]} (${F.plural(item[3], 'pessoa', 'pessoas')} no total)`),
      );
      li.appendChild(amostra);
      li.appendChild(texto);
      ul.appendChild(li);
    });
    alvo.appendChild(ul);
  }

  /* ---------- 13 · Prioridades ------------------------------------------- */

  function prioridade(ctx, lim) {
    const id = 'g-prioridade';
    const pts = ctx.comIdentidade.filter((x) => x.media != null && x.r != null);
    if (!pts.length) {
      vazio(id, {
        texto: 'São necessárias ao menos 3 respostas com as duas notas para calcular a ligação com a identidade.',
      });
      return;
    }
    cheio(id);
    const minR = Math.min(
      -0.2,
      Math.min.apply(
        null,
        pts.map((p) => p.r),
      ) - 0.1,
    );
    const estreito = larguraFigura(id) < 480;
    const fundo = { agir: cor.vermelho10, forte: cor.verde10, observar: cor.amarelo10, manter: cor.azul05 };
    criar(id, {
      type: 'bubble',
      data: {
        datasets: pts.map((p) => {
          // Raio fixo: o tamanho da bolha não codifica nada (o n aparece na dica e na tabela).
          const rotulo = estreito ? ctx.dimensoes[p.codigo].sigla : p.curto;
          return {
            label: rotulo,
            data: [{ x: p.media, y: p.r, r: 10 }],
            backgroundColor: comAlfa(cor.azul, 0.9),
            borderColor: cor.branco,
            borderWidth: 2,
            clip: false,
          };
        }),
      },
      options: {
        scales: {
          x: {
            min: 1,
            max: 5,
            ticks: {
              stepSize: 0.5,
              callback(v) {
                return F.numero(v, 1);
              },
            },
            title: { display: true, text: 'Nota média do tema (1 a 5)' },
          },
          y: {
            min: minR,
            max: 1,
            ticks: {
              callback(v) {
                return F.numero(v, 1);
              },
            },
            title: { display: true, text: 'Correlação com a Identidade (r)' },
          },
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label(c) {
                const p = pts[c.datasetIndex];
                const q = { agir: 'Agir agora', forte: 'Ponto forte', observar: 'Observar', manter: 'Manter' };
                return [
                  ` ${p.curto}`,
                  ` Nota: ${F.nota(p.media)}`,
                  ` Correlação: ${F.correlacao(p.r)} (n = ${F.inteiro(p.n)})`,
                  ` Quadrante: ${q[p.quadrante]}`,
                ];
              },
            },
          },
        },
      },
      plugins: [
        {
          id: 'quadrantes',
          beforeDatasetsDraw(ch) {
            const a = ch.chartArea;
            const x = ch.scales.x.getPixelForValue(lim.meta);
            const y = ch.scales.y.getPixelForValue(lim.correlacaoForte);
            const c = ch.ctx;
            c.save();
            c.fillStyle = fundo.agir;
            c.fillRect(a.left, a.top, x - a.left, y - a.top);
            c.fillStyle = fundo.forte;
            c.fillRect(x, a.top, a.right - x, y - a.top);
            c.fillStyle = fundo.observar;
            c.fillRect(a.left, y, x - a.left, a.bottom - y);
            c.fillStyle = fundo.manter;
            c.fillRect(x, y, a.right - x, a.bottom - y);
            c.strokeStyle = cor.azul60;
            c.setLineDash([5, 4]);
            c.lineWidth = 1.5;
            c.beginPath();
            c.moveTo(x, a.top);
            c.lineTo(x, a.bottom);
            c.moveTo(a.left, y);
            c.lineTo(a.right, y);
            c.stroke();
            c.setLineDash([]);
            c.font = `700 11px ${Chart.defaults.font.family}`;
            c.fillStyle = cor.vermelhoInk;
            c.textAlign = 'left';
            c.fillText('AGIR AGORA', a.left + 6, a.top + 14);
            c.fillStyle = cor.verdeInk;
            c.textAlign = 'right';
            c.fillText('PONTO FORTE', a.right - 6, a.top + 14);
            c.fillStyle = cor.amareloInk;
            c.textAlign = 'left';
            c.fillText('OBSERVAR', a.left + 6, a.bottom - 8);
            c.fillStyle = cor.azulApoio;
            c.textAlign = 'right';
            c.fillText('MANTER', a.right - 6, a.bottom - 8);
            c.restore();
          },
          afterDatasetsDraw(ch) {
            // Rótulos com posicionamento guloso: para cada bolha, escolhe a primeira
            // posição candidata que não cruza outras bolhas nem rótulos já desenhados
            // e que cabe na área do gráfico. Funciona para qualquer combinação de notas.
            const c = ch.ctx;

            const a = ch.chartArea;
            const alturaTexto = 14;
            const folga = 5;
            c.save();
            c.font = `700 12px ${Chart.defaults.font.family}`;
            c.textBaseline = 'middle';
            const bolhas = [];
            ch.data.datasets.forEach((ds, i) => {
              const el = ch.getDatasetMeta(i).data[0];
              if (el) bolhas.push({ x: el.x, y: el.y, r: ds.data[0].r + 2, rotulo: ds.label });
            });
            const rotulosOcupados = [];
            function retangulo(p, w) {
              const x0 = p.al === 'left' ? p.x : p.al === 'right' ? p.x - w : p.x - w / 2;
              return { x0: x0 - 2, y0: p.y - alturaTexto / 2, x1: x0 + w + 2, y1: p.y + alturaTexto / 2 };
            }
            function cruzaRet(r, s) {
              return r.x0 < s.x1 && r.x1 > s.x0 && r.y0 < s.y1 && r.y1 > s.y0;
            }
            function cruzaBolha(r, b) {
              const px = Math.max(r.x0, Math.min(b.x, r.x1));
              const py = Math.max(r.y0, Math.min(b.y, r.y1));
              return (px - b.x) * (px - b.x) + (py - b.y) * (py - b.y) < b.r * b.r;
            }
            bolhas.forEach((b) => {
              const w = c.measureText(b.rotulo).width;
              const d = b.r + folga;
              const h = alturaTexto;
              const candidatos = [
                { x: b.x + d, y: b.y, al: 'left' },
                { x: b.x - d, y: b.y, al: 'right' },
                { x: b.x, y: b.y - d - h / 2, al: 'center' },
                { x: b.x, y: b.y + d + h / 2, al: 'center' },
                { x: b.x + d * 0.7, y: b.y - d - h / 2, al: 'left' },
                { x: b.x - d * 0.7, y: b.y - d - h / 2, al: 'right' },
                { x: b.x + d * 0.7, y: b.y + d + h / 2, al: 'left' },
                { x: b.x - d * 0.7, y: b.y + d + h / 2, al: 'right' },
                { x: b.x, y: b.y - d - h * 1.6, al: 'center' },
                { x: b.x, y: b.y + d + h * 1.6, al: 'center' },
              ];
              let melhor = null;
              let menorCusto = Infinity;
              candidatos.forEach((p, ordem) => {
                const r = retangulo(p, w);
                const conflitos =
                  bolhas.filter((o) => cruzaBolha(r, o)).length + rotulosOcupados.filter((o) => cruzaRet(r, o)).length;
                const fora = r.x0 < a.left || r.x1 > a.right || r.y0 < a.top || r.y1 > a.bottom ? 1 : 0;
                const custo = conflitos * 100 + fora * 50 + ordem;
                if (custo < menorCusto) {
                  menorCusto = custo;
                  melhor = { p, r };
                }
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
          },
        },
      ],
    });
    const q = { agir: 'agir agora', forte: 'ponto forte', observar: 'observar', manter: 'manter' };
    rotular(
      id,
      `Matriz de prioridade: ${pts.map((p) => `${p.curto} — nota ${F.nota(p.media)}, correlação ${F.correlacao(p.r)}, quadrante ${q[p.quadrante]}`).join('; ')}.`,
    );
  }
  /**
   * Dispersão da relação mais forte com a Identidade, pessoa por pessoa (com mínimo de anonimato).
   * @param {object} ctx - Resultado de PainelAnalise.analisar
   * @param {object} lim - Limiares de config.js
   * @param {object} privacidade - Regras de privacidade de config.js
   */

  function dispersao(ctx, lim, privacidade) {
    const id = 'g-dispersao';
    const titulo = document.getElementById('titulo-dispersao');
    if (!ctx.dispersao || !ctx.individualPermitido) {
      titulo.textContent = 'Relação mais forte com a Identidade, pessoa por pessoa';
      vazio(
        id,
        ctx.individualPermitido
          ? {}
          : {
              tipo: 'suprimido',
              titulo: 'Gráfico oculto para proteger o anonimato',
              texto: `Este gráfico mostra respostas individuais e só aparece com pelo menos ${privacidade.minimoIndividual} respostas no recorte.`,
            },
      );
      return;
    }
    cheio(id);
    const d = ctx.dispersao;
    const dim = ctx.dimensoes[d.codigo];
    titulo.textContent = `${dim.curto} × Identidade, pessoa por pessoa`;
    const conjuntos = [
      {
        label: 'Cada ponto é uma pessoa',
        data: d.pontos,
        backgroundColor: comAlfa(cor.azul60, 0.45),
        borderColor: cor.azul,
        borderWidth: 1,
        pointRadius: 5,
        pointHoverRadius: 7,
        clip: false,
      },
    ];
    if (d.reta) {
      conjuntos.push({
        label: 'Tendência geral',
        type: 'line',
        data: [
          { x: 1, y: d.reta.intercepto + d.reta.inclinacao },
          { x: 5, y: d.reta.intercepto + d.reta.inclinacao * 5 },
        ],
        borderColor: cor.azul,
        borderWidth: 2,
        pointRadius: 0,
        fill: false,
      });
    }
    criar(id, {
      type: 'scatter',
      data: { datasets: conjuntos },
      options: {
        layout: { padding: { top: 8, right: 8 } },
        scales: {
          x: { min: 1, max: 5, ticks: { stepSize: 1 }, title: { display: true, text: `Nota em ${dim.curto}` } },
          y: {
            min: 1,
            max: 5,
            ticks: { stepSize: 1 },
            title: { display: true, text: 'Nota em Identidade organizacional' },
          },
        },
        plugins: {
          legend: { position: 'bottom' },
          tooltip: {
            filter(i) {
              return i.datasetIndex === 0;
            },
            callbacks: {
              label(c) {
                return ` ${dim.curto}: ${F.numero(c.raw.x, 1)} · Identidade: ${F.numero(c.raw.y, 1)}`;
              },
            },
          },
        },
      },
      plugins: [pluginReferencia('neutroX', 'x', lim.neutro, null), pluginReferencia('neutroY', 'y', lim.neutro, null)],
    });
    rotular(
      id,
      `Dispersão de ${d.pontos.length} participantes: nota em ${dim.curto} contra nota em Identidade organizacional.`,
    );
  }

  /* ---------- 14 · Plano ------------------------------------------------- */

  function plano(ctx) {
    const id = 'g-plano';
    const tarefas = ctx.plano;
    if (!tarefas || tarefas.length <= 1) {
      vazio(id, { texto: 'Os prazos aparecem quando há dados para calcular a matriz de prioridade.' });
      const legenda = document.getElementById('legenda-plano');
      if (legenda) legenda.textContent = '';
      return;
    }
    cheio(id);
    const estreito = larguraFigura(id) < 480;
    const corPrioridade = {
      'Prioridade máxima': { fundo: cor.vermelho, borda: cor.vermelho },
      'Prioridade alta': { fundo: cor.amarelo, borda: cor.azul },
      'Prioridade média': { fundo: cor.azul60, borda: cor.azul60 },
      Consolidar: { fundo: cor.azul20, borda: cor.azul },
      Contínuo: { fundo: cor.azul40, borda: cor.azul40 },
    };
    criar(id, {
      type: 'bar',
      data: {
        labels: tarefas.map((t) => (estreito ? rotuloEmLinhas(t.rotulo, 13) : t.rotulo)),
        datasets: [
          {
            data: tarefas.map((t) => [t.inicio, t.fim]),
            backgroundColor: tarefas.map((t) => corPrioridade[t.prioridade].fundo),
            borderColor: tarefas.map((t) => corPrioridade[t.prioridade].borda),
            borderWidth: 1.5,
            borderSkipped: false,
            borderRadius: 4,
            barPercentage: 0.6,
          },
        ],
      },
      options: {
        indexAxis: 'y',
        scales: {
          x: {
            min: 0,
            max: 12,
            ticks: {
              stepSize: 2,
              maxRotation: 0,
              callback(v) {
                return estreito ? String(v) : `Mês ${v}`;
              },
            },
            title: { display: true, text: 'Meses após eventual aprovação' },
          },
          y: { grid: { display: false }, ticks: { autoSkip: false, color: cor.texto } },
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              title(c) {
                return tarefas[c[0].dataIndex].rotulo;
              },
              label(c) {
                const t = tarefas[c.dataIndex];
                return [` ${t.prioridade} · mês ${t.inicio} ao mês ${t.fim}`].concat(
                  quebrarTexto(t.acao, 55).map((l) => ` ${l}`),
                );
              },
            },
          },
        },
      },
    });
    rotular(
      id,
      `Cronograma sugerido: ${tarefas.map((t) => `${t.rotulo}, ${t.prioridade.toLowerCase()}, do mês ${t.inicio} ao ${t.fim}`).join('; ')}.`,
    );
    legendaPlano(tarefas);
  }

  /** Classe de amostra de cada prioridade (as cores ficam no CSS, assets/scss/atomos/amostra). */
  const AMOSTRA_PRIORIDADE = {
    'Prioridade máxima': 'prioridade-maxima',
    'Prioridade alta': 'prioridade-alta',
    'Prioridade média': 'prioridade-media',
    Consolidar: 'consolidar',
    Contínuo: 'continuo',
  };

  /**
   * Legenda das cores do cronograma, só com as prioridades presentes no plano atual.
   * @param {Array.<{prioridade: string}>} tarefas
   */
  function legendaPlano(tarefas) {
    const ul = document.getElementById('legenda-plano');
    if (!ul) return;
    ul.textContent = '';
    const origem = {
      'Prioridade máxima': 'temas em “Agir agora”',
      'Prioridade alta': 'temas em “Observar”',
      'Prioridade média': 'temas em “Manter”',
      Consolidar: 'temas em “Ponto forte”',
      Contínuo: 'acompanhamento pelo painel',
    };
    const vistas = [];
    tarefas.forEach((t) => {
      if (!vistas.includes(t.prioridade)) vistas.push(t.prioridade);
    });
    vistas.forEach((p) => {
      const li = document.createElement('li');
      const amostra = document.createElement('span');
      amostra.className = `painel-amostra ${AMOSTRA_PRIORIDADE[p]}`;
      amostra.setAttribute('aria-hidden', 'true');
      const texto = document.createElement('span');
      const forte = document.createElement('strong');
      forte.textContent = p;
      texto.appendChild(forte);
      texto.appendChild(document.createTextNode(` — ${origem[p]}`));
      li.appendChild(amostra);
      li.appendChild(texto);
      ul.appendChild(li);
    });
  }

  window.PainelGraficos = {
    iniciar,
    destruirTudo,
    vazio,
    corSituacao,
    termometro,
    mistura,
    acumulado,
    tendencias,
    boxplot,
    perguntas,
    concordancia,
    radar,
    perfil,
    funil,
    forest,
    venn,
    prioridade,
    dispersao,
    plano,
  };
})();
