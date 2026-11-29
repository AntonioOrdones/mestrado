# Configurar a planilha de dados

Este guia liga o painel às respostas reais **sem expor dados pessoais**. Leia antes [`privacidade-e-etica.md`](privacidade-e-etica.md): a decisão de publicar respostas anonimizadas depende do TCLE e do protocolo aprovado no Comitê de Ética.

## Por que uma planilha separada

O painel é uma página estática: ele lê a planilha diretamente do Google, pelo endpoint público `gviz`. Isso tem uma consequência importante: **qualquer pessoa que tenha o identificador da planilha consegue baixá-la inteira**, e o identificador fica visível no código do painel (`assets/js/config.js`). Portanto:

- a planilha de respostas do Google Forms **nunca** pode ser compartilhada nem lida pelo painel — ela tem e-mail (coluna AF), carimbo de data e hora e respostas em texto livre;
- o painel deve ler uma **planilha pública separada**, que contenha só o necessário, já protegido. Quem gera essa planilha é o *script* de publicação.

Pedir ao Google só as colunas A a AE (o painel faz isso) evita trafegar colunas desnecessárias, mas **não protege** uma planilha compartilhada.

## Visão geral

```text
Formulário ──► Planilha de respostas (privada)
                  └─ Extensões > Apps Script: publicar-planilha-publica.gs (diário, 5h)
                        └─► Planilha pública (leitura por link)
                              ├─ aba "respostas"  (31 colunas, k-anonimato)
                              ├─ aba "coleta"     (respostas por dia)
                              └─ aba "evolucao"   (médias a cada 5 respostas)
                                    └─► painel (assets/js/config.js → planilha.id)
```

## Passo a passo

### 1. Confira as colunas do formulário

O painel e o *script* esperam esta ordem na planilha de respostas (detalhes em [`dicionario-de-dados.md`](dicionario-de-dados.md)):

| Colunas | Conteúdo |
| --- | --- |
| A | Carimbo de data/hora (Google Forms) |
| B | Registro do consentimento (TCLE) |
| C a AA | 25 itens, na ordem TDE1…TDE5, REL1…REL5, CDT1…CDT4, ACD1…ACD5, EIO1…EIO6 |
| AB | Faixa etária |
| AC | Gênero |
| AD | Escolaridade |
| AE | Tempo na instituição |
| AF | E-mail (se o formulário coletar) — **nunca é lido nem publicado** |

Se a ordem for outra, ajuste `CONFIG.COLUNAS` e `CONFIG.DIMENSOES` no *script* e `colunas` em `assets/js/config.js`.

### 2. Crie a planilha pública

1. No Google Drive, crie uma planilha nova e vazia, por exemplo “Painel PMDF — dados públicos”.
2. Copie o identificador dela: o trecho do endereço entre `/d/` e `/edit`.

### 3. Instale o *script* na planilha de respostas

1. Abra a **planilha de respostas** (a privada) e vá em **Extensões > Apps Script**.
2. Apague o conteúdo de exemplo e cole todo o arquivo [`ferramentas/apps-script/publicar-planilha-publica.gs`](../ferramentas/apps-script/publicar-planilha-publica.gs).
3. No topo do *script*, preencha `CONFIG.ID_PLANILHA_PUBLICA` com o identificador do passo 2.
4. Confira as listas `OPCOES` (faixa etária e tempo na instituição): elas precisam ter exatamente as opções do formulário. Respostas fora da lista são publicadas como “Outra”.
5. Mantenha `CONFIG.K` igual a `privacidade.minimoGrupo` em `config.js` (padrão: 5).
6. Selecione a função `publicarPlanilhaPublica` e clique em **Executar**. Na primeira vez, o Google pede autorização para o *script* ler a planilha de respostas e escrever na pública.
7. Selecione `instalarGatilhoDiario` e clique em **Executar**: a planilha pública passa a ser atualizada todo dia, por volta das 5h.

O registro de execução mostra um resumo, por exemplo `{"validas":72,"publicadas":70,"aguardando":2,"semConsentimento":3,"menorClasse":5,"camposApagados":41}`.

### 4. Compartilhe só a planilha pública

Na planilha pública: **Compartilhar > Acesso geral > Qualquer pessoa com o link > Leitor**. A planilha de respostas continua restrita.

Na aba “respostas” da planilha pública, copie o número que aparece depois de `gid=` no endereço (normalmente `0`).

### 5. Configure o painel

Em [`assets/js/config.js`](../assets/js/config.js):

```js
planilha: {
  id: 'IDENTIFICADOR-DA-PLANILHA-PÚBLICA',
  gid: '0',                                        // aba "respostas"
  abas: { coleta: 'coleta', evolucao: 'evolucao' }, // abas extras do script
  ...
}
```

Confira também `populacao.N` (efetivo oficial na data da coleta) e `pesquisa` (CAAE e parecer).

### 6. Teste

Abra o painel sem `?demo=1`. O selo do cabeçalho deve mostrar “Dados ao vivo”. Se aparecer erro, o quadro de diagnóstico lista cada via de leitura tentada e o motivo da falha (planilha não compartilhada, colunas diferentes, tempo esgotado etc.).

## O que o *script* faz com os dados

| Etapa | O que acontece | Por quê |
| --- | --- | --- |
| Minimização | Só as colunas A a AE são lidas; a coluna AF (e-mail) nunca é tocada | Lei nº 13.709/2018 (LGPD), art. 6º, III |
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

É possível montar a planilha pública com fórmulas (`IMPORTRANGE` e `QUERY`) que copiem só as colunas A a AE, sem a hora do carimbo. Essa via **não aplica k-anonimato, não embaralha as linhas e não remove texto livre**, e por isso só deve ser usada se o protocolo aprovado e o TCLE autorizarem expressamente a publicação desses dados. Prefira o *script*.

## Problemas comuns

| Sintoma | Causa provável | O que fazer |
| --- | --- | --- |
| “Planilha não configurada” | `planilha.id` vazio | Preencha o identificador da planilha pública |
| Erro “a planilha não respondeu a tempo” | Planilha não compartilhada ou identificador errado | Confira o compartilhamento “qualquer pessoa com o link” |
| Erro sobre colunas esperadas | A aba lida tem menos de 31 colunas | Confira o `gid` (deve ser a aba “respostas”) e o mapa de colunas |
| “Evolução” calculada das respostas, sem contagem por dia | Abas “coleta”/“evolucao” ausentes | Execute o *script* de novo ou esvazie `planilha.abas` |
| Muitos “Sem informação” no perfil | k-anonimato com poucas respostas | Esperado; diminui à medida que a coleta avança |
| Opção de filtro ausente | Categoria com menos de 5 pessoas ficou em branco na publicação | Esperado, para proteger o anonimato |
