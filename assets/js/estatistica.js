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
((raiz, fabrica) => {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = fabrica();
  } else {
    raiz.PainelEstatistica = fabrica();
  }
})(typeof self !== 'undefined' ? self : this, () => {
  'use strict';

  /** Quantil 0,975 da normal padrão (IC de 95 %). */
  const Z_975 = 1.959963984540054;

  function ehNumero(v) {
    return typeof v === 'number' && Number.isFinite(v);
  }

  function numeros(lista) {
    return lista.filter(ehNumero);
  }

  /** Média aritmética, ignorando vazios. */
  function media(lista) {
    const v = numeros(lista);
    if (!v.length) return null;
    let soma = 0;
    for (let i = 0; i < v.length; i++) soma += v[i];
    return soma / v.length;
  }

  /** Variância amostral (divisor n − 1). */
  function variancia(lista) {
    const v = numeros(lista);
    if (v.length < 2) return null;
    const m = media(v);
    let s = 0;
    for (let i = 0; i < v.length; i++) s += (v[i] - m) * (v[i] - m);
    return s / (v.length - 1);
  }

  /** Desvio-padrão amostral. */
  function desvioPadrao(lista) {
    const s2 = variancia(lista);
    return s2 == null ? null : Math.sqrt(s2);
  }

  /** Quantil tipo 7 de Hyndman & Fan (o mesmo do R e do NumPy). */
  function quantil(lista, p) {
    const v = numeros(lista).sort((a, b) => a - b);
    if (!v.length) return null;
    const h = (v.length - 1) * p;
    const baixo = Math.floor(h);
    const alto = Math.ceil(h);
    return v[baixo] + (h - baixo) * (v[alto] - v[baixo]);
  }

  /** Mínimo, quartis, mediana, máximo e n. */
  function resumoCincoNumeros(lista) {
    const v = numeros(lista);
    if (!v.length) return null;
    return {
      n: v.length,
      minimo: Math.min.apply(null, v),
      q1: quantil(v, 0.25),
      mediana: quantil(v, 0.5),
      q3: quantil(v, 0.75),
      maximo: Math.max.apply(null, v),
    };
  }

  /**
   * Estatísticas do box plot pelo critério de Tukey (1977): hastes até o valor
   * mais extremo dentro de 1,5 × IIQ a partir dos quartis; o resto é discrepante.
   */
  function estatisticasBoxplot(lista) {
    const v = numeros(lista).sort((a, b) => a - b);
    if (!v.length) return null;
    const q1 = quantil(v, 0.25);
    const q3 = quantil(v, 0.75);
    const iiq = q3 - q1;
    const limInf = q1 - 1.5 * iiq;
    const limSup = q3 + 1.5 * iiq;
    const dentro = v.filter((x) => x >= limInf && x <= limSup);
    return {
      n: v.length,
      media: media(v),
      minimo: v[0],
      q1,
      mediana: quantil(v, 0.5),
      q3,
      maximo: v[v.length - 1],
      hasteInferior: dentro.length ? dentro[0] : q1,
      hasteSuperior: dentro.length ? dentro[dentro.length - 1] : q3,
      discrepantes: v.filter((x) => x < limInf || x > limSup),
    };
  }

  /** Pares (x, y) completos — exclusão par a par. */
  function paresCompletos(x, y) {
    const p = [];
    const n = Math.min(x.length, y.length);
    for (let i = 0; i < n; i++) {
      if (ehNumero(x[i]) && ehNumero(y[i])) p.push([x[i], y[i]]);
    }
    return p;
  }

  /**
   * Correlação de Pearson com exclusão par a par.
   * @returns {{r:number,n:number}|null} null se n < 3 ou variância zero.
   */
  function pearson(x, y) {
    const p = paresCompletos(x, y);
    const n = p.length;
    if (n < 3) return null;
    let mx = 0;
    let my = 0;
    let i;
    for (i = 0; i < n; i++) {
      mx += p[i][0];
      my += p[i][1];
    }
    mx /= n;
    my /= n;
    let sxy = 0;
    let sxx = 0;
    let syy = 0;
    for (i = 0; i < n; i++) {
      const dx = p[i][0] - mx;
      const dy = p[i][1] - my;
      sxy += dx * dy;
      sxx += dx * dx;
      syy += dy * dy;
    }
    if (sxx === 0 || syy === 0) return null;
    const r = sxy / Math.sqrt(sxx * syy);
    return { r: Math.max(-1, Math.min(1, r)), n };
  }

  /** ln Γ(z) pela aproximação de Lanczos (g = 7, 9 coeficientes). */
  function lnGama(z) {
    const c = [
      0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
      12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
    ];
    if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - lnGama(1 - z);
    const w = z - 1;
    let x = c[0];
    for (let i = 1; i < 9; i++) x += c[i] / (w + i);
    const t = w + 7.5;
    return 0.5 * Math.log(2 * Math.PI) + (w + 0.5) * Math.log(t) - t + Math.log(x);
  }

  /** Menor valor absoluto aceito nos denominadores do método de Lentz. */
  const MINIMO_LENTZ = 1e-300;

  /** Troca um valor quase nulo pelo mínimo do algoritmo (evita divisão por zero). */
  function semZero(v) {
    return Math.abs(v) < MINIMO_LENTZ ? MINIMO_LENTZ : v;
  }

  /**
   * Um passo do algoritmo de Lentz modificado: atualiza c, d e o produto h e devolve o fator
   * do passo (a convergência é medida por ele).
   * @param {{c: number, d: number, h: number}} e - Estado do algoritmo (alterado no lugar)
   * @param {number} aa - Coeficiente do passo
   * @returns {number}
   */
  function passoLentz(e, aa) {
    e.d = semZero(1 + aa * e.d);
    e.c = semZero(1 + aa / e.c);
    e.d = 1 / e.d;
    const delta = e.d * e.c;
    e.h *= delta;
    return delta;
  }

  /** Fração contínua da beta incompleta (método de Lentz modificado). */
  function fracaoContinuaBeta(a, b, x) {
    const MAXIT = 400;
    const EPS = 1e-15;
    const qab = a + b;
    const qap = a + 1;
    const qam = a - 1;
    const d = 1 / semZero(1 - (qab * x) / qap);
    const e = { c: 1, d, h: d };
    for (let m = 1; m <= MAXIT; m++) {
      const m2 = 2 * m;
      passoLentz(e, (m * (b - m) * x) / ((qam + m2) * (a + m2)));
      const delta = passoLentz(e, (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2)));
      if (Math.abs(delta - 1) < EPS) break;
    }
    return e.h;
  }

  /** Função beta incompleta regularizada I_x(a, b). */
  function betaIncompletaRegularizada(a, b, x) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    const lnFrente = lnGama(a + b) - lnGama(a) - lnGama(b) + a * Math.log(x) + b * Math.log(1 - x);
    const frente = Math.exp(lnFrente);
    if (x < (a + 1) / (a + b + 2)) return (frente * fracaoContinuaBeta(a, b, x)) / a;
    return 1 - (frente * fracaoContinuaBeta(b, a, 1 - x)) / b;
  }

  /**
   * Valor-p bicaudal do teste t para H0: ρ = 0.
   * t = r·√[(n−2)/(1−r²)], gl = n − 2; P(|T| > t) = I_{gl/(gl+t²)}(gl/2, 1/2).
   */
  function pValorPearson(r, n) {
    if (!ehNumero(r) || !ehNumero(n) || n < 3) return null;
    if (Math.abs(r) >= 1) return 0;
    const gl = n - 2;
    const t2 = (r * r * gl) / (1 - r * r);
    return betaIncompletaRegularizada(gl / 2, 0.5, gl / (gl + t2));
  }

  /**
   * Intervalo de confiança de 95 % para r pela transformação z de Fisher:
   * z = atanh(r), EP = 1/√(n−3), IC = tanh(z ± 1,96·EP).
   */
  function intervaloFisher(r, n) {
    if (!ehNumero(r) || !ehNumero(n) || n < 4) return null;
    const rr = Math.max(-0.999999, Math.min(0.999999, r));
    const z = 0.5 * Math.log((1 + rr) / (1 - rr));
    const ep = 1 / Math.sqrt(n - 3);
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
    const completas = linhas.filter((l) => l.every(ehNumero));
    const n = completas.length;
    const k = completas.length ? completas[0].length : 0;
    if (n < 2 || k < 2) return null;
    let somaVariancias = 0;
    for (let j = 0; j < k; j++) {
      const col = completas.map((l) => l[j]);
      somaVariancias += variancia(col);
    }
    const totais = completas.map((l) => l.reduce((s, v) => s + v, 0));
    const varTotal = variancia(totais);
    if (!varTotal) return null;
    return { alfa: (k / (k - 1)) * (1 - somaVariancias / varTotal), n, k };
  }

  /**
   * Tamanho de amostra para população finita (Barbetta, 2007):
   * n0 = 1/E0²  e  n = N·n0/(N + n0), arredondado para cima.
   * A fórmula equivale a z²·p(1−p)/E² com z ≈ 2 e p = 0,5 — por isso corresponde
   * a cerca de 95 % de confiança no cenário de máxima variabilidade.
   */
  function tamanhoAmostra(N, margemErro) {
    if (!ehNumero(N) || N <= 0 || !ehNumero(margemErro) || margemErro <= 0) return null;
    const n0 = 1 / (margemErro * margemErro);
    const n = (N * n0) / (N + n0);
    return Math.ceil(n - 1e-9);
  }

  /** Contagem das respostas 1 a 5. */
  function distribuicaoLikert(valores) {
    const c = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    valores.forEach((v) => {
      if (c[v] !== undefined) c[v] += 1;
    });
    return c;
  }

  /** Reta de mínimos quadrados y = a + b·x. */
  function regressaoLinear(pontos) {
    const p = pontos.filter((pt) => ehNumero(pt.x) && ehNumero(pt.y));
    if (p.length < 2) return null;
    const mx = media(p.map((pt) => pt.x));
    const my = media(p.map((pt) => pt.y));
    let sxy = 0;
    let sxx = 0;
    p.forEach((pt) => {
      sxy += (pt.x - mx) * (pt.y - my);
      sxx += (pt.x - mx) * (pt.x - mx);
    });
    if (sxx === 0) return null;
    const b = sxy / sxx;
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
    const notaAlta = nota >= limiares.meta;
    const ligacaoForte = r >= limiares.correlacaoForte;
    if (!notaAlta && ligacaoForte) return 'agir';
    if (notaAlta && ligacaoForte) return 'forte';
    if (!notaAlta && !ligacaoForte) return 'observar';
    return 'manter';
  }

  return {
    Z_975,
    media,
    variancia,
    desvioPadrao,
    quantil,
    resumoCincoNumeros,
    estatisticasBoxplot,
    pearson,
    pValorPearson,
    intervaloFisher,
    alfaCronbach,
    tamanhoAmostra,
    distribuicaoLikert,
    regressaoLinear,
    classificarNota,
    quadrantePrioridade,
    betaIncompletaRegularizada,
  };
});
