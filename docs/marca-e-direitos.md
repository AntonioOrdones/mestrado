# Marca, símbolos e direitos

## Marca da PMDF

O painel exibe a **assinatura vertical oficial** da Polícia Militar do Distrito Federal (símbolo e logotipo), extraída em vetor do Regulamento de Identidade Visual (RIV, anexo único da Portaria PMDF nº 1.299/2022), sem redesenho e sem alteração de cores ou proporções. A decisão e o processo estão no [ADR-0005](adr/0005-marca-oficial-do-riv.md); o *script* de extração é [`ferramentas/extrair_marca_riv.py`](../ferramentas/extrair_marca_riv.py).

| Regra do RIV | Como o painel atende |
| --- | --- |
| 1.1 — usar os arquivos eletrônicos oficiais, preferencialmente a versão principal em cores sobre fundo branco, sem redesenhar | Marca extraída do próprio regulamento, em cores, sobre branco |
| 1.2 — a assinatura vertical é prioritária | Usa a assinatura vertical |
| 1.4 — redução mínima digital de 120 px (vertical) | Exibida com 120 px de altura; na barra institucional, onde ficaria menor, usa-se só o nome em texto |
| 1.5 — área de proteção | Espaço livre ao redor da marca no cabeçalho de página |
| 1.13 — não usar somente o símbolo (brasão), salvo com anuência do Centro de Comunicação Social | O brasão isolado não é usado; o ícone do site é neutro |
| 1.15 — tipografia Myriad Pro | Usada se instalada no computador de quem acessa; senão, Source Sans 3 (fonte aberta), porque a Myriad Pro não pode ser redistribuída |

**A marca não é coberta pela licença CC BY-NC-SA 4.0 deste repositório.** Quem reutilizar o painel para outra instituição deve substituir a marca e os textos institucionais em `assets/img/` e `assets/js/config.js`.

O Regulamento de Insígnias e Brasões da PMDF traz o aviso de que “a utilização comercial, sem autorização prévia, das insígnias e brasões contidos neste documento é expressamente proibida”, com base no Código Penal Militar (Decreto-Lei nº 1.001/1969), no Regulamento de Uniformes da PMDF (Decreto nº 42.923/2022) e em normas correlatas. O painel não tem finalidade comercial.

**Recomendação**: antes da divulgação, confirmar com o Centro de Comunicação Social da PMDF o uso da marca no painel.

### Sobre o arquivo do Wikimedia Commons

O brasão disponível no Wikimedia Commons foi enviado por terceiro, que declarou uma licença Creative Commons sobre o símbolo. Uma licença declarada por quem não é o titular não autoriza o uso de um símbolo institucional; por isso o arquivo não foi usado.

## Universidade de Brasília

O nome da UnB e de suas unidades aparece como identificação institucional da pesquisa, em texto. Nenhuma marca gráfica da universidade é usada.

## gov.br

O painel segue padrões de estrutura e interação do gov.br DS, mas **não usa a marca gov.br**, que é reservada aos canais do Poder Executivo federal.

## Componentes de terceiros

Bibliotecas, fontes e ícones seguem suas próprias licenças, com os textos integrais em [`../AVISOS-DE-TERCEIROS.md`](../AVISOS-DE-TERCEIROS.md) e nas pastas de cada componente.

## Conteúdo do painel

Código, textos explicativos e documentação: © 2026 Antonio Ordones Neto, sob CC BY-NC-SA 4.0 (ver [`../LICENSE`](../LICENSE)). Os textos dos itens das escalas pertencem a seus autores (Demo; Costa; Coura, 2024; Nascimento, 2014) e são reproduzidos para fins de pesquisa, com a citação das fontes.
