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
   * Menu de seções: marca com aria-current a seção visível na tela e mantém o link ativo
   * à vista quando a lista rola na horizontal (celular).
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

    /** Observa as seções ligadas ao menu (sem IntersectionObserver, o menu só não destaca). */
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
   * Procura os componentes na página e cria uma instância para cada um (gov.br DS,
   * "Instanciação"), guardando as referências.
   * @returns {{status: PainelStatus[], menuSecoes: PainelMenuSecoes[], filtros: PainelFiltros[]}}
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
    return { status: statusList, menuSecoes: menuSecoesList, filtros: filtrosList };
  }

  window.PainelComponentes = { PainelStatus, PainelMenuSecoes, PainelFiltros, iniciar };
})();
