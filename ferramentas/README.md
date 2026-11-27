# Ferramentas

Programas auxiliares. Nenhum deles é necessário para abrir o painel.

| Arquivo | O que faz | Requisitos |
|---|---|---|
| [`apps-script/publicar-planilha-publica.gs`](apps-script/publicar-planilha-publica.gs) | Gera a planilha pública anonimizada a partir da planilha de respostas (roda no Google Apps Script). Ver [`../docs/configurar-planilha.md`](../docs/configurar-planilha.md) | Conta Google com acesso às duas planilhas |
| [`gerar_dados_sinteticos.py`](gerar_dados_sinteticos.py) | Regera os dados de demonstração em `dados/` (semente fixa 2026) | Python 3 e NumPy |
| [`gerar_referencias.py`](gerar_referencias.py) | Recalcula, de forma independente, os valores esperados pelos testes (`tests/referencias.json`) | Python 3, NumPy e SciPy |
| [`extrair_marca_riv.py`](extrair_marca_riv.py) | Extrai a assinatura vertical oficial da PMDF do PDF do Regulamento de Identidade Visual | Python 3, Pillow e Poppler (`pdftocairo`) |
| [`atualizar_tokens_govbr.sh`](atualizar_tokens_govbr.sh) | Atualiza os *tokens* do gov.br DS a partir do pacote oficial `@govbr-ds/tokens` | Bash e npm |

Versões usadas na geração dos arquivos deste pacote: Python 3, NumPy 2.5.3, SciPy 1.18.1, Node.js 22.
