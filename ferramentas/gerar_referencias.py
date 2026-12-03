#!/usr/bin/env python3
"""Calcula, de forma INDEPENDENTE do painel, os valores de referência usados
pelos testes automáticos (tests/referencias.json).

A implementação aqui usa NumPy e SciPy; a do painel é JavaScript puro. Se as
duas concordarem (tolerância de 1e-9 a 1e-6), há boa evidência de que as
fórmulas do painel estão corretas.

Uso: python3 ferramentas/gerar_referencias.py
Requer: numpy, scipy.
"""
import csv
import json
import math
import pathlib
import unicodedata

import numpy as np
import scipy
from scipy import stats

RAIZ = pathlib.Path(__file__).resolve().parent.parent
CSV = RAIZ / "dados" / "demonstracao.csv"
SAIDA = RAIZ / "tests" / "referencias.json"
Z975 = 1.959963984540054

DIMENSOES = {"TDE": range(2, 7), "REL": range(7, 12), "CDT": range(12, 16), "ACD": range(16, 21), "EIO": range(21, 27)}
LIKERT = {"discordo totalmente": 1, "discordo": 2, "nem concordo nem discordo": 3, "concordo": 4, "concordo totalmente": 5}


def normalizar(s):
    s = unicodedata.normalize("NFD", s or "")
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return " ".join(s.lower().split())


def likert(s):
    t = normalizar(s).replace(",", " ")
    t = " ".join(t.split())
    return LIKERT.get(t)


def consentiu(s):
    t = normalizar(s)
    return "concordo em participar" in t and not t.startswith("nao")


def tukey(v):
    v = np.sort(np.asarray(v, dtype=float))
    q1, med, q3 = np.percentile(v, [25, 50, 75])  # método linear = tipo 7
    iiq = q3 - q1
    dentro = v[(v >= q1 - 1.5 * iiq) & (v <= q3 + 1.5 * iiq)]
    return {"q1": q1, "mediana": med, "q3": q3, "hasteInferior": float(dentro.min()), "hasteSuperior": float(dentro.max()),
            "discrepantes": int(((v < q1 - 1.5 * iiq) | (v > q3 + 1.5 * iiq)).sum())}


def alfa(matriz):
    m = np.asarray([l for l in matriz if all(x is not None for x in l)], dtype=float)
    k = m.shape[1]
    return {"alfa": float(k / (k - 1) * (1 - m.var(axis=0, ddof=1).sum() / m.sum(axis=1).var(ddof=1))), "n": int(m.shape[0]), "k": int(k)}


def poder(n, u, f2, alfa):
    """Poder do teste F global da regressão linear múltipla: λ = f²·n, gl = (u, n − u − 1)."""
    gl1, gl2 = u, n - u - 1
    f_critico = stats.f.ppf(1 - alfa, gl1, gl2)
    return float(stats.ncf.sf(f_critico, gl1, gl2, f2 * n)), float(f_critico)


def tamanho_minimo(u, f2, alfa, alvo):
    """Menor n com poder ≥ alvo, por busca linear (independente da bissecção do painel)."""
    n = u + 2
    while poder(n, u, f2, alfa)[0] < alvo:
        n += 1
    return n


def sobrevivencia_f_nao_central(f, gl1, gl2, lam):
    """P(F' > f). Com λ = 0 usa a F central: scipy.stats.ncf.sf erra esse caso (SciPy 1.18.1)."""
    return float(stats.f.sf(f, gl1, gl2) if lam == 0 else stats.ncf.sf(f, gl1, gl2, lam))


