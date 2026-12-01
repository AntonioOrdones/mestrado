/**
 * Partes comuns a todas as páginas do painel (o painel e as páginas auxiliares: documentação,
 * acessibilidade e erro): os textos institucionais que vêm de config.js (barra institucional,
 * rodapé, versão e links do repositório) e, nas páginas auxiliares, os componentes (barra de
 * acessibilidade, dicas e rolagens) e as ações da página de erro.
 *
 * O painel chama preencherTextos() a partir de assets/js/interface.js. As páginas auxiliares
 * (body com data-pagina="auxiliar") se iniciam sozinhas, sem carregar os gráficos.
 * Dados de config.js entram como texto (textContent), nunca como HTML.
 */
(() => {
  'use strict';

  function $(id) {
    return document.getElementById(id);
  }

  /**
   * Preenche os elementos com data-texto e data-numero e os dados de contato, versão e
   * repositório. Cada elemento é opcional: a página usa o que tiver.
   * @param {object} cfg - window.PAINEL_CONFIG
   */
  function preencherTextos(cfg) {
    const F = window.PainelFormato;
    if (!cfg || !F) return;
    document.querySelectorAll('[data-texto]').forEach((el) => {
      const v = F.caminho(cfg, el.getAttribute('data-texto'));
      if (v != null) el.textContent = v;
    });
    document.querySelectorAll('[data-numero]').forEach((el) => {
      const v = F.caminho(cfg, el.getAttribute('data-numero'));
      const casas = el.hasAttribute('data-casas') ? Number(el.getAttribute('data-casas')) : 0;
      if (typeof v === 'number') el.textContent = F.numero(v, casas);
    });
    preencherContatos(cfg);
    const versao = $('versao');
    if (versao) versao.textContent = `Versão ${cfg.versao} (${F.dataIso(cfg.dataVersao)})`;
    ligarRepositorio(cfg.repositorio);
  }

  function preencherContatos(cfg) {
    const end = $('rodape-endereco');
    if (end && Array.isArray(cfg.instituicao.endereco)) {
      end.textContent = '';
      cfg.instituicao.endereco.forEach((linha, i) => {
        if (i) end.appendChild(document.createElement('br'));
        end.appendChild(document.createTextNode(linha));
      });
    }
    for (const email of document.querySelectorAll('[data-contato="email"]')) {
      const assunto = email.getAttribute('data-assunto');
      email.href = `mailto:${cfg.pesquisa.email}${assunto ? `?subject=${encodeURIComponent(assunto)}` : ''}`;
      if (!email.hasAttribute('data-rotulo-fixo')) email.textContent = cfg.pesquisa.email;
    }
    const tel = $('rodape-telefone');
    if (tel) {
      tel.href = `tel:${cfg.pesquisa.telefoneLink}`;
      // Espaços e hífen inseparáveis: o número não quebra entre linhas.
      tel.textContent = cfg.pesquisa.telefone.replace(/ /g, ' ').replace(/-/g, '‑');
    }
  }

  /**
   * Com o endereço do repositório em config.js, o item do código-fonte aparece na prateleira
   * do rodapé e os links para arquivos do repositório (data-doc) passam a abrir os arquivos
   * renderizados no GitHub.
   * @param {string} repositorio
   */
  function ligarRepositorio(repositorio) {
    if (!repositorio) return;
    const base = repositorio.replace(/\/$/, '');
    const repo = $('link-repositorio');
    if (repo) {
      repo.href = base;
      (repo.closest('li') || repo).hidden = false;
    }
    document.querySelectorAll('[data-doc]').forEach((a) => {
      a.href = `${base}/blob/main/${a.getAttribute('data-doc')}`;
    });
  }

  /**
   * "Voltar à página anterior" (template de erro do gov.br DS): só aparece quando há página
   * anterior no histórico desta aba.
   */
  function ligarVoltar() {
    for (const botao of document.querySelectorAll('[data-acao="voltar"]')) {
      if (window.history.length < 2) continue;
      botao.hidden = false;
      botao.addEventListener('click', () => {
        window.history.back();
      });
    }
  }

  /** Página auxiliar: componentes da barra, textos institucionais e ações. */
  function iniciar() {
    if (window.PainelComponentes) window.PainelComponentes.iniciar();
    preencherTextos(window.PAINEL_CONFIG);
    ligarVoltar();
  }

  window.PainelPagina = { preencherTextos, iniciar };

  if (document.body && document.body.getAttribute('data-pagina') === 'auxiliar') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
    else iniciar();
  }
})();
