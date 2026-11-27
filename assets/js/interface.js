/**
 * Interface — tudo o que escreve na página: textos institucionais, filtros,
 * status, mensagens, cartões de KPI, tabelas acessíveis e leituras do momento.
 *
 * Dados vindos da planilha entram sempre como texto (textContent), nunca como
 * HTML, para não abrir brecha de injeção de código.
 */
(function () {
  'use strict';

  var F = window.PainelFormato;
  var G = window.PainelGraficos;
  var Dados = window.PainelDados;

  var NOMES_SITUACAO = { meta: 'Meta atingida', atencao: 'Atenção', critico: 'Crítico' };
  var ICONE_SITUACAO = { meta: 'i-ok', atencao: 'i-alerta', critico: 'i-erro' };
  var NOMES_QUADRANTE = { agir: 'Agir agora', forte: 'Ponto forte', observar: 'Observar', manter: 'Manter' };
  var FILTROS = ['idade', 'genero', 'escolaridade', 'tempo'];

  function $(id) { return document.getElementById(id); }

  function criar(tag, classe, texto) {
    var el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texto != null) el.textContent = texto;
    return el;
  }

  function icone(nome, classe) {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'icone' + (classe ? ' ' + classe : ''));
    svg.setAttribute('aria-hidden', 'true');
    var use = document.createElementNS(ns, 'use');
    use.setAttribute('href', '#' + nome);
    svg.appendChild(use);
    return svg;
  }

  function chipSituacao(s) {
    var chip = criar('span', 'chip chip--' + (s || 'neutro'));
    if (!s) { chip.textContent = 'Sem dados'; return chip; }
    chip.appendChild(icone(ICONE_SITUACAO[s]));
    chip.appendChild(document.createTextNode(NOMES_SITUACAO[s]));
    return chip;
  }

  /* ---------- Textos institucionais vindos de config.js ------------------ */

  function preencherTextos(cfg) {
    document.querySelectorAll('[data-texto]').forEach(function (el) {
      var v = F.caminho(cfg, el.getAttribute('data-texto'));
      if (v != null) el.textContent = v;
    });
    document.querySelectorAll('[data-numero]').forEach(function (el) {
      var v = F.caminho(cfg, el.getAttribute('data-numero'));
      var casas = el.hasAttribute('data-casas') ? Number(el.getAttribute('data-casas')) : 0;
      if (typeof v === 'number') el.textContent = F.numero(v, casas);
    });
    var end = $('rodape-endereco');
    end.textContent = '';
    cfg.instituicao.endereco.forEach(function (linha, i) {
      if (i) end.appendChild(document.createElement('br'));
      end.appendChild(document.createTextNode(linha));
    });
    var email = $('rodape-email');
    email.href = 'mailto:' + cfg.pesquisa.email;
    email.textContent = cfg.pesquisa.email;
    var tel = $('rodape-telefone');
    tel.href = 'tel:' + cfg.pesquisa.telefoneLink;
    // Espaços e hífen inseparáveis: o número não quebra entre linhas.
    tel.textContent = cfg.pesquisa.telefone.replace(/ /g, '\u00a0').replace(/-/g, '\u2011');
    $('versao').textContent = 'Versão ' + cfg.versao + ' (' + F.dataIso(cfg.dataVersao) + ')';
    if (cfg.repositorio) {
      var base = cfg.repositorio.replace(/\/$/, '');
      var repo = $('link-repositorio');
      repo.href = base;
      repo.hidden = false;
      document.querySelectorAll('[data-doc]').forEach(function (a) {
        a.href = base + '/blob/main/' + a.getAttribute('data-doc');
      });
    }
    document.title = 'Painel People Analytics · ' + cfg.instituicao.sigla;
    montarLegenda(cfg.limiares);
  }

  function montarLegenda(lim) {
    var ul = $('legenda-situacao');
    ul.textContent = '';
    [
      ['meta', F.numero(lim.meta, 2) + ' ou mais', 'o tema é bem avaliado'],
      ['atencao', F.numero(lim.atencao, 2) + ' a ' + F.numero(lim.meta - 0.01, 2), 'precisa de acompanhamento'],
      ['critico', 'abaixo de ' + F.numero(lim.atencao, 2), 'precisa de ação prioritária']
    ].forEach(function (l) {
      var li = criar('li');
      li.appendChild(chipSituacao(l[0]));
      li.appendChild(document.createTextNode(l[1] + ' — ' + l[2]));
      ul.appendChild(li);
    });
    var li = criar('li', null, 'Nota ' + F.numero(lim.neutro, 2) + ' = ponto neutro');
    ul.appendChild(li);
  }

  /* ---------- Status e mensagens ----------------------------------------- */

  function definirStatus(estado, info) {
    var el = $('status');
    el.setAttribute('data-estado', estado);
    var texto = el.querySelector('.status__texto');
    var i = info || {};
    var mapa = {
      'carregando': 'Conectando à planilha…',
      'ao-vivo': 'Dados ao vivo · ' + F.plural(i.n || 0, 'resposta válida', 'respostas válidas') + ' · atualizado às ' + F.hora(i.hora),
      'demonstracao': 'Demonstração · dados sintéticos · ' + F.plural(i.n || 0, 'resposta', 'respostas'),
      'nao-configurada': 'Planilha não configurada',
      'erro': 'Sem conexão com a planilha'
    };
    texto.textContent = mapa[estado] || '';
    $('botao-atualizar').disabled = estado === 'carregando' || estado === 'nao-configurada' || estado === 'demonstracao';
  }

  function mensagem(tipo, iconeNome, titulo, paragrafos, acoes) {
    var caixa = criar('div', 'mensagem mensagem--' + tipo);
    caixa.setAttribute('role', tipo === 'erro' ? 'alert' : 'status');
    caixa.appendChild(icone(iconeNome, 'mensagem__icone'));
    var corpo = criar('div', 'mensagem__conteudo');
    corpo.appendChild(criar('p', 'mensagem__titulo', titulo));
    paragrafos.forEach(function (p) {
      if (typeof p === 'string') corpo.appendChild(criar('p', null, p)); else corpo.appendChild(p);
    });
    if (acoes && acoes.length) {
      var linha = criar('div', 'mensagem__acoes');
      acoes.forEach(function (a) { linha.appendChild(a); });
      corpo.appendChild(linha);
    }
    caixa.appendChild(corpo);
    return caixa;
  }

  function botaoLink(texto, href, classe) {
    var a = criar('a', 'botao ' + (classe || 'botao--secundario'), texto);
    a.href = href;
    return a;
  }

  function limparMensagens() { $('mensagens-globais').textContent = ''; }

  function mostrarNaoConfigurada(cfg) {
    limparMensagens();
    var guia = cfg.repositorio ? cfg.repositorio.replace(/\/$/, '') + '/blob/main/docs/configurar-planilha.md' : 'docs/configurar-planilha.md';
    $('mensagens-globais').appendChild(mensagem('alerta', 'i-configurar', 'Planilha de respostas não configurada', [
      'O painel ainda não sabe de qual planilha ler as respostas. Informe o identificador da planilha pública em assets/js/config.js (campo planilha.id).',
      'Use uma planilha derivada, sem e-mail nem outro dado pessoal: o passo a passo está no guia de configuração.'
    ], [botaoLink('Ver guia de configuração', guia, 'botao--primario'), botaoLink('Ver demonstração com dados sintéticos', '?demo=1')]));
  }

  function mostrarDemonstracao() {
    limparMensagens();
    $('mensagens-globais').appendChild(mensagem('alerta', 'i-demonstracao', 'Demonstração com dados sintéticos', [
      'Os números abaixo foram gerados por computador para testar o painel. Eles não são respostas reais e não descrevem a instituição.'
    ], [botaoLink('Sair da demonstração', location.pathname)]));
  }

  function mostrarErro(diagnostico) {
    limparMensagens();
    var lista = criar('ul', 'diagnostico');
    diagnostico.forEach(function (d) {
      lista.appendChild(criar('li', null, (d.ok ? '✓ ' : '✗ ') + d.via + ': ' + d.mensagem));
    });
    var copiar = criar('button', 'botao botao--terciario', 'Copiar diagnóstico');
    copiar.type = 'button';
    copiar.addEventListener('click', function () {
      var texto = diagnostico.map(function (d) { return (d.ok ? 'OK ' : 'FALHA ') + d.via + ': ' + d.mensagem; }).join('\n');
      if (navigator.clipboard) navigator.clipboard.writeText(texto).then(function () { copiar.textContent = 'Diagnóstico copiado'; });
    });
    var tentar = criar('button', 'botao botao--primario', 'Tentar novamente');
    tentar.type = 'button';
    tentar.addEventListener('click', function () { document.dispatchEvent(new CustomEvent('painel:atualizar')); });
    $('mensagens-globais').appendChild(mensagem('erro', 'i-offline', 'Não foi possível ler a planilha', [
      'Confira se a planilha está compartilhada como “qualquer pessoa com o link pode ver” e se o identificador em assets/js/config.js está correto. Depois, tente novamente.',
      lista
    ], [tentar, copiar]));
  }

  function mostrarAvisos(avisos) {
    avisos.forEach(function (a) {
      $('mensagens-globais').appendChild(mensagem('alerta', 'i-alerta', 'Confira a estrutura da planilha', [a]));
    });
  }

  /* ---------- Filtros ---------------------------------------------------- */

  function atualizarOpcoesFiltros(respostas) {
    FILTROS.forEach(function (campo) {
      var sel = document.querySelector('[data-filtro="' + campo + '"]');
      var atual = sel.value;
      var contagem = {};
      respostas.forEach(function (r) { if (r[campo]) contagem[r[campo]] = (contagem[r[campo]] || 0) + 1; });
      var categorias = Dados.ordenarCategorias(Object.keys(contagem), Dados.ORDEM[campo]);
      while (sel.options.length > 1) sel.remove(1);
      categorias.forEach(function (c) {
        var op = criar('option', null, c + ' (' + contagem[c] + ')');
        op.value = c;
        sel.appendChild(op);
      });
      sel.value = categorias.indexOf(atual) !== -1 ? atual : '';
    });
  }

  function lerFiltros() {
    var f = {};
    FILTROS.forEach(function (campo) { f[campo] = document.querySelector('[data-filtro="' + campo + '"]').value; });
    return f;
  }

  function limparFiltros() {
    FILTROS.forEach(function (campo) { document.querySelector('[data-filtro="' + campo + '"]').value = ''; });
  }

  function descreverFiltros(f) {
    var partes = FILTROS.filter(function (c) { return f[c]; }).map(function (c) { return f[c]; });
    return partes.length ? partes.join(', ') : 'todas as respostas';
  }

  function atualizarContagem(n, nTotal, filtros, suprimido) {
    var algum = FILTROS.some(function (c) { return filtros[c]; });
    $('filtros-contagem').textContent = algum
      ? F.plural(n, 'resposta', 'respostas') + ' no recorte (de ' + F.inteiro(nTotal) + ')'
      : F.plural(nTotal, 'resposta válida', 'respostas válidas');
    $('contexto-recorte-texto').textContent = 'Recorte ativo: ' + descreverFiltros(filtros) + ' · ' + F.plural(n, 'resposta', 'respostas');
    $('contexto-recorte').hidden = !algum;
    $('aviso-anonimato').hidden = !(suprimido && algum);
  }

  /* ---------- Navegação: seção ativa ------------------------------------- */

  function observarSecoes() {
    if (!('IntersectionObserver' in window)) return;
    var links = {};
    document.querySelectorAll('.menu-secoes__lista a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (!e.isIntersecting) return;
        Object.keys(links).forEach(function (k) { links[k].removeAttribute('aria-current'); });
        var a = links[e.target.id];
        if (a) {
          a.setAttribute('aria-current', 'true');
          var lista = a.closest('.menu-secoes__lista');
          if (lista && lista.scrollWidth > lista.clientWidth) {
            lista.scrollTo({ left: a.offsetLeft - lista.clientWidth / 2 + a.offsetWidth / 2, behavior: 'auto' });
          }
        }
      });
    }, { rootMargin: '-20% 0px -70% 0px' });
    document.querySelectorAll('.secao').forEach(function (s) { obs.observe(s); });
  }

  /* ---------- Tabelas acessíveis ----------------------------------------- */

  /**
   * @param {string} id  contêiner
   * @param {object} t   {legenda, cabecalho:[...], linhas:[[...]], numericas:[índices], cabecalhoLinha:boolean}
   */
  function tabela(id, t) {
    var alvo = $(id);
    if (!alvo) return;
    alvo.textContent = '';
    if (!t.linhas.length) { alvo.appendChild(criar('p', 'nota-explicativa', 'Sem dados para exibir.')); return; }
    var tab = criar('table', 'tabela' + (t.classe ? ' ' + t.classe : ''));
    if (t.legenda) tab.appendChild(criar('caption', null, t.legenda));
    var thead = criar('thead'), tr = criar('tr');
    t.cabecalho.forEach(function (c, i) {
      var th = criar('th', (t.numericas || []).indexOf(i) !== -1 ? 'num' : null);
      // O cabeçalho vai em caixa-alta (PMDF DS · Tabela); letras gregas ficam protegidas.
      th.innerHTML = F.escapar(c).replace(/([α-ω])/g, '<span class="sem-caixa">$1</span>');
      th.scope = 'col';
      tr.appendChild(th);
    });
    thead.appendChild(tr);
    tab.appendChild(thead);
    var tbody = criar('tbody');
    t.linhas.forEach(function (linha) {
      var r = criar('tr');
      linha.forEach(function (valor, i) {
        var cabecaLinha = t.cabecalhoLinha && i === 0;
        var cel = criar(cabecaLinha ? 'th' : 'td', (t.numericas || []).indexOf(i) !== -1 ? 'num' : null);
        if (cabecaLinha) cel.scope = 'row';
        if (valor && typeof valor === 'object' && valor.html != null) cel.innerHTML = valor.html; else cel.textContent = valor == null ? F.AUSENTE : valor;
        r.appendChild(cel);
      });
      tbody.appendChild(r);
    });
    tab.appendChild(tbody);
    alvo.appendChild(tab);
    rolagemAcessivel(alvo, t.legenda);
  }

  /** Área com rolagem horizontal alcançável pelo teclado (WCAG 2.1.1), com nome acessível. */
  function rolagemAcessivel(el, nome) {
    if (!el || !el.classList.contains('tabela-rolagem')) return;
    el.setAttribute('tabindex', '0');
    el.setAttribute('role', 'region');
    el.setAttribute('aria-label', nome || 'Tabela de dados');
  }

  /* ---------- KPIs ------------------------------------------------------- */

  function kpi(o) {
    var c = criar('div', 'kpi' + (o.estado ? ' kpi--' + o.estado : ''));
    c.setAttribute('role', 'group');
    c.setAttribute('aria-label', o.rotuloAcessivel || (o.rotulo + ': ' + o.valor));
    c.appendChild(criar('p', 'kpi__rotulo', o.rotulo));
    var linha = criar('div', 'kpi__linha');
    linha.appendChild(criar('p', 'kpi__valor' + (o.valorTexto ? ' kpi__valor--texto' : ''), o.valor));
    if (o.chip) linha.appendChild(o.chip);
    c.appendChild(linha);
    if (o.titulo) c.appendChild(criar('p', 'kpi__descricao', o.titulo));
    if (o.regua) c.appendChild(o.regua);
    if (o.progresso != null) {
      var barra = criar('div', 'progresso');
      barra.setAttribute('role', 'presentation');
      var interno = criar('div', 'progresso__barra');
      interno.style.width = Math.round(o.progresso * 100) + '%';
      barra.appendChild(interno);
      c.appendChild(barra);
    }
    if (o.dica) c.appendChild(criar('p', 'kpi__dica', o.dica));
    if (o.info) c.appendChild(criar('p', 'kpi__info', o.info));
    return c;
  }

  function regua(nota, lim) {
    var r = criar('div', 'regua');
    r.setAttribute('aria-hidden', 'true');
    var zonas = criar('div', 'regua__zonas');
    var largura = function (a, b) { return ((b - a) / 4 * 100) + '%'; };
    var z1 = criar('span', 'regua__zona--critico'); z1.style.width = largura(1, lim.atencao);
    var z2 = criar('span', 'regua__zona--atencao'); z2.style.width = largura(lim.atencao, lim.meta);
    var z3 = criar('span', 'regua__zona--meta'); z3.style.width = largura(lim.meta, 5);
    zonas.appendChild(z1); zonas.appendChild(z2); zonas.appendChild(z3);
    r.appendChild(zonas);
    if (nota != null) {
      var m = criar('span', 'regua__marcador');
      m.style.left = ((nota - 1) / 4 * 100) + '%';
      r.appendChild(m);
    }
    var esc = criar('div', 'regua__escala');
    ['1', F.numero(lim.atencao, 1), F.numero(lim.meta, 1), '5'].forEach(function (t) { esc.appendChild(criar('span', null, t)); });
    r.appendChild(esc);
    return r;
  }

  /* ---------- Renderização completa -------------------------------------- */

  var CANVAS = ['g-termometro', 'g-mistura', 'g-acumulado', 'g-boxplot', 'g-perguntas', 'g-concordancia', 'g-radar',
    'g-idade', 'g-genero', 'g-escolaridade', 'g-tempo', 'g-forest', 'g-prioridade', 'g-dispersao', 'g-plano'];
  var TABELAS = ['t-mistura', 't-acumulado', 't-boxplot', 't-perguntas', 't-concordancia', 't-perfil', 't-forest', 't-prioridade', 't-plano', 't-correlacoes'];
  var LEITURAS = ['leitura-resumo', 'leitura-notas', 'leitura-concordancia', 'leitura-venn'];

  function suprimirTudo(mensagemTexto, cfg) {
    CANVAS.forEach(function (id) { G.vazio(id, mensagemTexto); });
    G.tendencias({ n: 0 }, cfg.limiares);
    G.venn({ sobreposicao: null });
    TABELAS.forEach(function (id) { var el = $(id); if (el) el.textContent = ''; });
    LEITURAS.forEach(function (id) { $(id).textContent = ''; });
    $('destaques-correlacao').textContent = '';
    $('lista-situacao').textContent = '';
    $('kpis-resumo').textContent = '';
    $('kpis-temas').textContent = '';
    $('t-alfa').textContent = '';
    $('legenda-plano').textContent = '';
  }

  /**
   * @param {object} ctx     resultado de PainelAnalise.analisar (recorte)
   * @param {object} extra   {cfg, nTotal, funil, filtros, modo}
   */
  function renderizar(ctx, extra) {
    var cfg = extra.cfg, lim = cfg.limiares;
    atualizarContagem(ctx.n, extra.nTotal, extra.filtros, ctx.suprimido);
    G.funil(extra.funil);
    leituraFunil(extra.funil);
    textoAmostra(cfg, extra.nTotal, extra.amostraTotal);

    if (!extra.nTotal) {
      suprimirTudo('Ainda não há respostas válidas na planilha.', cfg);
      return;
    }
    if (ctx.suprimido) {
      suprimirTudo('Recorte com menos de ' + cfg.privacidade.minimoGrupo + ' respostas: resultado oculto para proteger o anonimato.', cfg);
      return;
    }

    kpisResumo(ctx, extra);
    avisoAmostra(extra);
    G.termometro(ctx, lim);
    G.mistura(ctx);
    tabelaMistura(ctx);
    G.acumulado(ctx);
    $('nota-evolucao-geral').hidden = !ctx.evolucaoGeral;
    tabelaAcumulado(ctx);
    G.tendencias(ctx, lim);
    kpisTemas(ctx, cfg);
    G.boxplot(ctx);
    tabelaBoxplot(ctx);
    G.perguntas(ctx, lim);
    tabelaPerguntas(ctx);
    G.concordancia(ctx);
    tabelaConcordancia(ctx);
    leituraConcordancia(ctx);
    G.radar(ctx, lim);
    listaSituacao(ctx);
    perfis(ctx);
    tabelaCorrelacoes(ctx, lim);
    destaquesCorrelacao(ctx, lim);
    G.forest(ctx);
    tabelaForest(ctx);
    G.venn(ctx);
    leituraVenn(ctx);
    G.prioridade(ctx, lim);
    tabelaPrioridade(ctx);
    G.dispersao(ctx, lim, cfg.privacidade);
    G.plano(ctx);
    tabelaPlano(ctx);
    textoEtapas(ctx);
    tabelaAlfa(ctx, cfg);
    leituraResumo(ctx, extra);
    leituraNotas(ctx);
  }

  function kpisResumo(ctx, extra) {
    var alvo = $('kpis-resumo');
    alvo.textContent = '';
    var a = extra.amostraTotal;
    var algumFiltro = FILTROS.some(function (c) { return extra.filtros[c]; });
    alvo.appendChild(kpi({
      rotulo: 'Progresso da coleta',
      valor: F.inteiro(extra.nTotal),
      progresso: a.progresso,
      dica: 'respostas de ' + F.inteiro(a.nMeta) + ' planejadas (' + F.percentual(a.progresso * 100) + ')' + (algumFiltro ? ' · ' + F.inteiro(ctx.n) + ' no recorte' : ''),
      rotuloAcessivel: 'Progresso da coleta: ' + extra.nTotal + ' respostas de ' + a.nMeta + ' planejadas'
    }));
    var m = ctx.melhorDimensao, p = ctx.piorDimensao, it = ctx.piorItem;
    alvo.appendChild(kpi({ rotulo: 'Tema com maior nota', valor: m ? F.nota(m.media) : F.AUSENTE, chip: chipSituacao(m && m.situacao), titulo: m ? m.nome : 'Sem dados', estado: m ? m.situacao : null, rotuloAcessivel: m ? 'Tema com maior nota: ' + m.nome + ', ' + F.nota(m.media) : 'Tema com maior nota: sem dados' }));
    alvo.appendChild(kpi({ rotulo: 'Tema com menor nota', valor: p ? F.nota(p.media) : F.AUSENTE, chip: chipSituacao(p && p.situacao), titulo: p ? p.nome : 'Sem dados', estado: p ? p.situacao : null, rotuloAcessivel: p ? 'Tema com menor nota: ' + p.nome + ', ' + F.nota(p.media) : 'Tema com menor nota: sem dados' }));
    alvo.appendChild(kpi({ rotulo: 'Pergunta com menor nota', valor: it ? F.nota(it.media) : F.AUSENTE, chip: chipSituacao(it && it.situacao), titulo: it ? it.rotulo + ' (' + ctx.dimensoes[it.dimensao].sigla + ')' : 'Sem dados', estado: it ? it.situacao : null, rotuloAcessivel: it ? 'Pergunta com menor nota: ' + it.rotulo + ', ' + F.nota(it.media) : 'Pergunta com menor nota: sem dados' }));
  }

  function avisoAmostra(extra) {
    var alvo = $('aviso-amostra');
    alvo.textContent = '';
    var a = extra.amostraTotal;
    if (a.atingida) {
      alvo.appendChild(mensagem('sucesso', 'i-ok', 'Amostra mínima atingida', ['A coleta já alcançou o mínimo planejado de ' + F.inteiro(a.nMeta) + ' respostas (margem de erro de ' + F.percentual(extra.cfg.amostra.margemMeta * 100) + ', 95 % de confiança).']));
    } else {
      alvo.appendChild(mensagem('alerta', 'i-alerta', 'Leia como tendência', ['A coleta ainda não alcançou o mínimo planejado: faltam ' + F.plural(a.nMeta - extra.nTotal, 'resposta', 'respostas') + ' para ' + F.inteiro(a.nMeta) + '. Até lá, os resultados mostram tendências, não conclusões definitivas.']));
    }
  }

  function kpisTemas(ctx, cfg) {
    var alvo = $('kpis-temas');
    alvo.textContent = '';
    ctx.ordemDimensoes.forEach(function (k) {
      var d = ctx.dimensoes[k];
      var alfa = d.alfa ? 'α = ' + F.numero(d.alfa.alfa, 2) : 'α: — (menos de ' + cfg.privacidade.minimoIndividual + ' respostas completas)';
      alvo.appendChild(kpi({
        rotulo: d.nome,
        valor: F.nota(d.media),
        chip: chipSituacao(d.situacao),
        estado: d.situacao,
        regua: regua(d.media, cfg.limiares),
        dica: d.descricao,
        info: alfa + ' · ' + F.plural(d.n, 'resposta', 'respostas'),
        rotuloAcessivel: d.nome + ': nota ' + F.nota(d.media) + ', ' + (NOMES_SITUACAO[d.situacao] || 'sem dados') + ', ' + alfa
      }));
    });
  }

  function listaSituacao(ctx) {
    var ul = $('lista-situacao');
    ul.textContent = '';
    ctx.ordemDimensoes.forEach(function (k) {
      var d = ctx.dimensoes[k];
      var li = criar('li');
      li.appendChild(criar('span', 'lista-situacao__nome', d.curto));
      li.appendChild(criar('span', 'lista-situacao__nota', F.nota(d.media)));
      li.appendChild(chipSituacao(d.situacao));
      var barra = criar('span', 'lista-situacao__barra');
      barra.setAttribute('aria-hidden', 'true');
      var cheio = criar('span');
      cheio.style.width = d.media != null ? ((d.media - 1) / 4 * 100) + '%' : '0';
      barra.appendChild(cheio);
      li.appendChild(barra);
      ul.appendChild(li);
    });
  }

  function perfis(ctx) {
    var campos = [['idade', 'g-idade', 'Faixa etária'], ['genero', 'g-genero', 'Gênero'], ['escolaridade', 'g-escolaridade', 'Escolaridade'], ['tempo', 'g-tempo', 'Tempo na instituição']];
    var linhas = [];
    campos.forEach(function (c) {
      var mapa = ctx.perfil[c[0]];
      var conhecidos = Object.keys(mapa).reduce(function (s, k) { return s + mapa[k]; }, 0);
      var cats = Dados.ordenarCategorias(Object.keys(mapa), Dados.ORDEM[c[0]]).map(function (k) { return { rotulo: k, n: mapa[k] }; });
      // Campo em branco: não respondido ou apagado na publicação (k-anonimato).
      if (ctx.n > conhecidos) cats.push({ rotulo: 'Sem informação', n: ctx.n - conhecidos, semInformacao: true });
      var total = ctx.n;
      G.perfil(c[1], cats, total);
      cats.forEach(function (cat) { linhas.push([c[2], cat.rotulo, F.inteiro(cat.n), F.percentual(total ? cat.n / total * 100 : null)]); });
    });
    tabela('t-perfil', { legenda: 'Participantes por característica (recorte atual)', cabecalho: ['Pergunta', 'Resposta', 'Pessoas', '%'], linhas: linhas, numericas: [2, 3] });
  }

  /* ---------- Tabelas por seção ------------------------------------------ */

  function tabelaMistura(ctx) {
    var d = ctx.clima.distribuicao, t = ctx.clima.total;
    var rot = ['1 · Discordo totalmente', '2 · Discordo', '3 · Nem concordo, nem discordo', '4 · Concordo', '5 · Concordo totalmente'];
    tabela('t-mistura', { legenda: 'Todas as respostas, nota a nota', cabecalho: ['Nota', 'Respostas', '%'], linhas: [1, 2, 3, 4, 5].map(function (k) { return [rot[k - 1], F.inteiro(d[k]), F.percentual(t ? d[k] / t * 100 : null, 1)]; }), numericas: [1, 2] });
  }

  function tabelaAcumulado(ctx) {
    tabela('t-acumulado', { legenda: 'Respostas por dia' + (ctx.semCarimbo ? ' (' + ctx.semCarimbo + ' sem data)' : ''), cabecalho: ['Dia', 'Novas respostas', 'Total acumulado'], linhas: ctx.acumuladoPorDia.map(function (p) { return [F.dataIso(p.dia), F.inteiro(p.novas), F.inteiro(p.total)]; }), numericas: [1, 2] });
  }

  function tabelaBoxplot(ctx) {
    tabela('t-boxplot', {
      legenda: 'Distribuição das notas por tema (critério de Tukey para as hastes)',
      cabecalho: ['Tema', 'Participantes', 'Mínimo', '1º quartil', 'Mediana', '3º quartil', 'Máximo', 'Média', 'Desvio-padrão'],
      linhas: ctx.ordemDimensoes.map(function (k) {
        var d = ctx.dimensoes[k], b = d.boxplot || {};
        return [d.curto, F.inteiro(d.n), F.nota(b.minimo), F.nota(b.q1), F.nota(b.mediana), F.nota(b.q3), F.nota(b.maximo), F.nota(d.media), F.nota(d.desvio)];
      }),
      numericas: [1, 2, 3, 4, 5, 6, 7, 8],
      cabecalhoLinha: true
    });
  }

  function tabelaPerguntas(ctx) {
    tabela('t-perguntas', {
      legenda: 'Nota média de cada pergunta (texto integral do instrumento)',
      cabecalho: ['Tema', 'Código', 'Pergunta', 'Nota', 'Respostas', 'Situação'],
      linhas: ctx.itens.map(function (it) {
        return [ctx.dimensoes[it.dimensao].sigla, it.codigo, { html: F.italicoIngles(F.escapar(it.texto)) }, F.nota(it.media), F.inteiro(it.n), NOMES_SITUACAO[it.situacao] || F.AUSENTE];
      }),
      numericas: [3, 4]
    });
  }

  function tabelaConcordancia(ctx) {
    tabela('t-concordancia', {
      legenda: 'Concordância e discordância por tema (todas as respostas dos itens)',
      cabecalho: ['Tema', 'Discordam (1–2)', 'Neutros (3)', 'Concordam (4–5)', 'Respostas'],
      linhas: ctx.ordemDimensoes.map(function (k) {
        var d = ctx.dimensoes[k], c = d.concordancia || {};
        return [d.curto, F.percentual(c.discordam, 1), F.percentual(c.neutros, 1), F.percentual(c.concordam, 1), F.inteiro(d.respostasItens)];
      }),
      numericas: [1, 2, 3, 4],
      cabecalhoLinha: true
    });
  }

  function classeCorrelacao(r) {
    if (r < 0) return 'corr-negativa';
    if (r >= 0.7) return 'corr-forte';
    if (r >= 0.5) return 'corr-moderada';
    if (r >= 0.3) return 'corr-fraca';
    return 'corr-nula';
  }

  function tabelaCorrelacoes(ctx, lim) {
    var alvo = $('t-correlacoes');
    alvo.textContent = '';
    var tab = criar('table', 'tabela tabela--correlacao');
    tab.appendChild(criar('caption', null, 'Correlação de Pearson entre as notas dos temas · † = significativa (p < ' + F.numero(lim.significancia, 2) + ')'));
    var thead = criar('thead'), tr = criar('tr');
    var canto = criar('th', null, 'Tema'); canto.scope = 'col'; tr.appendChild(canto);
    ctx.ordemDimensoes.forEach(function (k) { var th = criar('th', null, ctx.dimensoes[k].sigla); th.scope = 'col'; th.title = ctx.dimensoes[k].nome; tr.appendChild(th); });
    thead.appendChild(tr);
    tab.appendChild(thead);
    var tbody = criar('tbody');
    ctx.ordemDimensoes.forEach(function (a) {
      var linha = criar('tr');
      var th = criar('th', null, ctx.dimensoes[a].sigla); th.scope = 'row'; th.title = ctx.dimensoes[a].nome;
      linha.appendChild(th);
      ctx.ordemDimensoes.forEach(function (b) {
        var c = ctx.correlacoes[a][b];
        var td;
        if (a === b) { td = criar('td', 'corr-diagonal', '1'); }
        else if (!c) { td = criar('td', 'corr-nula', F.AUSENTE); td.title = 'Respostas insuficientes'; }
        else {
          var sig = c.p != null && c.p < lim.significancia;
          td = criar('td', classeCorrelacao(c.r), F.correlacao(c.r) + (sig ? '†' : ''));
          td.title = 'r = ' + F.correlacao(c.r) + ' · n = ' + c.n + ' · valor-p ' + F.valorP(c.p);
        }
        linha.appendChild(td);
      });
      tbody.appendChild(linha);
    });
    tab.appendChild(tbody);
    alvo.appendChild(tab);
    rolagemAcessivel(alvo, 'Matriz de correlações');
  }

  function destaquesCorrelacao(ctx, lim) {
    var alvo = $('destaques-correlacao');
    alvo.textContent = '';
    function sig(p) { return p != null && p < lim.significancia ? 'estatisticamente significativa' : 'ainda não significativa'; }
    if (ctx.maisLigada) {
      var x = ctx.maisLigada;
      alvo.appendChild(mensagem('informacao', 'i-info', x.nome + ' × Identidade: r = ' + F.correlacao(x.r), ['É a prática de gestão de pessoas que mais anda junto com a identidade organizacional neste recorte (' + sig(x.p) + ', n = ' + F.inteiro(x.n) + ').']));
    }
    if (ctx.parPraticasMaisForte) {
      var par = ctx.parPraticasMaisForte;
      alvo.appendChild(mensagem('informacao', 'i-info', ctx.dimensoes[par.a].nome + ' × ' + ctx.dimensoes[par.b].nome + ': r = ' + F.correlacao(par.r), ['São as duas práticas mais conectadas entre si (' + sig(par.p) + ', n = ' + F.inteiro(par.n) + '). Ações em uma tendem a repercutir na outra.']));
    }
    if (ctx.menosLigada && ctx.maisLigada && ctx.menosLigada.codigo !== ctx.maisLigada.codigo) {
      var y = ctx.menosLigada;
      alvo.appendChild(mensagem('informacao', 'i-info', y.nome + ' × Identidade: r = ' + F.correlacao(y.r), ['É a prática com a ligação mais fraca com a identidade organizacional (' + sig(y.p) + ', n = ' + F.inteiro(y.n) + ').']));
    }
    if (!alvo.childNodes.length) alvo.appendChild(criar('p', 'nota-explicativa', 'Ainda não há respostas suficientes para calcular as correlações.'));
  }

  function tabelaForest(ctx) {
    tabela('t-forest', {
      legenda: 'Correlação de cada prática com a Identidade Organizacional (IC 95 % pela transformação z de Fisher)',
      cabecalho: ['Prática', 'r', 'IC inferior', 'IC superior', 'n', 'Valor-p'],
      linhas: ctx.comIdentidade.map(function (x) { return [x.curto, F.correlacao(x.r), x.ic ? F.correlacao(x.ic.inferior) : F.AUSENTE, x.ic ? F.correlacao(x.ic.superior) : F.AUSENTE, F.inteiro(x.n), F.valorP(x.p)]; }),
      numericas: [1, 2, 3, 4, 5],
      cabecalhoLinha: true
    });
  }

  function tabelaPrioridade(ctx) {
    tabela('t-prioridade', {
      legenda: 'Matriz de prioridade',
      cabecalho: ['Prática', 'Nota', 'Correlação (r)', 'n', 'Quadrante'],
      linhas: ctx.comIdentidade.map(function (x) { return [x.curto, F.nota(x.media), F.correlacao(x.r), F.inteiro(x.n), NOMES_QUADRANTE[x.quadrante] || F.AUSENTE]; }),
      numericas: [1, 2, 3],
      cabecalhoLinha: true
    });
  }

  function tabelaPlano(ctx) {
    tabela('t-plano', {
      legenda: 'Plano de ação sugerido (regra fixa sobre a matriz de prioridade)',
      cabecalho: ['Tema', 'Prioridade', 'Início (mês)', 'Fim (mês)', 'Ação sugerida'],
      linhas: ctx.plano.map(function (t) { return [t.rotulo, t.prioridade, String(t.inicio), String(t.fim), t.acao]; }),
      numericas: [2, 3],
      cabecalhoLinha: true
    });
  }

  function tabelaAlfa(ctx, cfg) {
    tabela('t-alfa', {
      legenda: 'Confiabilidade (α de Cronbach) no recorte atual. Respostas: pessoas que responderam todas as perguntas do tema.',
      cabecalho: ['Tema', 'Itens', 'α', 'Respostas', 'Leitura'],
      linhas: ctx.ordemDimensoes.map(function (k) {
        var d = ctx.dimensoes[k], a = d.alfaBruto;
        var leitura = !d.alfa ? 'amostra pequena' : (d.alfa.alfa >= 0.9 ? 'excelente' : (d.alfa.alfa >= cfg.limiares.alfaMinimo ? 'aceitável' : 'abaixo do mínimo'));
        return [d.curto, a ? String(a.k) : F.AUSENTE, d.alfa ? F.numero(d.alfa.alfa, 2) : F.AUSENTE, a ? F.inteiro(a.n) : F.AUSENTE, leitura];
      }),
      numericas: [1, 2, 3],
      cabecalhoLinha: true
    });
  }

  /* ---------- Leituras do momento (texto gerado dos dados) --------------- */

  function leituraResumo(ctx, extra) {
    var m = ctx.melhorDimensao, p = ctx.piorDimensao, it = ctx.piorItem;
    if (!m || !p) { $('leitura-resumo').textContent = ''; return; }
    var nomes = { meta: 'meta atingida', atencao: 'atenção', critico: 'crítico' };
    var t = 'Com ' + F.plural(ctx.n, 'resposta', 'respostas') + ' no recorte, o tema com maior nota é ' + m.nome + ' (' + F.nota(m.media) + ', ' + nomes[m.situacao] + ') e o de menor nota é ' + p.nome + ' (' + F.nota(p.media) + ', ' + nomes[p.situacao] + ').';
    if (it) t += ' A pergunta de menor nota é “' + it.rotulo + '” (' + F.nota(it.media) + ').';
    if (!extra.amostraTotal.atingida) t += ' Como a coleta ainda não alcançou o mínimo planejado, leia como tendência.';
    $('leitura-resumo').textContent = t;
  }

  function leituraNotas(ctx) {
    var c = { meta: 0, atencao: 0, critico: 0 };
    ctx.ordemDimensoes.forEach(function (k) { var s = ctx.dimensoes[k].situacao; if (s) c[s] += 1; });
    $('leitura-notas').textContent = 'Neste recorte: ' + F.plural(c.meta, 'tema atinge', 'temas atingem') + ' a meta, ' + F.plural(c.atencao, 'tema está', 'temas estão') + ' em atenção e ' + F.plural(c.critico, 'tema está', 'temas estão') + ' em situação crítica.';
  }

  function leituraConcordancia(ctx) {
    var maior = null;
    ctx.ordemDimensoes.forEach(function (k) {
      var d = ctx.dimensoes[k];
      if (d.concordancia && (!maior || d.concordancia.discordam > maior.concordancia.discordam)) maior = d;
    });
    $('leitura-concordancia').textContent = maior ? 'O tema com a maior parcela de discordância é ' + maior.nome + ': ' + F.percentual(maior.concordancia.discordam, 0) + ' das respostas discordam e ' + F.percentual(maior.concordancia.concordam, 0) + ' concordam.' : '';
  }

  function leituraFunil(f) {
    var el = $('leitura-funil');
    if (!f || !f.linhas) { el.textContent = ''; return; }
    var t = '';
    var descartadas = f.linhas - f.consentimento;
    if (descartadas > 0) t += F.plural(descartadas, 'linha sem consentimento foi descartada', 'linhas sem consentimento foram descartadas') + '. ';
    var perda = f.praticasCompletas - f.identidadeCompleta;
    if (perda > 0) {
      t += 'De ' + F.plural(f.praticasCompletas, 'pessoa', 'pessoas') + ' que responderam todas as perguntas de gestão de pessoas, ' + F.inteiro(perda) + ' deixaram alguma pergunta de identidade em branco — por isso a Identidade Organizacional pode usar menos respostas.';
    } else if (f.praticasCompletas > 0) {
      t += 'Todas as ' + F.inteiro(f.praticasCompletas) + ' pessoas que completaram as perguntas de gestão de pessoas também completaram as de identidade.';
    }
    el.textContent = t;
  }

  function leituraVenn(ctx) {
    var s = ctx.sobreposicao, el = $('leitura-venn');
    var titulo = $('titulo-venn');
    if (!s || !s.contagens.total) { el.textContent = ''; titulo.textContent = 'Quem está em situação crítica em mais de um tema?'; return; }
    var A = ctx.dimensoes[s.a], B = ctx.dimensoes[s.b], k = s.contagens;
    titulo.textContent = 'Situação crítica em ' + A.curto + ' e em ' + B.curto;
    el.textContent = 'De ' + F.plural(k.total, 'pessoa', 'pessoas') + ' com as duas notas: ' + F.inteiro(k.ambos) + ' em situação crítica nos dois temas, ' + F.inteiro(k.a) + ' só em ' + A.curto + ', ' + F.inteiro(k.b) + ' só em ' + B.curto + ' e ' + F.inteiro(k.nenhum) + ' em nenhum dos dois.';
  }

  function textoEtapas(ctx) {
    var el = $('texto-t2');
    var nomes = ctx.prioritarias.map(function (x) { return x.curto.toLowerCase(); });
    el.textContent = nomes.length
      ? 'Nova rodada de coleta após o início das ações prioritárias indicadas hoje pela matriz (' + nomes.join(', ') + '), para verificar os primeiros sinais de mudança.'
      : 'Nova rodada de coleta após o início das ações do plano, para verificar os primeiros sinais de mudança.';
  }

  function textoAmostra(cfg, nTotal, a) {
    var alvo = $('texto-amostra');
    alvo.textContent = '';
    var alvos = a.alvos;
    var partes = alvos.map(function (x) { return F.inteiro(x.n) + ' respostas com margem de erro de ' + F.percentual(x.margem * 100); });
    var p1 = criar('p');
    p1.appendChild(document.createTextNode('Com base na população de referência (N = ' + F.inteiro(cfg.populacao.N) + ' ' + cfg.populacao.descricao + ' d' + cfg.instituicao.artigo + ' ' + cfg.instituicao.sigla + '; fonte: ' + cfg.populacao.fonte + ') e na fórmula de cálculo amostral para populações finitas de Barbetta (2007), seriam necessárias aproximadamente '));
    var forte = criar('strong', null, partes.join(' ou '));
    p1.appendChild(forte);
    p1.appendChild(document.createTextNode(', sempre com 95 % de confiança (margem de erro e nível de confiança são parâmetros independentes: relaxar a margem não muda a confiança, só a precisão aceita). Até que um desses patamares seja atingido, os resultados mostram tendências, não conclusões definitivas.'));
    alvo.appendChild(p1);
    alvo.appendChild(criar('p', null, 'Situação atual: ' + F.plural(nTotal, 'resposta válida', 'respostas válidas') + ' (' + F.percentual(a.progresso * 100) + ' do mínimo de ' + F.inteiro(a.nMeta) + ').'));
  }

  window.PainelInterface = {
    preencherTextos: preencherTextos,
    definirStatus: definirStatus,
    limparMensagens: limparMensagens,
    mostrarNaoConfigurada: mostrarNaoConfigurada,
    mostrarDemonstracao: mostrarDemonstracao,
    mostrarErro: mostrarErro,
    mostrarAvisos: mostrarAvisos,
    atualizarOpcoesFiltros: atualizarOpcoesFiltros,
    lerFiltros: lerFiltros,
    limparFiltros: limparFiltros,
    observarSecoes: observarSecoes,
    renderizar: renderizar
  };
}());
