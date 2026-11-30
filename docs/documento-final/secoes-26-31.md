## 26 EVOLUÇÃO DO PROJETO

### 26.1 Linha do tempo

A evolução foi reconstituída pelo histórico de alterações e pelos documentos disponíveis no repositório. As datas dos commits identificaram a incorporação dos artefatos, sem comprovar, isoladamente, apresentação, aceite ou utilização pelo parceiro. O levantamento foi fixado na revisão 1dfef91, anterior aos novos textos desta entrega, para evitar que a própria documentação alterasse as contagens utilizadas.

Tabela 11 - Linha do tempo da evolução do projeto

| Fase | Período | Principais entregas | Evidência |
|---|---|---|---|
| TED 1 — planejamento | [preencher: período da TED 1] | Planejamento original a recuperar; não foi atribuída uma data presumida | Levantamento de ausências em fatos.md |
| TED 2 — interface | 09/10/2026 a 05/11/2026 | Acesso, painel, projetos, diário, orçamentos e identidade visual | af68114, 0e577df, 058e690, a7619da e 722dabe |
| TED 3 — servidor | 07/10/2026 a 07/11/2026 | Estrutura inicial, autenticação, clientes, projetos, diário, arquivos e automação de verificação | 4442e36, 5467e0a, 6d0eca0, 40635f1, 5fa08d5 e 0920607 |
| Etapa final | 09/11/2026 a 26/11/2026 | Integrações adicionais, orçamento real, mensagem externa, kit de avaliação, congelamento e materiais de apresentação e uso | ae33993, 29735fd, 8ab1e13, 65317f0, fe44bcf, 32d721a, 30ab09a e e38d1e4 |

Os períodos técnicos de interface e servidor se sobrepuseram. O corte da TED 3 foi mantido em 07/11/2026, conforme a organização solicitada, mas não foi localizado registro de aceite formal nessa data. A cronologia institucional deverá ser confrontada com o documento anterior antes da incorporação definitiva desta tabela.

### 26.2 Decisões que mudaram o rumo

A implementação passou de declarações demonstrativas de operações para fluxos persistidos e delimitados. O primeiro servidor apresentava respostas de sincronização, versionamento e comunicação acompanhadas de comentários sobre implementação futura. Por isso, essas respostas iniciais não foram consideradas comprovação das funcionalidades. Os marcos posteriores foram associados aos serviços e às rotas efetivamente implementados.

O código consolidado utilizou Node.js, Express, Prisma e PostgreSQL no servidor, com React e Vite na interface. A separação entre rotas, serviços e telas permitiu identificar quais operações possuíam persistência e quais permaneciam demonstrativas. Não foi encontrada evidência suficiente para afirmar substituição de tecnologias inicialmente escolhidas ou reconstruir todas as justificativas da seção 16: [preencher: confronto com as decisões da seção 16 da versão anterior].

O escopo final privilegiou cadastro e acompanhamento de projetos, registros de campo, arquivos versionados e orçamento básico. A comunicação foi viabilizada pela abertura do WhatsApp com mensagem preparada, cuja confirmação permaneceu externa. Consulta SINAPI, geração automática do orçamento em PDF, uso sem conexão e quadro arrastável permaneceram ausentes do fluxo real. O congelamento registrou essas fronteiras e manteve a aprovação integrada como pendência.

### 26.3 Evolução em números

Tabela 12 - Dimensão do código e das verificações

| Indicador | Resultado do levantamento |
|---|---|
| Histórico integrado à revisão de referência | 100 commits; 101 considerando todas as referências locais disponíveis |
| Código do servidor | 39 arquivos e 1385 linhas físicas |
| Código da interface | 32 arquivos e 6948 linhas físicas |
| Scripts auxiliares | 11 arquivos e 2259 linhas físicas |
| Persistência | 7 modelos e 2 migrations |
| Rotas declaradas | 18; destas, 17 funcionais e uma resposta de integração indisponível |
| Páginas | 7 arquivos; 5 telas com funções reais principais |
| Verificação atual | Sintaxe em 51 arquivos e build com 62 módulos |
| Automação integrada definida | Smoke com 46 passos; coleção com 45 requisições e 120 asserções |

As linhas incluíram comentários e espaços em branco, conforme o recorte de arquivos rastreados descrito em fatos.md. Não constituíram medida de qualidade. Da mesma forma, contagem de asserções representou definição de cobertura, sem equivaler a aprovação dos testes ou dos requisitos.

