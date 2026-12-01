# ADR-0016 · Publicação a cada envio do formulário, pela estrutura real das perguntas

- **Situação**: aceita
- **Data**: 2026-11-30
- **Complementa**: [ADR-0003](0003-leitura-por-jsonp.md) e [ADR-0004](0004-protecao-do-anonimato.md)

## Contexto

O formulário aplicado na PMDF tem 35 colunas: além das previstas (consentimento, 25 itens, faixa etária, gênero, escolaridade e tempo na instituição), traz natureza da atividade, Unidade Policial Militar (texto livre), posto ou graduação e o e-mail de quem pede os resultados. O *script* de publicação lia colunas por posição fixa (tempo na coluna AE, e-mail na AF): com o formulário real, publicaria a natureza da atividade no lugar do tempo de serviço. A planilha pública era atualizada uma vez por dia, e o autor pediu que o painel acompanhasse as respostas do formulário.

A planilha de respostas tinha sido publicada na Web. Com ela, qualquer pessoa com o endereço veria e-mails, unidades e postos.

## Decisão

1. **Colunas pelo título da pergunta** (`CONFIG.CABECALHOS`): o *script* localiza consentimento, carimbo, os 25 itens (conferindo número e ordem pelas dimensões do título), faixa etária, gênero, escolaridade e tempo na instituição, e lê só essas colunas, em blocos contíguos. E-mail, Unidade Policial Militar, posto ou graduação e natureza da atividade **nunca são lidos**; se um padrão coincidir com uma delas, ou se faltar ou sobrar pergunta, o *script* para com mensagem clara.
2. **Publicação a cada envio**: gatilho de envio do formulário e, de reserva, a cada hora (pega edições e exclusões). Uma trava (`LockService`) faz envios quase simultâneos esperarem um ao outro. As proteções da ADR-0004 continuam: lotes de 5, nada antes de 20 respostas, k-anonimato e monotonicidade.
3. **Configuração em um passo** (`configurarPublicacao`): cria a planilha pública (cuja primeira aba vira “respostas”, lida pelo gid 0), compartilha só ela para leitura, publica e instala os gatilhos; o identificador vai para `planilha.id` em `config.js`.
4. **Recusa de publicar com a planilha de respostas aberta**: se ela estiver compartilhada com qualquer pessoa com o *link* ou com todo o domínio, o *script* para. A publicação na Web não é visível pelo *script*; a documentação manda interrompê-la.
5. **O painel não aponta para a planilha do formulário**, mesmo publicada: o identificador dela não entra no repositório.

## Alternativas consideradas

- **Ler a planilha do formulário direto no painel**. Rejeitada: publicaria e-mails, unidades e postos (ADR-0004).
- **Publicar natureza da atividade e posto ou graduação como filtros**. Rejeitada por ora: com poucas respostas, mais quase-identificadores apagariam quase todo o perfil no k-anonimato, e posto com unidade identifica pessoas.
- **Atualizar a cada minuto, por tempo**. Rejeitada: o gatilho de envio publica na hora certa, e o de hora em hora cobre o resto.

## Consequências

- O painel acompanha o formulário com atraso de até 5 minutos depois de cada lote completo de 5 respostas.
- Mudanças no formulário param a publicação até `CONFIG.CABECALHOS` ser ajustado, em vez de publicar colunas trocadas.
- Os testes usam a linha de cabeçalho do formulário real (só os títulos das perguntas) e dados sintéticos espalhados nas 35 colunas.
