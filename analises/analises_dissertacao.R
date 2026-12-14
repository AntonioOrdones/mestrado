# Recorte historico de 02/12/2026 (80 respostas publicas).
# Nao reproduz a analise final de 179 respostas; veja README.md.
# =============================================================================
# Análises estatísticas da dissertação
#
# "Políticas e práticas de gestão de pessoas e sua influência na identidade
# organizacional: percepções dos servidores da Polícia Militar do Distrito
# Federal" — Antonio Ordones Neto, Mestrado Profissional em Administração
# Pública (PGAP/UnB), 2026.
#
# Reproduz os resultados estatísticos do Capítulo 4 e os valores do Apêndice F
# (memória de cálculo) a partir das exportações CSV da planilha pública
# anonimizada do Painel People Analytics PMDF. Instruções em README.md.
#
# Entradas (nunca versionadas no repositório):
#   respostas.csv  exportação da aba "respostas" da planilha pública
#   evolucao.csv   exportação da aba "evolucao" (usada só na estabilidade das médias)
# Saídas: tabelas CSV e registro da sessão na pasta resultados/.
#
# Uso:  Rscript analises_dissertacao.R [respostas.csv] [evolucao.csv]
# Requer R >= 4.5 e os pacotes lavaan, semTools, psych, car, boot e nortest.
# =============================================================================

args <- commandArgs(trailingOnly = TRUE)
ARQUIVO <- if (length(args) >= 1) args[1] else "respostas.csv"
ARQUIVO_EVOLUCAO <- if (length(args) >= 2) args[2] else "evolucao.csv"
SAIDA <- "resultados"

pacotes <- c("lavaan", "semTools", "psych", "car", "boot", "nortest")
faltam <- pacotes[!vapply(pacotes, requireNamespace, logical(1), quietly = TRUE)]
if (length(faltam)) stop("Instale os pacotes: ", paste(faltam, collapse = ", "))
suppressPackageStartupMessages(invisible(lapply(pacotes, library, character.only = TRUE)))
options(width = 200)

dir.create(SAIDA, showWarnings = FALSE)
gravar <- function(tabela, nome) {
  write.csv(tabela, file.path(SAIDA, nome), row.names = FALSE, fileEncoding = "UTF-8")
}
secao <- function(titulo) cat("\n==", titulo, "==\n")

# -----------------------------------------------------------------------------
# 1. Leitura e preparação dos dados (Apêndice F, seção F.1)
# -----------------------------------------------------------------------------
secao("Leitura e preparação")
bruto <- read.csv(ARQUIVO, stringsAsFactors = FALSE, check.names = FALSE,
                  encoding = "UTF-8", colClasses = "character")
cat("Registros na base pública:", nrow(bruto), "\n")

codigos <- c(paste0("TDE", 1:5), paste0("REL", 1:5), paste0("CDT", 1:4),
             paste0("ACD", 1:5), paste0("EIO", 1:6))
dims <- list(TDE = paste0("TDE", 1:5), REL = paste0("REL", 1:5), CDT = paste0("CDT", 1:4),
             ACD = paste0("ACD", 1:5), EIO = paste0("EIO", 1:6))

# Rótulos da escala convertidos em 1 a 5; qualquer outro conteúdo é ausente.
likert <- function(x) {
  s <- gsub("\\s+", " ", trimws(tolower(gsub("[,.;:]", " ", x))))
  out <- rep(NA_real_, length(s))
  out[s == "discordo totalmente"] <- 1
  out[s == "discordo"] <- 2
  out[s == "nem concordo nem discordo"] <- 3
  out[s == "concordo"] <- 4
  out[s == "concordo totalmente"] <- 5
  out
}

# Consentimento: texto com "concordo em participar" que não começa por "não".
consentiu <- grepl("concordo em participar", tolower(bruto[[2]])) &
  !grepl("^n[aã]o", tolower(bruto[[2]]))
cat("Com consentimento:", sum(consentiu), " recusas:", sum(!consentiu), "\n")
d <- bruto[consentiu, ]

