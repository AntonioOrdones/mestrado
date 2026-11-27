#!/usr/bin/env python3
"""Gera os DADOS SINTÉTICOS de demonstração do painel.

Os dados NÃO são respostas reais: são produzidos por um modelo de fatores
latentes com semente fixa, só para testar o painel e permitir que qualquer
pessoa reproduza os gráficos sem acesso à planilha real.

Saídas:
  dados/demonstracao.csv  — mesmas 31 colunas do formulário (A a AE), sem e-mail
  dados/demonstracao.js   — o mesmo conteúdo para o modo ?demo=1 (funciona em file://)
  dados/modelo-planilha.csv — só o cabeçalho esperado, para conferência

Uso: python3 ferramentas/gerar_dados_sinteticos.py
Requer: numpy.
"""
import csv
import io
import json
import pathlib
from datetime import datetime, timedelta

import numpy as np

SEMENTE = 2026
N_PARTICIPANTES = 72
RAIZ = pathlib.Path(__file__).resolve().parent.parent

LIKERT = {1: "Discordo Totalmente", 2: "Discordo", 3: "Nem Concordo, Nem Discordo",
          4: "Concordo", 5: "Concordo Totalmente"}

DIMENSOES = [
    ("TDE", "Dimensão 1: Treinamento, Desenvolvimento e Educação (TD&E)", [
        "A organização oferece treinamentos adequados para o desenvolvimento das competências necessárias ao meu trabalho.",
        "São fornecidas oportunidades de educação continuada para os colaboradores.",
        "Os treinamentos disponibilizados contribuem para o meu crescimento profissional.",
        "As ações de capacitação promovidas pela organização melhoram a qualidade do serviço prestado.",
        "Existem programas regulares de desenvolvimento profissional para todos os colaboradores."]),
    ("REL", "Dimensão 2: Relacionamento", [
        "A organização estimula a participação dos colaboradores nas decisões que afetam seu trabalho.",
        "A autonomia para execução das minhas tarefas é valorizada pela gestão.",
        "Há incentivo à cooperação e ao trabalho em equipe.",
        "A comunicação entre gestores e colaboradores é clara e aberta.",
        "Existe confiança mútua entre liderança e equipe."]),
    ("CDT", "Dimensão 3: Condições de Trabalho", [
        "A organização proporciona um ambiente físico de trabalho adequado.",
        "As condições tecnológicas disponíveis são suficientes para o desempenho das atividades.",
        "São oferecidos recursos adequados para o bem-estar no trabalho.",
        "Existe segurança física e psicológica no ambiente laboral."]),
    ("ACD", "Dimensão 4: Avaliação de Competências e Desempenho", [
        "O desempenho dos colaboradores é avaliado de forma justa e transparente.",
        "O feedback sobre a performance individual é fornecido regularmente.",
        "As avaliações de desempenho são utilizadas para o desenvolvimento profissional.",
        "Há critérios claros para a mensuração das competências dos colaboradores.",
        "Os resultados das avaliações contribuem para melhorias nos processos de trabalho."]),
    ("EIO", "Dimensão 5: Identidade Organizacional", [
        "Quando alguém critica minha organização, é como se estivesse me criticando.",
        "Tenho muito interesse no que os outros pensam sobre minha organização.",
        "Quando me refiro à organização, normalmente falo “nós”, ao invés de “eles”.",
        "O sucesso da organização é motivo de orgulho pessoal para mim.",
        "Sinto-me fortemente ligado(a) à organização.",
        "Pertencer a esta organização é parte importante da minha identidade."]),
]

# Médias latentes por dimensão (escala 1–5) — valores ARBITRÁRIOS de demonstração.
MEDIAS = {"TDE": 3.4, "REL": 3.6, "CDT": 2.9, "ACD": 2.7}
IDADES = ["De 18 a 24 anos", "De 25 a 34 anos", "De 35 a 44 anos", "De 45 a 54 anos", "55 anos ou mais"]
P_IDADE = [0.08, 0.34, 0.33, 0.20, 0.05]
GENEROS = ["Feminino", "Masculino", "Prefiro não informar"]
P_GENERO = [0.24, 0.71, 0.05]
ESCOLARIDADES = ["Ensino médio completo", "Ensino superior (graduação) completo",
                 "Pós-graduação (especialização, mestrado ou doutorado) completo"]
