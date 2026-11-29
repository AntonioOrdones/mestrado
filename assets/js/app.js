/**
 * Inicialização e ciclo de atualização do painel.
 *
 * 1. Lê config.js e preenche os textos institucionais.
 * 2. Busca a planilha ao vivo (ou os dados sintéticos, com ?demo=1).
 * 3. Interpreta, aplica os filtros, analisa e desenha tudo.
 * 4. Repete a leitura a cada N minutos (só com a aba visível) e sem redesenhar
 *    quando a planilha não mudou. A repetição pode ser pausada pelo usuário (WCAG 2.2.2).
 */
(() => {
  'use strict';

  const CFG = window.PAINEL_CONFIG;
  const Inst = window.PainelInstrumento;
  const Est = window.PainelEstatistica;
  const Dados = window.PainelDados;
  const Analise = window.PainelAnalise;
  const UI = window.PainelInterface;
  const G = window.PainelGraficos;

  const estado = {
    respostas: [],
    auxiliares: null,
    funil: null,
    assinatura: null,
    diagnostico: [],
    modo: 'carregando',
    dims: null,
    carregando: false,
    ultimaLeitura: 0,
    ultimaHora: null,
    status: 'carregando',
    pausada: false,
    desenhado: false,
  };

  /** Minutos entre as leituras automáticas (config.js; 5 por padrão). */
  function intervaloMs() {
    return Math.max(1, Number(CFG.planilha.atualizarACadaMinutos) || 5) * 60000;
  }

  /** Atualiza o status lembrando o estado atual, a hora da leitura e a pausa. */
  function status(modo, info) {
    estado.status = modo;
    UI.definirStatus(modo, Object.assign({ pausada: estado.pausada }, info));
  }

  const demonstracao = /[?&]demo(=1|=true)?(&|$)/.test(window.location.search);

  /** Planilha do Google (id) ou CSV no próprio servidor (modo intranet). */
  function fonteConfigurada() {
    return Boolean(CFG.planilha.id || CFG.planilha.urlPublicadaCsv);
  }

  function amostraTotal(n) {
    const alvos = CFG.amostra.margensErro.map((e) => ({
      margem: e,
      n: Est.tamanhoAmostra(CFG.populacao.N, e),
    }));
    const nMeta = Est.tamanhoAmostra(CFG.populacao.N, CFG.amostra.margemMeta);
    return { alvos, nMeta, progresso: nMeta ? Math.min(1, n / nMeta) : 0, atingida: nMeta ? n >= nMeta : false };
  }

  function filtrar(respostas, f) {
    return respostas.filter(
      (r) =>
        (!f.idade || r.idade === f.idade) &&
        (!f.genero || r.genero === f.genero) &&
        (!f.escolaridade || r.escolaridade === f.escolaridade) &&
        (!f.tempo || r.tempo === f.tempo),
    );
  }

  function renderizar() {
    estado.desenhado = true;
    const f = UI.lerFiltros();
    const recorte = filtrar(estado.respostas, f);
    const ctx = Analise.analisar(recorte, {
      dims: estado.dims,
      limiares: CFG.limiares,
      privacidade: CFG.privacidade,
      populacao: CFG.populacao,
      amostra: CFG.amostra,
      auxiliares: estado.auxiliares,
    });
    UI.renderizar(ctx, {
      cfg: CFG,
      nTotal: estado.respostas.length,
      funil: estado.funil,
      filtros: f,
      amostraTotal: amostraTotal(estado.respostas.length),
      modo: estado.modo,
      status: estado.status,
      hora: estado.ultimaHora,
    });
  }

  function receber(linhas, modo) {
    const agora = new Date();
    estado.ultimaLeitura = agora.getTime();
    estado.ultimaHora = agora;
    const assinatura = Dados.assinatura(linhas);
    if (assinatura === estado.assinatura) {
      status(modo, { n: estado.respostas.length, hora: agora });
      return;
    }
    estado.assinatura = assinatura;
    const r = Dados.interpretar(linhas, CFG.colunas);
    estado.respostas = r.respostas;
    estado.funil = r.funil;
    estado.modo = modo;
    if (modo !== 'demonstracao') UI.limparMensagens();
    UI.mostrarAvisos(r.avisos);
    UI.atualizarOpcoesFiltros(estado.respostas);
    status(modo, { n: estado.respostas.length, hora: agora });
    renderizar();
  }

  function carregar() {
    if (estado.carregando || demonstracao || !fonteConfigurada()) return;
    estado.carregando = true;
    estado.diagnostico = [];
    status('carregando');
    const registrar = (d) => {
      estado.diagnostico.push(d);
    };
    Dados.buscarLinhas(CFG, registrar)
      .then(
        (
          r, // Abas opcionais do script de publicação (contagem diária e evolução).
        ) =>
          Dados.buscarAbasAuxiliares(
            CFG,
            estado.dims.map((d) => d.codigo),
            registrar,
          ).then((aux) => ({
            linhas: r.linhas,
            aux,
          })),
      )
      .then((r) => {
        estado.carregando = false;
        const mudou = JSON.stringify(r.aux) !== JSON.stringify(estado.auxiliares);
        estado.auxiliares = r.aux;
        if (mudou) estado.assinatura = null;
        receber(r.linhas, 'ao-vivo');
      })
      .catch(() => {
        estado.carregando = false;
        status('erro');
        UI.mostrarErro(estado.diagnostico);
        if (!estado.respostas.length) renderizar();
      });
  }

  function carregarDemonstracao() {
    status('carregando');
    const s = document.createElement('script');
    s.src = 'dados/demonstracao.js';
    s.onload = () => {
      const d = window.PAINEL_DADOS_DEMONSTRACAO;
      if (!d || !d.linhas) {
        falhaDemonstracao();
        return;
      }
      UI.mostrarDemonstracao();
      receber(d.linhas, 'demonstracao');
    };
    s.onerror = falhaDemonstracao;
    document.head.appendChild(s);
  }

  function falhaDemonstracao() {
    status('erro');
    UI.mostrarErro([
      { via: 'demonstração', ok: false, mensagem: 'o arquivo dados/demonstracao.js não foi encontrado' },
    ]);
  }

  function ligarEventos() {
    // Filtros: o componente PainelFiltros avisa a cada mudança (assets/js/componentes.js).
    document.addEventListener('painel:filtrar', renderizar);
    // Ações ligadas por atributo data-acao (gov.br DS: comportamentos por atributo, só em botões e links).
    for (const botao of document.querySelectorAll('[data-acao="atualizar"]')) botao.addEventListener('click', carregar);
    for (const botao of document.querySelectorAll('[data-acao="imprimir"]')) {
      botao.addEventListener('click', () => {
        window.print();
      });
    }
    document.addEventListener('painel:atualizar', carregar);

    // Pausa da atualização automática (componente PainelAtualizacaoAutomatica). Ao retomar,
    // uma leitura que já passou do intervalo é refeita na hora.
    document.addEventListener('painel:atualizacao-automatica', (evento) => {
      estado.pausada = Boolean(evento.detail && evento.detail.pausada);
      if (estado.status === 'ao-vivo' || estado.status === 'erro') {
        status(estado.status, { n: estado.respostas.length, hora: estado.ultimaHora });
      }
      if (!estado.pausada && Date.now() - estado.ultimaLeitura > intervaloMs()) carregar();
    });

    // Preferências da barra de acessibilidade (alto contraste, sem animações): os gráficos são
    // desenhados em canvas com as cores lidas dos tokens; por isso releem as cores e se
    // redesenham. Antes do primeiro desenho, basta reler (o desenho já sai com as cores certas).
    document.addEventListener('painel:preferencias', redesenharComTema);

    // Impressão: abre os blocos recolhidos e ajusta os gráficos à página. O papel usa sempre o
    // tema claro (PMDF, modo "print"): com o alto contraste ligado, os gráficos são
    // redesenhados nas cores do tema claro e voltam ao alto contraste depois.
    let abertos = [];
    let contrasteNaImpressao = false;
    window.addEventListener('beforeprint', () => {
      abertos = [];
      document.querySelectorAll('details').forEach((d) => {
        if (!d.open) {
          abertos.push(d);
          d.open = true;
        }
      });
      contrasteNaImpressao = document.documentElement.hasAttribute('data-alto-contraste');
      if (contrasteNaImpressao) {
        document.documentElement.removeAttribute('data-alto-contraste');
        redesenharComTema({ semAnimacao: true });
      }
      Object.keys(Chart.instances).forEach((k) => {
        Chart.instances[k].resize();
      });
    });
    window.addEventListener('afterprint', () => {
      abertos.forEach((d) => {
        d.open = false;
      });
      if (contrasteNaImpressao) {
        document.documentElement.setAttribute('data-alto-contraste', '');
        contrasteNaImpressao = false;
        redesenharComTema();
      }
      Object.keys(Chart.instances).forEach((k) => {
        Chart.instances[k].resize();
      });
    });

    // Volta a ler quando a aba fica visível e a leitura anterior está velha (exceto em pausa).
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && !estado.pausada && Date.now() - estado.ultimaLeitura > intervaloMs()) carregar();
    });
  }

  /**
   * Relê as cores e o movimento dos tokens e redesenha os gráficos, se já houve desenho.
   * @param {{semAnimacao: boolean}} [opcoes] - semAnimacao: desenho imediato (impressão)
   */
  function redesenharComTema(opcoes) {
    G.iniciar();
    if (opcoes && opcoes.semAnimacao === true) Chart.defaults.animation.duration = 0;
    if (estado.desenhado) renderizar();
  }

  function iniciar() {
    UI.iniciar();
    if (typeof window.Chart === 'undefined') {
      status('erro');
      UI.mostrarErro([
        {
          via: 'biblioteca de gráficos',
          ok: false,
          mensagem:
            'assets/vendor/chart.js-4.4.1/chart.umd.js não carregou: o arquivo falta ou o navegador é anterior aos navegadores suportados (docs/boas-praticas.md)',
        },
      ]);
      return;
    }
    estado.dims = Inst.dimensoes(CFG.instituicao.sigla, CFG.instituicao.artigo);
    UI.preencherTextos(CFG);
    G.iniciar();
    UI.mostrarCarregamento();
    ligarEventos();

    if (demonstracao) {
      carregarDemonstracao();
      return;
    }
    if (!fonteConfigurada()) {
      status('nao-configurada');
      UI.mostrarNaoConfigurada(CFG);
      renderizar();
      return;
    }
    carregar();
    // Atualização automática, com controle de pausa (WCAG 2.2.2; gov.br DS 3.7.0, Movimento)
    UI.disponibilizarPausa(true);
    setInterval(() => {
      if (!document.hidden && !estado.pausada) carregar();
    }, intervaloMs());
  }

  // Espera as fontes (os gráficos são desenhados em canvas com a fonte da PMDF).
  function quandoPronto(fn) {
    const fontes = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    const limite = new Promise((resolver) => {
      setTimeout(resolver, 1500);
    });
    Promise.race([fontes, limite]).then(fn, fn);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      quandoPronto(iniciar);
    });
  } else {
    quandoPronto(iniciar);
  }
})();
