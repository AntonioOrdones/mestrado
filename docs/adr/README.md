# Registros de decisão de arquitetura (ADR)

Cada registro descreve uma decisão relevante, o contexto em que foi tomada, as alternativas consideradas e as consequências. O formato segue a proposta de Michael Nygard (2011), adaptada para português.

| Nº | Decisão | Situação |
| --- | --- | --- |
| [0001](0001-pagina-estatica-sem-compilacao.md) | Página estática, sem etapa de compilação para executar, com módulos UMD testáveis em Node | Aceita, alterada pela 0006 |
| [0002](0002-precedencia-dos-padroes-visuais.md) | Precedência: legislação, gov.br DS como sistema-base (v4 e, subsidiariamente, v3) e PMDF como camada de adaptação | Aceita (revista na 3.1.0; complementada pelas 0007 e 0008) |
| [0003](0003-leitura-por-jsonp.md) | Leitura da planilha por JSONP no endpoint gviz, com seleção de colunas | Aceita |
| [0004](0004-protecao-do-anonimato.md) | Proteção do anonimato na publicação dos dados e na tela | Aceita |
| [0005](0005-marca-oficial-do-riv.md) | Uso da marca oficial extraída do Regulamento de Identidade Visual | Aceita |
| [0006](0006-ferramental-e-boas-praticas-do-govbr.md) | Ferramental e boas práticas de código do gov.br DS (Sass, Biome, stylelint, classes e componentes) | Aceita (alternativa revista pela 0008) |
| [0007](0007-fundamentos-visuais.md) | Fundamentos visuais: papéis do gov.br DS, valores da PMDF, componentes só com *tokens* semânticos e Modo Contraste | Aceita |
| [0008](0008-componentes-do-govbr.md) | Componentes: diretriz e *tokens* de componente do gov.br DS v4 no código do painel, com os valores da PMDF; nada do código da v3 | Aceita |
| [0009](0009-conferencia-govbr-3-7-e-utilitarios.md) | Conferência com os fundamentos e utilitários do gov.br DS 3.7.0: pausa da atualização automática, pulso finito, matriz sem depender do mouse, elevação do menu preso; utilitários não carregados | Aceita |
| [0010](0010-barra-de-acessibilidade-alto-contraste-e-movimento.md) | Barra de acessibilidade do eMAG, alto contraste como camada de *tokens* e controle de animações, com a escolha no endereço (nada gravado no navegador) | Aceita |
| [0011](0011-vlibras.md) | Libras pelo VLibras do usuário (extensão, programa ou aplicativo), sem o *widget* na página | Substituída pela 0015 |
| [0012](0012-templates-e-dashboard.md) | *Templates* Base, Erro e *dashboard* do gov.br: três páginas com as mesmas partes, página de erro, estados sem dados, rolagem com sombra e dica; sem personalização de painéis | Aceita |
| [0013](0013-paginas-de-documentacao.md) | Páginas de documentação (metodologia, privacidade e ética, uso de IA e licença) geradas do Markdown, com as partes comuns do painel e fórmulas em MathML | Aceita |
| [0014](0014-revisao-govbr-v4.md) | Revisão dos fundamentos, padrões e componentes do gov.br DS v4 (elementos obrigatórios, condicionais e opcionais) à luz do PMDF DS, com a 3.7.0 subsidiária | Aceita |
| [0015](0015-widget-vlibras.md) | *Widget* do VLibras em todas as páginas, carregado de `vlibras.gov.br` por um arquivo local, com a política de segurança aberta a esse serviço e ao seu CDN oficial | Aceita |
| [0016](0016-publicacao-a-cada-envio.md) | Publicação da planilha pública a cada envio do formulário, com as colunas localizadas pelo título das perguntas, configuração em um passo e recusa de publicar com a planilha de respostas aberta | Aceita |
| [0017](0017-meta-por-analise-de-poder.md) | Meta de respostas pela análise de poder estatístico (teste F global da regressão linear múltipla, F não central), calculada no navegador com os parâmetros de `config.js` | Aceita |

Para propor uma nova decisão, copie um registro existente, use o próximo número e abra um *pull request*.