def main():
    linhas = list(csv.reader(CSV.open(encoding="utf-8")))[1:]
    funil = {"linhas": 0, "consentimento": 0, "praticasCompletas": 0, "identidadeCompleta": 0}
    respostas = []
    for l in linhas:
        if not any(x.strip() for x in l):
            continue
        funil["linhas"] += 1
        if not consentiu(l[1]):
            continue
        funil["consentimento"] += 1
        itens = [likert(l[j]) for j in range(2, 27)]
        if all(x is not None for x in itens[:19]):
            funil["praticasCompletas"] += 1
            if all(x is not None for x in itens[19:]):
                funil["identidadeCompleta"] += 1
        respostas.append(itens)

    notas = {}
    ref = {"meta": {"numpy": np.__version__, "scipy": scipy.__version__, "arquivo": "dados/demonstracao.csv", "n": len(respostas)},
           "funil": funil, "dimensoes": {}, "correlacoes": {}, "itens": {}}
    for k, cols in DIMENSOES.items():
        idx = [c - 2 for c in cols]
        por_pessoa = []
        todos = []
        for r in respostas:
            v = [r[i] for i in idx if r[i] is not None]
            todos += v
            por_pessoa.append(float(np.mean(v)) if v else None)
        notas[k] = por_pessoa
        validos = np.array([x for x in por_pessoa if x is not None])
        dist = {str(i): todos.count(i) for i in range(1, 6)}
        tot = len(todos)
        ref["dimensoes"][k] = {
            "n": int(validos.size), "media": float(validos.mean()), "desvio": float(validos.std(ddof=1)),
            "boxplot": tukey(validos), "alfa": alfa([[r[i] for i in idx] for r in respostas]),
            "distribuicao": dist,
            "concordancia": {"discordam": (dist["1"] + dist["2"]) / tot * 100, "neutros": dist["3"] / tot * 100, "concordam": (dist["4"] + dist["5"]) / tot * 100},
        }
        for i in idx:
            v = [r[i] for r in respostas if r[i] is not None]
            ref["itens"][str(i)] = {"n": len(v), "media": float(np.mean(v))}

    chaves = list(DIMENSOES)
    for a in chaves:
        for b in chaves:
            if a >= b:
                continue
            pares = [(x, y) for x, y in zip(notas[a], notas[b]) if x is not None and y is not None]
            x, y = np.array(pares).T
            r, p = stats.pearsonr(x, y)
            n = len(pares)
            z = math.atanh(r)
            se = 1 / math.sqrt(n - 3)
            ref["correlacoes"][a + "-" + b] = {"r": float(r), "p": float(p), "n": n,
                                               "icInferior": math.tanh(z - Z975 * se), "icSuperior": math.tanh(z + Z975 * se)}

    # Análise de poder (Cohen, 1988; Faul et al., 2007, 2009). O primeiro caso de
    # tamanhoMinimo é o da pesquisa: 4 preditores, f² = 0,10, α = 0,05, poder 0,95.
    ref["poder"] = [{"n": n, "preditores": u, "f2": f2, "alfa": a, "poder": p, "fCritico": fc}
                    for n, u, f2, a in [(191, 4, 0.10, 0.05), (190, 4, 0.10, 0.05), (200, 4, 0.10, 0.05),
                                        (31, 4, 0.10, 0.05), (6, 4, 0.10, 0.05), (129, 4, 0.15, 0.05),
                                        (50, 1, 0.35, 0.01), (1000, 10, 0.02, 0.05), (400, 3, 0.05, 0.10),
                                        (3000, 4, 0.10, 0.05)]
                    for p, fc in [poder(n, u, f2, a)]]
    ref["tamanhoMinimo"] = [{"preditores": u, "f2": f2, "alfa": a, "poderPretendido": alvo, "n": n,
                             "poder": poder(n, u, f2, a)[0], "poderAnterior": poder(n - 1, u, f2, a)[0]}
                            for u, f2, a, alvo in [(4, 0.10, 0.05, 0.95), (4, 0.15, 0.05, 0.80), (4, 0.15, 0.05, 0.95),
                                                   (4, 0.02, 0.05, 0.80), (4, 0.35, 0.05, 0.95), (1, 0.10, 0.05, 0.80),
                                                   (10, 0.10, 0.01, 0.90)]
                            for n in [tamanho_minimo(u, f2, a, alvo)]]
    ref["sobrevivenciaFNaoCentral"] = [{"f": f, "gl1": g1, "gl2": g2, "lambda": lam,
                                        "p": sobrevivencia_f_nao_central(f, g1, g2, lam)}
                                       for f, g1, g2, lam in [(1.0, 2, 10, 0.0), (5.0, 4, 100, 15.0), (3.0, 5, 2000, 15.0),
                                                              (1.6, 4, 3000, 12.0), (150.0, 10, 5000, 1500.0),
                                                              (501.0, 4, 4000, 2000.0)]]
    ref["quantisF"] = [{"p": p, "gl1": g1, "gl2": g2, "f": float(stats.f.ppf(p, g1, g2))}
                       for p, g1, g2 in [(0.95, 4, 186), (0.95, 1, 1), (0.99, 10, 50), (0.5, 3, 20), (0.999, 2, 5)]]
    ref["poderDemonstracao"] = {"n": len(respostas), "preditores": 4, "f2": 0.10, "alfa": 0.05,
                                "poder": poder(len(respostas), 4, 0.10, 0.05)[0]}
    ref["pValores"] = [{"r": r, "n": n, "p": float(2 * stats.t.sf(abs(r) * math.sqrt((n - 2) / (1 - r * r)), n - 2))}
                       for r, n in [(0.576, 12), (0.3, 30), (-0.45, 20), (0.05, 200), (0.9, 5)]]
    SAIDA.write_text(json.dumps(ref, ensure_ascii=False, indent=2), encoding="utf-8")
    print("Referências gravadas em", SAIDA)


if __name__ == "__main__":
    main()
