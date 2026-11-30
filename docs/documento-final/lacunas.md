# Verificação e lacunas do documento final

## Atualização da validação — 28/11/2026

O grupo consolidou uma resposta real do engenheiro civil parceiro, após uso direto confirmado pela equipe. A atualização incorporou as oito notas e três respostas abertas preenchidas, preservou o comentário livre vazio e registrou que a pergunta separada R1 de 0 a 10 não consta do CSV. A fonte e o link do formulário estão em [resultados.md](../validacao/resultados.md). O arquivo original permaneceu fora do repositório.

Foram resolvidas as lacunas de existência de resposta real, quantidade recebida, modalidade de uso direto, notas e relatos. A data documentada é a do preenchimento, 28/11/2026; não substitui a data do teste. Também foi incorporada a existência da auditoria estática de UX, posterior ao corte original. Não foram inventados resultados de tarefas, aprovação técnica ou correções de produto a partir do questionário.

## Resultado da revisão documental atual

A contagem abaixo se refere aos arquivos atuais fatos.md e secoes-26-31.md. O método de palavras remove os caracteres de Markdown `#`, `*`, crase e barras de tabela, descarta linhas separadoras e conta unidades separadas por espaço, incluindo legendas, tabelas e complementos editoriais. As métricas técnicas do código continuam no corte original de 27/11, sem novo build ou teste integrado nesta atualização.

| Verificação | Resultado atual | Limite do resultado |
|---|---|---|
| Palavras do texto completo | 2460 | Dentro da faixa editorial de 1800–2800; contagem pelo método descrito acima. |
| Palavras da seção 26 | 559 | Inclui tabelas e legendas da seção. |
| Palavras da seção 27 | 535 | Inclui tabelas e legendas da seção. |
| Palavras da seção 28 | 342 | Inclui tabelas e legendas da seção. |
| Palavras da seção 29 | 204 | Inclui tabelas e legendas da seção. |
| Palavras da seção 30 | 255 | Inclui tabelas e legendas da seção. |
| Palavras da seção 31 | 202 | Inclui tabelas e legendas da seção. |
| Complementos editoriais | 363 palavras | Registro da versão, apêndice, notas e listas. |
| Tabelas | 11 a 16, contínuas | A Tabela 13 agora contém as oito notas individuais do parceiro; título atualizado na lista final. |
| Figuras | 16 a 18, contínuas | Continuam espaços de captura, sem imagens novas produzidas. |
| Dados da validação | 1 resposta; notas 4/5/4/4/4/4/5/4; 3 abertas preenchidas e 1 vazia | Sem pergunta R1 de 0–10; sem observações ou tempos de tarefas. |
| Auditoria estática de UX | 17 achados: 3 Alta, 9 Média e 5 Baixa | Não são falhas observadas pelo participante nem correções implementadas. |
| Lacunas com marcador nos dois arquivos | 34 ocorrências; 32 descrições distintas | Todas mapeadas na tabela abaixo; faltas da validação sem marcador estão na seção seguinte. |
| Preservação e escopo | Atualização somente de documentação | Fonte CSV, código, banco, scripts e alterações anteriores do usuário foram preservados. |

A revisão de privacidade não transcreveu nomes, contatos ou horário exato da resposta. A geração de ART foi registrada somente como pedido futuro. O relato sobre desfazer alterações permaneceu ambíguo, sem transformá-lo em incidente técnico confirmado. Não houve instalação, mudança no sistema, execução de tarefas pelo assistente ou reaprovação de testes integrados.

## Pendências da validação que permanecem

| Informação ainda não documentada | Como tratar |
|---|---|
| Data e duração do uso direto; dispositivo, versão e forma de acompanhamento | Confirmar com o grupo; não usar automaticamente a data do preenchimento ou o roteiro de 18/11. |
| Conclusão, ajuda e tempo de T1–T5 | Recuperar ficha real, se existir; sem ela manter não documentado, sem sucesso ou falha presumidos. |
| Significado de desfazer alterações | Esclarecer quais operações e qual resultado eram esperados antes de definir uma correção. |
| Recomendação separada de 0 a 10 | A coluna não existe no CSV recebido; não converter a nota 4 de 1 a 5 nem completar retroativamente a resposta. |
| Configurações e rótulos do formulário on-line | Link de edição foi fornecido; acesso e configuração não foram verificados. A análise usa a exportação recebida e a escala documentada. |
| Pedido de ART | Avaliar como demanda futura, sem alegar implementação ou aprovação de ampliação do escopo. |
| Homologação técnica e acessibilidade | Usar os testes próprios; opinião favorável e uso direto não substituem o checklist de 38 testes. |

