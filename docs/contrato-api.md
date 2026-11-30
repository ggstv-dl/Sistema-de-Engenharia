# Contrato da API do MVP

Este documento descreve a API implementada, incluindo orçamentos com itens/BDI, relatórios reais, SINAPI importado, integração WhatsApp e fichas auxiliares de ART. Configuração e dependências externas estão em [modulos.md](modulos.md).

## Regras gerais

- Todas as rotas exigem `Authorization: Bearer <token>`, exceto `GET /`, `GET /api/health`, `POST /api/auth/registro` e `POST /api/auth/login`.
- `GET /uploads/<uuid>.<ext>` exige Bearer e propriedade do projeto. Responde 401 sem token, 404 para arquivo inacessível/ausente, Cache-Control: private, no-store; imagens são inline e documentos são attachment.
- JSON em requisições e respostas, exceto upload multipart. Erros: `{ "message": "..." }`. Datas em ISO 8601; campos seguem `schema.prisma`. `?` indica entrada opcional; campos opcionais do banco podem retornar `null`.
- Rotas protegidas: **401** se o token estiver ausente, inválido ou expirado. Dados inválidos: **400**; falhas internas: **500**, com mensagem genérica. Erros específicos constam abaixo.
- Um projeto só pode ser lido ou alterado se `projeto.engenheiroId === token.sub`. Projeto inexistente ou de outro engenheiro: **404**, inclusive em operações implementadas de arquivos e criação de diários. Envios de WhatsApp também conferem a propriedade e a revisão do orçamento. Listagens filtram pelo dono.
- IDs, vínculos, versões e datas de criação são definidos pelo servidor. Não aceitar `engenheiroId` do corpo como autorização.

## Rotas existentes de suporte

| Método e rota | Autenticação | Corpo | Sucesso | Erros |
|---|---|---|---|---|
| `GET /` | Pública | Nenhum | **200** `{mensagem: "API do CRM de Engenharia Civil", status: "online"}` | 500 |
| `GET /api/health` | Pública | Nenhum | **200** `{api: "online", banco: "conectado"}` | Atualmente **503** `{api: "online", banco: "indisponivel"}` quando o banco não responde |
| `GET /api/dashboard` | Bearer | Nenhum | **200** `{obrasAtivas: {valor, detalhe}, diariosPendentes: {valor, detalhe}, custoTotal: {valor, detalhe}, eficiencia: {valor: null}, progressoObras: [], atividades: [{tipo, texto, quando, autor}]}` | 401, 500 |

O health tem atualmente a exceção de formato 503 indicada na tabela; os erros dos endpoints do MVP usam `{message}`.

## Auth

`usuario` nas respostas: `{id, nome, email, perfil: "Engenheiro"}`; nunca inclui `senha`.

| Método e rota | Autenticação | Corpo | Sucesso | Erros |
|---|---|---|---|---|
| `POST /api/auth/registro` | Pública | `{nome, email, senha}` | **201** `{message: "Cadastro realizado com sucesso.", usuario}` | **400** entradas inválidas; **409** e-mail já cadastrado; **500** |
| `POST /api/auth/login` | Pública | `{email, senha}` | **200** `{message: "Login realizado com sucesso.", token, usuario}` | **400** e-mail/senha ausentes ou inválidos; **401** credenciais incorretas; **500** |

No registro, `nome` é string de 2 a 100 caracteres após trim; `email` tem formato válido e até 254 caracteres; `senha` tem ao menos 8 caracteres e no máximo 72 bytes UTF-8. E-mail é normalizado com trim e minúsculas. No login, e-mail e senha devem ser strings não vazias; não se reaplica o tamanho mínimo do registro.

## Clientes

Clientes são retornados como `{id, nome, email, telefone, compartilhado}` no cadastro, edição e listagem; `criadoEm` permanece no banco e não é selecionado. ClienteAcesso vincula a carteira aos engenheiros autorizados. Clientes novos são privados; compartilhamentos legados são indicados por compartilhado: true.

| Método e rota | Autenticação | Corpo | Sucesso | Erros |
|---|---|---|---|---|
| `GET /api/clientes` | Bearer | Nenhum | **200** lista de `{id, nome, email, telefone, compartilhado}` | 401, 500 |
| `POST /api/clientes` | Bearer | `{nome, email, telefone}` | **201** cliente criado | **400** dados inválidos; **409** e-mail já cadastrado; 401, 500 |
| `PUT /api/clientes/:id` | Bearer | `{nome, email, telefone}` | **200** cliente atualizado | **400** dados inválidos; **404** cliente inexistente; **409** e-mail já cadastrado; 401, 500 |
| `DELETE /api/clientes/:id` | Bearer | Nenhum | **204** sem corpo | **404** cliente inexistente; **409** cliente com projetos vinculados; 401, 500 |