# Colunas 3 a 27: os 25 itens, na ordem do instrumento (1.1 a 5.6).
X <- as.data.frame(sapply(3:27, function(j) likert(d[[j]])))
names(X) <- codigos
nao_reconhecidos <- sum(sapply(3:27, function(j) sum(d[[j]] != "" & is.na(likert(d[[j]])))))
cat("Valores não reconhecidos nos itens:", nao_reconhecidos, "\n")

# Perfil publicado (colunas 28 a 31), nas categorias agregadas do painel.
genero <- function(v) {
  s <- tolower(trimws(v))
  ifelse(s == "", NA, ifelse(s == "feminino", "Feminino", ifelse(s == "masculino", "Masculino",
         ifelse(grepl("^prefiro n", s), "Prefiro não informar", "Outro"))))
}
escolaridade <- function(v) {
  s <- tolower(trimws(v))
  ifelse(s == "", NA, ifelse(grepl("p[oó]s|especializ|mestrad|doutor|mba", s), "Pós-graduação",
         ifelse(grepl("superior|gradua|faculdade", s), "Ensino superior",
                ifelse(grepl("m[eé]dio|fundamental", s), "Até o ensino médio", "Outra"))))
}
perfil <- data.frame(
  idade = ifelse(trimws(d[[28]]) == "", NA, trimws(d[[28]])),
  genero = genero(d[[29]]),
  escolaridade = escolaridade(d[[30]]),
  tempo = ifelse(trimws(d[[31]]) == "", NA, trimws(d[[31]])),
  stringsAsFactors = FALSE
)
tab_perfil <- do.call(rbind, lapply(names(perfil), function(v) {
  t <- table(perfil[[v]], useNA = "always")
  data.frame(variavel = v, categoria = ifelse(is.na(names(t)), "Não informado ou suprimido", names(t)),
             n = as.vector(t), pct = as.vector(100 * t / sum(t)))
}))
gravar(tab_perfil, "perfil.csv")
print(tab_perfil, digits = 3, row.names = FALSE)

ausentes <- colSums(is.na(X))
cat("Respostas ausentes:", sum(ausentes), "de", prod(dim(X)), "\n")
print(ausentes[ausentes > 0])
praticas_completas <- complete.cases(X[, 1:19])
eio_completa <- complete.cases(X[, 20:25])
cat("Práticas completas:", sum(praticas_completas),
    " todos os itens:", sum(praticas_completas & eio_completa), "\n")

# Escore da pessoa em cada dimensão: média dos itens respondidos (F1).
S <- as.data.frame(sapply(dims, function(it) {
  m <- rowMeans(X[, it, drop = FALSE], na.rm = TRUE)
  m[is.nan(m)] <- NA
  m
}))

# -----------------------------------------------------------------------------
# 2. Estatísticas descritivas e confiabilidade (F.2 e F.4)
# -----------------------------------------------------------------------------
secao("Itens")
itab <- do.call(rbind, lapply(codigos, function(k) {
  v <- X[[k]][!is.na(X[[k]])]
  data.frame(item = k, n = length(v), M = mean(v), DP = sd(v), Mdn = median(v), min = min(v), max = max(v),
             assim = psych::skew(v, type = 2), curt = psych::kurtosi(v, type = 2),
             disc = 100 * mean(v <= 2), neutro = 100 * mean(v == 3), conc = 100 * mean(v >= 4))
}))
gravar(itab, "itens_descritivas.csv")
print(itab, digits = 3, row.names = FALSE)

# Intervalo de Feldt (1965) para o alfa (F11).
feldt <- function(a, n, k) {
  gl1 <- n - 1
  gl2 <- (n - 1) * (k - 1)
  c(1 - (1 - a) * qf(0.975, gl1, gl2), 1 - (1 - a) * qf(0.025, gl1, gl2))
}
# Faixas de leitura do painel: meta >= 3,50; atenção de 2,50 a 3,49; crítico < 2,50.
faixa <- function(m) ifelse(m >= 3.5, "meta", ifelse(m >= 2.5, "atencao", "critico"))

