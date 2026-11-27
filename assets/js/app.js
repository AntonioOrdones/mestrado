/**
 * Inicialização e ciclo de atualização do painel.
 *
 * 1. Lê config.js e preenche os textos institucionais.
 * 2. Busca a planilha ao vivo (ou os dados sintéticos, com ?demo=1).
 * 3. Interpreta, aplica os filtros, analisa e desenha tudo.
 * 4. Repete a leitura a cada N minutos (só com a aba visível) e sem redesenhar
 *    quando a planilha não mudou.
 */
(function () {
  'use strict';

  var CFG = window.PAINEL_CONFIG;
  var Inst = window.PainelInstrumento;
  var Est = window.PainelEstatistica;
  var Dados = window.PainelDados;
  var Analise = window.PainelAnalise;
  var UI = window.PainelInterface;
  var G = window.PainelGraficos;

  var estado = {
    respostas: [],
    auxiliares: null,
    funil: null,
    assinatura: null,
    diagnostico: [],
    modo: 'carregando',
    dims: null,
    carregando: false,
    ultimaLeitura: 0
  };

  var demonstracao = /[?&]demo(=1|=true)?(&|$)/.test(window.location.search);

  /** Planilha do Google (id) ou CSV no próprio servidor (modo intranet). */
  function fonteConfigurada() {
    return Boolean(CFG.planilha.id || CFG.planilha.urlPublicadaCsv);
  }

  function amostraTotal(n) {
    var alvos = CFG.amostra.margensErro.map(function (e) {
      return { margem: e, n: Est.tamanhoAmostra(CFG.populacao.N, e) };
    });
    var nMeta = Est.tamanhoAmostra(CFG.populacao.N, CFG.amostra.margemMeta);
    return { alvos: alvos, nMeta: nMeta, progresso: nMeta ? Math.min(1, n / nMeta) : 0, atingida: nMeta ? n >= nMeta : false };
  }

  function filtrar(respostas, f) {
    return respostas.filter(function (r) {
      return (!f.idade || r.idade === f.idade) &&
        (!f.genero || r.genero === f.genero) &&
        (!f.escolaridade || r.escolaridade === f.escolaridade) &&
        (!f.tempo || r.tempo === f.tempo);
    });
  }

  function renderizar() {
    var f = UI.lerFiltros();
    var recorte = filtrar(estado.respostas, f);
    var ctx = Analise.analisar(recorte, {
      dims: estado.dims,
      limiares: CFG.limiares,
      privacidade: CFG.privacidade,
      populacao: CFG.populacao,
      amostra: CFG.amostra,
      auxiliares: estado.auxiliares
    });
    UI.renderizar(ctx, {
      cfg: CFG,
      nTotal: estado.respostas.length,
      funil: estado.funil,
      filtros: f,
      amostraTotal: amostraTotal(estado.respostas.length),
      modo: estado.modo
    });
  }

  function receber(linhas, modo) {
    var agora = new Date();
    estado.ultimaLeitura = agora.getTime();
    var assinatura = Dados.assinatura(linhas);
    if (assinatura === estado.assinatura) {
      UI.definirStatus(modo, { n: estado.respostas.length, hora: agora });
      return;
    }
    estado.assinatura = assinatura;
    var r = Dados.interpretar(linhas, CFG.colunas);
    estado.respostas = r.respostas;
    estado.funil = r.funil;
    estado.modo = modo;
    if (modo !== 'demonstracao') UI.limparMensagens();
    UI.mostrarAvisos(r.avisos);
    UI.atualizarOpcoesFiltros(estado.respostas);
    UI.definirStatus(modo, { n: estado.respostas.length, hora: agora });
    renderizar();
  }

  function carregar() {
    if (estado.carregando || demonstracao || !fonteConfigurada()) return;
    estado.carregando = true;
    estado.diagnostico = [];
    UI.definirStatus('carregando');
    var registrar = function (d) { estado.diagnostico.push(d); };
    Dados.buscarLinhas(CFG, registrar)
      .then(function (r) {
        // Abas opcionais do script de publicação (contagem diária e evolução).
        return Dados.buscarAbasAuxiliares(CFG, estado.dims.map(function (d) { return d.codigo; }), registrar)
          .then(function (aux) { return { linhas: r.linhas, aux: aux }; });
      })
      .then(function (r) {
        estado.carregando = false;
        var mudou = JSON.stringify(r.aux) !== JSON.stringify(estado.auxiliares);
        estado.auxiliares = r.aux;
        if (mudou) estado.assinatura = null;
        receber(r.linhas, 'ao-vivo');
      })
      .catch(function () {
        estado.carregando = false;
        UI.definirStatus('erro');
        UI.mostrarErro(estado.diagnostico);
        if (!estado.respostas.length) renderizar();
      });
  }

  function carregarDemonstracao() {
    UI.definirStatus('carregando');
    var s = document.createElement('script');
    s.src = 'dados/demonstracao.js';
    s.onload = function () {
      var d = window.PAINEL_DADOS_DEMONSTRACAO;
      if (!d || !d.linhas) { falhaDemonstracao(); return; }
      UI.mostrarDemonstracao();
      receber(d.linhas, 'demonstracao');
    };
    s.onerror = falhaDemonstracao;
    document.head.appendChild(s);
  }

  function falhaDemonstracao() {
    UI.definirStatus('erro');
    UI.mostrarErro([{ via: 'demonstração', ok: false, mensagem: 'o arquivo dados/demonstracao.js não foi encontrado' }]);
  }

  function ligarEventos() {
    document.querySelectorAll('[data-filtro]').forEach(function (sel) {
      sel.addEventListener('change', renderizar);
    });
    document.getElementById('botao-limpar').addEventListener('click', function () {
      UI.limparFiltros();
      renderizar();
    });
    document.getElementById('botao-atualizar').addEventListener('click', carregar);
    document.getElementById('botao-imprimir').addEventListener('click', function () { window.print(); });
    document.addEventListener('painel:atualizar', carregar);

    // Impressão: abre os blocos recolhidos e ajusta os gráficos à página.
    var abertos = [];
    window.addEventListener('beforeprint', function () {
      abertos = [];
      document.querySelectorAll('details').forEach(function (d) { if (!d.open) { abertos.push(d); d.open = true; } });
      Object.keys(Chart.instances).forEach(function (k) { Chart.instances[k].resize(); });
    });
    window.addEventListener('afterprint', function () {
      abertos.forEach(function (d) { d.open = false; });
      Object.keys(Chart.instances).forEach(function (k) { Chart.instances[k].resize(); });
    });

    // Volta a ler quando a aba fica visível e a leitura anterior está velha.
    document.addEventListener('visibilitychange', function () {
      var intervalo = (Number(CFG.planilha.atualizarACadaMinutos) || 5) * 60000;
      if (!document.hidden && Date.now() - estado.ultimaLeitura > intervalo) carregar();
    });
  }

  function iniciar() {
    if (typeof window.Chart === 'undefined') {
      UI.definirStatus('erro');
      UI.mostrarErro([{ via: 'biblioteca de gráficos', ok: false, mensagem: 'assets/vendor/chart.js-4.4.1/chart.umd.js não carregou' }]);
      return;
    }
    estado.dims = Inst.dimensoes(CFG.instituicao.sigla, CFG.instituicao.artigo);
    UI.preencherTextos(CFG);
    G.iniciar();
    ligarEventos();
    UI.observarSecoes();

    if (demonstracao) { carregarDemonstracao(); return; }
    if (!fonteConfigurada()) {
      UI.definirStatus('nao-configurada');
      UI.mostrarNaoConfigurada(CFG);
      renderizar();
      return;
    }
    carregar();
    var minutos = Math.max(1, Number(CFG.planilha.atualizarACadaMinutos) || 5);
    setInterval(function () { if (!document.hidden) carregar(); }, minutos * 60000);
  }

  // Espera as fontes (os gráficos são desenhados em canvas com a fonte da PMDF).
  function quandoPronto(fn) {
    var fontes = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    var limite = new Promise(function (resolver) { setTimeout(resolver, 1500); });
    Promise.race([fontes, limite]).then(fn, fn);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { quandoPronto(iniciar); });
  } else {
    quandoPronto(iniciar);
  }
}());
