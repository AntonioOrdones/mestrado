/**
 * Formatos pt-BR (PMDF Design System, "Formatos pt-BR"): vírgula decimal,
 * ponto de milhar, percentual com espaço fino, datas dd/mm/aaaa, travessão
 * para ausência de dado e sinal de menos tipográfico (−).
 */
((raiz, fabrica) => {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = fabrica();
  } else {
    raiz.PainelFormato = fabrica();
  }
})(typeof self !== 'undefined' ? self : this, () => {
  'use strict';

  const ESPACO_FINO = ' ';
  const AUSENTE = '—';

  function valido(v) {
    return typeof v === 'number' && Number.isFinite(v);
  }

  /** Número com casas decimais fixas e sinal de menos tipográfico. */
  function numero(v, casas) {
    if (!valido(v)) return AUSENTE;
    const c = casas == null ? 0 : casas;
    const texto = Math.abs(v).toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });
    const zero = Number(Math.abs(v).toFixed(c)) === 0;
    return (v < 0 && !zero ? '−' : '') + texto;
  }
  /**
   * Inteiro com separador de milhar (pt-BR), ou travessão se ausente.
   * @param {number} v
   * @returns {string}
   */

  function inteiro(v) {
    return numero(v, 0);
  }
  /**
   * Nota de 1 a 5 com duas casas decimais.
   * @param {number} v
   * @returns {string}
   */
  function nota(v) {
    return numero(v, 2);
  }
  /**
   * Coeficiente de correlação com duas casas e sinal de menos tipográfico.
   * @param {number} v
   * @returns {string}
   */
  function correlacao(v) {
    return numero(v, 2);
  }
  /**
   * Percentual com espaço fino antes do símbolo (por exemplo, 75 %).
   * @param {number} v - Valor de 0 a 100
   * @param {number} [casas=0] - Casas decimais
   * @returns {string}
   */

  function percentual(v, casas) {
    if (!valido(v)) return AUSENTE;
    return `${numero(v, casas == null ? 0 : casas) + ESPACO_FINO}%`;
  }

  /** Valor-p: "< 0,001" quando muito pequeno. */
  function valorP(p) {
    if (!valido(p)) return AUSENTE;
    if (p < 0.001) return '< 0,001';
    return numero(p, 3);
  }

  function doisDigitos(n) {
    return String(n).padStart(2, '0');
  }
  /**
   * Data no formato dd/mm/aaaa.
   * @param {Date} d
   * @returns {string}
   */

  function data(d) {
    if (!(d instanceof Date) || Number.isNaN(d.getTime())) return AUSENTE;
    return `${doisDigitos(d.getDate())}/${doisDigitos(d.getMonth() + 1)}/${d.getFullYear()}`;
  }
  /**
   * Hora no formato hh:mm.
   * @param {Date} d
   * @returns {string}
   */

  function hora(d) {
    if (!(d instanceof Date) || Number.isNaN(d.getTime())) return AUSENTE;
    return `${doisDigitos(d.getHours())}:${doisDigitos(d.getMinutes())}`;
  }
  /**
   * Data e hora no formato dd/mm/aaaa hh:mm.
   * @param {Date} d
   * @returns {string}
   */

  function dataHora(d) {
    return `${data(d)}, ${hora(d)}`;
  }

  /** "2026-05-08" → "08/05". */
  function diaCurto(chave) {
    const p = String(chave).split('-');
    return p.length === 3 ? `${p[2]}/${p[1]}` : chave;
  }

  /** Data ISO (aaaa-mm-dd) para dd/mm/aaaa. */
  function dataIso(iso) {
    const p = String(iso).split('-');
    return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : iso;
  }
  /**
   * Número seguido da palavra no singular ou no plural (1 resposta, 2 respostas).
   * @param {number} n
   * @param {string} singular
   * @param {string} pluralForma
   * @returns {string}
   */

  function plural(n, singular, pluralForma) {
    return `${inteiro(n)} ${n === 1 ? singular : pluralForma}`;
  }
  /**
   * Escapa os caracteres especiais de HTML (para texto vindo da planilha).
   * @param {string} texto
   * @returns {string}
   */

  function escapar(texto) {
    return String(texto == null ? '' : texto)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /** Itálico para termos em inglês já escapados (regra editorial do painel). */
  function italicoIngles(htmlSeguro) {
    return String(htmlSeguro).replace(/\b(feedback|performance)\b/gi, '<i lang="en">$1</i>');
  }

  /** Lê "a.b.c" num objeto. */
  function caminho(obj, rota) {
    return String(rota)
      .split('.')
      .reduce((o, k) => (o == null ? undefined : o[k]), obj);
  }

  return {
    ESPACO_FINO,
    AUSENTE,
    numero,
    inteiro,
    nota,
    correlacao,
    percentual,
    valorP,
    data,
    hora,
    dataHora,
    diaCurto,
    dataIso,
    plural,
    escapar,
    italicoIngles,
    caminho,
  };
});