secao("Dimensões")
dtab <- do.call(rbind, lapply(names(dims), function(k) {
  v <- S[[k]][!is.na(S[[k]])]
  n <- length(v)
  it <- X[, dims[[k]]]
  cc <- it[complete.cases(it), ]
  kk <- ncol(cc)
  a <- psych::alpha(cc, warnings = FALSE, check.keys = FALSE)$total$raw_alpha
  ic_a <- feldt(a, nrow(cc), kk)
  todas <- unlist(it)
  todas <- todas[!is.na(todas)]
  data.frame(dim = k, n = n, M = mean(v), DP = sd(v),
             IC95l = mean(v) - qt(0.975, n - 1) * sd(v) / sqrt(n),
             IC95u = mean(v) + qt(0.975, n - 1) * sd(v) / sqrt(n),
             Mdn = median(v), Q1 = quantile(v, 0.25, type = 7), Q3 = quantile(v, 0.75, type = 7),
             min = min(v), max = max(v), assim = psych::skew(v, type = 2), curt = psych::kurtosi(v, type = 2),
             situacao = faixa(mean(v)), conc = 100 * mean(todas >= 4), disc = 100 * mean(todas <= 2),
             n_alpha = nrow(cc), k = kk, alpha = a, alpha_l = ic_a[1], alpha_u = ic_a[2],
             criticos = sum(v < 2.5))
}))
gravar(dtab, "dimensoes_descritivas.csv")
print(dtab, digits = 3, row.names = FALSE)
todos <- unlist(X)
todos <- todos[!is.na(todos)]
cat("Clima geral: concordância", round(100 * mean(todos >= 4), 1), "% de", length(todos),
    "respostas; discordância", round(100 * mean(todos <= 2), 1), "%\n")

# -----------------------------------------------------------------------------
# 3. Casos atípicos e distribuição dos dados (F.3)
# -----------------------------------------------------------------------------
secao("Casos atípicos e normalidade")
Z <- scale(X)
cat("Escores |z| > 3,29 nos itens:", sum(abs(Z) > 3.29, na.rm = TRUE), "\n")
Xc <- X[complete.cases(X), ]
D2 <- mahalanobis(Xc, colMeans(Xc), cov(Xc))
d2_critico <- qchisq(0.999, df = ncol(X))
cat("Mahalanobis: casos completos", nrow(Xc), " D2 crítico", round(d2_critico, 2),
    " acima do crítico:", sum(D2 > d2_critico), " D2 máximo", round(max(D2), 2), "\n")
normalidade <- do.call(rbind, lapply(names(dims), function(k) {
  v <- na.omit(S[[k]])
  l <- nortest::lillie.test(v)
  s <- shapiro.test(v)
  data.frame(dim = k, D = unname(l$statistic), p_D = l$p.value, W = unname(s$statistic), p_W = s$p.value)
}))
gravar(normalidade, "normalidade.csv")
print(normalidade, digits = 3, row.names = FALSE)
mar <- psych::mardia(Xc, plot = FALSE)
cat("Mardia: b1p", round(mar$b1p, 2), " assimetria", round(mar$skew, 2), " p", signif(mar$p.skew, 3),
    " b2p", round(mar$b2p, 2), " curtose z", round(mar$kurtosis, 2), " p", signif(mar$p.kurt, 3), "\n")
cat("Itens com |assimetria| > 2:", sum(abs(itab$assim) > 2), " |curtose| > 7:", sum(abs(itab$curt) > 7),
    " máximos:", round(max(abs(itab$assim)), 2), "e", round(max(abs(itab$curt)), 2), "\n")

