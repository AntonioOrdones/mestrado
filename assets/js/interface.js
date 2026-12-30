/**
 * Interface — tudo o que escreve na página: textos institucionais, filtros,
 * status, mensagens, cartões de KPI, tabelas acessíveis e leituras do momento.
 *
 * Dados vindos da planilha entram sempre como texto (textContent), nunca como
 * HTML, para não abrir brecha de injeção de código.
 */
(() => {
  'use strict';

  const F = window.PainelFormato;
  const G = window.PainelGraficos;
  const Dados = window.PainelDados;

  const NOMES_SITUACAO = { meta: 'Meta atingida', atencao: 'Atenção', critico: 'Crítico' };
  const ICONE_SITUACAO = { meta: 'i-ok', atencao: 'i-alerta', critico: 'i-erro' };
  const NOMES_QUADRANTE = { agir: 'Agir agora', forte: 'Ponto forte', observar: 'Observar', manter: 'Manter' };
  const FILTROS = ['idade', 'genero', 'escolaridade', 'tempo'];

  /** Letra grega ou símbolo estatístico isolado (r, n, p) num cabeçalho de tabela. */
  const SIMBOLOS_CAIXA = /([α-ω])|(^|[\s(\u2011-])([rnp])(?=$|[\s)])/g;

  /**
   * O cabeçalho das tabelas vai em caixa-alta (PMDF DS · Tabela). Letras gregas e símbolos
   * estatísticos (r, n, p) mantêm a caixa, que muda o sentido: N é o efetivo; n, as respostas.
   * @param {string} texto
   * @returns {string} HTML escapado
   */
  function protegerCaixa(texto) {
    return F.escapar(texto).replace(SIMBOLOS_CAIXA, (_trecho, grega, antes, simbolo) =>
      grega
        ? `<span class="painel-sem-caixa">${grega}</span>`
        : `${antes}<span class="painel-sem-caixa">${simbolo}</span>`,
    );
  }

  /** Instâncias dos componentes da página (assets/js/componentes.js), criadas em iniciar(). */
  let componentes = {
    status: [],
    menuSecoes: [],
    filtros: [],
    atualizacao: [],
    preferencias: [],
    rolagens: [],
    dicas: [],
  };

  function $(id) {
    return document.getElementById(id);
  }

  function criar(tag, classe, texto) {
    const el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texto != null) el.textContent = texto;
    return el;
  }

  function icone(nome, classe) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', `painel-icone${classe ? ` ${classe}` : ''}`);
    svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS(ns, 'use');
    use.setAttribute('href', `#${nome}`);
    svg.appendChild(use);
    return svg;
  }

  function chipSituacao(s) {
    const chip = criar('span', `painel-chip ${s || 'neutro'}`);
    if (!s) {
      chip.textContent = 'Sem dados';
      return chip;
    }
    chip.appendChild(icone(ICONE_SITUACAO[s]));
    chip.appendChild(document.createTextNode(NOMES_SITUACAO[s]));
    return chip;
  }

  /* ---------- Textos institucionais vindos de config.js ------------------ */

  function preencherTextos(cfg) {
    // Barra institucional, rodapé, versão e repositório: comuns a todas as páginas (pagina.js)
    window.PainelPagina.preencherTextos(cfg);
    document.title = `Painel People Analytics · ${cfg.instituicao.sigla}`;
    montarLegenda(cfg.limiares);
  }

  function montarLegenda(lim) {
    const ul = $('legenda-situacao');
    ul.textContent = '';
    [
      ['meta', `${F.numero(lim.meta, 2)} ou mais`, 'o tema é bem avaliado'],
      ['atencao', `${F.numero(lim.atencao, 2)} a ${F.numero(lim.meta - 0.01, 2)}`, 'precisa de acompanhamento'],
      ['critico', `abaixo de ${F.numero(lim.atencao, 2)}`, 'precisa de ação prioritária'],
    ].forEach((l) => {
      const li = criar('li');
      li.appendChild(chipSituacao(l[0]));
      li.appendChild(document.createTextNode(`${l[1]} — ${l[2]}`));
      ul.appendChild(li);
    });
    const li = criar('li', null, `Nota ${F.numero(lim.neutro, 2)} = ponto neutro`);
    ul.appendChild(li);
  }

  /* ---------- Status e mensagens ----------------------------------------- */

  /**
   * Atualiza o indicador de status e habilita ou não o botão "Atualizar dados".
   * @param {string} estado - carregando, ao-vivo, demonstracao, nao-configurada ou erro
   * @param {{n: (number|undefined), hora: (Date|undefined)}} [info]
   */
  function definirStatus(estado, info) {
    const i = info || {};
    // Com a atualização automática pausada (WCAG 2.2.2), os dados deixam de ser "ao vivo"
    // e o status diz isso (texto curto, para o cabeçalho não mudar de leiaute)
    const mapa = {
      carregando: 'Conectando à planilha…',
      'ao-vivo': `${i.pausada ? 'Atualização pausada' : 'Dados ao vivo'} · ${F.plural(i.n || 0, 'resposta válida', 'respostas válidas')} · atualizado às ${F.hora(i.hora)}`,
      demonstracao: `Demonstração · dados sintéticos · ${F.plural(i.n || 0, 'resposta', 'respostas')}`,
      'nao-configurada': 'Planilha não configurada',
      erro: `Sem conexão com a planilha${i.pausada ? ' · atualização pausada' : ''}`,
    };
    componentes.status.forEach((s) => {
      s.definir(estado, mapa[estado] || '');
    });
    const semAtualizacao = estado === 'carregando' || estado === 'nao-configurada' || estado === 'demonstracao';
    for (const botao of document.querySelectorAll('[data-acao="atualizar"]')) botao.disabled = semAtualizacao;
  }

  function mensagem(tipo, iconeNome, titulo, paragrafos, acoes) {
    const caixa = criar('div', `painel-mensagem ${tipo}`);
    caixa.setAttribute('role', tipo === 'erro' ? 'alert' : 'status');
    caixa.appendChild(icone(iconeNome, 'painel-mensagem-icone'));
    const corpo = criar('div', 'painel-mensagem-conteudo');
    corpo.appendChild(criar('p', 'painel-mensagem-titulo', titulo));
    paragrafos.forEach((p) => {
      if (typeof p === 'string') corpo.appendChild(criar('p', null, p));
      else corpo.appendChild(p);
    });
    if (acoes && acoes.length) {
      const linha = criar('div', 'painel-mensagem-acoes');
      acoes.forEach((a) => {
        linha.appendChild(a);
      });
      corpo.appendChild(linha);
    }
    caixa.appendChild(corpo);
    return caixa;
  }

  function botaoLink(texto, href, classe) {
    const a = criar('a', `painel-botao ${classe || 'secundario'}`, texto);
    a.href = href;
    return a;
  }
  /**
   * Remove as mensagens globais (topo do conteúdo).
   */

  function limparMensagens() {
    $('mensagens-globais').textContent = '';
  }
  /**
   * Avisa que a planilha não foi configurada e aponta o guia e a demonstração.
   * @param {object} cfg - window.PAINEL_CONFIG
   */

  function mostrarNaoConfigurada(cfg) {
    limparMensagens();
    const guia = cfg.repositorio
      ? `${cfg.repositorio.replace(/\/$/, '')}/blob/main/docs/configurar-planilha.md`
      : 'docs/configurar-planilha.md';
    $('mensagens-globais').appendChild(
      mensagem(
        'alerta',
        'i-configurar',
        'Planilha de respostas não configurada',
        [
          'O painel ainda não sabe de qual planilha ler as respostas. Informe o identificador da planilha pública em assets/js/config.js (campo planilha.id).',
          'Use uma planilha derivada, sem e-mail nem outro dado pessoal: o passo a passo está no guia de configuração.',
        ],
        [
          botaoLink('Ver guia de configuração', guia, 'primario'),
          botaoLink('Ver demonstração com dados sintéticos', '?demo=1'),
        ],
      ),
    );
  }
  /**
   * Avisa que os números são sintéticos (modo demonstração).
   */

  function mostrarDemonstracao() {
    limparMensagens();
    $('mensagens-globais').appendChild(
      mensagem(
        'alerta',
        'i-demonstracao',
        'Demonstração com dados sintéticos',
        [
          'Os números abaixo foram gerados por computador para testar o painel. Eles não são respostas reais e não descrevem a instituição.',
        ],
        [botaoLink('Sair da demonstração', location.pathname)],
      ),
    );
  }
  /**
   * Mostra o erro de leitura da planilha, com diagnóstico copiável e botão para tentar de novo.
   * @param {Array.<{via: string, ok: boolean, mensagem: string}>} diagnostico
   */

  function mostrarErro(diagnostico) {
    limparMensagens();
    const lista = criar('ul', 'painel-diagnostico');
    diagnostico.forEach((d) => {
      lista.appendChild(criar('li', null, `${(d.ok ? '✓ ' : '✗ ') + d.via}: ${d.mensagem}`));
    });
    const copiar = criar('button', 'painel-botao terciario', 'Copiar diagnóstico');
    copiar.type = 'button';
    copiar.addEventListener('click', () => {
      const texto = diagnostico.map((d) => `${(d.ok ? 'OK ' : 'FALHA ') + d.via}: ${d.mensagem}`).join('\n');
      if (navigator.clipboard)
        navigator.clipboard.writeText(texto).then(() => {
          copiar.textContent = 'Diagnóstico copiado';
        });
    });
    const tentar = criar('button', 'painel-botao primario', 'Tentar novamente');
    tentar.type = 'button';
    tentar.addEventListener('click', () => {
      document.dispatchEvent(new CustomEvent('painel:atualizar'));
    });
    $('mensagens-globais').appendChild(
      mensagem(
        'erro',
        'i-offline',
        'Não foi possível ler a planilha',
        [
          'Confira se a planilha está compartilhada como “qualquer pessoa com o link pode ver” e se o identificador em assets/js/config.js está correto. Depois, tente novamente.',
          lista,
        ],
        [tentar, copiar],
      ),
    );
  }
  /**
   * Mostra avisos sobre a estrutura da planilha (colunas fora do esperado).
   * @param {string[]} avisos
   */

  function mostrarAvisos(avisos) {
    avisos.forEach((a) => {
      $('mensagens-globais').appendChild(mensagem('alerta', 'i-alerta', 'Confira a estrutura da planilha', [a]));
    });
  }

  /* ---------- Filtros ---------------------------------------------------- */

  /**
   * Monta as opções de cada filtro a partir das respostas, com a contagem de cada categoria.
   * @param {object[]} respostas
   */
  function atualizarOpcoesFiltros(respostas) {
    FILTROS.forEach((campo) => {
      const contagem = {};
      respostas.forEach((r) => {
        if (r[campo]) contagem[r[campo]] = (contagem[r[campo]] || 0) + 1;
      });
      const opcoes = Dados.ordenarCategorias(Object.keys(contagem), Dados.ORDEM[campo]).map((c) => ({
        valor: c,
        rotulo: `${c} (${contagem[c]})`,
      }));
      componentes.filtros.forEach((f) => {
        f.definirOpcoes(campo, opcoes);
      });
    });
  }

  /**
   * Recorte escolhido nos filtros ('' = todos).
   * @returns {Object<string, string>}
   */
  function lerFiltros() {
    const f = {};
    FILTROS.forEach((campo) => {
      f[campo] = '';
    });
    componentes.filtros.forEach((componente) => {
      Object.assign(f, componente.ler());
    });
    return f;
  }
  /**
   * Volta todos os filtros para "Todos".
   */

  function limparFiltros() {
    componentes.filtros.forEach((f) => {
      f.limpar();
    });
  }

  function descreverFiltros(f) {
    const partes = FILTROS.filter((c) => f[c]).map((c) => f[c]);
    return partes.length ? partes.join(', ') : 'todas as respostas';
  }

  function atualizarContagem(n, nTotal, filtros, suprimido) {
    const algum = FILTROS.some((c) => filtros[c]);
    $('filtros-contagem').textContent = algum
      ? `${F.plural(n, 'resposta', 'respostas')} no recorte (de ${F.inteiro(nTotal)})`
      : F.plural(nTotal, 'resposta válida', 'respostas válidas');
    $('contexto-recorte-texto').textContent =
      `Recorte ativo: ${descreverFiltros(filtros)} · ${F.plural(n, 'resposta', 'respostas')}`;
    $('contexto-recorte').hidden = !algum;
    $('aviso-anonimato').hidden = !(suprimido && algum);
  }

  /* ---------- Componentes ------------------------------------------------- */

  /** Cria as instâncias dos componentes da página (status, menu de seções, filtros e pausa). */
  function iniciar() {
    componentes = window.PainelComponentes.iniciar();
  }

  /**
   * Mostra o controle de pausa da atualização automática (só na leitura ao vivo, a única
   * que se atualiza sozinha).
   * @param {boolean} disponivel
   */
  function disponibilizarPausa(disponivel) {
    componentes.atualizacao.forEach((c) => {
      c.disponibilizar(disponivel);
    });
  }

  /* ---------- Tabelas acessíveis ----------------------------------------- */

  /**
   * @param {string} id  contêiner
   * @param {object} t   {legenda, cabecalho:[...], linhas:[[...]], numericas:[índices], cabecalhoLinha:boolean}
   */
  function tabela(id, t) {
    const alvo = $(id);
    if (!alvo) return;
    alvo.textContent = '';
    if (!t.linhas.length) {
      alvo.appendChild(criar('p', 'painel-nota-explicativa', 'Sem dados para exibir.'));
      return;
    }
    const tab = criar('table', `painel-tabela${t.classe ? ` ${t.classe}` : ''}`);
    if (t.legenda) tab.appendChild(criar('caption', null, t.legenda));
    const thead = criar('thead');
    const tr = criar('tr');
    t.cabecalho.forEach((c, i) => {
      const th = criar('th', (t.numericas || []).includes(i) ? 'numerico' : null);
      th.innerHTML = protegerCaixa(c);
      th.scope = 'col';
      tr.appendChild(th);
    });
    thead.appendChild(tr);
    tab.appendChild(thead);
    const tbody = criar('tbody');
    t.linhas.forEach((linha) => {
      const r = criar('tr');
      linha.forEach((valor, i) => {
        r.appendChild(celula(t, valor, i));
      });
      tbody.appendChild(r);
    });
    tab.appendChild(tbody);
    montarRolagem(alvo, tab, t.legenda);
  }

  /**
   * Célula do corpo da tabela: cabeçalho de linha na primeira coluna (se pedido), alinhamento
   * numérico e conteúdo em texto; HTML só quando o próprio painel o monta ({html}), nunca
   * com dados da planilha.
   * @param {object} t - Definição da tabela
   * @param {*} valor - Conteúdo
   * @param {number} i - Índice da coluna
   * @returns {HTMLTableCellElement}
   */
  function celula(t, valor, i) {
    const cabecaLinha = t.cabecalhoLinha && i === 0;
    const cel = criar(cabecaLinha ? 'th' : 'td', (t.numericas || []).includes(i) ? 'numerico' : null);
    if (cabecaLinha) cel.scope = 'row';
    if (valor && typeof valor === 'object' && valor.html != null) cel.innerHTML = valor.html;
    else cel.textContent = valor == null ? F.AUSENTE : valor;
    return cel;
  }

  /**
   * Põe a tabela numa área com rolagem horizontal alcançável pelo teclado (WCAG 2.1.1) e com
   * nome acessível, dentro da moldura que mostra a sombra do lado com conteúdo escondido
   * (gov.br DS 3.7.0, Content Overflow; componente PainelRolagem).
   * @param {HTMLElement} moldura - Contêiner .painel-tabela-rolagem
   * @param {HTMLElement} conteudo - Tabela
   * @param {string} nome - Nome da região (a legenda da tabela)
   */
  function montarRolagem(moldura, conteudo, nome) {
    const area = criar('div', 'painel-rolagem-area');
    area.setAttribute('data-rolagem-area', '');
    area.setAttribute('tabindex', '0');
    area.setAttribute('role', 'region');
    area.setAttribute('aria-label', nome || 'Tabela de dados');
    area.appendChild(conteudo);
    moldura.classList.add('painel-rolagem');
    moldura.appendChild(area);
    window.PainelComponentes.ligarRolagem(moldura);
  }

  /* ---------- KPIs ------------------------------------------------------- */

  /** Barra de progresso decorativa (o número e o texto ficam no cartão). */
  function barraProgresso(progresso) {
    const barra = criar('div', 'painel-progresso');
    barra.setAttribute('role', 'presentation');
    const interno = criar('div', 'painel-progresso-barra');
    interno.style.width = `${Math.round(progresso * 100)}%`;
    barra.appendChild(interno);
    return barra;
  }

  /** Linha do valor do KPI, com o chip de situação ao lado. */
  function linhaKpi(o) {
    const linha = criar('div', 'painel-kpi-linha');
    linha.appendChild(criar('p', `painel-kpi-valor${o.valorTexto ? ' texto' : ''}`, o.valor));
    if (o.chip) linha.appendChild(o.chip);
    return linha;
  }

  /**
   * Cartão de KPI (PMDF DS, KPI informativo): rótulo, valor, chip e as partes opcionais, na
   * ordem descrição, régua, progresso, dica e informação.
   * @param {object} o - {rotulo, valor, estado, rotuloAcessivel, valorTexto, chip, titulo,
   *   regua, progresso, dica, info}
   * @returns {HTMLElement}
   */
  function kpi(o) {
    const c = criar('div', `painel-kpi${o.estado ? ` ${o.estado}` : ''}`);
    c.setAttribute('role', 'group');
    c.setAttribute('aria-label', o.rotuloAcessivel || `${o.rotulo}: ${o.valor}`);
    c.appendChild(criar('p', 'painel-kpi-rotulo', o.rotulo));
    c.appendChild(linhaKpi(o));
    const partes = [
      o.titulo ? criar('p', 'painel-kpi-descricao', o.titulo) : null,
      o.regua,
      o.progresso != null ? barraProgresso(o.progresso) : null,
      o.dica ? criar('p', 'painel-kpi-dica', o.dica) : null,
      o.info ? criar('p', 'painel-kpi-info', o.info) : null,
    ];
    partes.forEach((parte) => {
      if (parte) c.appendChild(parte);
    });
    return c;
  }

  function regua(nota, lim) {
    const r = criar('div', 'painel-regua');
    r.setAttribute('aria-hidden', 'true');
    const zonas = criar('div', 'painel-regua-zonas');
    const largura = (a, b) => `${((b - a) / 4) * 100}%`;
    const z1 = criar('span', 'painel-regua-zona critico');
    z1.style.width = largura(1, lim.atencao);
    const z2 = criar('span', 'painel-regua-zona atencao');
    z2.style.width = largura(lim.atencao, lim.meta);
    const z3 = criar('span', 'painel-regua-zona meta');
    z3.style.width = largura(lim.meta, 5);
    zonas.appendChild(z1);
    zonas.appendChild(z2);
    zonas.appendChild(z3);
    r.appendChild(zonas);
    if (nota != null) {
      const m = criar('span', 'painel-regua-marcador');
      m.style.left = `${((nota - 1) / 4) * 100}%`;
      r.appendChild(m);
    }
    const esc = criar('div', 'painel-regua-escala');
    ['1', F.numero(lim.atencao, 1), F.numero(lim.meta, 1), '5'].forEach((t) => {
      esc.appendChild(criar('span', null, t));
    });
    r.appendChild(esc);
    return r;
  }

  /* ---------- Renderização completa -------------------------------------- */

  const CANVAS = [
    'g-termometro',
    'g-mistura',
    'g-acumulado',
    'g-boxplot',
    'g-perguntas',
    'g-concordancia',
    'g-radar',
    'g-idade',
    'g-genero',
    'g-escolaridade',
    'g-tempo',
    'g-forest',
    'g-prioridade',
    'g-dispersao',
    'g-plano',
  ];
  const TABELAS = [
    't-mistura',
    't-acumulado',
    't-boxplot',
    't-perguntas',
    't-concordancia',
    't-perfil',
    't-forest',
    't-prioridade',
    't-plano',
    't-correlacoes',
  ];
  const LEITURAS = ['leitura-resumo', 'leitura-notas', 'leitura-concordancia', 'leitura-venn'];

  /**
   * Põe todos os gráficos num mesmo estado sem dados e limpa tabelas, leituras e cartões.
   * @param {{tipo: string, titulo: string, texto: string}} estado - Estado (graficos.js)
   * @param {object} cfg - Configuração (limiares)
   */
  function suprimirTudo(estado, cfg) {
    G.tendencias({ n: 0 }, cfg.limiares);
    G.venn({ sobreposicao: null });
    CANVAS.concat(['g-tendencias', 'g-venn']).forEach((id) => {
      G.vazio(id, estado);
    });
    TABELAS.forEach((id) => {
      const el = $(id);
      if (el) el.textContent = '';
    });
    LEITURAS.forEach((id) => {
      $(id).textContent = '';
    });
    $('destaques-correlacao').textContent = '';
    $('lista-situacao').textContent = '';
    $('kpis-resumo').textContent = '';
    $('kpis-temas').textContent = '';
    $('t-alfa').textContent = '';
    $('legenda-plano').textContent = '';
  }

  /**
   * Estado dos gráficos quando a planilha não trouxe nenhuma resposta: lendo, falhou, sem
   * fonte configurada ou, de fato, sem respostas ainda (PMDF DS, Dashboard: distinguir zero,
   * vazio, erro e fonte indisponível em cada bloco).
   * @param {string} status - Status do painel (app.js)
   * @returns {{tipo: string, titulo: string}}
   */
  function estadoSemDados(status) {
    if (status === 'carregando') return { tipo: 'carregando' };
    if (status === 'erro') return { tipo: 'erro' };
    if (status === 'nao-configurada') return { tipo: 'configuracao' };
    return { tipo: 'vazio', titulo: 'Ainda não há respostas válidas na planilha' };
  }

  /**
   * Linha de fonte no rodapé de cada gráfico (gov.br DS 3.7.0, Gráfico: "área de rodapé",
   * fonte), com a origem dos dados e a hora da leitura. Muda a cada leitura; some com o
   * gráfico quando ele está num estado sem dados.
   * @param {object} cfg - Configuração (instituição e população)
   * @param {object} extra - {modo, hora}
   */
  function atualizarFontes(cfg, extra) {
    const leitura = extra.hora ? `, leitura de ${F.dataHora(extra.hora)}` : '';
    const texto =
      extra.modo === 'demonstracao'
        ? 'Fonte: dados sintéticos de demonstração, gerados por computador; não são respostas reais.'
        : `Fonte: pesquisa com ${cfg.populacao.descricao} d${cfg.instituicao.artigo} ${cfg.instituicao.sigla}, planilha pública de respostas anonimizadas${leitura}.`;
    document.querySelectorAll('.painel-grafico').forEach((fig) => {
      let fonte = fig.querySelector('.painel-grafico-fonte');
      if (!fonte) {
        fonte = criar('p', 'painel-grafico-fonte');
        fig.insertBefore(fonte, fig.querySelector('.painel-tabela-dados'));
      }
      fonte.textContent = texto;
    });
  }

  /**
   * Primeiro estado dos gráficos, enquanto a planilha é lida: "carregando", nunca "vazio"
   * (PMDF DS, Estado: o estado vazio não aparece antes da primeira resposta).
   */
  function mostrarCarregamento() {
    CANVAS.concat(['g-tendencias', 'g-venn']).forEach((id) => {
      G.vazio(id, { tipo: 'carregando' });
    });
  }

  /**
   * @param {object} ctx     resultado de PainelAnalise.analisar (recorte)
   * @param {object} extra   {cfg, nTotal, funil, filtros, modo, status, hora}
   */
  function renderizar(ctx, extra) {
    const cfg = extra.cfg;
    const lim = cfg.limiares;
    atualizarContagem(ctx.n, extra.nTotal, extra.filtros, ctx.suprimido);
    atualizarFontes(cfg, extra);
    G.funil(extra.funil);
    leituraFunil(extra.funil);
    textoAmostra(cfg, extra.nTotal, extra.amostraTotal);

    if (!extra.nTotal) {
      suprimirTudo(estadoSemDados(extra.status), cfg);
      return;
    }
    if (ctx.suprimido) {
      suprimirTudo(
        ctx.n
          ? {
              tipo: 'suprimido',
              texto: `Este recorte tem menos de ${cfg.privacidade.minimoGrupo} respostas. Amplie o recorte nos filtros para ver o resultado.`,
            }
          : { tipo: 'sem-resultado' },
        cfg,
      );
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

  /**
   * KPI de um destaque com nota (tema ou pergunta): valor, chip e situação, ou "Sem dados".
   * @param {string} rotulo - Rótulo do cartão
   * @param {{media: number, situacao: string}|null} alvo - Tema ou pergunta
   * @param {string} titulo - Nome exibido sob o valor
   * @param {string} nome - Nome lido pelo leitor de tela
   * @returns {HTMLElement}
   */
  function kpiDestaque(rotulo, alvo, titulo, nome) {
    if (!alvo) {
      return kpi({
        rotulo,
        valor: F.AUSENTE,
        chip: chipSituacao(null),
        titulo: 'Sem dados',
        estado: null,
        rotuloAcessivel: `${rotulo}: sem dados`,
      });
    }
    return kpi({
      rotulo,
      valor: F.nota(alvo.media),
      chip: chipSituacao(alvo.situacao),
      titulo,
      estado: alvo.situacao,
      rotuloAcessivel: `${rotulo}: ${nome}, ${F.nota(alvo.media)}`,
    });
  }

  function kpisResumo(ctx, extra) {
    const alvo = $('kpis-resumo');
    alvo.textContent = '';
    const a = extra.amostraTotal;
    const algumFiltro = FILTROS.some((c) => extra.filtros[c]);
    const noRecorte = algumFiltro ? ` · ${F.inteiro(ctx.n)} no recorte` : '';
    const meta = a.nMeta
      ? {
          dica: `respostas de uma meta de ${F.inteiro(a.nMeta)} (${F.percentual(a.progresso * 100)})${noRecorte}`,
          rotuloAcessivel: `Progresso da coleta: ${extra.nTotal} respostas de uma meta de ${a.nMeta}`,
        }
      : { dica: `respostas válidas${noRecorte}`, rotuloAcessivel: `Progresso da coleta: ${extra.nTotal} respostas` };
    alvo.appendChild(
      kpi({
        rotulo: 'Progresso da coleta',
        valor: F.inteiro(extra.nTotal),
        progresso: a.progresso,
        dica: meta.dica,
        rotuloAcessivel: meta.rotuloAcessivel,
      }),
    );
    const m = ctx.melhorDimensao;
    const p = ctx.piorDimensao;
    const it = ctx.piorItem;
    alvo.appendChild(kpiDestaque('Tema com maior nota', m, m && m.nome, m && m.nome));
    alvo.appendChild(kpiDestaque('Tema com menor nota', p, p && p.nome, p && p.nome));
    alvo.appendChild(
      kpiDestaque(
        'Pergunta com menor nota',
        it,
        it && `${it.rotulo} (${ctx.dimensoes[it.dimensao].sigla})`,
        it && it.rotulo,
      ),
    );
  }

  /** "falta 1 resposta" ou "faltam N respostas". */
  function faltam(n) {
    return `${n === 1 ? 'falta' : 'faltam'} ${F.plural(n, 'resposta', 'respostas')}`;
  }

  /**
   * Aviso da meta de respostas: tendência antes do mínimo calculado pela análise de poder,
   * mínimo atingido antes da meta operacional e meta atingida.
   * @param {object} extra - {nTotal, amostraTotal}
   */
  function avisoAmostra(extra) {
    const alvo = $('aviso-amostra');
    alvo.textContent = '';
    const a = extra.amostraTotal;
    if (!a.nMinimo) return;
    const minimo = `${F.inteiro(a.nMinimo)} respostas calculado pela análise de poder estatístico`;
    if (a.atingida) {
      alvo.appendChild(
        mensagem('sucesso', 'i-ok', 'Meta de respostas atingida', [
          `A coleta alcançou a meta de ${F.inteiro(a.nMeta)} questionários válidos. O mínimo de ${minimo} já foi superado.`,
        ]),
      );
    } else if (a.minimoAtingido) {
      alvo.appendChild(
        mensagem('sucesso', 'i-ok', 'Mínimo de respostas atingido', [
          `A coleta já tem o mínimo de ${minimo}. Para a meta de ${F.inteiro(a.nMeta)} questionários válidos, ${faltam(a.nMeta - extra.nTotal)}.`,
        ]),
      );
    } else {
      alvo.appendChild(
        mensagem('alerta', 'i-alerta', 'Leia como tendência', [
          `A coleta ainda não alcançou o mínimo de ${minimo}: ${faltam(a.nMinimo - extra.nTotal)}. Até lá, os resultados mostram tendências, não conclusões definitivas. A meta da coleta é de ${F.inteiro(a.nMeta)} questionários válidos.`,
        ]),
      );
    }
  }

  function kpisTemas(ctx, cfg) {
    const alvo = $('kpis-temas');
    alvo.textContent = '';
    ctx.ordemDimensoes.forEach((k) => {
      const d = ctx.dimensoes[k];
      const alfa = d.alfa
        ? `α = ${F.numero(d.alfa.alfa, 2)}`
        : `α: — (menos de ${cfg.privacidade.minimoIndividual} respostas completas)`;
      alvo.appendChild(
        kpi({
          rotulo: d.nome,
          valor: F.nota(d.media),
          chip: chipSituacao(d.situacao),
          estado: d.situacao,
          regua: regua(d.media, cfg.limiares),
          dica: d.descricao,
          info: `${alfa} · ${F.plural(d.n, 'resposta', 'respostas')}`,
          rotuloAcessivel: `${d.nome}: nota ${F.nota(d.media)}, ${NOMES_SITUACAO[d.situacao] || 'sem dados'}, ${alfa}`,
        }),
      );
    });
  }

  function listaSituacao(ctx) {
    const ul = $('lista-situacao');
    ul.textContent = '';
    ctx.ordemDimensoes.forEach((k) => {
      const d = ctx.dimensoes[k];
      const li = criar('li');
      li.appendChild(criar('span', 'painel-lista-situacao-nome', d.curto));
      li.appendChild(criar('span', 'painel-lista-situacao-nota', F.nota(d.media)));
      li.appendChild(chipSituacao(d.situacao));
      const barra = criar('span', 'painel-lista-situacao-barra');
      barra.setAttribute('aria-hidden', 'true');
      const cheio = criar('span');
      cheio.style.width = d.media != null ? `${((d.media - 1) / 4) * 100}%` : '0';
      barra.appendChild(cheio);
      li.appendChild(barra);
      ul.appendChild(li);
    });
  }

  function perfis(ctx) {
    const campos = [
      ['idade', 'g-idade', 'Faixa etária'],
      ['genero', 'g-genero', 'Gênero'],
      ['escolaridade', 'g-escolaridade', 'Escolaridade'],
      ['tempo', 'g-tempo', 'Tempo na instituição'],
    ];
    const linhas = [];
    campos.forEach((c) => {
      const mapa = ctx.perfil[c[0]];
      const conhecidos = Object.keys(mapa).reduce((s, k) => s + mapa[k], 0);
      const cats = Dados.ordenarCategorias(Object.keys(mapa), Dados.ORDEM[c[0]]).map((k) => ({
        rotulo: k,
        n: mapa[k],
      }));
      // Campo em branco: não respondido ou apagado na publicação (k-anonimato).
      if (ctx.n > conhecidos) cats.push({ rotulo: 'Sem informação', n: ctx.n - conhecidos, semInformacao: true });
      const total = ctx.n;
      G.perfil(c[1], cats, total);
      cats.forEach((cat) => {
        linhas.push([c[2], cat.rotulo, F.inteiro(cat.n), F.percentual(total ? (cat.n / total) * 100 : null)]);
      });
    });
    tabela('t-perfil', {
      legenda: 'Participantes por característica (recorte atual)',
      cabecalho: ['Pergunta', 'Resposta', 'Pessoas', '%'],
      linhas,
      numericas: [2, 3],
    });
  }

  /* ---------- Tabelas por seção ------------------------------------------ */

  function tabelaMistura(ctx) {
    const d = ctx.clima.distribuicao;
    const t = ctx.clima.total;
    const rot = [
      '1 · Discordo totalmente',
      '2 · Discordo',
      '3 · Nem concordo, nem discordo',
      '4 · Concordo',
      '5 · Concordo totalmente',
    ];
    tabela('t-mistura', {
      legenda: 'Todas as respostas, nota a nota',
      cabecalho: ['Nota', 'Respostas', '%'],
      linhas: [1, 2, 3, 4, 5].map((k) => [rot[k - 1], F.inteiro(d[k]), F.percentual(t ? (d[k] / t) * 100 : null, 1)]),
      numericas: [1, 2],
    });
  }

  function tabelaAcumulado(ctx) {
    tabela('t-acumulado', {
      legenda: `Respostas por dia${ctx.semCarimbo ? ` (${ctx.semCarimbo} sem data)` : ''}`,
      cabecalho: ['Dia', 'Novas respostas', 'Total acumulado'],
      linhas: ctx.acumuladoPorDia.map((p) => [F.dataIso(p.dia), F.inteiro(p.novas), F.inteiro(p.total)]),
      numericas: [1, 2],
    });
  }

  function tabelaBoxplot(ctx) {
    tabela('t-boxplot', {
      legenda: 'Distribuição das notas por tema (critério de Tukey para as hastes)',
      cabecalho: [
        'Tema',
        'Participantes',
        'Mínimo',
        '1º quartil',
        'Mediana',
        '3º quartil',
        'Máximo',
        'Média',
        'Desvio-padrão',
      ],
      linhas: ctx.ordemDimensoes.map((k) => {
        const d = ctx.dimensoes[k];
        const b = d.boxplot || {};
        return [
          d.curto,
          F.inteiro(d.n),
          F.nota(b.minimo),
          F.nota(b.q1),
          F.nota(b.mediana),
          F.nota(b.q3),
          F.nota(b.maximo),
          F.nota(d.media),
          F.nota(d.desvio),
        ];
      }),
      numericas: [1, 2, 3, 4, 5, 6, 7, 8],
      cabecalhoLinha: true,
    });
  }

  function tabelaPerguntas(ctx) {
    tabela('t-perguntas', {
      legenda: 'Nota média de cada pergunta (texto integral do instrumento)',
      cabecalho: ['Tema', 'Código', 'Pergunta', 'Nota', 'Respostas', 'Situação'],
      linhas: ctx.itens.map((it) => [
        ctx.dimensoes[it.dimensao].sigla,
        it.codigo,
        { html: F.italicoIngles(F.escapar(it.texto)) },
        F.nota(it.media),
        F.inteiro(it.n),
        NOMES_SITUACAO[it.situacao] || F.AUSENTE,
      ]),
      numericas: [3, 4],
    });
  }

  function tabelaConcordancia(ctx) {
    tabela('t-concordancia', {
      legenda: 'Concordância e discordância por tema (todas as respostas dos itens)',
      cabecalho: ['Tema', 'Discordam (1–2)', 'Neutros (3)', 'Concordam (4–5)', 'Respostas'],
      linhas: ctx.ordemDimensoes.map((k) => {
        const d = ctx.dimensoes[k];
        const c = d.concordancia || {};
        return [
          d.curto,
          F.percentual(c.discordam, 1),
          F.percentual(c.neutros, 1),
          F.percentual(c.concordam, 1),
          F.inteiro(d.respostasItens),
        ];
      }),
      numericas: [1, 2, 3, 4],
      cabecalhoLinha: true,
    });
  }

  function classeCorrelacao(r) {
    if (r < 0) return 'negativa';
    if (r >= 0.7) return 'forte';
    if (r >= 0.5) return 'moderada';
    if (r >= 0.3) return 'fraca';
    return 'nula';
  }

  function tabelaCorrelacoes(ctx, lim) {
    const alvo = $('t-correlacoes');
    alvo.textContent = '';
    const tab = criar('table', 'painel-tabela correlacao');
    tab.appendChild(
      criar(
        'caption',
        null,
        `Correlação de Pearson entre as notas dos temas · † = significativa (p < ${F.numero(lim.significancia, 2)})`,
      ),
    );
    const thead = criar('thead');
    const tr = criar('tr');
    const canto = criar('th', null, 'Tema');
    canto.scope = 'col';
    tr.appendChild(canto);
    ctx.ordemDimensoes.forEach((k) => {
      const th = criar('th');
      th.scope = 'col';
      th.appendChild(sigla(ctx.dimensoes[k]));
      tr.appendChild(th);
    });
    thead.appendChild(tr);
    tab.appendChild(thead);
    const tbody = criar('tbody');
    ctx.ordemDimensoes.forEach((a) => {
      const linha = criar('tr');
      const th = criar('th');
      th.scope = 'row';
      th.appendChild(sigla(ctx.dimensoes[a]));
      linha.appendChild(th);
      ctx.ordemDimensoes.forEach((b) => {
        const c = ctx.correlacoes[a][b];
        let td;
        if (a === b) {
          td = criar('td', 'diagonal', '1');
        } else if (!c) {
          td = criar('td', 'nula', F.AUSENTE);
          td.title = 'Respostas insuficientes';
        } else {
          const sig = c.p != null && c.p < lim.significancia;
          td = criar('td', classeCorrelacao(c.r), F.correlacao(c.r) + (sig ? '†' : ''));
          td.title = `r = ${F.correlacao(c.r)} · n = ${c.n} · valor-p ${F.valorP(c.p)}`;
        }
        linha.appendChild(td);
      });
      tbody.appendChild(linha);
    });
    tab.appendChild(tbody);
    montarRolagem(alvo, tab, 'Matriz de correlações');
    tabelaCorrelacoesPares(ctx, lim);
  }

  /** Sigla do tema como abreviatura, com o nome por extenso (eMAG 3.1, recomendação 3.12). */
  function sigla(dimensao) {
    const abreviatura = criar('abbr', null, dimensao.sigla);
    abreviatura.title = dimensao.nome;
    return abreviatura;
  }

  const LEITURA_CORRELACAO = {
    forte: 'Forte',
    moderada: 'Moderada',
    fraca: 'Fraca',
    nula: 'Desprezível',
    negativa: 'Negativa',
  };

  /**
   * A mesma matriz, par a par: r, número de respostas e valor-p de cada par de temas, para
   * quem não usa o mouse (antes, n e valor-p só apareciam sobre a célula).
   */
  function tabelaCorrelacoesPares(ctx, lim) {
    const linhas = [];
    ctx.ordemDimensoes.forEach((a, i) => {
      ctx.ordemDimensoes.slice(i + 1).forEach((b) => {
        const c = ctx.correlacoes[a][b];
        const par = `${ctx.dimensoes[a].nome} × ${ctx.dimensoes[b].nome}`;
        if (!c) {
          linhas.push([par, null, null, null, 'Respostas insuficientes']);
          return;
        }
        const sig = c.p != null && c.p < lim.significancia;
        const leitura = `${LEITURA_CORRELACAO[classeCorrelacao(c.r)]}, ${sig ? 'significativa' : 'não significativa'}`;
        linhas.push([par, F.correlacao(c.r), F.inteiro(c.n), F.valorP(c.p), leitura]);
      });
    });
    tabela('t-correlacoes-pares', {
      legenda: `Correlação de Pearson entre os temas, par a par · significativa: p < ${F.numero(lim.significancia, 2)}`,
      cabecalho: ['Par de temas', 'r', 'Respostas', 'Valor‑p', 'Leitura'],
      linhas,
      numericas: [1, 2, 3],
      cabecalhoLinha: true,
    });
  }

  function destaquesCorrelacao(ctx, lim) {
    const alvo = $('destaques-correlacao');
    alvo.textContent = '';
    function sig(p) {
      return p != null && p < lim.significancia ? 'estatisticamente significativa' : 'ainda não significativa';
    }
    if (ctx.maisLigada) {
      const x = ctx.maisLigada;
      alvo.appendChild(
        mensagem('informacao', 'i-info', `${x.nome} × Identidade: r = ${F.correlacao(x.r)}`, [
          `É a prática de gestão de pessoas que mais anda junto com a identidade organizacional neste recorte (${sig(x.p)}, n = ${F.inteiro(x.n)}).`,
        ]),
      );
    }
    if (ctx.parPraticasMaisForte) {
      const par = ctx.parPraticasMaisForte;
      alvo.appendChild(
        mensagem(
          'informacao',
          'i-info',
          `${ctx.dimensoes[par.a].nome} × ${ctx.dimensoes[par.b].nome}: r = ${F.correlacao(par.r)}`,
          [
            `São as duas práticas mais conectadas entre si (${sig(par.p)}, n = ${F.inteiro(par.n)}). Ações em uma tendem a repercutir na outra.`,
          ],
        ),
      );
    }
    if (ctx.menosLigada && ctx.maisLigada && ctx.menosLigada.codigo !== ctx.maisLigada.codigo) {
      const y = ctx.menosLigada;
      alvo.appendChild(
        mensagem('informacao', 'i-info', `${y.nome} × Identidade: r = ${F.correlacao(y.r)}`, [
          `É a prática com a ligação mais fraca com a identidade organizacional (${sig(y.p)}, n = ${F.inteiro(y.n)}).`,
        ]),
      );
    }
    if (!alvo.childNodes.length)
      alvo.appendChild(
        criar('p', 'painel-nota-explicativa', 'Ainda não há respostas suficientes para calcular as correlações.'),
      );
  }

  function tabelaForest(ctx) {
    tabela('t-forest', {
      legenda: 'Correlação de cada prática com a Identidade Organizacional (IC 95 % pela transformação z de Fisher)',
      cabecalho: ['Prática', 'r', 'IC inferior', 'IC superior', 'n', 'Valor‑p'],
      linhas: ctx.comIdentidade.map((x) => [
        x.curto,
        F.correlacao(x.r),
        x.ic ? F.correlacao(x.ic.inferior) : F.AUSENTE,
        x.ic ? F.correlacao(x.ic.superior) : F.AUSENTE,
        F.inteiro(x.n),
        F.valorP(x.p),
      ]),
      numericas: [1, 2, 3, 4, 5],
      cabecalhoLinha: true,
    });
  }

  function tabelaPrioridade(ctx) {
    tabela('t-prioridade', {
      legenda: 'Matriz de prioridade',
      cabecalho: ['Prática', 'Nota', 'Correlação (r)', 'n', 'Quadrante'],
      linhas: ctx.comIdentidade.map((x) => [
        x.curto,
        F.nota(x.media),
        F.correlacao(x.r),
        F.inteiro(x.n),
        NOMES_QUADRANTE[x.quadrante] || F.AUSENTE,
      ]),
      numericas: [1, 2, 3],
      cabecalhoLinha: true,
    });
  }

  function tabelaPlano(ctx) {
    tabela('t-plano', {
      legenda: 'Recomendações de gestão e indicadores do recorte atual',
      cabecalho: ['Tema', 'Prioridade', 'Início (mês)', 'Fim (mês)', 'Recomendação', 'Indicadores do recorte'],
      linhas: ctx.plano.map((t) => [
        t.rotulo,
        t.prioridade,
        String(t.inicio),
        String(t.fim),
        t.acao,
        t.indicadores
          .map((i) => `${i.nome}: ${i.percentual ? F.percentual(i.valor, 1) : F.nota(i.valor)}`)
          .join(' · ') || F.AUSENTE,
      ]),
      numericas: [2, 3],
      cabecalhoLinha: true,
    });
  }

  /**
   * Leitura do α de Cronbach: excelente a partir de 0,90, aceitável a partir do mínimo de
   * config.js e "amostra pequena" quando o α não é exibido (menos respostas completas que o
   * mínimo individual).
   */
  function leituraAlfa(alfa, minimo) {
    if (!alfa) return 'amostra pequena';
    if (alfa.alfa >= 0.9) return 'excelente';
    return alfa.alfa >= minimo ? 'aceitável' : 'abaixo do mínimo';
  }

  function linhaAlfa(d, minimo) {
    const a = d.alfaBruto;
    return [
      d.curto,
      a ? String(a.k) : F.AUSENTE,
      d.alfa ? F.numero(d.alfa.alfa, 2) : F.AUSENTE,
      a ? F.inteiro(a.n) : F.AUSENTE,
      leituraAlfa(d.alfa, minimo),
    ];
  }

  function tabelaAlfa(ctx, cfg) {
    tabela('t-alfa', {
      legenda:
        'Confiabilidade (α de Cronbach) no recorte atual. Respostas: pessoas que responderam todas as perguntas do tema.',
      cabecalho: ['Tema', 'Itens', 'α', 'Respostas', 'Leitura'],
      linhas: ctx.ordemDimensoes.map((k) => linhaAlfa(ctx.dimensoes[k], cfg.limiares.alfaMinimo)),
      numericas: [1, 2, 3],
      cabecalhoLinha: true,
    });
  }

  /* ---------- Leituras do momento (texto gerado dos dados) --------------- */

  function leituraResumo(ctx, extra) {
    const m = ctx.melhorDimensao;
    const p = ctx.piorDimensao;
    const it = ctx.piorItem;
    if (!m || !p) {
      $('leitura-resumo').textContent = '';
      return;
    }
    const nomes = { meta: 'meta atingida', atencao: 'atenção', critico: 'crítico' };
    let t = `Com ${F.plural(ctx.n, 'resposta', 'respostas')} no recorte, o tema com maior nota é ${m.nome} (${F.nota(m.media)}, ${nomes[m.situacao]}) e o de menor nota é ${p.nome} (${F.nota(p.media)}, ${nomes[p.situacao]}).`;
    if (it) t += ` A pergunta de menor nota é “${it.rotulo}” (${F.nota(it.media)}).`;
    if (!extra.amostraTotal.minimoAtingido)
      t += ' Como a coleta ainda não alcançou o mínimo de respostas, leia como tendência.';
    $('leitura-resumo').textContent = t;
  }

  function leituraNotas(ctx) {
    const c = { meta: 0, atencao: 0, critico: 0 };
    ctx.ordemDimensoes.forEach((k) => {
      const s = ctx.dimensoes[k].situacao;
      if (s) c[s] += 1;
    });
    $('leitura-notas').textContent =
      `Neste recorte: ${F.plural(c.meta, 'tema atinge', 'temas atingem')} a meta, ${F.plural(c.atencao, 'tema está', 'temas estão')} em atenção e ${F.plural(c.critico, 'tema está', 'temas estão')} em situação crítica.`;
  }

  function leituraConcordancia(ctx) {
    let maior = null;
    ctx.ordemDimensoes.forEach((k) => {
      const d = ctx.dimensoes[k];
      if (d.concordancia && (!maior || d.concordancia.discordam > maior.concordancia.discordam)) maior = d;
    });
    $('leitura-concordancia').textContent = maior
      ? `O tema com a maior parcela de discordância é ${maior.nome}: ${F.percentual(maior.concordancia.discordam, 0)} das respostas discordam e ${F.percentual(maior.concordancia.concordam, 0)} concordam.`
      : '';
  }

  function leituraFunil(f) {
    const el = $('leitura-funil');
    if (!f || !f.linhas) {
      el.textContent = '';
      return;
    }
    let t = '';
    const descartadas = f.linhas - f.consentimento;
    if (descartadas > 0)
      t += `${F.plural(descartadas, 'linha sem consentimento foi descartada', 'linhas sem consentimento foram descartadas')}. `;
    const perda = f.praticasCompletas - f.identidadeCompleta;
    if (perda > 0) {
      t += `De ${F.plural(f.praticasCompletas, 'pessoa', 'pessoas')} que responderam todas as perguntas de gestão de pessoas, ${F.inteiro(perda)} deixaram alguma pergunta de identidade em branco — por isso a Identidade Organizacional pode usar menos respostas.`;
    } else if (f.praticasCompletas > 0) {
      t += `Todas as ${F.inteiro(f.praticasCompletas)} pessoas que completaram as perguntas de gestão de pessoas também completaram as de identidade.`;
    }
    el.textContent = t;
  }

  function leituraVenn(ctx) {
    const s = ctx.sobreposicao;
    const el = $('leitura-venn');
    const titulo = $('titulo-venn');
    if (!s || !s.contagens.total) {
      el.textContent = '';
      titulo.textContent = 'Quem está em situação crítica em mais de um tema?';
      return;
    }
    const A = ctx.dimensoes[s.a];
    const B = ctx.dimensoes[s.b];
    const k = s.contagens;
    titulo.textContent = `Situação crítica em ${A.curto} e em ${B.curto}`;
    el.textContent = `De ${F.plural(k.total, 'pessoa', 'pessoas')} com as duas notas: ${F.inteiro(k.ambos)} em situação crítica nos dois temas, ${F.inteiro(k.a)} só em ${A.curto}, ${F.inteiro(k.b)} só em ${B.curto} e ${F.inteiro(k.nenhum)} em nenhum dos dois.`;
  }

  function textoEtapas(ctx) {
    const el = $('texto-t2');
    const nomes = ctx.prioritarias.map((x) => x.curto.toLowerCase());
    el.textContent = nomes.length
      ? `Repita a coleta e compare as notas das práticas prioritárias do recorte atual (${nomes.join(', ')}) com as da primeira onda.`
      : 'Repita a coleta e compare os indicadores com os da primeira onda.';
  }

  /**
   * Parágrafo montado com textos e elementos (negrito, termos em inglês).
   * @param {Array<string|HTMLElement>} partes
   * @returns {HTMLElement}
   */
  function paragrafo(partes) {
    const p = criar('p');
    partes.forEach((x) => {
      p.appendChild(typeof x === 'string' ? document.createTextNode(x) : x);
    });
    return p;
  }

  /** Termo em inglês, em itálico e marcado para o leitor de tela. */
  function emIngles(texto) {
    const i = criar('i', null, texto);
    i.lang = 'en';
    return i;
  }

  /** Nome das convenções de tamanho de efeito de Cohen (1992). */
  const NOMES_EFEITO = { pequeno: 'pequeno', medio: 'médio', grande: 'grande' };

  /**
   * Tamanho de efeito da meta, situado nas convenções de Cohen (1992).
   * @param {number} f2
   * @param {{relacao: string, referencia: string, valor: number}} c - Est.compararEfeitoF2
   * @returns {string}
   */
  function textoEfeito(f2, c) {
    const efeito = `tamanho de efeito f² = ${F.numero(f2, 2)}`;
    if (!c) return efeito;
    const nome = `efeito ${NOMES_EFEITO[c.referencia]} de Cohen (1992)`;
    if (c.relacao === 'igual') return `${efeito}, igual ao ${nome}`;
    return `${efeito}, ${c.relacao} do ${nome}, de ${F.numero(c.valor, 2)}`;
  }

  /**
   * Texto do Método sobre a amostra: população-alvo, meta de respostas pela análise de poder
   * (todos os números calculados com os parâmetros de config.js) e situação atual da coleta.
   * @param {object} cfg - Configuração
   * @param {number} nTotal - Respostas válidas
   * @param {object} a - PainelAnalise.planoAmostral
   */
  function textoAmostra(cfg, nTotal, a) {
    const alvo = $('texto-amostra');
    alvo.textContent = '';
    const pop = cfg.populacao;
    alvo.appendChild(
      criar(
        'p',
        null,
        `População de referência: N = ${F.inteiro(pop.N)} ${pop.descricao} d${cfg.instituicao.artigo} ${cfg.instituicao.sigla}; fonte: ${pop.fonte}. ${pop.observacao || ''}`,
      ),
    );
    if (!a.nMinimo) {
      alvo.appendChild(
        criar(
          'p',
          null,
          'A meta de respostas não pôde ser calculada: confira os parâmetros da análise de poder (amostra) em config.js.',
        ),
      );
      return;
    }
    const preditores = a.preditoresSaoAsPraticas
      ? [
          `${F.inteiro(a.preditores)} variáveis preditoras (os temas de gestão de pessoas da `,
          emIngles('public'),
          ' HRMPS)',
        ]
      : [F.plural(a.preditores, 'variável preditora', 'variáveis preditoras')];
    alvo.appendChild(
      paragrafo(
        [
          'A meta de respostas vem de uma análise de poder estatístico (Cohen, 1988, 1992), com o teste F global da regressão linear múltipla e a distribuição F não central (Faul et al., 2007, 2009); por isso, não depende do tamanho da população. O cálculo considera ',
        ].concat(preditores, [
          `, nível de significância α = ${F.numero(a.alfa, 2)}, poder de ${F.percentual(a.poderPretendido * 100)} e ${textoEfeito(a.tamanhoEfeito, a.efeitoCohen)}. Com esses parâmetros, são necessárias pelo menos `,
          criar('strong', null, `${F.inteiro(a.nMinimo)} respostas`),
          ` (poder obtido de ${F.percentual(a.poderNoMinimo * 100, 2)}); a meta operacional é de `,
          criar('strong', null, `${F.inteiro(a.nMeta)} questionários válidos`),
          '. Até que o mínimo seja atingido, os resultados mostram tendências, não conclusões definitivas.',
        ]),
      ),
    );
    alvo.appendChild(
      criar(
        'p',
        null,
        'A suficiência da amostra para a modelagem de equações estruturais depende também da complexidade do modelo, das propriedades psicométricas dos instrumentos e da magnitude dos parâmetros estruturais (Wolf et al., 2013).',
      ),
    );
    const poderAtual =
      a.poderAtual == null
        ? ''
        : ` Com esse número, o poder do teste para o efeito planejado é de ${F.percentual(a.poderAtual * 100)}.`;
    alvo.appendChild(
      criar(
        'p',
        null,
        `Situação atual: ${F.plural(nTotal, 'resposta válida', 'respostas válidas')} (${F.percentual(a.progresso * 100)} da meta de ${F.inteiro(a.nMeta)}).${poderAtual}`,
      ),
    );
  }

  window.PainelInterface = {
    preencherTextos,
    definirStatus,
    disponibilizarPausa,
    limparMensagens,
    mostrarNaoConfigurada,
    mostrarDemonstracao,
    mostrarErro,
    mostrarAvisos,
    atualizarOpcoesFiltros,
    lerFiltros,
    limparFiltros,
    iniciar,
    mostrarCarregamento,
    renderizar,
  };
})();
