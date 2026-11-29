/**
 * Componentes de interface do painel, no modelo de classes do gov.br DS ("Codificação
 * JavaScript" e "Construção de Componentes"): cada componente é uma classe com
 * constructor(name, component) e _setBehavior(); os comportamentos são ligados por
 * atributos data-* e as ações ficam só em <button> e <a>.
 *
 * Os componentes não leem nem calculam dados: avisam o painel por eventos
 * (painel:filtrar) e recebem dele o que devem mostrar.
 */
(() => {
  'use strict';

  /** Estados do indicador de status, aplicados como variação por classe. */
  const ESTADOS_STATUS = ['carregando', 'ao-vivo', 'demonstracao', 'nao-configurada', 'erro'];

  /**
   * Indicador de status da conexão com a planilha (gov.br DS, Header, elemento 4).
   * O texto fica em role="status", lido pelo leitor de tela quando muda.
   */
  class PainelStatus {
    /**
     * @param {string} name - Nome do componente
     * @param {HTMLElement} component - Elemento raiz (.painel-status)
     */
    constructor(name, component) {
      this.name = name;
      this.component = component;
      this.texto = component.querySelector('.painel-status-texto');
    }

    /**
     * Troca o estado (classe) e o texto do indicador.
     * @param {string} estado - carregando, ao-vivo, demonstracao, nao-configurada ou erro
     * @param {string} texto - Texto exibido e anunciado
     */
    definir(estado, texto) {
      ESTADOS_STATUS.forEach((e) => {
        this.component.classList.remove(e);
      });
      this.component.classList.add(estado);
      if (this.texto) this.texto.textContent = texto;
    }
  }

  /**
   * Menu de seções: marca com aria-current a seção visível na tela, mantém o link ativo
   * à vista quando a lista rola na horizontal (celular) e recebe a classe "fixo" enquanto
   * está preso ao topo, por cima do conteúdo (gov.br DS 3.7.0, Elevação: a navegação
   * presa ao topo sobe de camada só enquanto cobre o conteúdo).
   */
  class PainelMenuSecoes {
    /**
     * @param {string} name - Nome do componente
     * @param {HTMLElement} component - Elemento raiz (.painel-menu-secoes)
     */
    constructor(name, component) {
      this.name = name;
      this.component = component;
      this.lista = component.querySelector('.painel-menu-secoes-lista');
      this.links = new Map();
      for (const link of component.querySelectorAll('.painel-menu-secoes-lista a[href^="#"]')) {
        this.links.set(link.getAttribute('href').slice(1), link);
      }
      this._setBehavior();
    }

    /**
     * Observa as seções ligadas ao menu e a posição do próprio menu (sem IntersectionObserver,
     * o menu só não destaca a seção nem muda de elevação).
     */
    _setBehavior() {
      if (!('IntersectionObserver' in window)) return;
      const observador = new IntersectionObserver(
        (entradas) => {
          this._marcarVisivel(entradas);
        },
        { rootMargin: '-20% 0px -70% 0px' },
      );
      for (const id of this.links.keys()) {
        const secao = document.getElementById(id);
        if (secao) observador.observe(secao);
      }
      this._observarFixacao();
    }

    /**
     * Uma marca sem altura, logo antes do menu, sai da tela pelo topo quando o menu fica
     * preso: nesse momento ele recebe a classe "fixo" (e a sombra correspondente).
     */
    _observarFixacao() {
      const marca = document.createElement('div');
      marca.className = 'painel-menu-secoes-marca';
      marca.setAttribute('aria-hidden', 'true');
      this.component.before(marca);
      const observador = new IntersectionObserver((entradas) => {
        entradas.forEach((entrada) => {
          this.component.classList.toggle('fixo', !entrada.isIntersecting && entrada.boundingClientRect.top < 0);
        });
      });
      observador.observe(marca);
    }

    /**
     * @param {IntersectionObserverEntry[]} entradas
     */
    _marcarVisivel(entradas) {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        const link = this.links.get(entrada.target.id);
        if (!link) return;
        this.links.forEach((l) => {
          l.removeAttribute('aria-current');
        });
        link.setAttribute('aria-current', 'true');
        this._mostrarLink(link);
      });
    }

    /**
     * Rola a lista para centralizar o link ativo, se ela estiver rolando na horizontal.
     * @param {HTMLAnchorElement} link
     */
    _mostrarLink(link) {
      const lista = this.lista;
      if (lista && lista.scrollWidth > lista.clientWidth) {
        lista.scrollTo({ left: link.offsetLeft - lista.clientWidth / 2 + link.offsetWidth / 2, behavior: 'auto' });
      }
    }
  }

  /**
   * Pausa e retomada da atualização automática (WCAG 2.2.2; gov.br DS 3.7.0, Movimento:
   * conteúdo que se atualiza sozinho precisa de controle de pausa). O botão só aparece
   * quando há atualização automática (leitura ao vivo); o rótulo e o ícone mudam com o
   * estado, e o painel é avisado pelo evento painel:atualizacao-automatica.
   */
  class PainelAtualizacaoAutomatica {
    /**
     * @param {string} name - Nome do componente
     * @param {HTMLButtonElement} component - Botão com data-acao="pausar-atualizacao"
     */
    constructor(name, component) {
      this.name = name;
      this.component = component;
      this.rotulo = component.querySelector('[data-rotulo]');
      this.icone = component.querySelector('use');
      this.pausada = false;
      this._setBehavior();
    }

    _setBehavior() {
      this.component.addEventListener('click', () => {
        this.definir(!this.pausada);
        document.dispatchEvent(new CustomEvent('painel:atualizacao-automatica', { detail: { pausada: this.pausada } }));
      });
    }

    /**
     * Mostra o botão quando o painel se atualiza sozinho e o esconde nos demais modos.
     * @param {boolean} disponivel
     */
    disponibilizar(disponivel) {
      this.component.hidden = !disponivel;
    }

    /**
     * Troca o estado, o rótulo e o ícone (o rótulo diz a ação que o botão fará).
     * @param {boolean} pausada
     */
    definir(pausada) {
      this.pausada = pausada;
      if (this.rotulo) {
        this.rotulo.textContent = pausada ? 'Retomar atualização automática' : 'Pausar atualização automática';
        this.rotulo.setAttribute('data-rotulo', pausada ? 'retomar' : 'pausar');
      }
      if (this.icone) this.icone.setAttribute('href', pausada ? '#i-retomar' : '#i-pausar');
    }
  }

  /**
   * Filtros de recorte (PMDF Design System, Filtros). Cada campo é um <select> com
   * data-filtro="<campo>"; o botão com data-acao="limpar-filtros" volta tudo a "Todos".
   * A cada mudança o componente dispara o evento painel:filtrar no documento.
   */
  class PainelFiltros {
    /**
     * @param {string} name - Nome do componente
     * @param {HTMLElement} component - Elemento raiz (.painel-filtros)
     */
    constructor(name, component) {
      this.name = name;
      this.component = component;
      this.campos = Array.from(component.querySelectorAll('[data-filtro]'));
      this._setBehavior();
    }

    _setBehavior() {
      this.campos.forEach((campo) => {
        campo.addEventListener('change', () => {
          this._avisar();
        });
      });
      for (const botao of this.component.querySelectorAll('[data-acao="limpar-filtros"]')) {
        botao.addEventListener('click', () => {
          this.limpar();
          this._avisar();
        });
      }
    }

    _avisar() {
      document.dispatchEvent(new CustomEvent('painel:filtrar', { detail: this.ler() }));
    }

    /**
     * Valores escolhidos em cada campo ('' = todos).
     * @returns {Object<string, string>}
     */
    ler() {
      const filtros = {};
      this.campos.forEach((campo) => {
        filtros[campo.getAttribute('data-filtro')] = campo.value;
      });
      return filtros;
    }

    /** Volta todos os campos para "Todos". */
    limpar() {
      this.campos.forEach((campo) => {
        campo.value = '';
      });
    }

    /**
     * Substitui as opções de um campo (a primeira, "Todos", fica), mantendo a escolha atual
     * quando ela ainda existe.
     * @param {string} nome - Valor do atributo data-filtro
     * @param {Array.<{valor: string, rotulo: string}>} opcoes
     */
    definirOpcoes(nome, opcoes) {
      const campo = this.campos.find((c) => c.getAttribute('data-filtro') === nome);
      if (!campo) return;
      const atual = campo.value;
      while (campo.options.length > 1) campo.remove(1);
      opcoes.forEach((o) => {
        const opcao = document.createElement('option');
        opcao.value = o.valor;
        opcao.textContent = o.rotulo;
        campo.appendChild(opcao);
      });
      campo.value = opcoes.some((o) => o.valor === atual) ? atual : '';
    }
  }

  /**
   * Botão de preferência da barra de acessibilidade (eMAG 3.1, seção 4.3): alto contraste ou
   * sem animações, conforme data-preferencia. É um botão de alternância (aria-pressed), com
   * rótulo fixo (WAI-ARIA APG, Button: o rótulo não muda com o estado). Quem guarda e aplica
   * a escolha é assets/js/preferencias.js; sem ele, o botão continua escondido.
   */
  class PainelPreferencia {
    /**
     * @param {string} name - Nome do componente
     * @param {HTMLButtonElement} component - Botão com data-preferencia
     */
    constructor(name, component) {
      this.name = name;
      this.component = component;
      this.preferencia = component.getAttribute('data-preferencia');
      this._setBehavior();
    }

    _setBehavior() {
      const preferencias = window.PainelPreferencias;
      if (!preferencias || !preferencias.existe(this.preferencia)) return;
      this.sincronizar();
      const item = this.component.closest('li');
      if (item) item.hidden = false;
      this.component.hidden = false;
      this.component.addEventListener('click', () => {
        preferencias.alternar(this.preferencia);
      });
      document.addEventListener('painel:preferencias', () => {
        this.sincronizar();
      });
    }

    /** Mostra no botão se a preferência está ligada. */
    sincronizar() {
      this.component.setAttribute('aria-pressed', String(window.PainelPreferencias.ligada(this.preferencia)));
    }
  }

  /**
   * Rolagem interna com aviso de conteúdo escondido (gov.br DS 3.7.0, Content Overflow,
   * "Rolagem Interna": a borda que esconde conteúdo sobe um nível e mostra a sombra). O
   * componente é a moldura (.painel-rolagem), que não rola; a área que rola é o filho com
   * data-rolagem-area, que pode ser trocado (as tabelas são redesenhadas a cada leitura).
   * A moldura recebe rola-inicio e rola-fim enquanto há conteúdo escondido de cada lado.
   */
  class PainelRolagem {
    /**
     * @param {string} name - Nome do componente
     * @param {HTMLElement} component - Moldura (.painel-rolagem)
     */
    constructor(name, component) {
      this.name = name;
      this.component = component;
      this._setBehavior();
    }

    _setBehavior() {
      const atualizar = () => {
        this.atualizar();
      };
      // O evento scroll não borbulha, mas passa pela moldura na fase de captura: vale para a
      // área atual e para as que vierem depois
      this.component.addEventListener('scroll', atualizar, { capture: true, passive: true });
      // A moldura muda de tamanho com a janela e quando o bloco recolhido que a contém abre
      if ('ResizeObserver' in window) new ResizeObserver(atualizar).observe(this.component);
      else window.addEventListener('resize', atualizar, { passive: true });
      this.atualizar();
    }

    /** Recalcula as sombras (chame depois de trocar o conteúdo da área). */
    atualizar() {
      const area = this.component.querySelector('[data-rolagem-area]');
      const excesso = area ? area.scrollWidth - area.clientWidth : 0;
      const posicao = area ? Math.abs(area.scrollLeft) : 0;
      this.component.classList.toggle('rola-inicio', excesso > 1 && posicao > 1);
      this.component.classList.toggle('rola-fim', excesso > 1 && excesso - posicao > 1);
    }
  }

  /**
   * Dica de botão só com ícone (gov.br DS v4, Tooltip; template Dashboard do gov.br DS 3.7.0,
   * "uso de tooltip"). O texto vem de data-dica e aparece no hover e no foco pelo teclado; o
   * nome acessível continua no aria-label. Esc esconde a dica sem tirar o foco (WCAG 1.4.13:
   * dispensável); o ponteiro pode passar sobre ela (o balão faz parte do botão).
   */
  class PainelDica {
    /**
     * @param {string} name - Nome do componente
     * @param {HTMLElement} component - Botão ou link com data-dica
     */
    constructor(name, component) {
      this.name = name;
      this.component = component;
      this._setBehavior();
    }

    _setBehavior() {
      this.component.addEventListener('keydown', (evento) => {
        if (evento.key === 'Escape') this.component.classList.add('dica-oculta');
      });
      const mostrar = () => {
        this.component.classList.remove('dica-oculta');
      };
      this.component.addEventListener('blur', mostrar);
      this.component.addEventListener('mouseleave', mostrar);
    }
  }

  /** Molduras de rolagem já ligadas a um componente (as tabelas são redesenhadas). */
  const rolagens = new WeakMap();

  /**
   * Liga (uma vez) o componente de rolagem a uma moldura e recalcula as sombras.
   * @param {HTMLElement} moldura - Elemento com a classe painel-rolagem
   * @returns {PainelRolagem}
   */
  function ligarRolagem(moldura) {
    let rolagem = rolagens.get(moldura);
    if (rolagem) rolagem.atualizar();
    else {
      rolagem = new PainelRolagem('painel-rolagem', moldura);
      rolagens.set(moldura, rolagem);
    }
    return rolagem;
  }

  /**
   * Procura os componentes na página e cria uma instância para cada um (gov.br DS,
   * "Instanciação"), guardando as referências.
   * @returns {{status: PainelStatus[], menuSecoes: PainelMenuSecoes[], filtros: PainelFiltros[],
   *   atualizacao: PainelAtualizacaoAutomatica[], preferencias: PainelPreferencia[],
   *   rolagens: PainelRolagem[], dicas: PainelDica[]}}
   */
  function iniciar() {
    const statusList = [];
    for (const painelStatus of window.document.querySelectorAll('.painel-status')) {
      statusList.push(new PainelStatus('painel-status', painelStatus));
    }
    const menuSecoesList = [];
    for (const painelMenuSecoes of window.document.querySelectorAll('.painel-menu-secoes')) {
      menuSecoesList.push(new PainelMenuSecoes('painel-menu-secoes', painelMenuSecoes));
    }
    const filtrosList = [];
    for (const painelFiltros of window.document.querySelectorAll('.painel-filtros')) {
      filtrosList.push(new PainelFiltros('painel-filtros', painelFiltros));
    }
    const atualizacaoList = [];
    for (const botao of window.document.querySelectorAll('[data-acao="pausar-atualizacao"]')) {
      atualizacaoList.push(new PainelAtualizacaoAutomatica('painel-atualizacao-automatica', botao));
    }
    const preferenciasList = [];
    for (const botao of window.document.querySelectorAll('[data-preferencia]')) {
      preferenciasList.push(new PainelPreferencia('painel-preferencia', botao));
    }
    const rolagensList = [];
    for (const moldura of window.document.querySelectorAll('.painel-rolagem')) {
      rolagensList.push(ligarRolagem(moldura));
    }
    const dicasList = [];
    for (const elemento of window.document.querySelectorAll('[data-dica]')) {
      dicasList.push(new PainelDica('painel-dica', elemento));
    }
    return {
      status: statusList,
      menuSecoes: menuSecoesList,
      filtros: filtrosList,
      atualizacao: atualizacaoList,
      preferencias: preferenciasList,
      rolagens: rolagensList,
      dicas: dicasList,
    };
  }

  window.PainelComponentes = {
    PainelStatus,
    PainelMenuSecoes,
    PainelFiltros,
    PainelAtualizacaoAutomatica,
    PainelPreferencia,
    PainelRolagem,
    PainelDica,
    ligarRolagem,
    iniciar,
  };
})();