# -----------------------------------------------------------------------------
# 4. Correlações e matriz de prioridade (F.6 e F.10)
# -----------------------------------------------------------------------------
secao("Correlações de Pearson (exclusão par a par)")
pares <- combn(names(dims), 2)
ctab <- do.call(rbind, lapply(seq_len(ncol(pares)), function(i) {
  a <- pares[1, i]
  b <- pares[2, i]
  ok <- complete.cases(S[, c(a, b)])
  ct <- cor.test(S[ok, a], S[ok, b])
  sp <- suppressWarnings(cor.test(S[ok, a], S[ok, b], method = "spearman"))
  data.frame(a = a, b = b, n = sum(ok), r = unname(ct$estimate), p = ct$p.value,
             l = ct$conf.int[1], u = ct$conf.int[2], rho = unname(sp$estimate), p_rho = sp$p.value)
}))
gravar(ctab, "correlacoes.csv")
print(ctab, digits = 3, row.names = FALSE)

# Regras do painel (REGRAS_PLANO): cortes de 3,50 na média e de 0,50 na correlação.
secao("Matriz de prioridade")
regras <- list(agir = c("Agir agora", "Máxima", "Meses 0 a 8"), observar = c("Observar", "Alta", "Meses 1 a 9"),
               manter = c("Manter", "Média", "Meses 2 a 8"), forte = c("Ponto forte", "Consolidar", "Meses 0 a 12"))
prioridades <- do.call(rbind, lapply(c("TDE", "REL", "CDT", "ACD"), function(k) {
  r <- ctab$r[ctab$a == k & ctab$b == "EIO"]
  m <- dtab$M[dtab$dim == k]
  q <- if (m < 3.5 && r >= 0.5) "agir" else if (m >= 3.5 && r >= 0.5) "forte" else if (m < 3.5) "observar" else "manter"
  data.frame(pratica = k, media = m, r_identidade = r, quadrante = regras[[q]][1],
             prioridade = regras[[q]][2], janela = regras[[q]][3])
}))
gravar(prioridades, "prioridades.csv")
print(prioridades, digits = 3, row.names = FALSE)

# -----------------------------------------------------------------------------
# 5. Regressão linear múltipla (F.7)
# -----------------------------------------------------------------------------
secao("Regressão linear múltipla")
R <- S[complete.cases(S), ]
m <- lm(EIO ~ TDE + REL + CDT + ACD, data = R)
sm <- summary(m)
print(sm)
p_global <- pf(sm$fstatistic[1], sm$fstatistic[2], sm$fstatistic[3], lower.tail = FALSE)
V <- car::hccm(m, type = "hc3")   # erros-padrão HC3 (F24)
ep3 <- sqrt(diag(V))
b <- coef(m)
t3 <- b / ep3
p3 <- 2 * pt(abs(t3), df = m$df.residual, lower.tail = FALSE)
Rz <- as.data.frame(scale(R))
mz <- lm(EIO ~ TDE + REL + CDT + ACD, data = Rz)   # coeficientes padronizados (F25)

# Intervalos BCa dos coeficientes padronizados: 5.000 reamostragens dos participantes,
# padronizando as variáveis em cada reamostra (F26). Não mude a ordem destas linhas:
# a semente precisa vir imediatamente antes do boot() para reproduzir os intervalos.
set.seed(2026)
coef_padronizados <- function(dados, idx) {
  dd <- as.data.frame(scale(dados[idx, ]))
  coef(lm(EIO ~ TDE + REL + CDT + ACD, data = dd))[-1]
}
bt <- boot(R, coef_padronizados, R = 5000)
bca <- t(sapply(1:4, function(i) boot.ci(bt, type = "bca", index = i)$bca[4:5]))

rtab <- data.frame(pred = names(b)[-1], b = b[-1], EP_HC3 = ep3[-1], t_HC3 = t3[-1], p_HC3 = p3[-1],
                   beta = coef(mz)[-1], beta_l_bca = bca[, 1], beta_u_bca = bca[, 2],
                   VIF = car::vif(m), tol = 1 / car::vif(m))
gravar(rtab, "regressao.csv")
print(rtab, digits = 3, row.names = FALSE)

