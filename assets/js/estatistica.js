/**
 * Funções estatísticas do painel — puras, sem acesso à página.
 *
 * Todas recebem números (ou null para resposta em branco) e devolvem números
 * ou null quando não há dados suficientes. Os testes em tests/ conferem cada
 * função com valores de referência calculados de forma independente em Python
 * (NumPy/SciPy) — ver ferramentas/gerar_referencias.py.
 *
 * Referências:
 * - Pearson, K. (1895). Notes on regression and inheritance in the case of two parents.
 * - Fisher, R. A. (1921). On the "probable error" of a coefficient of correlation deduced from a small sample.
 * - Cronbach, L. J. (1951). Coefficient alpha and the internal structure of tests.
 * - Hyndman, R. J. & Fan, Y. (1996). Sample quantiles in statistical packages (quantil tipo 7).
 * - Barbetta, P. A. (2007). Estatística aplicada às ciências sociais (amostra para população finita).
 * - Press, W. H. et al. (2007). Numerical Recipes, 3. ed. (função beta incompleta regularizada).
 */
(function (raiz, fabrica) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = fabrica();
  } else {
    raiz.PainelEstatistica = fabrica();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /** Quantil 0,975 da normal padrão (IC de 95 %). */
  var Z_975 = 1.959963984540054;

  function ehNumero(v) {
    return typeof v === 'number' && isFinite(v);
  }

  function numeros(lista) {
    return lista.filter(ehNumero);
  }

  /** Média aritmética, ignorando vazios. */
  function media(lista) {
    var v = numeros(lista);
    if (!v.length) return null;
    var soma = 0;
    for (var i = 0; i < v.length; i++) soma += v[i];
    return soma / v.length;
  }

  /** Variância amostral (divisor n − 1). */
  function variancia(lista) {
    var v = numeros(lista);
    if (v.length < 2) return null;
    var m = media(v), s = 0;
    for (var i = 0; i < v.length; i++) s += (v[i] - m) * (v[i] - m);
    return s / (v.length - 1);
  }

  /** Desvio-padrão amostral. */
  function desvioPadrao(lista) {
    var s2 = variancia(lista);
    return s2 == null ? null : Math.sqrt(s2);
  }

  /** Quantil tipo 7 de Hyndman & Fan (o mesmo do R e do NumPy). */
  function quantil(lista, p) {
    var v = numeros(lista).sort(function (a, b) { return a - b; });
    if (!v.length) return null;
    var h = (v.length - 1) * p, baixo = Math.floor(h), alto = Math.ceil(h);
    return v[baixo] + (h - baixo) * (v[alto] - v[baixo]);
  }

  /** Mínimo, quartis, mediana, máximo e n. */
  function resumoCincoNumeros(lista) {
    var v = numeros(lista);
    if (!v.length) return null;
    return {
      n: v.length,
      minimo: Math.min.apply(null, v),
      q1: quantil(v, 0.25),
      mediana: quantil(v, 0.5),
      q3: quantil(v, 0.75),
      maximo: Math.max.apply(null, v)
    };
  }

  /**
   * Estatísticas do box plot pelo critério de Tukey (1977): hastes até o valor
   * mais extremo dentro de 1,5 × IIQ a partir dos quartis; o resto é discrepante.
   */
  function estatisticasBoxplot(lista) {
    var v = numeros(lista).sort(function (a, b) { return a - b; });
    if (!v.length) return null;
    var q1 = quantil(v, 0.25), q3 = quantil(v, 0.75), iiq = q3 - q1;
    var limInf = q1 - 1.5 * iiq, limSup = q3 + 1.5 * iiq;
    var dentro = v.filter(function (x) { return x >= limInf && x <= limSup; });
    return {
      n: v.length,
      media: media(v),
      minimo: v[0],
      q1: q1,
      mediana: quantil(v, 0.5),
      q3: q3,
      maximo: v[v.length - 1],
      hasteInferior: dentro.length ? dentro[0] : q1,
      hasteSuperior: dentro.length ? dentro[dentro.length - 1] : q3,
      discrepantes: v.filter(function (x) { return x < limInf || x > limSup; })
    };
  }

  /** Pares (x, y) completos — exclusão par a par. */
  function paresCompletos(x, y) {
    var p = [];
    var n = Math.min(x.length, y.length);
    for (var i = 0; i < n; i++) {
      if (ehNumero(x[i]) && ehNumero(y[i])) p.push([x[i], y[i]]);
    }
    return p;
  }

  /**
   * Correlação de Pearson com exclusão par a par.
   * @returns {{r:number,n:number}|null} null se n < 3 ou variância zero.
   */
  function pearson(x, y) {
    var p = paresCompletos(x, y), n = p.length;
    if (n < 3) return null;
    var mx = 0, my = 0, i;
    for (i = 0; i < n; i++) { mx += p[i][0]; my += p[i][1]; }
    mx /= n; my /= n;
    var sxy = 0, sxx = 0, syy = 0;
    for (i = 0; i < n; i++) {
      var dx = p[i][0] - mx, dy = p[i][1] - my;
      sxy += dx * dy; sxx += dx * dx; syy += dy * dy;
    }
    if (sxx === 0 || syy === 0) return null;
    var r = sxy / Math.sqrt(sxx * syy);
    return { r: Math.max(-1, Math.min(1, r)), n: n };
  }

  /** ln Γ(z) pela aproximação de Lanczos (g = 7, 9 coeficientes). */
  function lnGama(z) {
    var c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028,
      771.32342877765313, -176.61502916214059, 12.507343278686905,
      -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - lnGama(1 - z);
    z -= 1;
    var x = c[0];
    for (var i = 1; i < 9; i++) x += c[i] / (z + i);
    var t = z + 7.5;
    return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
  }

  /** Fração contínua da beta incompleta (método de Lentz modificado). */
  function fracaoContinuaBeta(a, b, x) {
    var MAXIT = 400, EPS = 1e-15, MIN = 1e-300;
    var qab = a + b, qap = a + 1, qam = a - 1;
    var c = 1, d = 1 - qab * x / qap;
    if (Math.abs(d) < MIN) d = MIN;
    d = 1 / d;
    var h = d;
    for (var m = 1; m <= MAXIT; m++) {
      var m2 = 2 * m;
      var aa = m * (b - m) * x / ((qam + m2) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < MIN) d = MIN;
      c = 1 + aa / c; if (Math.abs(c) < MIN) c = MIN;
      d = 1 / d; h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
      d = 1 + aa * d; if (Math.abs(d) < MIN) d = MIN;
      c = 1 + aa / c; if (Math.abs(c) < MIN) c = MIN;
      d = 1 / d;
      var delta = d * c;
      h *= delta;
      if (Math.abs(delta - 1) < EPS) break;
    }
    return h;
  }

  /** Função beta incompleta regularizada I_x(a, b). */
  function betaIncompletaRegularizada(a, b, x) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    var lnFrente = lnGama(a + b) - lnGama(a) - lnGama(b) + a * Math.log(x) + b * Math.log(1 - x);
    var frente = Math.exp(lnFrente);
    if (x < (a + 1) / (a + b + 2)) return frente * fracaoContinuaBeta(a, b, x) / a;
    return 1 - frente * fracaoContinuaBeta(b, a, 1 - x) / b;
  }

  /**
   * Valor-p bicaudal do teste t para H0: ρ = 0.
   * t = r·√[(n−2)/(1−r²)], gl = n − 2; P(|T| > t) = I_{gl/(gl+t²)}(gl/2, 1/2).
   */
  function pValorPearson(r, n) {
    if (!ehNumero(r) || !ehNumero(n) || n < 3) return null;
    if (Math.abs(r) >= 1) return 0;
    var gl = n - 2;
    var t2 = r * r * gl / (1 - r * r);
    return betaIncompletaRegularizada(gl / 2, 0.5, gl / (gl + t2));
  }

  /**
   * Intervalo de confiança de 95 % para r pela transformação z de Fisher:
   * z = atanh(r), EP = 1/√(n−3), IC = tanh(z ± 1,96·EP).
   */
  function intervaloFisher(r, n) {
    if (!ehNumero(r) || !ehNumero(n) || n < 4) return null;
    var rr = Math.max(-0.999999, Math.min(0.999999, r));
    var z = 0.5 * Math.log((1 + rr) / (1 - rr));
    var ep = 1 / Math.sqrt(n - 3);
    return { inferior: Math.tanh(z - Z_975 * ep), superior: Math.tanh(z + Z_975 * ep) };
  }

  /**
   * α de Cronbach com exclusão listwise (só respondentes com todos os itens).
   * α = k/(k−1) · (1 − Σ s²_i / s²_total).
   * @param {Array<Array<number|null>>} linhas  uma linha por respondente, uma coluna por item
   * @returns {{alfa:number,n:number,k:number}|null}
   */
  function alfaCronbach(linhas) {
    if (!linhas || !linhas.length) return null;
    var completas = linhas.filter(function (l) { return l.every(ehNumero); });
    var n = completas.length, k = completas.length ? completas[0].length : 0;
    if (n < 2 || k < 2) return null;
    var somaVariancias = 0;
    for (var j = 0; j < k; j++) {
      var col = completas.map(function (l) { return l[j]; });
      somaVariancias += variancia(col);
    }
    var totais = completas.map(function (l) { return l.reduce(function (s, v) { return s + v; }, 0); });
    var varTotal = variancia(totais);
    if (!varTotal) return null;
    return { alfa: (k / (k - 1)) * (1 - somaVariancias / varTotal), n: n, k: k };
  }

  /**
   * Tamanho de amostra para população finita (Barbetta, 2007):
   * n0 = 1/E0²  e  n = N·n0/(N + n0), arredondado para cima.
   * A fórmula equivale a z²·p(1−p)/E² com z ≈ 2 e p = 0,5 — por isso corresponde
   * a cerca de 95 % de confiança no cenário de máxima variabilidade.
   */
  function tamanhoAmostra(N, margemErro) {
    if (!ehNumero(N) || N <= 0 || !ehNumero(margemErro) || margemErro <= 0) return null;
    var n0 = 1 / (margemErro * margemErro);
    var n = (N * n0) / (N + n0);
    return Math.ceil(n - 1e-9);
  }

  /** Contagem das respostas 1 a 5. */
  function distribuicaoLikert(valores) {
    var c = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    valores.forEach(function (v) { if (c[v] !== undefined) c[v] += 1; });
    return c;
  }

  /** Reta de mínimos quadrados y = a + b·x. */
  function regressaoLinear(pontos) {
    var p = pontos.filter(function (pt) { return ehNumero(pt.x) && ehNumero(pt.y); });
    if (p.length < 2) return null;
    var mx = media(p.map(function (pt) { return pt.x; }));
    var my = media(p.map(function (pt) { return pt.y; }));
    var sxy = 0, sxx = 0;
    p.forEach(function (pt) { sxy += (pt.x - mx) * (pt.y - my); sxx += (pt.x - mx) * (pt.x - mx); });
    if (sxx === 0) return null;
    var b = sxy / sxx;
    return { inclinacao: b, intercepto: my - b * mx };
  }

  /** Faixa de leitura de uma nota média: 'meta', 'atencao' ou 'critico'. */
  function classificarNota(nota, limiares) {
    if (!ehNumero(nota)) return null;
    if (nota >= limiares.meta) return 'meta';
    if (nota >= limiares.atencao) return 'atencao';
    return 'critico';
  }

  /** Quadrante da matriz de prioridade (nota × correlação com a identidade). */
  function quadrantePrioridade(nota, r, limiares) {
    if (!ehNumero(nota) || !ehNumero(r)) return null;
    var notaAlta = nota >= limiares.meta;
    var ligacaoForte = r >= limiares.correlacaoForte;
    if (!notaAlta && ligacaoForte) return 'agir';
    if (notaAlta && ligacaoForte) return 'forte';
    if (!notaAlta && !ligacaoForte) return 'observar';
    return 'manter';
  }

  return {
    Z_975: Z_975,
    media: media,
    variancia: variancia,
    desvioPadrao: desvioPadrao,
    quantil: quantil,
    resumoCincoNumeros: resumoCincoNumeros,
    estatisticasBoxplot: estatisticasBoxplot,
    pearson: pearson,
    pValorPearson: pValorPearson,
    intervaloFisher: intervaloFisher,
    alfaCronbach: alfaCronbach,
    tamanhoAmostra: tamanhoAmostra,
    distribuicaoLikert: distribuicaoLikert,
    regressaoLinear: regressaoLinear,
    classificarNota: classificarNota,
    quadrantePrioridade: quadrantePrioridade,
    betaIncompletaRegularizada: betaIncompletaRegularizada
  };
}));