A edição usa as mesmas regras de validação e normalização do cadastro e exige os três campos. As operações verificam o acesso à carteira e retornam 404 para cliente inacessível. E-mails são únicos dentro de cada carteira acessível; o mesmo e-mail pode existir em carteiras independentes. Clientes compartilhados legados não podem ser excluídos pela API. A exclusão não remove projetos: o banco impede excluir clientes que possuam projetos vinculados.

No cadastro, `nome` tem de 2 a 100 caracteres após trim; `email` é normalizado com trim e minúsculas, deve ter formato válido e até 254 caracteres. `telefone` é obrigatório, deve ser string e conter de 10 a 13 dígitos; a formatação informada é preservada após trim.

## Projetos

Projeto retornado: `{id, titulo, descricao, status, prioridade, localizacao, dataInicio, criadoEm, atualizadoEm, cliente: {id, nome, email, telefone}, engenheiro: {id, nome}}`.

`status`: `planejamento`, `em_andamento`, `concluido`, `cancelado`.
`prioridade`: `baixa`, `media`, `alta`.

| Método e rota | Autenticação | Corpo | Sucesso | Erros |
|---|---|---|---|---|
| `GET /api/projetos` | Bearer | Nenhum | **200** lista dos projetos do engenheiro logado, com cliente e engenheiro | 401, 500 |
| `POST /api/projetos` | Bearer | `{titulo, descricao?, status, prioridade, clienteId, localizacao?, dataInicio?}` | **201** projeto criado; `engenheiroId = token.sub` | **400** dados/status/prioridade/data inválidos; **404** cliente inexistente; 401, 500 |
| `PUT /api/projetos/:id` | Bearer | `{titulo?, descricao?, status?, prioridade?, clienteId?, localizacao?, dataInicio?}` | **200** projeto atualizado; campos omitidos são preservados | **400** dados inválidos; **404** projeto inacessível ou cliente inexistente; 401, 500 |

`descricao`, `localizacao` e `dataInicio` aceitam `null` para limpar o campo, tanto na criação quanto na edição. `titulo`, `status`, `prioridade` e `clienteId` não aceitam `null`. PUT sem campos reconhecidos responde **400** `{message: "Informe ao menos um campo para atualizar."}`. `engenheiroId` no corpo é ignorado e nunca altera o dono. Projeto inexistente ou de outro engenheiro responde **404** `{message: "Projeto não encontrado."}`; cliente inexistente responde **404** `{message: "Cliente não encontrado."}`.

## Arquivos

| Método e rota | Autenticação | Corpo | Sucesso | Erros |
|---|---|---|---|---|
| `POST /api/projetos/:id/arquivos` | Bearer | `multipart/form-data`, campo `arquivo`, máximo **10 MB** por padrão, configurável por `MAX_FILE_SIZE_MB` | **201** `{id, nome, tipo, caminho, versao}`; `caminho` no formato `/uploads/<uuid>.<ext>` | **400** arquivo ausente/inválido; **413** acima do limite; **404** projeto inacessível; 401, 500 |
| `GET /api/projetos/:id/arquivos` | Bearer | Nenhum | **200** lista de `{id, nome, tipo, caminho, versao, criadoEm}`, ordenada por nome sem diferenciar caixa e, dentro do mesmo nome, versão decrescente | **404** projeto inacessível; 401, 500 |

O projeto é autorizado antes de qualquer gravação em disco. Extensões aceitas: `pdf`, `dwg`, `rvt`, `jpg`, `jpeg`, `png`, sem diferenciar caixa; `tipo` guarda a extensão em minúsculas. PDF deve começar com `%PDF`, PNG com `89 50 4E 47` e JPG/JPEG com `FF D8 FF`. DWG/RVT são validados apenas pela extensão. O arquivo recém-recebido é removido se o conteúdo for inválido ou a transação falhar.

RN04: `nome` é o basename original, sem caracteres de controle, com trim e limitado a 150 caracteres. No mesmo projeto, nomes iguais sem diferenciar caixa recebem a maior versão existente mais um; nomes novos começam em 1. Cálculo e criação ocorrem na mesma transação, com lock por projeto para serializar uploads concorrentes. Registros e arquivos anteriores são preservados.

