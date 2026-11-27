# Histórico de mudanças

Formato inspirado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/); as versões seguem o [Versionamento Semântico](https://semver.org/lang/pt-BR/).

## [3.0.0] — 2026-11-27

### Mudou
- **Instituição**: o painel passa a atender a Polícia Militar do Distrito Federal (antes, Sociedade de Transportes Coletivos de Brasília — TCB). Textos institucionais, população de referência (N = 11.300) e rótulos da EIO passam a vir de `config.js`.
- **Identidade visual**: Regulamento de Identidade Visual da PMDF (Portaria nº 1.299/2022) e PMDF Design System sobre o Padrão Digital de Governo (gov.br DS v4, com a v3 subsidiária). Marca oficial extraída do RIV.
- **Arquitetura**: arquivo único dividido em módulos testáveis (UMD), sem etapa de compilação; bibliotecas e fontes hospedadas no repositório com versões fixas.
- **Gráficos**: cores de situação no lugar de cores por tema; minigráficos no lugar do gráfico de cinco linhas; perfil em barras (rosca só para 2 ou 3 partes); par do Venn e tema da dispersão escolhidos pelos dados; rótulos que se adaptam a telas estreitas; legendas para todas as marcas.
- **Faixas de correlação**: legenda completa, com a faixa “desprezível” (Hinkle; Wiersma; Jurs, 2003); a matriz de prioridade passa a falar em ligação “alta” e “baixa”.

### Acrescentou
- *Script* de publicação da planilha pública (`ferramentas/apps-script/`): minimização, sem data e sem texto livre, lotes, k-anonimato (k = 5) e supressão monotônica; abas agregadas “coleta” e “evolucao”.
- Proteções na tela: visões individuais só com 10 ou mais respostas; evolução das médias em blocos de 5.
- Testes automáticos contra NumPy/SciPy, validação de HTML e integração contínua; publicação pelo GitHub Pages.
- Política de segurança de conteúdo; modo intranet (CSV no próprio servidor).
- Documentação: metodologia, dicionário de dados, configuração, privacidade e ética, acessibilidade, design system, marca, uso de IA, publicação e registros de decisão.

### Corrigiu
- Leitura de colunas: removida a via que, em caso de erro, baixava todas as colunas (inclusive e-mail).
- Letra α exibida como “A” nos cabeçalhos em caixa-alta.
- Rótulo “neutro” sobreposto à primeira barra; rótulos sobrepostos na matriz de prioridade e no Venn; tabela do α cortada.

## [2.0] — 2026-07-14

Painel da pesquisa na TCB, em arquivo HTML único, com leitura ao vivo da planilha (JSONP/gviz), 16 seções, textos “Como ler” e seção de método.
