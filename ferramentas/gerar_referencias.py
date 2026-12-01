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


def amostra(N, e):
    n0 = 1 / e ** 2
    return math.ceil(N * n0 / (N + n0) - 1e-9)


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

    ref["amostra"] = {"N10476_e05": amostra(10476, 0.05), "N10476_e10": amostra(10476, 0.10),
                      "N146_e05": amostra(146, 0.05), "N146_e10": amostra(146, 0.10)}
    ref["pValores"] = [{"r": r, "n": n, "p": float(2 * stats.t.sf(abs(r) * math.sqrt((n - 2) / (1 - r * r)), n - 2))}
                       for r, n in [(0.576, 12), (0.3, 30), (-0.45, 20), (0.05, 200), (0.9, 5)]]
    SAIDA.write_text(json.dumps(ref, ensure_ascii=False, indent=2), encoding="utf-8")
    print("Referências gravadas em", SAIDA)


if __name__ == "__main__":
    main()