Ausência ou nome incorreto do campo responde **400** `{message: "Envie o arquivo no campo 'arquivo'."}`. Extensão inválida: **400** `{message: "Tipo de arquivo não permitido. Aceitos: pdf, dwg, rvt, jpg, jpeg, png."}`. Conteúdo incompatível: **400** `{message: "O conteúdo do arquivo não corresponde ao tipo informado."}`. Excesso de tamanho: **413** `{message: "Arquivo maior que X MB."}`, com X igual ao limite configurado.

## Diário de Obra

Diário retornado: `{id, projetoId, data, atividade, clima, descricao, observacoes, maoDeObra, equipamentos, fotos, criadoEm, projeto: {id, titulo}, engenheiro: {id, nome}}`. O `engenheiroId` é persistido a partir de `token.sub`; na resposta, seu identificador fica em `engenheiro.id`.

| Método e rota | Autenticação | Corpo | Sucesso | Erros |
|---|---|---|---|---|
| `POST /api/rdo/sync` | Bearer | `{projetoId, data, atividade?, descricao, observacoes?, clima?, maoDeObra?: [{funcao, qtd}], equipamentos?: [{nome, qtd}], fotos?: string[]}` | **201** diário no formato acima; `engenheiroId = token.sub`; fotos omitidas resultam em `[]` | **400** dados/data/listas inválidos; **404** projeto inacessível; 401, 500 |
| `GET /api/diarios` | Bearer | Nenhum; query opcional `?projetoId=<id>` | **200** diários do engenheiro logado no formato acima, ordenados por `data` decrescente e depois `criadoEm` decrescente | **400** query `projetoId` vazia ou de tipo inválido; 401, 500 |

O filtro `projetoId` sempre mantém o dono do diário e do projeto. Projeto inexistente ou de outro engenheiro retorna **200** `[]` nessa listagem, sem expor sua existência; isso é uma exceção à regra geral de **404** para operações vinculadas a um projeto.

No sync, `projetoId` deve ser uma string não vazia; `descricao`, após trim, deve ter de 3 a 5000 caracteres. `atividade`, `clima` e `observacoes` aceitam strings de até 200, 100 e 2000 caracteres, respectivamente. Campos opcionais omitidos são persistidos como `null`, exceto `fotos`, cujo padrão é `[]`; `null` explícito não substitui os tipos de entrada esperados.

`data` deve ser ISO 8601 válida e não pode ultrapassar o fim do dia atual no fuso do servidor. Datas sem horário são interpretadas à meia-noite nesse fuso; timestamps respeitam o offset informado. Data futura responde **400** `{message: "A data do diário não pode ser futura."}`.

`fotos` contém até 10 caminhos de até 255 caracteres, começando com `/uploads/` e sem `..`. O sync verifica o formato, o registro do arquivo, seu tipo de imagem e o vínculo com o projeto autorizado. Arquivos fisicamente indisponíveis respondem 404 no download. `maoDeObra` e `equipamentos` aceitam até 30 objetos cada; `funcao`/`nome`, após trim, devem ter de 1 a 60 caracteres, e `qtd` deve ser um inteiro de 1 a 1000. Erros de validação identificam o campo inválido.

## Orçamentos

GET /api/orcamentos e GET /api/projetos/:id/orcamentos retornam orçamentos próprios. POST /api/projetos/:id/orcamentos exige nome (3–150), descrição opcional (até 2000), e valor positivo de até 999999999.99 para orçamentos simples, ou itens (1–200) e bdi (0–100).

Cada item contém descricao (1–300), unidade (1–15), codigo opcional (até 60), qtd positiva com até três casas decimais (até 1000000), preco não negativo com até duas casas (até 999999999.99), referencia opcional (até 200). O total precisa ser positivo e respeitar o limite do orçamento. Valores decimais dos itens/BDI podem ser strings ou números com ponto decimal; nenhuma notação científica é aceita. O servidor calcula cada item em centavos com arredondamento, soma o subtotal e arredonda o BDI. Um total recebido do cliente não prevalece sobre o cálculo.

O retorno acrescenta itens (qtd/preco/total em strings decimais normalizadas), bdi/subtotal (strings decimais), revisao e atualizadoEm. valor permanece número para compatibilidade. Dados anteriores preservam seu valor e começam sem itens.