## 27 VALIDAÇÃO DA SOLUÇÃO JUNTO AO CLIENTE

### 27.1 Método

O grupo preparou um protocolo para um engenheiro civil autônomo, parceiro do projeto, com tarefas fictícias, observação e questionário opcional. O roteiro previa localizar uma obra, alterar sua situação, registrar visita com fotos, criar orçamento e preparar mensagem ao cliente. A sessão foi planejada para até 30 minutos em 18/11/2026, com alternativa remota por vídeo.

Posteriormente, o grupo recebeu uma resposta real exportada do formulário, registrada em 28/11/2026. A equipe confirmou que o parceiro usou diretamente o sistema antes de responder. A data de preenchimento não comprovou a data do teste nem a execução do roteiro completo. O formulário exportado reuniu três perguntas de perfil, oito afirmações de 1 a 5 e quatro abertas; a pergunta adicional de recomendação de 0 a 10, prevista no questionário original, não constou da exportação. A consolidação anônima e a referência do formulário estão em docs/validacao/resultados.md.

### 27.2 Resultados

Foi analisada uma resposta do parceiro, que informou trabalhar com construção civil há menos de um ano, controlar o diário por planilha e usar celular na obra. Os resultados abaixo são notas individuais, sem médias ou percentuais de uma amostra de uma pessoa.

Tabela 13 - Respostas individuais da validação com o parceiro

| Afirmação | Nota de 1 a 5 |
|---|---|
| Consigo usar o sistema sem ajuda | 4 |
| Registrar o diário é mais rápido do que no método atual | 5 |
| As telas são claras e fáceis de entender | 4 |
| Confio nas informações mostradas | 4 |
| Preparar a mensagem do orçamento é prático | 4 |
| É fácil aprender a usar | 4 |
| Eu usaria na minha rotina | 5 |
| Eu recomendaria a colegas | 4 |

O grupo conferiu oito notas válidas: seis notas 4 e duas notas 5. Nas respostas abertas, o parceiro valorizou o visual, a simplicidade e a adequação do design à sua marca. Na dificuldade, mencionou funcionalidades e desfazer alterações, sem especificar a operação ou o comportamento esperado. Como necessidade futura, solicitou geração de ART com seleção de modelo da cidade ou do estado. O comentário livre ficou vazio.

A nota de recomendação foi 4 na afirmação de 1 a 5; não foi transformada em nota de 0 a 10 ou índice de recomendação. Não foram atribuídas ao parceiro frases dos exemplos fictícios do repositório.

### 27.3 O que a validação mostrou

As respostas indicaram percepção favorável de clareza, aprendizagem, confiança e praticidade, além de intenção de uso. A rapidez recebeu nota 5 em comparação declarada com o método atual, mas não houve medição de tempo disponível. O grupo registrou dois temas para aprofundamento: entender a expectativa de desfazer alterações e avaliar o pedido de ART. O primeiro exige esclarecimento; o segundo amplia o escopo e não foi tratado como correção já executada.

### 27.4 Limitações do estudo

Uma resposta após uso direto não permite generalizar para outros profissionais nem concluir adoção efetiva. Não foi entregue ficha de conclusão, ajuda ou tempos de T1–T5; assim, não se afirmou execução independente de cada tarefa, funcionamento das fotos ou entrega de mensagem. A data do teste, sua duração, o dispositivo e a versão usada não foram informados. Os rótulos da escala foram interpretados conforme o questionário documentado, sem verificação da configuração on-line. Permaneceram distintos o autorrelato do parceiro, a inspeção do código e os testes técnicos ainda pendentes.

## 28 RESULTADOS OBTIDOS

### 28.1 Fluxos implementados

O resultado técnico consistiu em uma implementação com autenticação e operações associadas aos projetos do engenheiro. O cadastro de projetos passou a permitir seleção de cliente existente e cadastro durante o preenchimento. A listagem incorporou busca e filtros, enquanto a edição preservou os vínculos não modificáveis pela tela. Esses resultados foram identificados no código; não representaram conclusões da avaliação com o parceiro.

Figura 16 - Projeto com seleção e cadastro de cliente na interface

[preencher: captura da Figura 16]

O diário passou a reunir projeto, data, relato, condições de campo, mão de obra, equipamentos e fotos enviadas antes do salvamento. A tela limitou a seleção a 10 imagens JPG, JPEG ou PNG, com até 10 MB por arquivo. A consulta posterior disponibilizou o relato e as imagens associadas. Referências de fotos sem arquivo físico não foram consideradas evidência visual suficiente.

