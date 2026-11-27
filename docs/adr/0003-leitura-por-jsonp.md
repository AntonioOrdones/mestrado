# ADR-0003 · Leitura da planilha por JSONP no endpoint gviz

- **Situação**: aceita
- **Data**: 2026-11-27

## Contexto

Uma página estática não tem servidor próprio para buscar a planilha. As vias de leitura de uma planilha pública do Google a partir do navegador são o CSV publicado (bloqueado por CORS em muitos cenários, sobretudo fora de um servidor) e o endpoint de visualização (`gviz/tq`), que aceita resposta em JavaScript (JSONP) e uma consulta SQL simplificada.

## Decisão

- Via principal: JSONP em `https://docs.google.com/spreadsheets/d/ID/gviz/tq?tqx=out:json&gid=…&tq=select A,…,AE`. O `<script>` é criado com `referrerPolicy = no-referrer` e tempo-limite.
- A consulta pede **só as colunas usadas** (A a AE). Se ela falhar por coluna inexistente, o painel mostra o mapa de colunas a conferir — **não há via “todas as colunas”**, que traria colunas não usadas, inclusive dados pessoais.
- Vias de reserva: CSV do mesmo endpoint e, se configurado, um CSV publicado ou no próprio servidor (modo intranet).
- Abas extras do *script* de publicação (“coleta” e “evolucao”) lidas da mesma forma, pelo nome (`sheet=`), em sequência, porque o JSONP do gviz usa um retorno global.
- A política de segurança de conteúdo da página permite scripts apenas da própria origem e de `docs.google.com`.

## Consequências

- Funciona do disco, do GitHub Pages e de qualquer servidor, sem chave de API.
- JSONP executa código servido pelo Google: confiança necessária nesse domínio, limitada pela política de segurança. Ver [`../../SECURITY.md`](../../SECURITY.md).
- O endpoint gviz não é uma API com contrato de estabilidade; se mudar, a via CSV e o modo intranet continuam disponíveis.
