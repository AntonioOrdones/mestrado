# Acessibilidade

**Meta**: WCAG 2.2, nível AA (W3C), Modelo de Acessibilidade em Governo Eletrônico (eMAG 3.1) e Lei Brasileira de Inclusão (Lei nº 13.146/2015, art. 63, que obriga a acessibilidade nos sítios mantidos por órgãos de governo).

## Como o painel atende

| Critério (WCAG 2.2) | Como |
| --- | --- |
| 1.1.1 Conteúdo não textual | Todo gráfico (`<canvas role="img">`) recebe uma descrição gerada dos dados atuais (por exemplo, as notas de cada tema); o diagrama de Venn é um SVG com descrição; ícones decorativos têm `aria-hidden` |
| 1.3.1 Informações e relações | Marcos (`header`, `nav`, `main`, `footer`, regiões nomeadas); hierarquia de títulos h1 → h2 → h3; tabelas com `caption` e `th scope`; rótulos ligados aos filtros |
| 1.3.2 Sequência com significado | A ordem do código acompanha a ordem visual |
| 1.4.1 Uso de cor | A situação aparece sempre em texto e ícone (“Meta atingida”, “Atenção”, “Crítico”); linhas de referência são tracejadas e explicadas em texto |
| 1.4.3 Contraste mínimo | Cores de texto com ≥ 4,5:1 (versões “ink” do amarelo, vermelho e verde para texto); 30 pares de texto calculados a partir do tema pelo teste [`fundamentos.test.mjs`](../tests/fundamentos.test.mjs); nas faixas e no rodapé, o Modo Contraste do gov.br troca texto, links e foco pelos valores de contraste da PMDF |
| 1.4.4 e 1.4.10 Redimensionar e refluir | Leiaute fluido; sem rolagem horizontal da página a 390 px de largura; gráficos se redesenham e quebram rótulos em telas estreitas |
| 1.4.11 Contraste não textual | Bordas de campo com ≥ 3:1; foco de 2 px; item ativo do menu marcado em azul (16,4:1; o amarelo tinha 1,5:1 sobre o branco); 12 pares não textuais conferidos pelo teste |
| 1.4.12 Espaçamento de texto | Unidades relativas; nada cortado ao aumentar o espaçamento |
| 1.4.13 Conteúdo em foco ou sob o cursor | As dicas dos gráficos repetem informação que também está nas tabelas |
| 2.1.1 Teclado | Só controles nativos (`button`, `select`, `a`, `details`); áreas de tabela com rolagem horizontal recebem foco; nada depende do mouse (o número de respostas e o valor-p da matriz de correlações também estão em tabela) |
| 2.2.2 Pausar, parar, ocultar | A leitura ao vivo, que se repete a cada 5 minutos, tem o botão “Pausar atualização automática”; o pulso do indicador de carregamento para em 3,6 s; nenhuma animação se repete por 5 s ou mais (teste automático) |
| 2.4.1 Ignorar blocos | Atalhos do eMAG (recomendação 1.5): “Ir para o conteúdo” (1), “Ir para o menu” (2) e “Ir para o rodapé” (4), com `accesskey`, visíveis ao receber o foco, com o véu do *skip link* do gov.br atrás; o 3 é reservado à busca, que o painel não tem |
| 2.4.2 Título da página | “Painel People Analytics · PMDF” |
| 2.4.3 e 2.4.7 Ordem e foco visível | Ordem natural; foco de 2 px em azul (amarelo sobre fundo escuro); nos controles azuis que flutuam sobre fundos variados (“voltar ao início”, atalhos), o anel amarelo fica por dentro do controle, com 10,9:1 em qualquer fundo |
| 2.4.11 Foco não encoberto | As seções reservam espaço sob o menu fixo (`scroll-margin-top`); a rolagem até um elemento em foco desconta o botão flutuante “voltar ao início” (`scroll-padding-bottom`), e o rodapé termina com a folga desse botão, que nunca cobre a última linha |
| 2.5.8 Tamanho do alvo | Alvos de no mínimo 36 px de altura (40 px em botões e campos), acima dos 24 px exigidos; em telas estreitas, 44 px em botões, campos e blocos recolhíveis (alvo mínimo da PMDF no celular) |
| 3.1.1 e 3.1.2 Idioma | `lang="pt-BR"` na página e `lang="en"` nos termos em inglês (*feedback*, *box plot*, *People Analytics*) |
| 3.2.2 Na entrada | Mudar um filtro recalcula o painel sem mudar de página nem mover o foco |
| 4.1.2 Nome, função, valor | Elementos nativos (os blocos recolhíveis são `details` e `summary`, com o identificador de seta do recolhimento do gov.br, que gira ao abrir); botão só com ícone sempre com `aria-label`; `aria-current` no item do menu da seção visível |
| 4.1.3 Mensagens de status | Leituras automáticas e contagem do recorte em regiões `aria-live="polite"`; selo de situação dos dados com `role="status"` |