## Pendências de preenchimento

A versão anterior continua ausente, impedindo classificar dezenove requisitos. RN04 foi descrito somente no contrato local e ainda depende de confronto com a Tabela 07 original. Não foram usados exemplos fictícios como respostas reais.

| Onde (seção) | O que falta ([preencher]) | Quem resolve | Como resolver |
|---|---|---|---|
| fatos.md:69 (Marcos de introdução); secoes-26-31.md:11 (26.1 Linha do tempo) | [preencher: período da TED 1] | Equipe responsável pelo documento | Consultar a cronologia original da TED 1; confirmar as datas, sem tomar o primeiro commit de servidor como planejamento. |
| fatos.md:183 (4. Requisitos e mudanças observáveis) | [preencher: situação de RF01] | Equipe do projeto e revisão do documento | Recuperar o enunciado e o critério da Tabela 07 da versão anterior; comparar com o código e usar IMPLEMENTADO, PARCIAL ou NÃO IMPLEMENTADO. Não classificar pela sigla. |
| fatos.md:184 (4. Requisitos e mudanças observáveis) | [preencher: situação de RF02] | Equipe do projeto e revisão do documento | Recuperar o enunciado e o critério da Tabela 07 da versão anterior; comparar com o código e usar IMPLEMENTADO, PARCIAL ou NÃO IMPLEMENTADO. Não classificar pela sigla. |
| fatos.md:185 (4. Requisitos e mudanças observáveis) | [preencher: situação de RF03] | Equipe do projeto e revisão do documento | Recuperar o enunciado e o critério da Tabela 07 da versão anterior; comparar com o código e usar IMPLEMENTADO, PARCIAL ou NÃO IMPLEMENTADO. Não classificar pela sigla. |
| fatos.md:186 (4. Requisitos e mudanças observáveis) | [preencher: situação de RF04] | Equipe do projeto e revisão do documento | Recuperar o enunciado e o critério da Tabela 07 da versão anterior; comparar com o código e usar IMPLEMENTADO, PARCIAL ou NÃO IMPLEMENTADO. Não classificar pela sigla. |
| fatos.md:187 (4. Requisitos e mudanças observáveis) | [preencher: situação de RF05] | Equipe do projeto e revisão do documento | Recuperar o enunciado e o critério da Tabela 07 da versão anterior; comparar com o código e usar IMPLEMENTADO, PARCIAL ou NÃO IMPLEMENTADO. Não classificar pela sigla. |
| fatos.md:188 (4. Requisitos e mudanças observáveis) | [preencher: situação de RF06] | Equipe do projeto e revisão do documento | Recuperar o enunciado e o critério da Tabela 07 da versão anterior; comparar com o código e usar IMPLEMENTADO, PARCIAL ou NÃO IMPLEMENTADO. Não classificar pela sigla. |
| fatos.md:189 (4. Requisitos e mudanças observáveis) | [preencher: situação de RF07] | Equipe do projeto e revisão do documento | Recuperar o enunciado e o critério da Tabela 07 da versão anterior; comparar com o código e usar IMPLEMENTADO, PARCIAL ou NÃO IMPLEMENTADO. Não classificar pela sigla. |
| fatos.md:190 (4. Requisitos e mudanças observáveis) | [preencher: situação de RF08] | Equipe do projeto e revisão do documento | Recuperar o enunciado e o critério da Tabela 07 da versão anterior; comparar com o código e usar IMPLEMENTADO, PARCIAL ou NÃO IMPLEMENTADO. Não classificar pela sigla. |
| fatos.md:191 (4. Requisitos e mudanças observáveis) | [preencher: situação de RN01] | Equipe do projeto e revisão do documento | Recuperar o enunciado e o critério da Tabela 07 da versão anterior; comparar com o código e usar IMPLEMENTADO, PARCIAL ou NÃO IMPLEMENTADO. Não classificar pela sigla. |
| fatos.md:192 (4. Requisitos e mudanças observáveis) | [preencher: situação de RN02] | Equipe do projeto e revisão do documento | Recuperar o enunciado e o critério da Tabela 07 da versão anterior; comparar com o código e usar IMPLEMENTADO, PARCIAL ou NÃO IMPLEMENTADO. Não classificar pela sigla. |
| fatos.md:193 (4. Requisitos e mudanças observáveis) | [preencher: situação de RN03] | Equipe do projeto e revisão do documento | Recuperar o enunciado e o critério da Tabela 07 da versão anterior; comparar com o código e usar IMPLEMENTADO, PARCIAL ou NÃO IMPLEMENTADO. Não classificar pela sigla. |
| fatos.md:195 (4. Requisitos e mudanças observáveis) | [preencher: situação de RN05] | Equipe do projeto e revisão do documento | Recuperar o enunciado e o critério da Tabela 07 da versão anterior; comparar com o código e usar IMPLEMENTADO, PARCIAL ou NÃO IMPLEMENTADO. Não classificar pela sigla. |
| fatos.md:196 (4. Requisitos e mudanças observáveis) | [preencher: situação de RNF01] | Equipe do projeto e revisão do documento | Recuperar o enunciado e o critério da Tabela 07 da versão anterior; comparar com o código e usar IMPLEMENTADO, PARCIAL ou NÃO IMPLEMENTADO. Não classificar pela sigla. |
| fatos.md:197 (4. Requisitos e mudanças observáveis) | [preencher: situação de RNF02] | Equipe do projeto e revisão do documento | Recuperar o enunciado e o critério da Tabela 07 da versão anterior; comparar com o código e usar IMPLEMENTADO, PARCIAL ou NÃO IMPLEMENTADO. Não classificar pela sigla. |
| fatos.md:198 (4. Requisitos e mudanças observáveis) | [preencher: situação de RNF03] | Equipe do projeto e revisão do documento | Recuperar o enunciado e o critério da Tabela 07 da versão anterior; comparar com o código e usar IMPLEMENTADO, PARCIAL ou NÃO IMPLEMENTADO. Não classificar pela sigla. |
| fatos.md:199 (4. Requisitos e mudanças observáveis) | [preencher: situação de RNF04] | Equipe do projeto e revisão do documento | Recuperar o enunciado e o critério da Tabela 07 da versão anterior; comparar com o código e usar IMPLEMENTADO, PARCIAL ou NÃO IMPLEMENTADO. Não classificar pela sigla. |
| fatos.md:200 (4. Requisitos e mudanças observáveis) | [preencher: situação de RNF05] | Equipe do projeto e revisão do documento | Recuperar o enunciado e o critério da Tabela 07 da versão anterior; comparar com o código e usar IMPLEMENTADO, PARCIAL ou NÃO IMPLEMENTADO. Não classificar pela sigla. |
| fatos.md:201 (4. Requisitos e mudanças observáveis) | [preencher: situação de RNF06] | Equipe do projeto e revisão do documento | Recuperar o enunciado e o critério da Tabela 07 da versão anterior; comparar com o código e usar IMPLEMENTADO, PARCIAL ou NÃO IMPLEMENTADO. Não classificar pela sigla. |
| fatos.md:202 (4. Requisitos e mudanças observáveis) | [preencher: situação de RNF07] | Equipe do projeto e revisão do documento | Recuperar o enunciado e o critério da Tabela 07 da versão anterior; comparar com o código e usar IMPLEMENTADO, PARCIAL ou NÃO IMPLEMENTADO. Não classificar pela sigla. |
| fatos.md:289 (9. Entregáveis da etapa final); secoes-26-31.md:177 (ACRÉSCIMOS AO APÊNDICE) | [preencher: arquivo ou link do pitch] | Equipe responsável pela apresentação | Disponibilizar artefato próprio de pitch e conferir seu link; não substituir pela narração da demonstração. |
| fatos.md:291 (9. Entregáveis da etapa final) | [preencher: link de publicação] | Equipe responsável pela disponibilização | Informar somente endereço realmente publicado e conferir acesso; não usar endereço local como publicação. |
| secoes-26-31.md:22 (26.2 Decisões que mudaram o rumo) | [preencher: confronto com as decisões da seção 16 da versão anterior] | Equipe responsável pelo documento | Confrontar a seção 16 original com o código e o escopo final; manter a lacuna se a fonte não for recuperada. |
| secoes-26-31.md:89 (28.1 Fluxos implementados) | [preencher: captura da Figura 16] | Equipe responsável pelas capturas | Produzir a figura correspondente conforme o quadro de capturas abaixo; usar exclusivamente cenário fictício e ocultar identificadores. |
| secoes-26-31.md:95 (28.1 Fluxos implementados) | [preencher: captura da Figura 17] | Equipe responsável pelas capturas | Produzir a figura correspondente conforme o quadro de capturas abaixo; usar exclusivamente cenário fictício e ocultar identificadores. |
| secoes-26-31.md:101 (28.1 Fluxos implementados) | [preencher: captura da Figura 18] | Equipe responsável pelas capturas | Produzir a figura correspondente conforme o quadro de capturas abaixo; usar exclusivamente cenário fictício e ocultar identificadores. |
| secoes-26-31.md:166 (REGISTRO DA VERSÃO 4.0) | [preencher: responsáveis e aprovação da versão final] | Equipe responsável pelo documento final | Definir responsáveis, aprovação e data efetiva de fechamento; não inferir esses dados da data de um commit. |
| secoes-26-31.md:167 (REGISTRO DA VERSÃO 4.0) | [preencher: data de fechamento da versão final] | Equipe responsável pelo documento final | Definir responsáveis, aprovação e data efetiva de fechamento; não inferir esses dados da data de um commit. |
| secoes-26-31.md:174 (ACRÉSCIMOS AO APÊNDICE) | [preencher: referência de versão publicada] | Equipe responsável pela versão de entrega | Conferir a referência efetivamente publicada; não declarar existência de tag v1.0, ausente no corte. |
| secoes-26-31.md:175 (ACRÉSCIMOS AO APÊNDICE) | [preencher: link do vídeo narrado e revisado] | Equipe responsável pela apresentação | Concluir narração e revisão da mídia local, hospedar e testar o acesso por link. Não afirmar publicação apenas pela presença do MP4. |
| secoes-26-31.md:176 (ACRÉSCIMOS AO APÊNDICE) | [preencher: referência do manual PDF concluído] | Equipe responsável pela documentação de uso | Inserir prints reais, resolver lacunas do manual, imprimir e revisar o PDF conforme docs/manual/LEIAME.md. |
| secoes-26-31.md:178 (ACRÉSCIMOS AO APÊNDICE) | [preencher: endereço publicado da aplicação] | Equipe responsável pela disponibilização | Informar somente endereço realmente publicado e conferir acesso; não usar endereço local como publicação. |