bp <- car::ncvTest(m)                     # Breusch-Pagan (escore em função dos ajustados)
sw <- shapiro.test(residuals(m))
cook <- cooks.distance(m)
dw <- car::durbinWatsonTest(m)$dw         # depois do boot(): o teste também sorteia números
L <- cbind(0, diag(4))
wald <- as.numeric(t(L %*% b) %*% solve(L %*% V %*% t(L)) %*% (L %*% b)) / 4
diagnosticos <- data.frame(
  medida = c("n", "intercepto", "EP_HC3_intercepto", "R2", "R2_ajustado", "F", "gl1", "gl2", "p",
             "Wald_HC3_F", "Wald_HC3_p", "Breusch_Pagan_chi2", "Breusch_Pagan_gl", "Breusch_Pagan_p",
             "Shapiro_Wilk_W_residuos", "Shapiro_Wilk_p", "Cook_maximo", "Durbin_Watson", "alavancagem_maxima"),
  valor = c(nrow(R), b[1], ep3[1], sm$r.squared, sm$adj.r.squared, sm$fstatistic[1], sm$fstatistic[2],
            sm$fstatistic[3], p_global, wald, pf(wald, 4, m$df.residual, lower.tail = FALSE),
            bp$ChiSquare, bp$Df, bp$p, sw$statistic, sw$p.value, max(cook), dw, max(hatvalues(m)))
)
gravar(diagnosticos, "regressao_diagnosticos.csv")
print(diagnosticos, digits = 4, row.names = FALSE)

# -----------------------------------------------------------------------------
# 6. Poder estatístico e tamanho da amostra (F.9)
# -----------------------------------------------------------------------------
secao("Poder estatístico (teste F global, distribuição F não central)")
poder <- function(n, u, f2, alfa = 0.05) {
  v <- n - u - 1
  pf(qf(1 - alfa, u, v), u, v, ncp = f2 * n, lower.tail = FALSE)
}
n_min <- 10
while (poder(n_min, 4, 0.10) < 0.95) n_min <- n_min + 1
f2_obs <- sm$r.squared / (1 - sm$r.squared)
tab_poder <- data.frame(
  medida = c("n_minimo_f2_0.10_poder_0.95", "poder_no_minimo", "F_critico_no_minimo", "lambda_no_minimo",
             "n_analisado", "poder_f2_0.10_n_analisado", "F_critico_n_analisado", "f2_observado",
             "poder_f2_observado_n_analisado"),
  valor = c(n_min, poder(n_min, 4, 0.10), qf(0.95, 4, n_min - 5), 0.10 * n_min,
            nrow(R), poder(nrow(R), 4, 0.10), qf(0.95, 4, nrow(R) - 5), f2_obs, poder(nrow(R), 4, f2_obs))
)
gravar(tab_poder, "poder.csv")
print(tab_poder, digits = 4, row.names = FALSE)

# -----------------------------------------------------------------------------
# 7. Análise fatorial confirmatória, confiabilidade e validade (F.4 e F.5)
# -----------------------------------------------------------------------------
secao("Análise fatorial confirmatória (MLR, FIML)")
modelo_afc <- "
TDE =~ TDE1 + TDE2 + TDE3 + TDE4 + TDE5
REL =~ REL1 + REL2 + REL3 + REL4 + REL5
CDT =~ CDT1 + CDT2 + CDT3 + CDT4
ACD =~ ACD1 + ACD2 + ACD3 + ACD4 + ACD5
EIO =~ EIO1 + EIO2 + EIO3 + EIO4 + EIO5 + EIO6
"
fit <- cfa(modelo_afc, data = X, estimator = "MLR", missing = "ml")
indices <- c("chisq", "df", "pvalue", "chisq.scaled", "df.scaled", "pvalue.scaled", "chisq.scaling.factor",
             "baseline.chisq", "baseline.df", "cfi", "tli", "rmsea", "cfi.robust", "tli.robust", "rmsea.robust",
             "rmsea.ci.lower.robust", "rmsea.ci.upper.robust", "srmr", "logl", "npar", "aic", "bic", "ntotal")
ajuste <- fitMeasures(fit, indices)
gravar(data.frame(indice = names(ajuste), valor = as.numeric(ajuste)), "afc_ajuste.csv")
print(round(ajuste, 4))

