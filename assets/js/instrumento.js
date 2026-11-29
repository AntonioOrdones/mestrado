/**
 * Instrumento de coleta — metadados das escalas usadas no painel.
 *
 * - public HRMPS (Demo, Costa & Coura, 2024): 19 itens em 4 dimensões.
 * - EIO — Escala de Identidade Organizacional (Nascimento, 2014): 6 itens.
 *
 * Este arquivo descreve o QUE foi perguntado (textos e códigos dos itens).
 * Ele não contém respostas nem resultados. O nome da instituição usado nos
 * rótulos curtos vem de assets/js/config.js.
 *
 * Funciona no navegador (expõe window.PainelInstrumento) e no Node (testes).
 */
((raiz, fabrica) => {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = fabrica();
  } else {
    raiz.PainelInstrumento = fabrica();
  }
})(typeof self !== 'undefined' ? self : this, () => {
  'use strict';

  /** Escala Likert de 5 pontos usada em todos os itens. */
  const ESCALA = [
    { valor: 1, rotulo: 'Discordo totalmente' },
    { valor: 2, rotulo: 'Discordo' },
    { valor: 3, rotulo: 'Nem concordo, nem discordo' },
    { valor: 4, rotulo: 'Concordo' },
    { valor: 5, rotulo: 'Concordo totalmente' },
  ];

  /**
   * Dimensões na ordem do formulário. `itens` lista [código, texto integral,
   * rótulo curto]. No rótulo curto, {SIGLA} é trocado pela sigla da instituição.
   */
  const DIMENSOES = [
    {
      codigo: 'TDE',
      nome: 'Treinamento, Desenvolvimento e Educação',
      curto: 'Treinamento',
      sigla: 'TD&E',
      escala: 'public HRMPS',
      descricao: 'Cursos, capacitação e chances de aprender',
      itens: [
        [
          'TDE1',
          'A organização oferece treinamentos adequados para o desenvolvimento das competências necessárias ao meu trabalho.',
          'Treinamentos adequados ao trabalho',
        ],
        [
          'TDE2',
          'São fornecidas oportunidades de educação continuada para os colaboradores.',
          'Chances de educação continuada',
        ],
        [
          'TDE3',
          'Os treinamentos disponibilizados contribuem para o meu crescimento profissional.',
          'Treinamentos ajudam a crescer',
        ],
        [
          'TDE4',
          'As ações de capacitação promovidas pela organização melhoram a qualidade do serviço prestado.',
          'Capacitação melhora o serviço',
        ],
        [
          'TDE5',
          'Existem programas regulares de desenvolvimento profissional para todos os colaboradores.',
          'Programas regulares de desenvolvimento',
        ],
      ],
    },
    {
      codigo: 'REL',
      nome: 'Relacionamento',
      curto: 'Relacionamento',
      sigla: 'REL',
      escala: 'public HRMPS',
      descricao: 'Participação, autonomia, diálogo e confiança',
      itens: [
        [
          'REL1',
          'A organização estimula a participação dos colaboradores nas decisões que afetam seu trabalho.',
          'Participação nas decisões',
        ],
        ['REL2', 'A autonomia para execução das minhas tarefas é valorizada pela gestão.', 'Autonomia é valorizada'],
        ['REL3', 'Há incentivo à cooperação e ao trabalho em equipe.', 'Incentivo à cooperação'],
        ['REL4', 'A comunicação entre gestores e colaboradores é clara e aberta.', 'Comunicação clara com gestores'],
        ['REL5', 'Existe confiança mútua entre liderança e equipe.', 'Confiança entre chefia e equipe'],
      ],
    },
    {
      codigo: 'CDT',
      nome: 'Condições de Trabalho',
      curto: 'Condições de trabalho',
      sigla: 'CDT',
      escala: 'public HRMPS',
      descricao: 'Ambiente, tecnologia, bem-estar e segurança',
      itens: [
        ['CDT1', 'A organização proporciona um ambiente físico de trabalho adequado.', 'Ambiente físico adequado'],
        [
          'CDT2',
          'As condições tecnológicas disponíveis são suficientes para o desempenho das atividades.',
          'Tecnologia suficiente',
        ],
        ['CDT3', 'São oferecidos recursos adequados para o bem-estar no trabalho.', 'Recursos para o bem-estar'],
        ['CDT4', 'Existe segurança física e psicológica no ambiente laboral.', 'Segurança física e psicológica'],
      ],
    },
    {
      codigo: 'ACD',
      nome: 'Avaliação de Competências e Desempenho',
      curto: 'Avaliação de desempenho',
      sigla: 'ACD',
      escala: 'public HRMPS',
      descricao: 'Avaliação justa, retorno e critérios claros',
      itens: [
        [
          'ACD1',
          'O desempenho dos colaboradores é avaliado de forma justa e transparente.',
          'Avaliação justa e transparente',
        ],
        [
          'ACD2',
          'O feedback sobre a performance individual é fornecido regularmente.',
          'Retorno regular sobre o trabalho',
        ],
        [
          'ACD3',
          'As avaliações de desempenho são utilizadas para o desenvolvimento profissional.',
          'Avaliação usada para desenvolvimento',
        ],
        [
          'ACD4',
          'Há critérios claros para a mensuração das competências dos colaboradores.',
          'Critérios claros de avaliação',
        ],
        [
          'ACD5',
          'Os resultados das avaliações contribuem para melhorias nos processos de trabalho.',
          'Avaliações melhoram os processos',
        ],
      ],
    },
    {
      codigo: 'EIO',
      nome: 'Identidade Organizacional',
      curto: 'Identidade organizacional',
      sigla: 'EIO',
      escala: 'EIO',
      descricao: 'Orgulho, pertencimento e vínculo com {ARTIGO_SIGLA}',
      itens: [
        [
          'EIO1',
          'Quando alguém critica minha organização, é como se estivesse me criticando.',
          'Crítica {AO_SIGLA} é como crítica a mim',
        ],
        [
          'EIO2',
          'Tenho muito interesse no que os outros pensam sobre minha organização.',
          'Interesse no que pensam {DA_SIGLA}',
        ],
        [
          'EIO3',
          'Quando me refiro à organização, normalmente falo “nós”, ao invés de “eles”.',
          'Falo “nós” ao citar {ARTIGO_SIGLA}',
        ],
        ['EIO4', 'O sucesso da organização é motivo de orgulho pessoal para mim.', 'Sucesso {DA_SIGLA} é meu orgulho'],
        ['EIO5', 'Sinto-me fortemente ligado(a) à organização.', 'Sinto forte ligação com {ARTIGO_SIGLA}'],
        [
          'EIO6',
          'Pertencer a esta organização é parte importante da minha identidade.',
          'Pertencer {AO_SIGLA} é parte de quem sou',
        ],
      ],
    },
  ];

  /** Códigos das dimensões de práticas de gestão de pessoas (preditoras). */
  const PRATICAS = ['TDE', 'REL', 'CDT', 'ACD'];
  /** Código da dimensão de resultado (identidade organizacional). */
  const RESULTADO = 'EIO';

  /**
   * Monta os textos com a sigla e o artigo da instituição.
   * artigo 'a' → "a PMDF", "à PMDF", "da PMDF"; artigo 'o' → "o TCB"... etc.
   */
  function contracoes(sigla, artigo) {
    const a = artigo === 'o' ? 'o' : 'a';
    return {
      '{ARTIGO_SIGLA}': `${a} ${sigla}`,
      '{AO_SIGLA}': `${a === 'o' ? 'ao' : 'à'} ${sigla}`,
      '{DA_SIGLA}': `${a === 'o' ? 'do' : 'da'} ${sigla}`,
    };
  }

  function aplicar(texto, mapa) {
    return Object.keys(mapa).reduce((t, chave) => t.split(chave).join(mapa[chave]), texto);
  }

  /**
   * Devolve as dimensões com rótulos personalizados para a instituição.
   * @param {string} sigla  Ex.: 'PMDF'
   * @param {string} artigo 'a' (feminino) ou 'o' (masculino)
   */
  function dimensoes(sigla, artigo) {
    const mapa = contracoes(sigla || 'organização', artigo);
    return DIMENSOES.map((d) => ({
      codigo: d.codigo,
      nome: d.nome,
      curto: d.curto,
      sigla: d.sigla,
      escala: d.escala,
      descricao: aplicar(d.descricao, mapa),

      itens: d.itens.map((it) => ({
        codigo: it[0],
        texto: it[1],
        rotulo: aplicar(it[2], mapa),
      })),
    }));
  }

  /** Lista plana dos 25 códigos de itens, na ordem das colunas do formulário. */
  function codigosItens() {
    return DIMENSOES.reduce((lista, d) => lista.concat(d.itens.map((it) => it[0])), []);
  }

  return {
    ESCALA,
    PRATICAS,
    RESULTADO,
    dimensoes,
    codigosItens,
  };
});
