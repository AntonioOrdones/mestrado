# Conferência numérica das Tabelas 9 a 19

O comparador confronta o Word pós-defesa com as estatísticas agregadas da conferência de 30/12/2026. Verifica **676 valores**, inclusive os oito limites dos intervalos de confiança da regressão. Cada comparação usa a precisão exibida na célula ou a desigualdade informada. A verificação cobre os números selecionados no código, sem avaliar a redação ou a interpretação substantiva.

## Como conferir

Na raiz do repositório, em ambiente virtual com Python 3.13, execute os comandos abaixo. Mantenha sua cópia do documento fora do repositório.

```bash
python -m pip install -r analises/conferencia/requirements.txt
python analises/conferencia/conferir_tabelas.py "/caminho/privado/dissertacao.docx"
```

O resultado esperado é `Compativel    676`. O programa lê o documento localmente e encerra com erro se a quantidade de verificações mudar ou se encontrar divergências. A posição das tabelas no Word inclui sete estruturas para equações antes da Tabela 9. Mudanças na estrutura do arquivo exigem rever os índices de linha e coluna no código.

## Origem e alcance

As [saídas de referência](resultados/) são estatísticas de grupo, coeficientes, índices de ajuste e parâmetros dos cinco cenários da implementação independente em Python. O arquivo `ambiente.json` descreve o ambiente da conferência estatística original. O arquivo `classical_results.json` conserva as seções de regressão e poder. Nos arquivos de cálculo, `CT` corresponde a CDT e `TDE` a TD&E. Os sufixos `full` e `second` designam os Modelos 1 e 2.

O comparador utiliza apenas parte dessas saídas. Ele não lê a planilha de respostas, não transfere dados e não ajusta modelos. Para reestimar os modelos seria preciso acesso autorizado à base privada do corte e às rotinas analíticas. A [memória de cálculo](../MEMORIA-FINAL.md) detalha o procedimento. O roteiro R da pasta superior pertence ao recorte histórico de 80 participantes.