P_ESCOLARIDADE = [0.14, 0.46, 0.40]
TEMPOS = ["Até 6 meses", "Mais de 6 meses até 1 ano", "Mais de 1 ano até 3 anos",
          "Mais de 3 anos até 5 anos", "Mais de 5 anos"]
P_TEMPO = [0.05, 0.07, 0.16, 0.17, 0.55]


def cabecalho():
    col = ["Carimbo de data/hora", "1. Registro do consentimento para participação em ambiente virtual"]
    for i, (_, titulo, itens) in enumerate(DIMENSOES, start=2):
        for texto in itens:
            col.append(f"{i}. {titulo} [{texto}]")
    col += ["6. Qual é a sua faixa etária?", "7. Qual o seu gênero?",
            "8. Qual o seu nível de escolaridade?", "9. Há quanto tempo você atua nesta instituição?"]
    assert len(col) == 31, len(col)
    return col


def para_likert(x):
    return int(np.clip(np.rint(x), 1, 5))


def gerar():
    rng = np.random.RandomState(SEMENTE)
    inicio = datetime(2026, 10, 19, 8, 0, 0)
    linhas = [cabecalho()]
    for i in range(N_PARTICIPANTES):
        carimbo = inicio + timedelta(days=float(rng.gamma(2.0, 4.0)), minutes=int(rng.randint(0, 600)))
        ts = carimbo.strftime("%d/%m/%Y %H:%M:%S")
        if i in (17, 51):  # duas recusas ao TCLE: só consentimento negativo
            linhas.append([ts, "Não concordo em participar da pesquisa"] + [""] * 29)
            continue
        g = rng.normal()  # fator geral de clima
        latente = {k: MEDIAS[k] + 0.55 * g + rng.normal(0, 0.55) for k in MEDIAS}
        latente["EIO"] = 2.1 + 0.30 * latente["CDT"] + 0.25 * latente["REL"] + 0.10 * latente["ACD"] + rng.normal(0, 0.45)
        linha = [ts, "Li e concordo em participar da pesquisa"]
        for codigo, _, itens in DIMENSOES:
            for _ in itens:
                valor = para_likert(latente[codigo] + rng.normal(0, 0.6))
                linha.append(LIKERT[valor])
        if i in (8, 33, 64):  # três pessoas deixam a identidade em branco
            for j in range(21, 27):
                linha[j] = ""
        linha += [rng.choice(IDADES, p=P_IDADE), rng.choice(GENEROS, p=P_GENERO),
                  rng.choice(ESCOLARIDADES, p=P_ESCOLARIDADE), rng.choice(TEMPOS, p=P_TEMPO)]
        linhas.append([str(v) for v in linha])
    return linhas


def main():
    linhas = gerar()
    destino = RAIZ / "dados"
    destino.mkdir(exist_ok=True)
    buf = io.StringIO()
    csv.writer(buf, lineterminator="\n").writerows(linhas)
    (destino / "demonstracao.csv").write_text(buf.getvalue(), encoding="utf-8")
    buf = io.StringIO()
    csv.writer(buf, lineterminator="\n").writerow(linhas[0])
    (destino / "modelo-planilha.csv").write_text(buf.getvalue(), encoding="utf-8")
    js = ("/* DADOS SINTÉTICOS DE DEMONSTRAÇÃO — gerados por ferramentas/gerar_dados_sinteticos.py\n"
          f" * (semente {SEMENTE}). Não são respostas reais. Usados só com ?demo=1 e nos testes. */\n"
          "window.PAINEL_DADOS_DEMONSTRACAO = " +
          json.dumps({"descricao": "Dados sintéticos de demonstração (não são respostas reais)",
                      "semente": SEMENTE, "linhas": linhas}, ensure_ascii=False, indent=0) + ";\n")
    (destino / "demonstracao.js").write_text(js, encoding="utf-8")
    print(f"{len(linhas) - 1} linhas geradas em {destino}")


if __name__ == "__main__":
    main()
