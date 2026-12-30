# Privacidade, ética em pesquisa e proteção de dados

Este documento apresenta os dados utilizados, as salvaguardas de anonimato, os riscos residuais, os fundamentos normativos e a referência aos registros oficiais da pesquisa. É documentação técnica do produto, não parecer jurídico nem substituto dos atos constantes da Plataforma Brasil.

## 1. Contexto

- **Pesquisa**: *survey* com participantes voluntários (policiais militares da ativa), que respondem a 25 itens em escala de 1 a 5 e a sete perguntas de perfil (faixa etária, gênero, escolaridade, natureza da atividade, Unidade Policial Militar, posto ou graduação e tempo na instituição); quem quiser receber os resultados informa um e-mail.
- **Base normativa**: Resolução CNS nº 510/2016 (pesquisas em Ciências Humanas e Sociais); Norma Operacional CNS nº 001/2013 (tramitação de protocolos e emendas); Lei nº 13.709/2018 (LGPD).
- **Por que o cuidado é maior aqui**: numa instituição militar, hierarquizada, a possibilidade de um superior descobrir a opinião de um subordinado sobre chefia, avaliação de desempenho ou condições de trabalho é um dano real. O desenho do painel parte desse risco.

## 2. Que dados circulam

<!-- legenda: Onde os dados da pesquisa circulam, o que contêm e quem os acessa -->

| Onde | Conteúdo | Quem acessa |
| --- | --- | --- |
| Planilha de respostas do Google Forms | Carimbo de data e hora, consentimento, 25 respostas, as sete perguntas de perfil (inclusive Unidade Policial Militar, em texto livre, e posto ou graduação) e o e-mail de quem pediu os resultados | Só a equipe de pesquisa, por nome: acesso restrito, sem publicação na Web e sem *link* aberto (o *script* recusa publicar se a planilha estiver aberta a quem tiver o *link*) |
| *Script* de publicação (Google Apps Script, na conta da pesquisa) | Lê só o consentimento, o carimbo, as 25 respostas e quatro perguntas de perfil (faixa etária, gênero, escolaridade e tempo na instituição), localizadas pelo título da pergunta; **nunca lê e-mail, Unidade Policial Militar, posto ou graduação nem natureza da atividade** | Roda a cada envio do formulário e a cada hora, dentro da conta Google da pesquisa |
| Planilha pública (gerada pelo *script*) | Consentimento, 25 respostas e as quatro perguntas de perfil generalizadas, **sem e-mail, sem data, sem unidade, sem posto ou graduação, sem natureza da atividade, sem texto livre, em ordem embaralhada, em lotes de 5 e com k-anonimato**; contagem diária e médias por bloco em abas separadas | Qualquer pessoa com o identificador |
| Painel (navegador de quem acessa) | Os dados da planilha pública, só em memória, durante a visita | Quem abre o painel |
| VLibras (tradutor de Libras do Governo Federal, `vlibras.gov.br`) | O código do *widget*, baixado ao abrir cada página, e o trecho que a pessoa escolhe traduzir; nenhum dado da planilha é enviado além do texto que aparece na tela | O serviço VLibras e o CDN oficial do projeto, que recebem o endereço IP e os dados técnicos para servir os arquivos; os textos escolhidos para tradução são enviados ao serviço VLibras |

O painel em si **não usa *cookies*, não armazena nada no navegador e não tem ferramentas de rastreamento ou estatística de acesso**. Ele só se comunica com o *endpoint* de planilhas do Google (ou, no modo intranet, com o próprio servidor) e com o VLibras. O *widget* do VLibras é código de terceiros: pode guardar no navegador as preferências do tradutor e segue as regras do serviço do Governo Federal. A política de segurança de conteúdo (`Content-Security-Policy`) da página libera esses destinos e o caminho do projeto VLibras no CDN (`https://cdn.jsdelivr.net/gh/spbgovbr-vlibras/`), bloqueando outros serviços externos, inclusive os de estatística que o *widget* tente chamar ([ADR-0015](adr/0015-widget-vlibras.md)).

As escolhas da barra de acessibilidade (alto contraste e sem animações) ficam só no endereço da página (`?contraste=alto`, `?movimento=reduzido`), que o próprio navegador mostra e que vai junto nos *links* entre as páginas do painel; nada é gravado no computador, e o endereço não identifica ninguém.

## Recorte da dissertação e monitoramento público

Em 23/12/2026 às 15h40, a pesquisa registrava 266 formulários, 11 recusas e 255 respostas válidas. Todas as válidas já estavam na fonte pública, em 51 lotes de cinco. As médias das dimensões coincidiam com as da dissertação. A supressão de 538 dos 1.020 valores de perfil protegeu combinações raras e alterou as distribuições de perfil exibidas.