PUT /api/orcamentos/:id exige o corpo completo de valores/nome/itens e revisao inteira positiva. Mantém o projeto, incrementa a revisão e retorna 409 se outra edição já ocorreu. DELETE /api/orcamentos/:id?revisao=N exige revisão atual e retorna 204; inacessível retorna 404. GET /api/orcamentos/:id/pdf gera application/pdf com autenticação, incluindo os itens e a revisão atual. Nenhum desses endpoints aceita projetos de outro engenheiro.

## Integração atual do frontend

Projetos selecionam clienteId e preservam datas opcionais. Diários enviam fotos autenticadas em lotes temporários e confirmam o registro com X-Idempotency-Key. A fila offline é optativa e persiste diários/fotos por conta em IndexedDB; consulta GET /api/rdo/sync/:chave antes de repetir envios. O retorno dessa consulta contém somente o ID recebido e exige propriedade do projeto.

Orçamentos reais aceitam itens/BDI e mantêm a opção de valor total sem itens. Relatórios, Documentos, SINAPI, ART e Sincronização possuem rotas no menu real. As seções seguintes detalham o contrato ampliado. A demonstração permanece separada por VITE_USE_MOCK.

## Cobertura automática do contrato

`npm run smoke` agora executa a mesma suíte isolada de `npm test`. A versão histórica tinha 46 passos; as verificações atuais estão em tests/integracao.test.cjs e cobrem carteiras, arquivos privados, idempotência, paginação, migração e limpeza.

A coleção `docs/postman/crm-engenharia.postman_collection.json` tem **45 requisições e 120 asserções em 9 pastas**. A pasta `Orçamentos`, entre `Arquivos` e `Dashboard`, valida criação, listagens, entradas inválidas e projeto de outro engenheiro; `Segurança` cobre 401 nas três rotas. `orcamentoId` é gravado durante a criação e está vazio no ambiente versionado. A meta da execução completa é zero falhas; esses números descrevem a cobertura, não substituem uma execução contra API/banco disponíveis.

## Paginação no servidor

GET /api/clientes, /api/projetos, /api/diarios e /api/orcamentos aceitam pagina (inteiro positivo) e limite (1 a 100, padrão 20). Ao informar pagina, a resposta é `{itens, total, totalGeral, pagina, limite, paginas}`. total conta os registros filtrados; totalGeral conta os registros acessíveis antes dos filtros. Páginas após o fim são ajustadas para a última. Sem pagina, o array legado continua disponível para integrações e seleção de projetos/clientes.

Os filtros paginados são busca (termos em ordem livre, sem diferenciar caixa/acentos), status/prioridade/engenheiro para projetos, projetoId/de/ate para diários e projetoId para orçamentos. Datas usam YYYY-MM-DD e o intervalo inclui a data final. Valores inválidos retornam 400. Ordenações: original; nome/data/prioridade em projetos; maior/menor em orçamentos. A ordenação tem desempate por ID. Orçamentos acrescentam soma: valor de todos os registros filtrados, independentemente da página.

## Ciclo de vida das fotos e novas tentativas

POST /api/projetos/:id/arquivos aceita `?temporario=true&loteId=<chave>` para fotos de um diário em preparação. loteId tem 16 a 100 caracteres alfanuméricos/hífen. Repetir lote e nome no mesmo projeto retorna o arquivo já recebido. Uploads temporários não aparecem no repositório definitivo, mas podem ser lidos pelo dono do projeto e usados no diário.

POST /api/rdo/sync valida se cada foto é um arquivo de imagem do projeto autorizado. A criação do diário e a confirmação dos uploads ocorrem na mesma transação. O header opcional X-Idempotency-Key (16 a 100 caracteres alfanuméricos/hífen) permite repetir a mesma operação sem criar outro diário; reutilizá-lo para conteúdo diferente retorna 409. Temporários sem confirmação por mais de 24 horas são limpos pelo servidor.

Os arquivos antigos não são classificados como temporários pela migração. O Docker mantém uploads_data. O backup deve incluir banco e arquivos físicos.

## Testes após a auditoria

As verificações recomendadas são `npm test` e `npm run test:e2e`, que usam schemas e diretórios temporários e limpam os dados. O smoke é um alias de npm test. A coleção Postman acima documenta a versão anterior às regras de carteira e download autenticado; prefira a suíte isolada para validar as novas permissões.

## Relatórios reais

