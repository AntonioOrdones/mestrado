/**
 * Preferências de acessibilidade da página, escolhidas na barra de acessibilidade (eMAG 3.1,
 * seção 4.3): alto contraste (eMAG, seção 4.2, "primeira folha de contraste") e sem
 * animações (gov.br DS 3.7.0, Movimento; WCAG 2.3.3). Carregado no <head>, depois dos
 * estilos, para a página já abrir no modo escolhido, sem piscar no tema claro.
 *
 * A escolha fica no endereço da página (?contraste=alto, ?movimento=reduzido) e acompanha
 * os links para as outras páginas do painel. Nada é gravado no navegador: sem cookies, sem
 * localStorage (docs/privacidade-e-etica.md). Quem quiser manter o modo guarda o endereço
 * nos favoritos.
 *
 * Cada mudança dispara o evento painel:preferencias no documento; os gráficos, desenhados
 * em canvas, releem as cores dos tokens e se redesenham (assets/js/app.js).
 */
(() => {
  'use strict';

  const raiz = document.documentElement;

  /** Preferências: parâmetro e valor no endereço, atributo e valor no elemento raiz. */
  const PREFERENCIAS = {
    contraste: { parametro: 'contraste', valor: 'alto', atributo: 'data-alto-contraste', valorAtributo: '' },
    movimento: { parametro: 'movimento', valor: 'reduzido', atributo: 'data-movimento', valorAtributo: 'reduzido' },
  };
  const NOMES = Object.keys(PREFERENCIAS);

  /** Movimento reduzido pedido pelo sistema operacional (vale mesmo sem a escolha na barra). */
  const movimentoDoSistema = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  // Sintaxe até ES2017 (docs/boas-praticas.md): sem encadeamento opcional

  /**
   * @param {string} nome - contraste ou movimento
   * @returns {boolean} Se a preferência existe
   */
  function existe(nome) {
    return NOMES.includes(nome);
  }

  /**
   * @param {string} nome - contraste ou movimento
   * @returns {boolean} Se a preferência está ligada na página
   */
  function ligada(nome) {
    return existe(nome) && raiz.hasAttribute(PREFERENCIAS[nome].atributo);
  }

  /**
   * Movimento reduzido por qualquer das duas vias: a barra ou o sistema operacional.
   * @returns {boolean}
   */
  function movimentoReduzido() {
    return ligada('movimento') || Boolean(movimentoDoSistema && movimentoDoSistema.matches);
  }

  function aplicar(nome, ligar) {
    const p = PREFERENCIAS[nome];
    if (ligar) raiz.setAttribute(p.atributo, p.valorAtributo);
    else raiz.removeAttribute(p.atributo);
  }

  /** Aplica as preferências que vieram no endereço. */
  function lerDoEndereco() {
    let parametros = null;
    try {
      parametros = new URLSearchParams(window.location.search);
    } catch (_erro) {
      parametros = null;
    }
    for (const nome of NOMES) {
      const p = PREFERENCIAS[nome];
      aplicar(nome, Boolean(parametros) && parametros.get(p.parametro) === p.valor);
    }
  }

  /**
   * Põe ou tira as preferências de um endereço, mantendo os demais parâmetros e a âncora.
   * @param {URL} url - Endereço a ajustar (alterado no lugar)
   */
  function ajustarEndereco(url) {
    for (const nome of NOMES) {
      const p = PREFERENCIAS[nome];
      if (ligada(nome)) url.searchParams.set(p.parametro, p.valor);
      else url.searchParams.delete(p.parametro);
    }
  }

  /** Registra a escolha no endereço da página, sem recarregar nem criar entrada no histórico. */
  function gravarNoEndereco() {
    try {
      const url = new URL(window.location.href);
      ajustarEndereco(url);
      if (url.href !== window.location.href) window.history.replaceState(window.history.state, '', url.href);
    } catch (_erro) {
      // Navegador que bloqueia o histórico em arquivo local: a escolha vale até sair da página
    }
  }

  /**
   * Link para outra página do painel (mesma origem, página .html ou pasta), que deve levar
   * as preferências. Âncoras da própria página, documentos e endereços externos ficam como estão.
   * @param {HTMLAnchorElement} a
   * @returns {URL|null}
   */
  function enderecoInterno(a) {
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || /^(mailto|tel):/i.test(href)) return null;
    try {
      const url = new URL(a.href);
      const atual = new URL(window.location.href);
      const mesmaOrigem = url.protocol === atual.protocol && url.host === atual.host;
      const pagina = /(\.html|\/)$/.test(url.pathname);
      return mesmaOrigem && pagina ? url : null;
    } catch (_erro) {
      return null;
    }
  }

  /** Leva as preferências ligadas (ou a falta delas) aos links para as outras páginas. */
  function propagarNosLinks() {
    for (const a of document.querySelectorAll('a[href]')) {
      const url = enderecoInterno(a);
      if (!url) continue;
      ajustarEndereco(url);
      a.href = url.href;
    }
  }

  function avisar(nome) {
    document.dispatchEvent(new CustomEvent('painel:preferencias', { detail: { nome, ligada: ligada(nome) } }));
  }

  /**
   * Liga ou desliga uma preferência e avisa a página.
   * @param {string} nome - contraste ou movimento
   * @param {boolean} [ligar] - Estado desejado; sem ele, inverte o atual
   */
  function alternar(nome, ligar) {
    if (!existe(nome)) return;
    aplicar(nome, typeof ligar === 'boolean' ? ligar : !ligada(nome));
    gravarNoEndereco();
    propagarNosLinks();
    avisar(nome);
  }

  lerDoEndereco();

  // Quando o sistema muda a preferência de movimento com a página aberta, os gráficos se ajustam.
  if (movimentoDoSistema && movimentoDoSistema.addEventListener) {
    movimentoDoSistema.addEventListener('change', () => {
      avisar('movimento');
    });
  }

  // Os links só existem depois da leitura do HTML
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', propagarNosLinks);
  else propagarNosLinks();

  window.PainelPreferencias = { existe, ligada, alternar, movimentoReduzido, propagarNosLinks };
})();