Outros cuidados: `prefers-reduced-motion` zera as durações dos *tokens* de movimento e desliga as animações dos gráficos; siglas com o nome por extenso em `abbr` (eMAG 3.1, recomendação 3.12); texto base de 16 px também no celular; controle desabilitado com opacidade 0,5 (legível); versão para impressão em A4 abre todos os quadros recolhidos e imprime as tabelas; nenhum conteúdo pisca.

## Verificação automática

| Ferramenta | Versão | Cenários | Resultado (29/11/2026) |
| --- | --- | --- | --- |
| axe-core (Deque), por `@axe-core/puppeteer` 4.13.0 | 4.13.0 | Demonstração em 1440 px e 390 px, com todos os quadros abertos; painel sem planilha configurada; leitura ao vivo (CSV sintético do próprio servidor) com a atualização automática pausada (`npm run test:a11y`) | 0 violações (regras WCAG 2.0/2.1/2.2 A e AA e boas práticas) |
| html-validate, *presets* `recommended`, `a11y` e `prettier` do gov.br DS v4 | 11.23.0 | `index.html` (`npm run lint:html`) | 0 erros |

Itens que o axe marca como “a revisar” são casos em que a ferramenta não consegue calcular o contraste (texto sobre campo com ícone de fundo, itens do menu fora da área visível em telas estreitas, rótulos dentro do SVG); as cores envolvidas vêm dos *tokens* com contraste conhecido.

Para repetir: `npm ci` e `npm run test:a11y` (detalhes na seção “Reprodutibilidade e testes” do [README](../README.md)); a integração contínua repete a auditoria a cada envio (`.github/workflows/ci.yml`). A avaliação automática não substitui a manual (eMAG, “Avaliação de acessibilidade”): conformidade com cada guia em [`boas-praticas.md`](boas-praticas.md).

## Limitações conhecidas

- **Gráficos em `canvas`**: leitores de tela recebem a descrição resumida de cada gráfico e a tabela de dados, não a navegação ponto a ponto.
- **Teste com tecnologia assistiva real**: a verificação foi automática e por inspeção; recomenda-se testar com NVDA (Windows) e VoiceOver (macOS/iOS) e com usuários com deficiência antes da divulgação ampla.
- **Libras**: não há tradução em Libras dos textos explicativos; o VLibras será avaliado na etapa de padrões, porque exige *script* externo e mudança na política de segurança.
- **Alto contraste**: a barra de acessibilidade com alto contraste do eMAG (seções 4.2 e 4.3) ainda não existe; está prevista para a etapa de padrões. O Modo Contraste do gov.br v4 já é usado nas áreas de fundo escuro, mas não é a escolha de alto contraste do usuário para a página inteira.

## Como relatar uma barreira

Abra um registro no repositório (modelo “Problema de acessibilidade”) ou escreva para o contato do rodapé do painel, descrevendo a página, o navegador, a tecnologia assistiva e o que aconteceu.