Na análise externa, posto ou graduação e natureza da atividade foram usados em comparações agregadas. Esses campos não são filtros públicos. As combinações detalhadas de perfil da Tabela 8, a planilha de trabalho, os registros individuais e os documentos restritos permanecem fora do repositório. A seção 14 usa somente os indicadores do recorte já protegido e verifica também o número de respostas de cada indicador.

## 3. Fundamentos legais e éticos

### 3.1 Resolução CNS nº 510/2016

- Art. 2º, IV (confidencialidade) e XIX (privacidade): o participante tem direito ao resguardo das informações dadas em confiança e ao controle sobre suas informações pessoais, inclusive contra “a reprovação social a partir das características ou dos resultados da pesquisa”.
- Art. 3º, VII: princípio da “garantia da confidencialidade das informações, da privacidade dos participantes e da proteção de sua identidade”.
- Art. 9º, III a V: direitos de ter a privacidade respeitada, de ter garantida a confidencialidade das informações pessoais e de “decidir se sua identidade será divulgada e quais são, dentre as informações que forneceu, as que podem ser tratadas de forma pública”.
- Art. 17, IV e VI: o registro do consentimento deve garantir sigilo e privacidade em todas as fases e acesso aos resultados.

**Consequência para o painel**: a publicação das respostas anonimizadas numa planilha aberta só é compatível com a Resolução se o TCLE informar essa forma de divulgação. Se o termo prever apenas “resultados consolidados”, publique o painel em ambiente restrito (modo intranet, em [`configurar-planilha.md`](configurar-planilha.md)).

### 3.2 Norma Operacional CNS nº 001/2013

- Item 2.1, H: “Emenda é toda proposta de modificação ao projeto original, apresentada com a justificativa que a motivou”, a ser apresentada ao CEP de forma clara, identificando a parte modificada.
- Item 3.4.2, c, ii: protocolos com centros coparticipantes devem elencá-los.

