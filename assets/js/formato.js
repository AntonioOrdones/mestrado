/**
 * Formatos pt-BR (PMDF Design System, "Formatos pt-BR"): vírgula decimal,
 * ponto de milhar, percentual com espaço fino, datas dd/mm/aaaa, travessão
 * para ausência de dado e sinal de menos tipográfico (−).
 */
(function (raiz, fabrica) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = fabrica();
  } else {
    raiz.PainelFormato = fabrica();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var ESPACO_FINO = ' ';
  var AUSENTE = '—';

  function valido(v) {
    return typeof v === 'number' && isFinite(v);
  }

  /** Número com casas decimais fixas e sinal de menos tipográfico. */
  function numero(v, casas) {
    if (!valido(v)) return AUSENTE;
    var c = casas == null ? 0 : casas;
    var texto = Math.abs(v).toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });
    var zero = Number(Math.abs(v).toFixed(c)) === 0;
    return (v < 0 && !zero ? '−' : '') + texto;
  }

  function inteiro(v) { return numero(v, 0); }
  function nota(v) { return numero(v, 2); }
  function correlacao(v) { return numero(v, 2); }

  function percentual(v, casas) {
    if (!valido(v)) return AUSENTE;
    return numero(v, casas == null ? 0 : casas) + ESPACO_FINO + '%';
  }

  /** Valor-p: "< 0,001" quando muito pequeno. */
  function valorP(p) {
    if (!valido(p)) return AUSENTE;
    if (p < 0.001) return '< 0,001';
    return numero(p, 3);
  }

  function doisDigitos(n) { return String(n).padStart(2, '0'); }

  function data(d) {
    if (!(d instanceof Date) || isNaN(d.getTime())) return AUSENTE;
    return doisDigitos(d.getDate()) + '/' + doisDigitos(d.getMonth() + 1) + '/' + d.getFullYear();
  }

  function hora(d) {
    if (!(d instanceof Date) || isNaN(d.getTime())) return AUSENTE;
    return doisDigitos(d.getHours()) + ':' + doisDigitos(d.getMinutes());
  }

  function dataHora(d) {
    return data(d) + ', ' + hora(d);
  }

  /** "2026-05-08" → "08/05". */
  function diaCurto(chave) {
    var p = String(chave).split('-');
    return p.length === 3 ? p[2] + '/' + p[1] : chave;
  }

  /** Data ISO (aaaa-mm-dd) para dd/mm/aaaa. */
  function dataIso(iso) {
    var p = String(iso).split('-');
    return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : iso;
  }

  function plural(n, singular, pluralForma) {
    return inteiro(n) + ' ' + (n === 1 ? singular : pluralForma);
  }

  function escapar(texto) {
    return String(texto == null ? '' : texto)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  /** Itálico para termos em inglês já escapados (regra editorial do painel). */
  function italicoIngles(htmlSeguro) {
    return String(htmlSeguro).replace(/\b(feedback|performance)\b/gi, '<i lang="en">$1</i>');
  }

  /** Lê "a.b.c" num objeto. */
  function caminho(obj, rota) {
    return String(rota).split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, obj);
  }

  return {
    ESPACO_FINO: ESPACO_FINO,
    AUSENTE: AUSENTE,
    numero: numero,
    inteiro: inteiro,
    nota: nota,
    correlacao: correlacao,
    percentual: percentual,
    valorP: valorP,
    data: data,
    hora: hora,
    dataHora: dataHora,
    diaCurto: diaCurto,
    dataIso: dataIso,
    plural: plural,
    escapar: escapar,
    italicoIngles: italicoIngles,
    caminho: caminho
  };
}));
