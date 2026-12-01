# Guia de entrega acadêmica — Produto Técnico-Tecnológico

## Identificação

| Campo | Informação |
| --- | --- |
| Título | Painel *People Analytics* PMDF: práticas de gestão de pessoas e identidade organizacional |
| Natureza | Produto Técnico-Tecnológico (software e painel interativo) associado à pesquisa de mestrado profissional |
| Autor e responsável | Antonio Ordones Neto |
| Orientador | Professor Doutor Thiago Gomes Nascimento |
| Instituição de ensino | Universidade de Brasília (UnB) |
| Unidade acadêmica | Faculdade de Administração, Contabilidade, Economia e Gestão de Políticas Públicas (FACE); Departamento de Administração (ADM) |
| Programa | Programa de Pós-Graduação em Administração Pública (PGAP) — Mestrado Profissional em Administração Pública (MPA) |
| Contexto de aplicação | Polícia Militar do Distrito Federal (PMDF) — organização pesquisada, não coautora do código |
| Versão do pacote | 3.7.0, datada de 30 de novembro de 2026 |
| Repositório | <https://github.com/AntonioOrdones/mestrado> |
| Demonstração | <https://antonioordones.github.io/mestrado/?demo=1> (dados exclusivamente sintéticos) |
| Licença | CC BY-NC-SA 4.0 para o conteúdo próprio; componentes de terceiros e marca institucional possuem condições específicas |

## Finalidade e delimitação

O painel apoia a interpretação de respostas a instrumentos sobre práticas de gestão de pessoas e identidade organizacional. Os indicadores e gráficos são recalculados pelo navegador a partir de uma fonte configurada. A ferramenta **não substitui** a dissertação, o protocolo de pesquisa, nem a análise do orientador ou da banca.

## Como a banca pode avaliar

1. Acesse a demonstração com `?demo=1` para visualizar o painel sem expor dados reais.
2. Consulte `README.md` para funcionalidades, modo de execução, licença e créditos.
3. Consulte `docs/metodologia.md`, `docs/dicionario-de-dados.md` e `docs/privacidade-e-etica.md` para instrumentos, fórmulas e limites de divulgação.
4. Consulte `docs/uso-de-ia.md` para a declaração de uso de IA generativa, inclusive o registro específico da versão 3.7.0.
5. Consulte `docs/acessibilidade.md`, `docs/adr/` e `tests/` para acessibilidade, escolhas técnicas e reprodutibilidade.
6. Para reprodução técnica, use Node.js >= 22.12, execute `npm ci`, `npm run verificar` e registre o resultado da integração contínua no GitHub Actions.

## Estado ético e institucional — conferência necessária

**Não se declara aprovação adicional ou autorização de divulgação de dados reais.** Antes de qualquer uso público de informações de participantes, o pesquisador deve conferir a situação da emenda ao CEP/CHS-UnB, a participação institucional e anuência da PMDF, o conteúdo do TCLE, os requisitos da LGPD e o direito de uso da marca institucional. O número do parecer já constante do projeto não comprova aprovação de emenda posterior. Consulte as pendências em `README.md` e `docs/privacidade-e-etica.md`.

Os arquivos de demonstração (`dados/`) são sintéticos. Não se deve presumir que uma planilha configurada seja autorizada para publicidade apenas porque passou por processos automáticos de minimização e k-anonimato.

## Citação e identificação da versão

A referência bibliográfica está disponível no `README.md` e no arquivo `CITATION.cff`, que alimenta o recurso *Cite this repository* do GitHub. Para a entrega definitiva, registre também o hash do commit e, após sua criação, a URL da versão *Release* 3.7.0. Não atribua DOI sem depósito e emissão efetiva por serviço competente.

## Conferência final do autor antes de protocolar

- [ ] Confirmar a identificação e as informações acadêmicas com os registros oficiais do PGAP/UnB.
- [ ] Confirmar se a banca exige PDF da dissertação, ficha catalográfica, ata, termo de autorização, formulário de PTT ou arquivos adicionais — estes não integram o ZIP entregue.
- [ ] Conferir a declaração de IA e os materiais efetivamente processados, especialmente em `docs/uso-de-ia.md`.
- [ ] Confirmar que dados pessoais, respostas brutas, credenciais e documentos sigilosos não estão no conteúdo público do GitHub.
- [ ] Registrar o resultado dos testes e o link do GitHub Pages na data da entrega.
- [ ] Criar uma *Release* com etiqueta `v3.7.0`, anexar o pacote final e registrar seu endereço no termo de entrega, se exigido.

## Contato institucional para fins acadêmicos

Antonio Ordones Neto — <neto.antonio@aluno.unb.br>.