st <- standardizedSolution(fit)
cargas <- subset(st, op == "=~")
gravar(cargas, "afc_cargas.csv")
print(cargas[, c("lhs", "rhs", "est.std", "se", "z", "pvalue")], digits = 3, row.names = FALSE)

cc <- tapply(cargas$est.std, cargas$lhs, function(l) sum(l)^2 / (sum(l)^2 + sum(1 - l^2)))   # F13
vme <- tapply(cargas$est.std, cargas$lhs, function(l) mean(l^2))                             # F13
omega <- unlist(semTools::compRelSEM(fit))   # F12: variância observada da soma no denominador
confiab <- data.frame(dim = names(dims), CC = as.numeric(cc[names(dims)]), VME = as.numeric(vme[names(dims)]),
                      raiz_VME = sqrt(as.numeric(vme[names(dims)])), omega = as.numeric(omega[names(dims)]))
gravar(confiab, "afc_confiabilidade.csv")
print(confiab, digits = 3, row.names = FALSE)

latentes <- subset(st, op == "~~" & lhs != rhs & lhs %in% names(dims) & rhs %in% names(dims))
gravar(latentes, "afc_correlacoes_latentes.csv")
print(latentes[, c("lhs", "rhs", "est.std", "se", "pvalue", "ci.lower", "ci.upper")], digits = 3, row.names = FALSE)
r_lat <- lavInspect(fit, "cor.lv")
fornell <- r_lat^2
diag(fornell) <- vme[rownames(fornell)]
cat("Fornell-Larcker (diagonal = VME; fora dela = r2 latente):\n")
print(round(fornell, 3))

htmt <- semTools::htmt(modelo_afc, data = X, missing = "listwise", htmt2 = FALSE)   # F14
gravar(data.frame(dim = rownames(htmt), as.data.frame(unclass(htmt)), check.names = FALSE), "htmt.csv")
cat("HTMT:\n")
print(round(htmt, 3))
mi <- modindices(fit, sort. = TRUE, maximum.number = 8)
print(mi[, c("lhs", "op", "rhs", "mi", "epc", "sepc.all")], digits = 3)

# -----------------------------------------------------------------------------
# 8. Modelos estruturais (F.8)
# -----------------------------------------------------------------------------
secao("Modelo 1: práticas latentes como preditoras")
f1 <- sem(paste(modelo_afc, "EIO ~ TDE + REL + CDT + ACD", sep = "\n"), data = X, estimator = "MLR", missing = "ml")
s1 <- subset(standardizedSolution(f1), op == "~")
gravar(s1, "mee_modelo1.csv")
print(s1[, c("lhs", "rhs", "est.std", "se", "z", "pvalue", "ci.lower", "ci.upper")], digits = 3, row.names = FALSE)

secao("Modelo 2: fator de segunda ordem (PPGP)")
f2 <- sem(paste(modelo_afc, "PPGP =~ TDE + REL + CDT + ACD", "EIO ~ PPGP", sep = "\n"),
          data = X, estimator = "MLR", missing = "ml")
s2 <- subset(standardizedSolution(f2), op == "~" | (op == "=~" & lhs == "PPGP"))
gravar(s2, "mee_modelo2.csv")
print(s2[, c("lhs", "op", "rhs", "est.std", "se", "z", "pvalue", "ci.lower", "ci.upper")], digits = 3, row.names = FALSE)

