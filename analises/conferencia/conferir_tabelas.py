"""Confere as Tabelas 9 a 19 do DOCX com os resultados agregados de referência."""

import json
import re
import sys
from pathlib import Path

import numpy as np
import pandas as pd
from docx import Document

O = Path(__file__).resolve().parent / "resultados"
D = Document(sys.argv[1])
rows = []


def nums(s):
    return re.findall(r"[-\u2212]?\d[\d.]*(?:,\d+)?", s)


def compare(label, s, vs, stochastic=False):
    ns = nums(s)
    vs = np.atleast_1d(vs)
    if len(ns) != len(vs):
        raise ValueError((label, s, ns, vs))
    for k, (ss, v) in enumerate(zip(ns, vs)):
        q = float(ss.replace("\u2212", "-").replace(".", "").replace(",", "."))
        dec = len(ss.split(",")[1]) if "," in ss else 0
        ok = abs(q - v) <= 0.5 * 10 ** (-dec) + 1e-8
        if "<" in s:
            ok = v < q
        rows.append(
            dict(
                local=label + (f" [{k + 1}]" if len(ns) > 1 else ""),
                documento=ss,
                recalculado=float(v),
                resultado="Compativel"
                if ok
                else "Variacao Monte Carlo"
                if stochastic
                else "Divergencia",
            )
        )


def cell(t, r, c, values, stochastic=False):
    compare(
        f"Tabela {t} linha {r} coluna {c}",
        D.tables[t + 6].cell(r, c).text,
        values,
        stochastic,
    )


it = pd.read_csv(O / "itens.csv").set_index("item")
for r, row in enumerate(D.tables[15].rows):
    name = row.cells[0].text.replace("CDT", "CT")
    if name not in it.index:
        continue
    for c, col in zip(range(2, 7), ["n", "mean", "sd", "disc", "conc"]):
        cell(9, r, c, it.loc[name, col])
ds = pd.read_csv(O / "dimensoes.csv")
rel = pd.read_csv(O / "confiabilidade_afc.csv")
for j, row in ds.iterrows():
    r = j + 1
    for c, keys in [
        (1, ["mean"]),
        (2, ["sd"]),
        (3, ["ci_lower", "ci_upper"]),
        (4, ["median"]),
        (5, ["concordance"]),
        (6, ["critical_pct"]),
        (7, ["alpha", "alpha_lower", "alpha_upper"]),
    ]:
        cell(10, r, c, row[keys].to_numpy())
    cell(10, r, 8, rel.iloc[j].omega)
fit = json.load(open(O / "indices_principal.json"))
for r, kind in [(1, "full"), (2, "second")]:
    a = fit[kind]
    b = json.load(open(O / f"sem_principal_{kind}.json"))
    for c, vals in enumerate(
        [
            a["chisq"],
            a["df"],
            a["chisq"] / a["df"],
            a["cfi_robust"],
            a["tli_robust"],
            [a["rmsea_robust"]] + a["rmsea_ci90"],
            a["srmr"],
            b["aic"],
            b["bic"],
        ],
        1,
    ):
        cell(11, r, c, vals)
