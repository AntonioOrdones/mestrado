# Dossiê de entrega — PMDF e banca de defesa do mestrado

## Identificação do produto

| Campo | Informação |
| --- | --- |
| Produto | Painel *People Analytics* PMDF: práticas de gestão de pessoas e identidade organizacional |
| Natureza | Produto Técnico-Tecnológico (software e painel interativo) associado à pesquisa de mestrado profissional |
| Autor e responsável | Antonio Ordones Neto |
| Orientação | Professor Doutor Thiago Gomes Nascimento |
| Universidade | Universidade de Brasília (UnB) |
| Unidade acadêmica | Faculdade de Administração, Contabilidade, Economia e Gestão de Políticas Públicas (FACE); Departamento de Administração (ADM) |
| Programa | Programa de Pós-Graduação em Administração Pública (PGAP) — Mestrado Profissional em Administração Pública (MPA) |
| Organização pesquisada | Polícia Militar do Distrito Federal (PMDF) |
| Versão de entrega | 3.7.1 — 1º de dezembro de 2026 |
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

Os indicadores derivam de 19 itens de práticas de gestão de pessoas (*public* HRMPS; Demo, Costa e Coura, 2024) e de 6 itens de identidade organizacional (EIO; Nascimento, 2014), respondidos em escala Likert de 1 a 5. Os **25 textos integrais** em `assets/js/instrumento.js` correspondem aos títulos transcritos do formulário da PMDF em `tests/cabecalho-formulario-pmdf.mjs`; a igualdade é coberta pelo teste `tests/instrumento-formulario.test.mjs`.

As fórmulas, regras de agregação, limites de leitura, distribuição, correlação, confiabilidade, indicadores, filtros e limitações inferenciais estão documentadas em `docs/metodologia.md`, `docs/dicionario-de-dados.md` e `docs/privacidade-e-etica.md`.

### População de referência

A configuração utiliza **N = 10.476 policiais militares**, conforme o registro do portal da PMDF referente a **2 de fevereiro de 2026**: **1.230 oficiais** e **9.246 praças**. Trata-se de uma referência temporal histórica, não do efetivo atualizado na data de acesso ao repositório. Pela fórmula de Barbetta (2007), o dimensionamento apresentado é de **386 respostas** para erro de 5% e **100 respostas** para erro de 10%, mantendo o nível de confiança adotado no método. O [portal oficial](https://portal.pm.df.gov.br/perguntas-frequentes-da-pmdf/) é atualizado periodicamente; o número de 02/02/2026 também foi [reproduzido em publicação contemporânea](https://bsbtimes.com.br/pmdf-trabalha-com-apenas-56-do-efetivo-determinado-em-lei/).

## Proteção de dados e registros de pesquisa

O código adota minimização dos campos, separação entre a planilha privada de respostas e a planilha pública, publicação por lotes, k-anonimato e supressão de recortes pequenos. As decisões técnicas e os riscos residuais são descritos em `docs/privacidade-e-etica.md` e `docs/adr/0004-protecao-do-anonimato.md`. A configuração da fonte pública e do script está registrada em `assets/js/config.js` e `ferramentas/apps-script/publicar-planilha-publica.gs`.

**Protocolo de pesquisa:** CAAE 96439626.2.0000.5540. **Parecer informado no produto:** nº 8.456.340. As submissões, os termos, a tramitação de emendas e os pareceres posteriores são documentados na [Plataforma Brasil](https://plataformabrasil.saude.gov.br/) e podem ser consultados conforme os perfis de acesso. A identificação desses registros não constitui declaração de aprovação adicional ou autorização que não tenha sido confirmada documentalmente.

## Acessibilidade, integridade e auditabilidade

O painel inclui controles de alto contraste e movimento, navegação por teclado, descrições e tabelas para gráficos, páginas documentais acessíveis e versão para impressão. A implementação e os limites das verificações estão descritos em `docs/acessibilidade.md`. O uso de inteligência artificial está declarado em `docs/uso-de-ia.md`, conforme os instrumentos do PGAP/UnB; bibliotecas, fontes e marcas de terceiros estão relacionadas em `AVISOS-DE-TERCEIROS.md` e `docs/marca-e-direitos.md`.

**Reprodução de verificações** (Node.js 22.12 ou superior):

```bash
npm ci
npm run verificar
```

O código registra as metodologias de cálculo e testes independentes em `ferramentas/gerar_referencias.py` e `tests/`. O histórico de versões está em `CHANGELOG.md`.

## Contato acadêmico

Antonio Ordones Neto — <neto.antonio@aluno.unb.br>.
