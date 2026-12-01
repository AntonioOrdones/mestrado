/**
 * PARÂMETROS DO PAINEL — versão institucional e acadêmica.
 *
 * Fonte de dados, população de referência, limiares e identificação da pesquisa.
 * Nenhum resultado é gravado no código: as métricas são calculadas no navegador
 * a partir da planilha pública. Integração documentada em docs/configurar-planilha.md.
 */
window.PAINEL_CONFIG = {
  versao: '3.7.1',
  dataVersao: '2026-12-01',

  instituicao: {
    nome: 'Polícia Militar do Distrito Federal',
    sigla: 'PMDF',
    artigo: 'a', // "a PMDF"
    vinculo: 'Governo do Distrito Federal',
    cnpj: '08.942.610/0001-16',
    endereco: [
      'Setor de Áreas Isoladas Sudoeste (SAISO), Área 4',
      'Asa Sul, Brasília, Distrito Federal',
      'CEP 70610-200',
    ],
    subordinacao: 'Subordinada ao Governador do Distrito Federal (Constituição Federal, art. 144, § 6º)',
  },

  /*
   * Planilha PÚBLICA lida pelo painel (Google Planilhas).
   * - `id`: trecho entre /d/ e /edit no endereço da planilha.
   * - `gid`: número depois de gid= no endereço da aba "respostas".
   * ATENÇÃO: nunca aponte para a planilha do formulário. Use a planilha pública
   * gerada pelo script ferramentas/apps-script/publicar-planilha-publica.gs,
   * que tira e-mail, data e texto livre e aplica k-anonimato (passo a passo em
   * docs/configurar-planilha.md). Enquanto `id` estiver vazio, o painel mostra
   * o aviso de configuração e oferece a demonstração.
   */
  planilha: {
    id: '1lzYRUMcJ0yZ3pJBlnoR73rLBWYpJYe792RGmN4yDwBQ',
    gid: '0',
    // Abas extras gravadas pelo script (contagem diária e evolução das médias).
    // Deixe vazio o nome de uma aba para o painel não tentar lê-la.
    abas: { coleta: 'coleta', evolucao: 'evolucao' },
    // Opcional: endereço de um CSV com o mesmo conteúdo da aba "respostas" —
    // por exemplo, um arquivo no mesmo servidor da intranet (modo restrito).
    urlPublicadaCsv: '',
    atualizarACadaMinutos: 5,
    tempoLimiteSegundos: 15,
  },

  /* Posição (base 0) de cada coluna na planilha: A = 0, B = 1, … AE = 30. */
  colunas: {
    carimbo: 0, // A — carimbo de data/hora
    consentimento: 1, // B — aceite do TCLE
    primeiroItem: 2, // C a AA — 25 itens, na ordem do instrumento (TDE1 … EIO6)
    idade: 27, // AB
    genero: 28, // AC
    escolaridade: 29, // AD
    tempo: 30, // AE — tempo na instituição
  },

  /* População de referência para o cálculo amostral (Barbetta, 2007). */
  populacao: {
    N: 10476,
    descricao: 'policiais militares da ativa (referência em 02/02/2026)',
    fonte: 'Portal da PMDF, Perguntas Frequentes, referência de 02/02/2026: 1.230 oficiais e 9.246 praças',
    observacao: 'Referência histórica de 02/02/2026. O efetivo do portal é atualizado periodicamente.',
  },

  amostra: {
    margensErro: [0.05, 0.1], // margens exibidas no Método
    margemMeta: 0.1, // margem usada como meta no cartão de progresso
  },

  limiares: {
    meta: 3.5, // nota a partir da qual o tema atinge a meta
    atencao: 2.5, // abaixo disto o tema é crítico
    neutro: 3, // ponto neutro da escala
    concordanciaMeta: 70, // % de respostas 4 ou 5 considerada meta no termômetro
    alfaMinimo: 0.7, // confiabilidade mínima aceitável (Nunnally, 1978)
    correlacaoForte: 0.5, // r a partir do qual a ligação com a identidade é "alta" na matriz de prioridade
    significancia: 0.05, // nível de significância do teste da correlação
  },

  /* Proteção do anonimato (docs/adr/0004-protecao-do-anonimato.md).
     Use o mesmo valor de minimoGrupo em CONFIG.K do script de publicação. */
  privacidade: {
    minimoGrupo: 5, // k: recortes com menos respostas não são exibidos; evolução em blocos de k
    minimoIndividual: 10, // visões que mostram pessoas uma a uma (pontos, extremos, contagens) exigem isto
  },

  /*
   * Identificação documental do protocolo registrado no CEP/CHS-UnB.
   * A tramitação, os pareceres, as emendas e os documentos institucionais
   * são consultados na Plataforma Brasil, conforme o acesso de cada usuário.
   * O número abaixo é o parecer já registrado no projeto, sem atribuição
   * automática a emendas ou decisões não identificadas neste repositório.
   */
  pesquisa: {
    autor: 'Antonio Ordones Neto',
    orientador: 'Professor Doutor Thiago Gomes Nascimento',
    email: 'neto.antonio@aluno.unb.br',
    telefone: '+55 (62) 9 8106-2212',
    telefoneLink: '+5562981062212',
    caae: '96439626.2.0000.5540',
    parecer: '8.456.340',
    comite: 'Comitê de Ética em Pesquisa em Ciências Humanas e Sociais da Universidade de Brasília',
  },

  /* Endereço público e permanente do código-fonte. */
  repositorio: 'https://github.com/AntonioOrdones/mestrado',
};