s = json.load(open(O / "sem_principal_full.json"))
items = list(it.index)
dims = ["TDE", "REL", "CT", "ACD", "EIO"]
for r in range(1, 11):
    for c in [1, 3, 5]:
        name = D.tables[18].cell(r, c).text.replace("CDT", "CT")
        if name in items:
            cell(12, r, c + 1, s["loadings"][items.index(name)])
    if r % 2:
        for c, key in [(7, "CC"), (8, "VME")]:
            cell(12, r, c, rel.iloc[(r - 1) // 2][key])
ht = pd.read_csv(O / "htmt.csv")
for r in range(1, 6):
    for c in range(1, 6):
        if r == c:
            v = rel.iloc[r - 1].sqrt_VME
        elif r > c:
            v = s["phi"][r - 1][c - 1]
        else:
            v = ht.loc[(ht.a == dims[r - 1]) & (ht.b == dims[c - 1]), "htmt"].iloc[0]
        cell(13, r, c, v)
cors = pd.read_csv(O / "correlacoes.csv")
for r in range(1, 6):
    for c, col in [(1, "mean"), (2, "sd")]:
        cell(14, r, c, ds.iloc[r - 1][col])
    for c in range(3, r + 2):
        a = cors.loc[(cors.a == dims[c - 3]) & (cors.b == dims[r - 1])].iloc[0]
        cell(14, r, c, a[["r", "ci_lower", "ci_upper"]].to_numpy())
regs = pd.read_csv(O / "regressoes.csv")
bc = pd.read_csv(O / "bootstrap_bca_independente.csv")
for r, (_, row) in enumerate(regs.query("scenario=='principal'").iterrows(), 1):
    for c, col in [
        (1, "b"),
        (2, "se_hc3"),
        (3, "t_hc3"),
        (4, "p_hc3"),
        (5, "beta"),
        (7, "vif"),
    ]:
        cell(15, r, c, row[col])
    cell(15, r, 6, bc.iloc[r - 1][["lower", "upper"]].to_numpy(), True)
for start, kind in [(2, "full"), (7, "second")]:
    s = json.load(open(O / f"sem_principal_{kind}.json"))
    for i in range(len(s["beta"])):
        for c, vals in [
            (1, s["beta"][i]),
            (2, s["se_beta"][i]),
            (3, s["beta"][i] / s["se_beta"][i]),
            (4, s["p_beta"][i]),
            (5, s["ci_beta"][i]),
        ]:
            cell(16, start + i, c, vals)
cr = json.load(open(O / "classical_results.json"))
for r, mode in enumerate(
    ["principal", "total", "sem_invariantes", "total_sem_invariantes", "sem_minimos"], 2
):
    a = cr["regression"][mode]
    b = json.load(open(O / f"sem_{mode}_full.json"))
    c = json.load(open(O / f"sem_{mode}_second.json"))
    for col, vs in [
        (1, b["n"]),
        (2, a["R2"]),
        (3, [a["beta"][0], a["pHC3"][0]]),
        (4, [a["beta"][2], a["pHC3"][2]]),
        (5, b["r2"]),
        (6, [b["beta"][0], b["p_beta"][0]]),
        (7, [b["beta"][2], b["p_beta"][2]]),
        (8, c["beta"][4]),
    ]:
        cell(17, r, col, vs)
aov = pd.read_csv(O / "anova_welch.csv")
means = pd.read_csv(O / "medias_grupos.csv")
for attr, rs, groups, rf, ro in [
    ("age", [2, 3, 4], ["ate34", "35a44", "45mais"], 5, 6),
    ("tenure", [8, 9, 10], ["ate3", "3a5", "mais5"], 11, 12),
    ("education", [14, 15], ["ategrad", "pos"], 16, 17),
    ("gender", [19, 20], ["masculino", "feminino"], 21, 22),
    ("rank", [24, 25], ["oficiais", "pracas"], 26, 27),
    (
        "activity",
        [29, 30, 31],
        ["administrativa", "operacional", "especializada"],
        32,
        33,
    ),
]:
    for r, g in zip(rs, groups):
        temp = means.loc[(means.attribute == attr) & (means.group == g)]
        cell(18, r, 1, temp.iloc[0].n)
        for c, dim in enumerate(dims, 2):
            cell(18, r, c, temp.loc[temp.dimension == dim, "mean"].iloc[0])
    for c, dim in enumerate(dims, 2):
        v = aov.loc[(aov.attribute == attr) & (aov.dimension == dim)].iloc[0]
        cell(18, rf, c, v.F)
        cell(18, ro, c, v.omega2)
        stars = D.tables[24].cell(rf, c).text.count("*")
        expect = (
            3
            if v.p_holm < 0.001
            else 2
            if v.p_holm < 0.01
            else 1
            if v.p_holm < 0.05
            else 0
        )
        compare(f"Tabela18 significancia {attr} {dim}", str(stars), expect)
ma = pd.read_csv(O / "manova.csv")
for r, attr in enumerate(
    ["age", "tenure", "education", "gender", "rank", "activity"], 2
):
    a = ma.loc[(ma.attribute == attr) & (ma.model == "unadjusted")].iloc[0]
    b = ma.loc[(ma.attribute == attr) & (ma.model == "adjusted")].iloc[0]
    for c, vs in [
        (1, a.pillai),
        (2, a.p),
        (3, b.pillai),
        (4, b.F),
        (5, [b.df1, b.df2]),
        (6, b.p),
        (7, b.F * b.df1 / (b.F * b.df1 + b.df2)),
    ]:
        cell(19, r, c, vs)
out = pd.DataFrame(rows)
print(out.resultado.value_counts().to_string())
if len(out) != 676:
    raise SystemExit(
        "Quantidade de comparações diferente de 676. Confira a estrutura das tabelas."
    )
falhas = out[out.resultado != "Compativel"]
if not falhas.empty:
    print(falhas.to_string(index=False))
    raise SystemExit(1)
