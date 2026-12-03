# Configurar a planilha de dados

Este guia liga o painel às respostas reais **sem expor dados pessoais**. Leia antes [`privacidade-e-etica.md`](privacidade-e-etica.md): a decisão de publicar respostas anonimizadas depende do TCLE e do protocolo aprovado no Comitê de Ética.

## Por que uma planilha separada

O painel é uma página estática: ele lê a planilha diretamente do Google, pelo endpoint público `gviz`. Isso tem uma consequência importante: **qualquer pessoa que tenha o identificador da planilha consegue baixá-la inteira**, e o identificador fica visível no código do painel (`assets/js/config.js`). Portanto:

- a planilha de respostas do Google Forms **nunca** pode ser compartilhada, publicada na Web (**Arquivo > Compartilhar > Publicar na Web**) nem lida pelo painel — ela tem e-mail, carimbo de data e hora, Unidade Policial Militar (texto livre) e posto ou graduação;
- o painel deve ler uma **planilha pública separada**, que contenha só o necessário, já protegido. Quem gera essa planilha é o *script* de publicação.

Pedir ao Google só as colunas que usa (o painel faz isso) evita trafegar colunas desnecessárias, mas **não protege** uma planilha compartilhada ou publicada.

## Visão geral

```text
Formulário ──► Planilha de respostas (privada)
                  └─ Extensões > Apps Script: publicar-planilha-publica.gs
                     (a cada envio do formulário e, de reserva, a cada hora)
                        └─► Planilha pública (leitura por link)
                              ├─ aba "respostas"  (31 colunas, k-anonimato)
                              ├─ aba "coleta"     (respostas por dia)
                              └─ aba "evolucao"   (médias a cada 5 respostas)
                                    └─► painel (assets/js/config.js → planilha.id),
                                        relida a cada 5 minutos
```

## Passo a passo

### 1. Confira o formulário

O *script* acha as colunas pelo título das perguntas (`CONFIG.CABECALHOS`), na estrutura descrita em [`dicionario-de-dados.md`](dicionario-de-dados.md): consentimento, os 25 itens com o título “N. Dimensão N: tema [item]”, faixa etária, gênero, escolaridade e tempo na instituição. As colunas de natureza da atividade, Unidade Policial Militar, posto ou graduação e e-mail **nunca são lidas**. Se uma pergunta mudar de título, ajuste o padrão correspondente em `CONFIG.CABECALHOS`; se faltar ou sobrar pergunta, o *script* para e diz qual.

Confira também as listas `OPCOES` (faixa etária e tempo na instituição): elas precisam ter exatamente as opções do formulário. Respostas fora da lista são publicadas como “Outra”. Mantenha `CONFIG.K` igual a `privacidade.minimoGrupo` em `config.js` (padrão: 5).

### 2. Deixe a planilha de respostas restrita

Na planilha de respostas: **Compartilhar > Acesso geral > Restrito** (só a equipe de pesquisa, por nome) e **Arquivo > Compartilhar > Publicar na Web > Interromper publicação**, se ela tiver sido publicada. O *script* recusa publicar enquanto a planilha estiver aberta a qualquer pessoa com o link ou a todo o domínio; a publicação na Web ele não consegue ver, e por isso precisa ser conferida à mão.

### 3. Instale o *script* e configure em um passo

1. Abra a **planilha de respostas** (a privada) e vá em **Extensões > Apps Script**.
2. Apague o conteúdo de exemplo e cole todo o arquivo [`ferramentas/apps-script/publicar-planilha-publica.gs`](../ferramentas/apps-script/publicar-planilha-publica.gs). Salve.
3. Selecione a função `configurarPublicacao` e clique em **Executar**. Na primeira vez, o Google pede autorização para o *script* ler a planilha de respostas, criar e compartilhar a planilha pública e instalar os gatilhos.
4. A função cria a planilha pública “Painel People Analytics — respostas anonimizadas (pública)” no seu Drive (ou usa `CONFIG.ID_PLANILHA_PUBLICA`, se preenchido), compartilha só ela como **qualquer pessoa com o link: leitor**, publica a primeira versão e instala dois gatilhos: **a cada envio do formulário** e, de reserva, **a cada hora** (pega edições e exclusões, como a retirada de um consentimento).
5. No **registro de execução**, copie o identificador da planilha pública. Se a organização não permitir o compartilhamento automático, o registro avisa: compartilhe a planilha pública à mão (**Compartilhar > Acesso geral > Qualquer pessoa com o link > Leitor**).

O registro também mostra um resumo, por exemplo `{"validas":72,"publicadas":70,"aguardando":2,"semConsentimento":3,"menorClasse":5,"camposApagados":41}`. Respostas “aguardando” entram quando completarem um lote de 5.

### 4. Como a atualização acontece

Cada resposta enviada dispara o *script*, que relê a planilha de respostas e regrava a pública; envios quase simultâneos esperam um ao outro. Para proteger o anonimato, a planilha pública só muda quando as respostas válidas completam um lote de 5 (e nada aparece antes de 20). O painel relê a planilha pública ao abrir, a cada `planilha.atualizarACadaMinutos` minutos (padrão: 5) e quando a aba volta a ficar visível; quem estiver lendo pode pausar a atualização automática.

### 5. Configure o painel

Em [`assets/js/config.js`](../assets/js/config.js), com o identificador copiado no passo 3:

```js
planilha: {
  id: 'IDENTIFICADOR-DA-PLANILHA-PÚBLICA',
  gid: '0',                                        // aba "respostas" (a primeira da planilha criada)
  abas: { coleta: 'coleta', evolucao: 'evolucao' }, // abas extras do script
  ...
}
```

