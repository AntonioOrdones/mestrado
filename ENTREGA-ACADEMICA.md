# Dossiê de entrega — PMDF e banca de defesa do mestrado

## Identificação do produto

| Campo | Informação |
| --- | --- |
| Produto | Painel *People Analytics* PMDF: práticas de gestão de pessoas e identidade organizacional |
| Natureza | Produto Técnico-Tecnológico (software e painel interativo), Grupo 4 — software, aplicativo e/ou base de dados técnico-científica (Tabela 22 da dissertação) |
| Dissertação | Políticas e práticas de gestão de pessoas e sua influência na identidade organizacional: percepções dos servidores da Polícia Militar do Distrito Federal |
| Defesa | 29 de dezembro de 2026, com aprovação pela banca |
| Autor e responsável | Antonio Ordones Neto |
| Orientação | Professor Doutor Thiago Gomes Leite de Albuquerque Montenegro Nascimento |
| Universidade | Universidade de Brasília (UnB) |
| Unidade acadêmica | Faculdade de Economia, Administração, Contabilidade e Gestão de Políticas Públicas (FACE) |
| Programa | Programa de Pós-Graduação Profissional em Administração Pública (PGAP) — Mestrado Profissional em Administração Pública (MPA) |
| Organização pesquisada | Polícia Militar do Distrito Federal (PMDF) |
| Versão de entrega | [3.10.0 — 30 de dezembro de 2026](https://github.com/AntonioOrdones/mestrado/releases/tag/v3.10.0) |
| Código e documentação | <https://github.com/AntonioOrdones/mestrado> |
| Aplicação | <https://antonioordones.github.io/mestrado/> |
| Demonstração com dados sintéticos | <https://antonioordones.github.io/mestrado/?demo=1> |
| Licença | CC BY-NC-SA 4.0 (obra própria); componentes de terceiros e marca institucional têm condições específicas |

## Apresentação executiva

O produto transforma respostas aos instrumentos de práticas de gestão de pessoas e identidade organizacional em indicadores, distribuições, análises de confiabilidade e relações entre dimensões. Seus gráficos e interpretações são recalculados na leitura da fonte de dados, sem incorporar respostas individuais ao código. O objetivo é apoiar análises institucionais, comunicação acessível de resultados e discussões sobre prioridades de gestão.

O software é produto acadêmico de autoria do pesquisador. A PMDF figura como organização estudada; sua identificação no título e na interface não significa que tenha desenvolvido, editado ou chancelado o código. O produto não substitui a dissertação, relatórios oficiais de pesquisa ou atos administrativos da corporação.

## Acesso e apresentação

1. **Visita guiada**: a [demonstração com dados sintéticos](https://antonioordones.github.io/mestrado/?demo=1) apresenta todas as seções sem utilizar respostas reais. Os resultados exibidos nesse modo não representam a PMDF.
2. **Aplicação**: a [página principal](https://antonioordones.github.io/mestrado/) carrega a fonte pública configurada no projeto e recalcula os indicadores quando há dados acessíveis. O funcionamento e as regras de atualização estão descritos em `README.md` e `docs/configurar-planilha.md`.
3. **Avaliação técnica**: o código-fonte, os testes automatizados e as decisões de arquitetura estão no próprio repositório. Os resultados de execução da integração contínua são publicados na guia [Actions](https://github.com/AntonioOrdones/mestrado/actions).
4. **Citação**: use `CITATION.cff` (recurso “Cite this repository” no GitHub) ou as referências formatadas no README.

## Instrumentos e rastreabilidade metodológica

Os indicadores derivam da adaptação de 19 itens de práticas de gestão de pessoas (*public* HRMPS; Demo, Costa e Coura, 2024) e de 6 itens de identidade organizacional (EIO; Nascimento, 2014), respondidos em escala Likert de 1 a 5. Os **25 textos integrais** em `assets/js/instrumento.js` correspondem aos títulos transcritos do formulário da PMDF em `tests/cabecalho-formulario-pmdf.mjs`; a igualdade é coberta pelo teste `tests/instrumento-formulario.test.mjs`.

As fórmulas, regras de agregação, limites de leitura, distribuição, correlação, confiabilidade, indicadores, filtros e limitações inferenciais estão documentadas em `docs/metodologia.md`, `docs/dicionario-de-dados.md` e `docs/privacidade-e-etica.md`.

### População de referência

A população de referência é de **11.075 policiais militares**, dos quais **1.242 são oficiais (11,21 %)** e **9.833 são praças (88,79 %)**, conforme o Almanaque consultado pela PMDF em **10 de novembro de 2026**, na página institucional atualizada nessa data às 16h04 (PMDF, 2026). O efetivo tem função exclusivamente descritiva; não entra na análise de poder estatístico. Com quatro preditores, f² = 0,10, α = 0,05 e poder pretendido de 0,95, o mínimo calculado é de **191 respostas** (95,05 % de poder) e a meta operacional é de **200 questionários válidos** (95,98 % de poder). O teste F global da regressão múltipla orienta o planejamento; não garante, por si só, a suficiência para a modelagem de equações estruturais. A fundamentação e os parâmetros estão em `docs/metodologia.md` e `assets/js/config.js`. POLÍCIA MILITAR DO DISTRITO FEDERAL (PMDF). **Perguntas frequentes da PMDF**. Brasília, DF: PMDF, 10 nov. 2026. Disponível em: <https://portal.pm.df.gov.br/perguntas-frequentes-da-pmdf/>. Acesso em: 3 dez. 2026.

## Análises estatísticas da dissertação

Em 23/12/2026 às 15h40, havia 266 registros, 11 recusas e **255 respostas válidas**. O painel exibia 51 lotes completos. Os valores suprimidos em 538 dos 1.020 campos de perfil explicam diferenças de distribuição em relação à pesquisa. As médias das dimensões coincidiram na data de corte. O painel preserva as estatísticas descritivas de todos os participantes elegíveis.

A análise fatorial confirmatória e os modelos estruturais usaram 241 participantes após exclusão de 14 casos atípicos. A regressão principal usou 240 casos e atingiu poder de 98,5% para o efeito planejado. A amostragem foi não probabilística. O levantamento transversal não demonstra causalidade.

| Evidência | Localização |
| --- | --- |
| Identificação, capítulos e limites | [Dissertação e PTT](docs/dissertacao.md) |
| Planejamento, resultados e hipóteses | [Tabelas 7 e 9 a 21](analises/RESULTADOS-FINAIS.md) |
| Amostras e procedimentos | [Memória de cálculo](analises/MEMORIA-FINAL.md) |
| Comparação de 676 valores com as saídas estatísticas agregadas | [Conferência das Tabelas 9 a 19](analises/conferencia/README.md) |
| Identificação do produto, interface e evidências | Tabelas 22, [23](docs/secoes-analiticas.md) e 24 |
| Acompanhamento para a PMDF | [Seção 6.3 e Tabela 25](docs/recomendacoes.md) |
| Recortes anteriores de 80 e 179 respostas | [Registro histórico](analises/README.md) |

## Proteção de dados e registros de pesquisa

O código adota minimização dos campos, separação entre a planilha privada de respostas e a planilha pública, publicação por lotes, k-anonimato e supressão de recortes pequenos. As decisões técnicas e os riscos residuais são descritos em `docs/privacidade-e-etica.md` e `docs/adr/0004-protecao-do-anonimato.md`. A configuração da fonte pública e do script está registrada em `assets/js/config.js` e `ferramentas/apps-script/publicar-planilha-publica.gs`.

**Protocolo de pesquisa:** CAAE 96439626.2.0000.5540. **Parecer informado no produto:** nº 8.456.340. As submissões, os termos, a tramitação de emendas e os pareceres posteriores são documentados na [Plataforma Brasil](https://plataformabrasil.saude.gov.br/) e podem ser consultados conforme os perfis de acesso. A dissertação informa autorização de pesquisa concedida pela chefia do DEC/PMDF (Seção 3.4), arquivada pelo pesquisador, e não publicação de ato de adoção do produto. A identificação desses registros não constitui declaração de aprovação adicional ou autorização que não tenha sido confirmada documentalmente.

## Avaliação e evidências do PTT

O produto foi desenvolvido nas seis atividades da Design Science Research e avaliado tecnicamente. A Figura 17 explica o fluxo de dados. As Figuras 18 e 19 documentam o painel 3.9.2 no corte da coleta. A entrega 3.10.0 acrescenta à seção 14 recomendações de gestão e indicadores calculados para o recorte selecionado. As fórmulas estatísticas, as 16 seções, a fonte pública e os 17 registros de decisão de arquitetura foram preservados.

O software conta com 134 testes automatizados em 11 arquivos e auditoria de acessibilidade das sete páginas. Consulte os [registros de verificação](https://github.com/AntonioOrdones/mestrado/actions). O uso durante a coleta e o diagnóstico obtido não demonstram adoção formal pela PMDF nem impacto de intervenções. A avaliação não incluiu teste de usabilidade com usuários finais.

## Acessibilidade, integridade e auditabilidade

O painel inclui o tradutor VLibras do Governo Federal em todas as páginas, controles de alto contraste e movimento, navegação por teclado, descrições e tabelas para gráficos, páginas documentais acessíveis e versão para impressão. A implementação e os limites das verificações estão descritos em `docs/acessibilidade.md`. O uso de inteligência artificial está declarado em `docs/uso-de-ia.md`, conforme os instrumentos do PGAP/UnB; bibliotecas, fontes e marcas de terceiros estão relacionadas em `AVISOS-DE-TERCEIROS.md` e `docs/marca-e-direitos.md`.

**Reprodução de verificações** (Node.js 22.12 ou superior):

```bash
npm ci
npm run verificar
```

O código registra as metodologias de cálculo e testes independentes em `ferramentas/gerar_referencias.py` e `tests/`. O histórico de versões está em `CHANGELOG.md`.

## Contato acadêmico

Antonio Ordones Neto — <neto.antonio@aluno.unb.br>.