Figura 17 - Diário registrado com relato e fotos nos detalhes

[preencher: captura da Figura 17]

O orçamento básico passou a registrar nome, descrição e valor vinculados ao projeto. A interface permitiu abrir o orçamento, preparar a mensagem no WhatsApp e copiar seu conteúdo. O envio automático e a confirmação de entrega não foram implementados. A abertura da mensagem permaneceu uma ação distinta da conclusão do envio pelo usuário.

Figura 18 - Orçamento e mensagem preparada sem confirmação de envio

[preencher: captura da Figura 18]

### 28.2 Verificação técnica e alcance dos resultados

Na execução de 27/11/2026, a verificação de sintaxe aprovou 51 arquivos, e a compilação da interface transformou 62 módulos. O smoke, entretanto, encerrou com 0 passos aprovados e 46 falhas, com impedimento de conexão identificado como EPERM. As falhas dependentes não foram convertidas em afirmação de defeitos independentes, pois as pré-condições de acesso não foram obtidas.

O Newman não estava disponível, e sua instalação não foi realizada. Foram conferidas estaticamente 45 requisições e 120 chamadas de asserção na coleção, mas não houve execução dela. Os registros anteriores do congelamento apresentaram o mesmo impedimento integrado. Portanto, os resultados demonstraram consistência sintática e compilação, sem sustentar homologação funcional completa.

## 29 MELHORIAS IMPLEMENTADAS

### 29.1 Alterações comprovadas

Tabela 14 - Melhorias identificadas e sua origem

| Alteração | Origem documentada | Evidência |
|---|---|---|
| Tratamento de sessão inválida, cadastro e indicadores sem dados | Correção de defeitos e auditoria do código | ed02d54 |
| Datas relativas dos exemplos | Organização estrutural da demonstração | 6500b3e |
| Cobertura de orçamento nos testes | Ampliação estrutural da verificação | 24bfd13 |
| Preparação de dados, fotos e fichas | Organização da avaliação planejada | da708cd, 3fcd45d, cd07bfa e 7f37aa5 |
| Geração de legendas | Material de apresentação | e0323e3 |
| Montagem do manual para impressão | Documentação de uso | b379a4f |

O registro de melhorias consolidou alterações anteriores e explicitou que não foram realizadas novas correções funcionais naquela etapa de congelamento. A existência de comandos auxiliares contribuiu para preparar e conferir os materiais, mas não comprovou benefício observado pelo parceiro. Foram mantidas separadas as alterações de produto, as correções e a documentação.

### 29.2 Relação com a validação

A resposta recebida em 28/11/2026 permitiu relacionar os relatos a necessidades de controle das alterações e geração de ART. Entretanto, as melhorias da Tabela 14 antecederam esse retorno e não foram atribuídas a ele. O pedido sobre desfazer alterações ainda exigiu detalhamento, e a geração de ART permaneceu uma demanda futura. Esta atualização consolidou a documentação, sem implementar mudanças de produto ou declarar esses pedidos atendidos.

## 30 DIFICULDADES E SOLUÇÕES CONSOLIDADAS

Tabela 15 - Dificuldades, encaminhamentos e limites

| Dificuldade | Solução ou encaminhamento documentado | Limite preservado |
|---|---|---|
| Confusão entre demonstração e persistência | Confronto entre componentes, serviços e rotas | Recursos do mock não foram declarados prontos no fluxo real |
| Associação de cliente ao projeto | Seleção e cadastro de cliente na tela | Cadastro global não foi descrito como privado por engenheiro |
| Fotos sem conteúdo disponível | Envio físico antes do registro e consulta posterior | Referências antigas não garantiram existência da imagem |
| Integração oficial de comunicação ausente | Preparação da mensagem por link e opção de cópia | Confirmação externa; sem garantia de entrega |
| Impedimento de conexão nos testes | Registro do diagnóstico e separação dos testes locais | Aprovação integrada permaneceu pendente |
| Evidência de avaliação limitada e documento anterior ausente | Consolidação de uma resposta real e manutenção das lacunas restantes | Autorrelato não substituiu tempos de tarefas, testes técnicos ou enunciados dos requisitos |

A consolidação também identificou limites de operação e segurança. Os arquivos enviados permaneceram públicos para quem conhecesse seus endereços, e o ambiente conteinerizado documentado não apresentou volume persistente para uploads. O abandono do formulário após um envio não removeu automaticamente o arquivo. Esses pontos não foram descritos como resolvidos, mas como condições para revisão posterior.

