/**
 * Tradutor de Libras do Governo Federal (VLibras Widget, vlibras.gov.br) em todas as páginas.
 *
 * O código do widget vem do próprio serviço; este arquivo só monta a área que ele usa e o
 * inicia, sem script embutido na página (a política de segurança aceita scripts de arquivos e
 * de vlibras.gov.br). O botão do VLibras aparece na lateral direita da tela. Sem acesso ao
 * serviço (intranet sem internet, rede que bloqueia o domínio), nada aparece e o painel
 * continua funcionando. Decisão e efeitos sobre a privacidade: docs/adr/0015-widget-vlibras.md.
 */
(() => {
  'use strict';

  const RAIZ = 'https://vlibras.gov.br/app';

  /** Área do widget, com os atributos que o VLibras procura (vw, vw-access-button e vw-plugin-wrapper). */
  function montarArea() {
    const area = document.createElement('div');
    area.setAttribute('vw', '');
    area.className = 'enabled';
    const botao = document.createElement('div');
    botao.setAttribute('vw-access-button', '');
    botao.className = 'active';
    const janela = document.createElement('div');
    janela.setAttribute('vw-plugin-wrapper', '');
    const topo = document.createElement('div');
    topo.className = 'vw-plugin-top-wrapper';
    janela.appendChild(topo);
    area.appendChild(botao);
    area.appendChild(janela);
    document.body.appendChild(area);
    return area;
  }

  function carregar() {
    if (document.querySelector('[vw]')) return;
    const area = montarArea();
    const script = document.createElement('script');
    script.src = `${RAIZ}/vlibras-plugin.js`;
    script.async = true;
    // O widget se monta no evento "load" da janela. O script entra antes desse evento (e o
    // atrasa até chegar); se chegar depois, o evento é repetido para o widget se montar
    script.addEventListener('load', () => {
      if (!window.VLibras || typeof window.VLibras.Widget !== 'function') return;
      const jaCarregada = document.readyState === 'complete';
      window.PainelLibras.widget = new window.VLibras.Widget(RAIZ);
      if (jaCarregada) window.dispatchEvent(new Event('load'));
    });
    script.addEventListener('error', () => {
      area.remove();
      script.remove();
    });
    document.body.appendChild(script);
  }

  window.PainelLibras = { carregar, widget: null };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', carregar);
  else carregar();
})();