## Figuras e capturas a produzir

Nenhuma imagem foi criada nesta tarefa. Use dados fictícios, sem identificação do parceiro, de pessoas, clientes ou empresas. Revise também cabeçalhos, conta do navegador, favoritos e o perfil exibido no sistema. Estas figuras se destinam às seções novas; não modificam nem renumeram as figuras anteriores.

| Figura e título exatos | Onde inserir | Captura necessária | Critério de conferência |
|---|---|---|---|
| Figura 16 - Projeto com seleção e cadastro de cliente na interface | Seção 28.1, no espaço correspondente | Formulário Novo Projeto, com lista Cliente e opção + Novo cliente; se necessário, dois recortes da mesma sequência, incluindo Nome, E-mail, Telefone e Salvar cliente. | Manter seleção/cadastro visíveis e somente dados fictícios; não mostrar credenciais. |
| Figura 17 - Diário registrado com relato e fotos nos detalhes | Seção 28.1, no espaço correspondente | Diário salvo aberto em Ver detalhes, com projeto fictício, relato e fotos realmente carregadas. | Não usar referências sem arquivo nem tela Imagem indisponível como prova de fotos funcionais. |
| Figura 18 - Orçamento e mensagem preparada sem confirmação de envio | Seção 28.1, no espaço correspondente | Orçamento em Abrir com projeto, valor e ações, acompanhado da mensagem preparada no WhatsApp; pode ser montagem identificada de recortes da sequência real. | Não confirmar envio, usar ambiente e destinatário fictícios e excluir contatos reais do enquadramento. Se o contato fictício impedir abrir a conversa, manter a captura pendente; não simular a mensagem em outra interface. |

As tabelas 11 a 16 já foram escritas em Markdown. Não precisam virar capturas: ao inserir no editor, preserve a continuidade e os títulos da lista final. A resposta real de um parceiro deve permanecer em tabela de notas individuais; não transformar a amostra única em gráfico de aprovação geral ou desempenho medido.


## Consolidação manual

- Recuperar a versão anterior para conferir cronologia, seção de decisões, critérios de requisitos e numeração das listas.
- Incorporar as notas e os relatos reais já consolidados; complementar somente o que ainda falta da sessão, sem recriar respostas ou tempos.
- Esclarecer a dificuldade sobre desfazer alterações e decidir posteriormente o encaminhamento do pedido de ART, mantendo o congelamento.
- Produzir as figuras previstas e revisar privacidade antes da inclusão no documento.
- Concluir manual PDF, narração/revisão e publicação do vídeo, pitch e eventual disponibilização, sem presumir links existentes.
- Inserir as seções no documento editável e revisar referências, apêndice e listas. Nenhum Word foi montado nesta atualização.
