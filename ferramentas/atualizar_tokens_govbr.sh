#!/usr/bin/env bash
# Regera, a partir do pacote oficial @govbr-ds/tokens (licença MIT, SERPRO), sem alterar o
# conteúdo dos arquivos originais:
#   assets/vendor/govbr-ds-tokens-<versão>/govbr-ds-tokens.css   (tokens globais, tema claro
#                                                                  e tokens dos componentes)
#   assets/vendor/govbr-ds-tokens-<versão>/govbr-ds-contraste.css (Modo Contraste do tema claro,
#                                                                  carregado por último na página)
# Uso: bash ferramentas/atualizar_tokens_govbr.sh [versão]   (padrão: 4.0.0-next.39)
set -euo pipefail
VERSAO="${1:-4.0.0-next.39}"
RAIZ="$(cd "$(dirname "$0")/.." && pwd)"
DESTINO="$RAIZ/assets/vendor/govbr-ds-tokens-$VERSAO"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
( cd "$TMP" && npm pack "@govbr-ds/tokens@$VERSAO" --silent >/dev/null && tar -xzf ./*.tgz )
P="$TMP/package/dist/css"
mkdir -p "$DESTINO"
cp "$TMP/package/LICENSE" "$DESTINO/LICENSE"
COMPONENTES="button card divider footer formLabel header institutionalBar loading message select skipLink tag tooltip"
{
  echo "/*!"
  echo " * Padrão Digital de Governo (gov.br DS) — @govbr-ds/tokens $VERSAO"
  echo " * Copyright (c) 2022 SERPRO — Licença MIT (ver LICENSE nesta pasta)."
  echo " * Arquivos originais concatenados SEM alteração, nesta ordem:"
  echo " *   dist/css/tokens.css, dist/css/theme/light/tokens.css e"
  echo " *   dist/css/components/{button,card,divider,footer,formLabel,header,"
  echo " *   institutionalBar,loading,message,select,skipLink,tag,tooltip}/tokens.css"
  echo " * Regerar com: ferramentas/atualizar_tokens_govbr.sh"
  echo " */"
  cat "$P/tokens.css"; echo
  cat "$P/theme/light/tokens.css"; echo
  for c in $COMPONENTES; do echo "/* --- componente: $c --- */"; cat "$P/components/$c/tokens.css"; echo; done
} > "$DESTINO/govbr-ds-tokens.css"
{
  echo "/*!"
  echo " * Padrão Digital de Governo (gov.br DS) — @govbr-ds/tokens $VERSAO"
  echo " * Copyright (c) 2022 SERPRO — Licença MIT (ver LICENSE nesta pasta)."
  echo " * Modo Contraste do tema claro: arquivo original dist/css/theme/light/contrast-mode.css,"
  echo " * SEM alteração. Ativado por data-contrast=\"enabled\" nas áreas de fundo escuro; deve ser"
  echo " * o último estilo da página (gov.br DS, Guia para aplicações web)."
  echo " * Regerar com: ferramentas/atualizar_tokens_govbr.sh"
  echo " */"
  cat "$P/theme/light/contrast-mode.css"
} > "$DESTINO/govbr-ds-contraste.css"
echo "Gerados: $DESTINO/govbr-ds-tokens.css e $DESTINO/govbr-ds-contraste.css"
