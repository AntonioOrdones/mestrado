/**
 * Tradutor de Libras do Governo Federal (VLibras Widget) em todas as páginas.
 *
 * A versão 7 monta o botão automaticamente, inclusive quando o script chega depois
 * de DOMContentLoaded. Usamos o endereço oficial, que pode redirecionar os recursos
 * ao CDN do projeto; não criamos a estrutura antiga nem repetimos o evento load.
 * Sem acesso ao serviço, a página segue funcionando e o recurso pode ser recarregado.
 * Ver docs/adr/0015-widget-vlibras.md.
 */
(() => {
  'use strict';

  const ENDERECO = 'https://vlibras.gov.br/app/vlibras-plugin.js';

  function carregar() {
    if (window.VLibrasWidget || document.querySelector(`script[src="${ENDERECO}"]`)) return;
    const script = document.createElement('script');
    script.src = ENDERECO;
    script.async = true;
    script.addEventListener('error', () => script.remove(), { once: true });
    document.body.appendChild(script);
  }

  window.PainelLibras = { carregar };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', carregar, { once: true });
  else carregar();
})();