secao("Comparação dos modelos")
dif <- lavTestLRT(fit, f2)   # diferença escalonada de Satorra e Bentler (2001), F30
print(dif)
comparacao <- data.frame(
  modelo = c("Modelo 1", "Modelo 2"),
  R2_identidade = c(inspect(f1, "r2")["EIO"], inspect(f2, "r2")["EIO"]),
  chisq = c(fitMeasures(f1, "chisq"), fitMeasures(f2, "chisq")),
  gl = c(fitMeasures(f1, "df"), fitMeasures(f2, "df")),
  fator_escala = c(fitMeasures(f1, "chisq.scaling.factor"), fitMeasures(f2, "chisq.scaling.factor")),
  cfi_robusto = c(fitMeasures(f1, "cfi.robust"), fitMeasures(f2, "cfi.robust")),
  tli_robusto = c(fitMeasures(f1, "tli.robust"), fitMeasures(f2, "tli.robust")),
  rmsea_robusto = c(fitMeasures(f1, "rmsea.robust"), fitMeasures(f2, "rmsea.robust")),
  srmr = c(fitMeasures(f1, "srmr"), fitMeasures(f2, "srmr")),
  logl = c(fitMeasures(f1, "logl"), fitMeasures(f2, "logl")),
  parametros = c(fitMeasures(f1, "npar"), fitMeasures(f2, "npar")),
  aic = c(fitMeasures(f1, "aic"), fitMeasures(f2, "aic")),
  bic = c(fitMeasures(f1, "bic"), fitMeasures(f2, "bic")),
  dif_chisq_escalonada = c(NA, dif[2, "Chisq diff"]),
  dif_gl = c(NA, dif[2, "Df diff"]),
  dif_p = c(NA, dif[2, "Pr(>Chisq)"])
)
gravar(comparacao, "mee_comparacao.csv")
print(comparacao, digits = 4, row.names = FALSE)

# -----------------------------------------------------------------------------
# 9. Indicadores complementares e estabilidade das médias (F.11)
# -----------------------------------------------------------------------------
secao("Indicadores complementares")
critico <- function(v) !is.na(v) & v < 2.5
ok <- !is.na(S$ACD) & !is.na(S$CDT)
cat("Situação crítica em ACD e CDT: ambas", sum(critico(S$ACD) & critico(S$CDT) & ok),
    " só ACD", sum(critico(S$ACD) & !critico(S$CDT) & ok), " só CDT", sum(!critico(S$ACD) & critico(S$CDT) & ok),
    " nenhuma", sum(!critico(S$ACD) & !critico(S$CDT) & ok), "\n")
for (k in names(S)) {
  cat(k, ": críticos", sum(critico(S[[k]])), "(", round(100 * mean(critico(S[[k]])), 1), "%); na meta",
      sum(S[[k]] >= 3.5, na.rm = TRUE), "(", round(100 * mean(S[[k]] >= 3.5, na.rm = TRUE), 1), "%)\n")
}
cat("Identidade igual ou superior a 4:", sum(S$EIO >= 4, na.rm = TRUE), "(",
    round(100 * mean(S$EIO >= 4, na.rm = TRUE), 1), "%)\n")

if (file.exists(ARQUIVO_EVOLUCAO)) {
  ev <- read.csv(ARQUIVO_EVOLUCAO, check.names = FALSE)
  names(ev)[1] <- "n"
  ultimos <- tail(ev, 4)                          # quatro últimos blocos de cinco respostas
  meio <- 5 * round(max(ev$n) / 10)               # metade das respostas, em múltiplo de 5
  estabilidade <- data.frame(
    dim = names(dims),
    amplitude_ultimos_4_blocos = sapply(names(dims), function(k) diff(range(ultimos[[k]]))),
    variacao_metade_ao_total = sapply(names(dims), function(k) ev[ev$n == max(ev$n), k] - ev[ev$n == meio, k])
  )
  gravar(estabilidade, "estabilidade.csv")
  cat("Blocos de cinco respostas:", nrow(ev), " (de", meio, "a", max(ev$n), "respostas na variação)\n")
  print(estabilidade, digits = 3, row.names = FALSE)
} else {
  cat("Arquivo", ARQUIVO_EVOLUCAO, "não encontrado: estabilidade das médias não calculada.\n")
}

# -----------------------------------------------------------------------------
# 10. Registro da sessão
# -----------------------------------------------------------------------------
writeLines(capture.output(sessionInfo()), file.path(SAIDA, "sessao.txt"))
cat("\nVersões: R", paste(R.version$major, R.version$minor, sep = "."),
    paste(sapply(pacotes, function(p) paste(p, as.character(packageVersion(p)))), collapse = "; "), "\n")
cat("Resultados gravados em", normalizePath(SAIDA), "\n")