**Registro do protocolo**: o CAAE e o número do parecer já informados em `assets/js/config.js` identificam documentos da pesquisa no CEP/CHS-UnB. A tramitação de emendas, as versões de termos, as instituições coparticipantes e os pareceres posteriores são controlados na [Plataforma Brasil](https://plataformabrasil.saude.gov.br/), de acordo com os perfis de acesso. O número exibido no painel não é apresentado como número de parecer de emenda posterior.

### 3.3 Lei Geral de Proteção de Dados (Lei nº 13.709/2018)

- Art. 5º, III e XI: dado anonimizado é o relativo a titular que não possa ser identificado, “considerando a utilização de meios técnicos razoáveis e disponíveis na ocasião de seu tratamento”; anonimização é a utilização desses meios para que o dado perca a possibilidade de associação a um indivíduo.
- Art. 5º, XVIII: a Universidade de Brasília enquadra-se como órgão de pesquisa.
- Art. 6º, III (necessidade): tratamento limitado ao mínimo necessário — base da seleção de colunas.
- Art. 7º, IV: hipótese de tratamento “para a realização de estudos por órgão de pesquisa, garantida, sempre que possível, a anonimização dos dados pessoais”.
- Art. 12: dados anonimizados não são dados pessoais, salvo quando a anonimização puder ser revertida “com esforços razoáveis”, considerados custo, tempo e tecnologia disponível (§ 1º).
- Art. 46: dever de adotar medidas de segurança técnicas e administrativas.

As respostas da pesquisa (percepções sobre práticas de gestão e identificação com a organização) não se enquadram como dados pessoais sensíveis (art. 5º, II). A Autoridade Nacional de Proteção de Dados publicou, em 2023, um guia orientativo sobre o tratamento de dados pessoais para fins acadêmicos e para estudos por órgão de pesquisa, útil como referência complementar.

## 4. Modelo de ameaça

A pergunta que orienta o desenho: **alguém que conhece um colega (sua idade, gênero, escolaridade, tempo de serviço e quando ele respondeu) consegue descobrir as respostas dele?**

<!-- legenda: Vias de ataque à identificação dos participantes e proteção correspondente -->

| Via de ataque | Proteção |
| --- | --- |
| Baixar a planilha pública e procurar a combinação de perfil do colega | k-anonimato (k = 5): toda combinação publicada tem ao menos 5 pessoas; valores raros ficam em branco |
| Usar a data ou a ordem da linha | Aba “respostas” sem data e em ordem embaralhada; contagem diária só em agregado |
| Comparar duas versões da planilha publicada | Liberação em lotes de 5, nada antes de 20 respostas e supressão monotônica |
| Ler texto livre (“Outro: …”) | Texto livre nunca é publicado |
| Filtrar o painel até isolar uma pessoa | Recortes com menos de 5 respostas não são exibidos |
| Ler pontos individuais em gráficos | Dispersão, extremos do *box plot*, Venn e evolução só com 10 ou mais respostas no recorte |
| Diferença entre pontos da evolução das médias | Médias calculadas só a cada bloco de 5 respostas |
| E-mail, unidade, posto ou graduação e natureza da atividade | O *script* localiza as colunas pelo título da pergunta e nunca lê essas quatro; a planilha do formulário não é compartilhada nem publicada na Web, e o *script* recusa publicar se ela estiver aberta a quem tiver o *link* |

## 5. Riscos residuais (o que as proteções não eliminam)

1. **Atributos dos grupos.** Se todas as pessoas de uma combinação de perfil derem a mesma resposta, saber que alguém pertence ao grupo revela a resposta (homogeneidade). Com escala de 5 pontos e 25 itens, o risco é pequeno, mas existe.
2. **Subtração entre recortes.** Comparar o total com recortes complementares pode revelar a média das pessoas que ficaram com determinado campo em branco. Esse grupo é sempre uma união de combinações de perfil com ao menos 5 pessoas e de registros sem nenhuma característica de perfil publicada; por isso o resultado não se associa a uma pessoa identificável.
3. **Conhecimento externo forte.** Quem souber de antemão várias respostas de um colega pode reconhecer a linha dele pelo padrão de respostas. Nenhuma técnica de anonimização de microdados elimina esse cenário; ele é mitigado pela ausência de data e ordem.
4. **Amostras pequenas.** No início da coleta, a proteção apaga muitos campos de perfil e os filtros ficam pouco úteis. É o comportamento esperado.
5. **Configuração indevida.** Todas as proteções dependem de o painel ler a planilha gerada pelo *script*. Apontar o painel para a planilha do formulário, compartilhá-la por *link* ou publicá-la na Web anula as garantias: ela tem e-mail, unidade e posto ou graduação, que identificam a pessoa.

## 6. Rastreabilidade ética e institucional

- **Protocolo**: CAAE 96439626.2.0000.5540, Comitê de Ética em Pesquisa em Ciências Humanas e Sociais da Universidade de Brasília.
- **Parecer informado no produto**: nº 8.456.340. Os registros oficiais identificam o alcance e a natureza de cada decisão.
- **Documentação e histórico**: submissões, emendas, termos e pareceres são registrados na [Plataforma Brasil](https://plataformabrasil.saude.gov.br/), observados os direitos de acesso aplicáveis.
- **Proteções técnicas**: a planilha do formulário permanece privada, e o *script* só publica os campos minimizados e generalizados; os parâmetros de anonimato usados pelo painel e pelo publicador são iguais (k = 5).

A divulgação de resultados de participantes deve observar os instrumentos éticos e institucionais pertinentes. O repositório descreve o produto e referencia os registros, mas não atribui aprovação ou anuência que não possa ser identificada documentalmente.

## 7. Direitos dos participantes e contato

Pedidos de participantes (acesso, retirada do consentimento, dúvidas) devem ser dirigidos ao pesquisador responsável, cujo contato está no rodapé do painel, e ao Comitê de Ética indicado no TCLE. A retirada do consentimento é atendida excluindo-se a resposta na planilha privada; a planilha pública é refeita na execução seguinte do *script*.

## Referências

AUTORIDADE NACIONAL DE PROTEÇÃO DE DADOS (Brasil). **Tratamento de dados pessoais para fins acadêmicos e para a realização de estudos por órgão de pesquisa**: guia orientativo. Brasília: ANPD, 2023.

BRASIL. Lei nº 13.709, de 14 de agosto de 2018. Lei Geral de Proteção de Dados Pessoais (LGPD). **Diário Oficial da União**, Brasília, 15 ago. 2018.

CONSELHO NACIONAL DE SAÚDE (Brasil). Resolução nº 510, de 7 de abril de 2016. Dispõe sobre as normas aplicáveis a pesquisas em Ciências Humanas e Sociais. **Diário Oficial da União**, Brasília, 24 maio 2016.

CONSELHO NACIONAL DE SAÚDE (Brasil). **Norma Operacional nº 001/2013**. Dispõe sobre a organização e funcionamento do Sistema CEP/CONEP e sobre os procedimentos para submissão, avaliação e acompanhamento da pesquisa envolvendo seres humanos no Brasil. Brasília: CNS, 2013.

HUNDEPOOL, Anco et al. **<span lang="en">Statistical disclosure control</span>**. Chichester: Wiley, 2012.

SAMARATI, Pierangela; SWEENEY, Latanya. **<span lang="en">Protecting privacy when disclosing information</span>**: <span lang="en">k-anonymity and its enforcement through generalization and suppression</span>. Menlo Park: SRI International, 1998. (<span lang="en">Technical Report</span> SRI-CSL-98-04).

SWEENEY, Latanya. <span lang="en">k-anonymity: a model for protecting privacy</span>. **International Journal of Uncertainty, Fuzziness and Knowledge-Based Systems**, v. 10, n. 5, p. 557-570, 2002.