A auditoria estática posterior de UI e UX registrou 17 achados: três de gravidade alta, nove média e cinco baixa. Seus IDs não foram convertidos em falhas observadas pelo parceiro nem em correções realizadas. A ausência da Tabela 07 continuou impedindo reclassificar os requisitos originais; apenas RN04 possuía enunciado local, ainda sujeito à conferência com a redação anterior.

## 31 CONSIDERAÇÕES FINAIS

O trabalho resultou em código, documentação de contrato, automação de verificação e materiais de preparação para apresentação e uso. Foram implementados fluxos de projetos, diário com fotos, arquivos versionados e orçamento básico. O parceiro apresentou opiniões favoráveis após uso direto e indicou necessidades a aprofundar. Esse retorno não constituiu homologação integral, nem demonstrou operação sem conexão, integração SINAPI, geração automática de documentos orçamentários ou ART.

Tabela 16 - Situação dos entregáveis e pendências finais

| Entregável | Situação no corte | Pendência |
|---|---|---|
| Repositório e README | Existentes | Conferir acesso aos links antes da entrega |
| Documento técnico | Fontes em Markdown; versão anterior não localizada | Inserção no documento final e revisão dos requisitos |
| Manual | Texto e montador existentes; PDF ausente | Capturas reais, preenchimento e impressão revisada |
| Vídeo | Roteiro e legendas versionados; mídia apenas local, sem áudio | Narração, conferência e publicação |
| Pitch e publicação | Não localizados | Produção e disponibilização dos links |

A contribuição demonstrável foi a organização de fluxos e evidências que permitiram separar implementação, preparação e comprovação. A resposta real passou a compor a evidência da avaliação, enquanto observações e tempos por tarefa permaneceram ausentes. A conclusão documental continuou condicionada à revisão dos requisitos e aos testes integrados, sem substituir essas verificações pela opinião favorável de um parceiro.

## REGISTRO DA VERSÃO 4.0

- Alteração: inclusão das seções 26 a 31, com evolução, validação exploratória com uma resposta real, resultados técnicos, melhorias, dificuldades e considerações finais. Atualização documental da validação em 28/11/2026.
- Responsáveis e aprovação: [preencher: responsáveis e aprovação da versão final].
- Data de fechamento: [preencher: data de fechamento da versão final].
- A reprodução do formato do histórico da versão anterior depende da recuperação desse documento.

## ACRÉSCIMOS AO APÊNDICE

- Repositório: https://github.com/ggstv-dl/Sistema-de-Engenharia.
- Validação: docs/validacao/resultados.md, com notas individuais, relatos anônimos, limites e referência do formulário; CSV original mantido fora do repositório.
- Tag v1.0: [preencher: referência de versão publicada]; nenhuma tag local foi encontrada.
- Vídeo de demonstração publicado: [preencher: link do vídeo narrado e revisado].
- Manual do usuário: docs/manual/manual-usuario.md; PDF final: [preencher: referência do manual PDF concluído].
- Pitch: [preencher: arquivo ou link do pitch].
- Publicação da aplicação: [preencher: endereço publicado da aplicação].

## NOTAS DE ATUALIZAÇÃO DE SEÇÕES ANTERIORES

- Seção 16: confrontar as decisões originais com o escopo efetivamente implementado e os recursos adiados.
- Seções 18 e 24: atualizar orçamento básico, seleção de cliente e fotos pela tela, sem classificá-los como SINAPI ou geração automática de PDF.
- Seções 18 e 24: distinguir abertura da mensagem no WhatsApp de integração oficial e confirmação de entrega.
- Seção 25: incorporar a resposta real de 28/11/2026 e o uso direto confirmado pela equipe; manter ausentes os tempos e a conclusão por tarefa não registrados.

## LISTAS

- Tabela 11 - Linha do tempo da evolução do projeto
- Tabela 12 - Dimensão do código e das verificações
- Tabela 13 - Respostas individuais da validação com o parceiro
- Tabela 14 - Melhorias identificadas e sua origem
- Tabela 15 - Dificuldades, encaminhamentos e limites
- Tabela 16 - Situação dos entregáveis e pendências finais
- Figura 16 - Projeto com seleção e cadastro de cliente na interface
- Figura 17 - Diário registrado com relato e fotos nos detalhes
- Figura 18 - Orçamento e mensagem preparada sem confirmação de envio