Confira também `populacao.N` (efetivo oficial na data da coleta), `pesquisa` (CAAE e parecer) e `amostra` (parâmetros da análise de poder e meta operacional; ver a [seção 9 da metodologia](metodologia.md#9-tamanho-da-amostra)).

### 6. Teste

Abra o painel sem `?demo=1`. O selo do cabeçalho deve mostrar “Dados ao vivo”. Se aparecer erro, o quadro de diagnóstico lista cada via de leitura tentada e o motivo da falha (planilha não compartilhada, colunas diferentes, tempo esgotado etc.).

## O que o *script* faz com os dados

| Etapa | O que acontece | Por quê |
| --- | --- | --- |
| Minimização | Só as colunas usadas, localizadas pelo título da pergunta, são lidas; e-mail, Unidade Policial Militar, posto ou graduação e natureza da atividade nunca são tocados | Lei nº 13.709/2018 (LGPD), art. 6º, III |
| Consentimento | Linha sem aceite do TCLE sai só com a coluna de consentimento | Quem não consentiu não tem dado publicado; o funil continua informativo |
| Texto livre | Gênero e escolaridade saem nas categorias do painel; faixa etária e tempo só se forem opções conhecidas; notas só se forem uma das cinco opções | Texto livre pode conter nomes, lotações e outros identificadores |
| Data e ordem | A aba “respostas” sai sem data e em ordem embaralhada | Data e posição revelariam quando cada pessoa respondeu |
| Lotes | Nada é publicado antes de 20 respostas válidas; depois, só lotes completos de 5, na ordem de chegada | A diferença entre duas versões nunca isola uma pessoa |
| k-anonimato | Em toda combinação de faixa etária, gênero, escolaridade e tempo com menos de 5 pessoas, o valor mais raro é apagado, até que cada combinação tenha ao menos 5 pessoas | Impede a reidentificação por características de perfil (Sweeney, 2002) |
| Monotonicidade | Um campo apagado continua apagado nas versões seguintes | Versões sucessivas não se completam |
| Abas “coleta” e “evolucao” | Contagem diária e médias acumuladas a cada 5 respostas, calculadas na planilha privada | Mantêm a seção “Evolução da coleta” sem publicar datas por pessoa |

Com poucas respostas, muitos campos de perfil ficam em branco (o painel os mostra como “Sem informação”). Em simulação com os dados sintéticos, a proporção de faixas etárias apagadas cai de cerca de 60 % com 70 respostas para menos de 10 % com 387 respostas. É o preço do anonimato com amostras pequenas.

## Modo intranet (acesso restrito)

Se o TCLE não autorizar a publicação aberta das respostas anonimizadas, ou se a corporação preferir acesso restrito:

1. Hospede o painel num servidor da intranet (qualquer servidor de arquivos estáticos).
2. Gere periodicamente um CSV com o mesmo conteúdo da aba “respostas” (por exemplo, **Arquivo > Fazer download > CSV** da planilha pública, ou uma rotina automatizada) e salve-o no mesmo servidor, por exemplo `dados/respostas.csv`.
3. Em `config.js`, deixe `planilha.id` vazio e defina `planilha.urlPublicadaCsv: 'dados/respostas.csv'`.

Sem identificador do Google, o painel não faz nenhuma requisição externa: lê só o CSV do próprio servidor, enviando a sessão do usuário apenas para esse mesmo servidor (`credentials: 'same-origin'`). Se o servidor exigir autenticação, ela fica a cargo da intranet. Nesse modo, a seção “Evolução da coleta” usa a ordem das linhas do CSV (embaralhada pelo *script*), e por isso serve apenas como contagem.

## Alternativa sem *script* (não recomendada)

É possível montar a planilha pública com fórmulas (`IMPORTRANGE` e `QUERY`) que copiem só as colunas que o painel usa, sem a hora do carimbo. Essa via **não aplica k-anonimato, não embaralha as linhas e não remove texto livre**, e por isso só deve ser usada se o protocolo aprovado e o TCLE autorizarem expressamente a publicação desses dados. Prefira o *script*.

## Problemas comuns

| Sintoma | Causa provável | O que fazer |
| --- | --- | --- |
| “Planilha não configurada” | `planilha.id` vazio | Preencha o identificador da planilha pública (registro de `configurarPublicacao`) |
| Erro do *script*: “A planilha de respostas está aberta a quem tiver o link” | Compartilhamento por *link* ou com todo o domínio | Restrinja o acesso e interrompa a publicação na Web (passo 2) |
| Erro do *script*: “Pergunta "tempo": 0 colunas correspondem” (ou outra pergunta) | O título da pergunta mudou no formulário | Ajuste o padrão em `CONFIG.CABECALHOS` |
| Erro do *script*: “Os itens do formulário não batem com os temas” | Item acrescentado, removido ou fora de ordem | Confira os 25 itens com o instrumento (`assets/js/instrumento.js`) |
| Respostas novas não aparecem | Ainda não completaram um lote de 5, ou o painel não releu a planilha | Esperado; o painel relê a cada 5 minutos |
| Erro “a planilha não respondeu a tempo” | Planilha não compartilhada ou identificador errado | Confira o compartilhamento “qualquer pessoa com o link” |
| Erro sobre colunas esperadas | A aba lida tem menos de 31 colunas | Confira o `gid` (deve ser a aba “respostas”) e o mapa de colunas |
| “Evolução” calculada das respostas, sem contagem por dia | Abas “coleta”/“evolucao” ausentes | Execute o *script* de novo ou esvazie `planilha.abas` |
| Muitos “Sem informação” no perfil | k-anonimato com poucas respostas | Esperado; diminui à medida que a coleta avança |
| Opção de filtro ausente | Categoria com menos de 5 pessoas ficou em branco na publicação | Esperado, para proteger o anonimato |