GET /api/relatorios lista metadados privados. POST recebe `{tipo, projeto, de, ate, formato}`: tipo é projetos/diarios/orcamentos; projeto é o ID ou null; de/ate são YYYY-MM-DD ou null; formato é csv/pdf, padrão csv. Datas inválidas, tipos/formato desconhecidos e intervalos invertidos retornam 400; projeto inacessível retorna 404. Projetos filtram dataInicio, diários usam data e orçamentos usam dataCriacao. O dia final é inclusivo. Mais de 10.000 linhas retorna 422.

O POST devolve 201 com metadados e armazena um instantâneo dos dados, separado por engenheiro. GET /api/relatorios/:id/download devolve CSV com BOM ou PDF; DELETE /api/relatorios/:id retorna 204. Arquivos gerados recebem Cache-Control private, no-store. IDs de outra conta retornam 404. Células CSV que poderiam iniciar fórmulas recebem apóstrofo.

## SINAPI importado

GET /api/sinapi/tabelas lista referências da conta com UF, competência, regime, fonte, SHA-256, data e contagem. POST /api/sinapi/importar recebe multipart com arquivo CSV UTF-8 (até 10 MB / 50.000 itens), uf, competencia AAAA-MM, regime desonerado/nao_desonerado e fonte (URL HTTPS da CAIXA). Cabeçalho exato: codigo;descricao;unidade;preco. Aceita delimitador vírgula ou ponto e vírgula e campos entre aspas. Códigos repetidos invalidam todo o arquivo, sem importação parcial. Preço vazio/zero vira null. Mesmo arquivo/referência/conta não duplica a tabela. Retorna 201 inclusive se a importação já existia.

GET /api/sinapi?tabelaId=ID&busca=TEXTO exige referência própria; retorna até 30 resultados por código crescente, com preços decimais em strings ou null. Refine a busca para outros resultados. Referência inacessível retorna 404. A origem é declarada pelo usuário e não certificada; não há download remoto automático de preços.

## WhatsApp Cloud API

GET /api/whatsapp/configuracao devolve apenas disponibilidade e nome do modelo, sem segredos. GET /api/whatsapp/envios aceita orcamentoId opcional e lista até 100 tentativas próprias, com data, destinatário, revisão, situação e eventual erro sanitizado.

POST /api/whatsapp/enviar-orcamento recebe `{orcamentoId, revisao, chave, consentimento:true}`; chave tem 16–100 caracteres alfanuméricos/hífen. Usa o telefone do cliente do orçamento próprio e quatro parâmetros de modelo aprovado: cliente, orçamento, projeto, valor total. Sem configuração retorna 503; confirmação ausente 400; orçamento inacessível 404; revisão/chave incompatível 409. Retorna 202 com o estado da tentativa, que pode ser aceito, falhou ou incerto. Repetir a chave não dispara outra mensagem. Falha ambígua não causa nova tentativa automática.

POST /api/whatsapp/envios/:id/revisar exige `{confirmacao:"nao_enviado"}`. Somente tentativas incertas ou processamentos interrompidos há mais de um minuto podem ser marcados como revisados pela conta dona. A operação não envia mensagem; libera uma próxima tentativa explícita após conferência externa.

GET /api/whatsapp/webhook valida hub.mode, hub.verify_token e devolve hub.challenge. POST não usa JWT: exige X-Hub-Signature-256 válido sobre o corpo original, com WHATSAPP_APP_SECRET, e objeto whatsapp_business_account. Apenas statuses do WHATSAPP_PHONE_ID configurado são processados. Estados sent/delivered/read/failed são persistidos por ID do provedor, inclusive se o evento chegar antes da resposta de envio. Eventos antigos não fazem uma entrega/leitura regredir. Eventos assinados ausentes/inválidos retornam 403. Detalhes de configuração: modulos.md.

## Fichas auxiliares de ART

GET/POST /api/arts lista/cria fichas próprias, com projetoId, registroProfissional, uf, atividade, objeto, valorContrato, dataInicio, dataFim opcional, status, numero/dataRegistro/anexoId/observacoes opcionais. Status permitidos: rascunho, protocolada, registrada, baixada, cancelada. Datas usam YYYY-MM-DD; fim não precede início; registro não é futuro. Registrada/baixada exigem número, data e PDF não temporário do mesmo projeto. O sistema não certifica os dados ou o documento do CREA.

PUT /api/arts/:id exige corpo completo e revisao atual; conflito retorna 409. DELETE /api/arts/:id?revisao=N exige revisão atual e status rascunho; outros estados retornam 409. GET /api/arts/:id/pdf devolve ficha auxiliar que informa não ser uma ART registrada. Acesso de outra conta retorna 404. Anexos continuam usando download autenticado do repositório.
