# Resultados da validação com o parceiro

## Evidência recebida em 28/11/2026

O grupo consolidou **1 resposta real** do engenheiro civil parceiro, a partir do arquivo `Formulário - Programação para Web.csv` fornecido pela equipe. A equipe confirmou que ele **usou o sistema diretamente antes de responder**; a modalidade não foi inferida das notas. Esta consolidação substitui a situação anterior de ausência de respostas reais, sem transformar os exemplos fictícios em resultados da validação.

- **Data registrada no formulário:** 28/11/2026. É a data do preenchimento; a data e a duração do uso direto não foram informadas. A sessão antes planejada para 18/11/2026 não foi tomada como a sessão efetivamente realizada.
- **Fonte:** único registro de respostas do CSV, mantido fora do repositório. O horário exato e qualquer vínculo de identificação não foram reproduzidos.
- **Integridade da fonte:** SHA-256 `e5ef6ae02fb803a410ab2a7d1fcaa4587543ac53583d1194abaff67240d17541`.
- **Formulário:** [endereço de edição fornecido pela equipe](https://docs.google.com/forms/d/128ygKD9rUJgW3qlCvEyNOwK3LXtO7R2Av-DYv9sNr70/edit). O conteúdo on-line e suas configurações de acesso não puderam ser conferidos nesta atualização; a análise usa o CSV, não supõe que o link permita responder ou acessar resultados publicamente.
- **Alcance:** avaliação exploratória de um parceiro, com opinião após uso direto. Não representa todos os profissionais nem homologa cada fluxo do sistema.

## Perfil informado

| Pergunta | Resposta do parceiro |
|---|---|
| Há quantos anos trabalha com construção civil? | Menos de 1 ano |
| Como controla hoje o diário de obra, principalmente? | Planilha |
| Usa o celular na obra? | Sim |

## Notas das oito afirmações

| Afirmação exportada | Nota individual (1–5) | Respostas válidas |
|---|---|---|
| Consigo usar o sistema sem ajuda. | 4 | 1 |
| Registrar o diário neste sistema é mais rápido do que no meu método atual. | 5 | 1 |
| As telas são claras e fáceis de entender. | 4 | 1 |
| Confio nas informações mostradas pelo sistema. | 4 | 1 |
| Preparar a mensagem do orçamento para enviar ao cliente é prático. | 4 | 1 |
| É fácil aprender a usar o sistema. | 4 | 1 |
| Eu usaria o sistema na minha rotina de trabalho. | 5 | 1 |
| Eu recomendaria o sistema a colegas. | 4 | 1 |

O registro contém **8 notas válidas: 6 notas 4 e 2 notas 5**. São notas individuais, sem necessidade de calcular média de uma única pessoa. A interpretação de concordância segue a escala de 1 a 5 do [questionário documentado](questionario.md#avaliação--8-afirmações); os rótulos configurados no formulário on-line não foram verificados. A nota de rapidez expressa percepção em comparação com a planilha, não tempo cronometrado. A intenção de uso e de recomendação também é autorrelato, não adoção ou indicação efetivamente observadas.

## Respostas abertas e encaminhamento

| Pergunta | Síntese anônima fiel ao conteúdo | Encaminhamento documental |
|---|---|---|
| O que mais gostou? | Valorizou o visual, a simplicidade do design e a combinação com sua marca, associando esses aspectos à facilidade de uso. | Registrar como percepção favorável do parceiro, sem convertê-la em teste técnico de acessibilidade. |
| O que mais atrapalhou? | Mencionou funcionalidades e desfazer alterações. Texto recebido: “Algumas funcionalidades e presença para desfazer as alterações assim que feitas”. | A redação é ambígua: confirmar quais alterações e qual comportamento eram esperados antes de definir solução. Não afirmar perda de dados ou falha observada sem registro. |
| O que falta para ajudar no trabalho? | Solicitou geração de documento ART, com seleção de modelo da cidade ou do estado. | Registrar como demanda futura, ainda não implementada, sujeita à análise de escopo; não incluir como correção executada no congelamento. |
| Comentário livre | Sem resposta. | Manter como ausência, sem completar ou atribuir opinião. |

O retorno sobre desfazer alterações aproxima-se do tema de controle e preservação de trabalho da auditoria estática, mas **não confirma a ocorrência de UX10** nem identifica sozinho uma causa técnica. O grupo não implementou correções nem geração de ART nesta atualização. O [registro das melhorias](../melhorias-implementadas.md#retorno-real-do-parceiro--28112026) distingue os pedidos recebidos das alterações anteriores.

## Diferenças entre o instrumento planejado e o CSV recebido

O CSV contém **16 colunas ao todo: 1 horário e 15 perguntas**, distribuídas em 3 de perfil, 8 afirmações e 4 abertas. Os títulos têm quebras de linha e não mantêm os prefixos P1–P3 e a numeração das afirmações. A pergunta de experiência usa “trabalha com construção civil”, em vez de “atua em engenharia civil”; o perfil foi mantido com a redação exportada.

A pergunta separada **R1, de recomendação de 0 a 10, não consta da exportação**. A nota **4** da afirmação “Eu recomendaria o sistema a colegas” pertence à escala de **1 a 5**; não foi convertida para 0–10, NPS ou percentual. A ausência de R1 foi registrada como diferença do instrumento efetivo, não como pergunta deixada em branco pelo participante.

O comando `validacao:resumo` existente exige 16 perguntas além do horário e, portanto, **não aceita diretamente este CSV de 15 perguntas**. Os dados foram conferidos com leitura CSV por cabeçalho/ordem e cálculo pontual, sem alterar o script, o arquivo original ou inventar uma coluna R1. O guia abaixo continua válido para o formato originalmente planejado.

## Limites e o que continua sem registro

O uso direto foi confirmado pela equipe, mas não foi entregue ficha de observação das tarefas T1–T5, com ajuda, conclusão e tempos. As notas não comprovam quais tarefas foram feitas sem ajuda, a presença das duas fotos, a confirmação externa da mensagem ou ganho de velocidade medido. Também não se sabe a versão utilizada, o dispositivo, a duração, o acompanhamento presencial/remoto ou a data exata do teste. Esses dados permanecem pendentes; nenhuma tarefa foi marcada como concluída ou não concluída por falta de registro.

O resultado é favorável nas opiniões informadas e revela necessidades a aprofundar. Continua sendo uma resposta, sem comparação controlada, generalização para a profissão ou aprovação formal de todos os requisitos. Os testes de teclado, leitor de tela e responsividade do [checklist de UI e UX](../ux/checklist-teste-manual.md) continuam sem execução documentada.

## Guia técnico do resumo local e exemplos fictícios

O grupo implementou um resumo local dos resultados para apoiar a análise após a validação. Primeiro, definiu o formato dos arquivos; em seguida, verificou o comando com dados inteiramente FICTÍCIOS. Os dois exemplos desta pasta não representam respostas de participantes nem resultados da sessão prevista.

Para o processamento posterior, o grupo estabeleceu o uso exclusivo de respostas anônimas. Antes de executar o comando, a equipe deverá revisar os textos livres e remover informações de identificação inseridas espontaneamente. Os CSVs reais deverão permanecer em local privado, fora do repositório, sem gravações, listas de contatos ou vínculo entre respostas e pessoas.

Após essa revisão, o grupo poderá executar o comando abaixo na raiz do projeto, com Node já disponível e sem instalar pacotes:

```bash
npm run validacao:resumo -- <respostas.csv> [observacoes.csv]
```

O segundo argumento é opcional; se informado, o arquivo precisa existir. Arquivos inexistentes ou inválidos produzem mensagem clara e código de saída 1. O comando não grava arquivos. Para caminhos com espaços, a equipe deverá utilizar aspas. Como a saída inclui os textos abertos, o grupo deverá conferir seu anonimato antes de exibir o terminal ou compartilhar o resumo.

## Formato esperado

- CSV UTF-8, com ou sem marca inicial BOM; primeira linha contém títulos distintos. O comando aceita vírgula ou ponto e vírgula, linhas LF/CRLF, células entre aspas, aspas escapadas por duplicação e quebras de linha dentro de células entre aspas. Os textos que contenham separadores deverão ficar entre aspas. Delimitadores ambíguos e linhas com quantidade incorreta de células são recusados.
- Respostas: 16 perguntas, com horário opcional exportado pelo Forms (`Carimbo de data/hora`, `Carimbo de data e hora`, `Data e hora` ou `Timestamp`). Horário e perfil não são exibidos no resumo. A equipe deverá manter o arquivo sem campos de identificação.
- O grupo definiu os títulos do [questionário](questionario.md) como referência: P1–P3, afirmações 1–8, R1 e A1–A4. As escalas são reconhecidas pelo número inicial de 1 a 8 e aceitam reordenação das colunas; numeração parcial ou repetida é recusada.
- Sem numeração das escalas, a equipe deverá preservar esta ordem: 3 perfis, 8 afirmações, recomendação e 4 abertas; o comando informa quando utiliza a ordem. Sem R1 ou A1–A4, a recomendação e as abertas também deverão permanecer nessa sequência após as escalas. O grupo definiu que as perguntas não serão embaralhadas no Forms.
- Notas inteiras: 1–5 nas oito afirmações, 0–10 na recomendação. Campo vazio é ausência de resposta, não zero. Cada média usa só suas respostas válidas; as distribuições mostram as contagens das cinco notas. Respondentes significa linhas não vazias, sem comprovar pessoas únicas.
- Observações: exatamente `tarefa,concluiu,tempo_min`, em qualquer ordem. `concluiu`: `sim`, `com ajuda` ou `não` (aceita `nao`, sem distinguir maiúsculas). O tempo é expresso em minutos, com ponto ou vírgula decimal, sem valores negativos, e pode ficar vazio quando não medido. Em arquivos separados por vírgula, tempos com vírgula decimal deverão ficar entre aspas.
- O grupo definiu uma linha de observação por tarefa tentada, sem linhas para tarefas não iniciadas. O observador deverá registrar o tempo até a interrupção ou conclusão, inclusive quando o limite for atingido. Falhas e ajuda permanecem no denominador de conclusão independente; o tempo médio inclui todas as tentativas com tempo informado e não representa somente conclusões bem-sucedidas.

O grupo organizou as respostas abertas por pergunta, sem relacionar os textos à mesma pessoa. O percentual de notas 9–10 utiliza somente as recomendações preenchidas e não corresponde a um índice calculado por subtração. Como a validação prevê uma sessão, o grupo deverá apresentar as contagens e os relatos como observações exploratórias, sem generalizar os percentuais para a comunidade.

O grupo também definiu que as opiniões sobre o vídeo serão guardadas separadamente dos testes práticos, em exportações distintas. A equipe não deverá atribuir conclusão, tempo de tarefa ou rapidez real de uso a quem apenas visualizar o vídeo.

## Verificação realizada com os exemplos fictícios

Após implementar o resumo, o grupo executou os exemplos pelos comandos abaixo e conferiu os cálculos apresentados:

```bash
npm run validacao:resumo -- docs/validacao/exemplos/respostas-exemplo.csv
npm run validacao:resumo -- docs/validacao/exemplos/respostas-exemplo.csv docs/validacao/exemplos/observacoes-exemplo.csv
```

No arquivo de respostas, o grupo utilizou separador vírgula, três linhas fictícias, uma nota de escala e uma recomendação vazias, além de textos com vírgula, aspas escapadas e quebra de linha. No arquivo de observações, utilizou ponto e vírgula e cinco tarefas, incluindo `com ajuda`, `não`, tempo decimal com vírgula e tempo não medido.

Nos exemplos fictícios, o grupo confirmou os seguintes resultados: 3 respondentes; médias das afirmações 1–8 = 4,00 / 3,00 / 4,67 / 4,00 / 4,67 / 4,00 / 3,50 / 4,67; recomendação média 8,50 com 50,00% de notas 9–10 (2 respostas válidas). Nas observações: T1 = 66,67% sem ajuda e média 2,33 min; T2 = 100,00% e 2,50 min; T3 = 33,33% e 3,67 min; T4 = 66,67% e 3,25 min; T5 = 66,67% e 3,00 min.
