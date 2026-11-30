# Fatos verificados para o Documento Técnico final

## Corte, método e fontes ausentes

| Item | Constatação | Fonte (arquivo:linha ou comando) |
|---|---|---|
| Data da auditoria | 27/11/2026, America/Sao_Paulo; conferida pelo relógio da execução. | Node: Intl.DateTimeFormat com America/Sao_Paulo, executado nesta auditoria |
| Base imutável das contagens | 1dfef91, antes dos commits desta entrega; branch de origem docs/manual. Nenhuma referência remota foi atualizada. | git rev-parse HEAD; git branch --show-current, antes de criar docs/documento-final |
| Integridade inicial | 142 arquivos rastreados; alterações locais preexistentes em .dockerignore e docs/2026-10-26.md, excluídas desta entrega. | git ls-files -z; git status --short; hashes dos arquivos anteriores |
| Histórico disponível | Repositório não raso. Foi lido o histórico completo de todas as referências locais; isso não verifica o estado atual do serviço remoto. | git rev-parse --is-shallow-repository; git log --all --reverse --format='%h %ad %s' --date=short |
| Documento anterior | Versão 3.0, seção 16 e Tabela 07 da seção 18: não encontrados nos arquivos atuais de docs/ ou README. A busca textual dos códigos encontrou apenas RN04 no contrato; comentários do schema também indicam RF01, RF04 e RF05, sem seus critérios completos. | find docs -type f; busca Node em Markdown rastreado por v3.0, versão 3.0, Tabela 07, RF, RN e RNF; prisma/schema.prisma:61; docs/contrato-api.md:70 |
| Continuidade editorial | Versão 4.0, seções 26–31, última Figura 15 e Tabela 10 foram convenções recebidas no pedido, NÃO VERIFICADAS no documento anterior. Devem ser confirmadas antes de inserir no Word. | docs/documento-final/secoes-26-31.md:163; convenção editorial do pedido, sem confirmação do documento anterior |
| Resultados de validação | Atualização em 28/11/2026: uma resposta real consolidada, após uso direto confirmado pela equipe; exemplos fictícios continuam separados. | docs/validacao/resultados.md; CSV privado identificado por SHA-256 no resumo |
| Lista priorizada de melhorias | docs/validacao/melhorias.md: não encontrado. | Node fs.existsSync; docs/congelamento.md:12 |
| Auditoria formal de UX | Atualização em 28/11/2026: auditoria estática disponível, 17 achados; nenhuma correção de produto executada pela auditoria. | docs/ux/auditoria-ui-ux.md; commit 41c7c5c |
| Materiais efetivamente lidos | README, contrato, demo, congelamento, melhorias implementadas, roteiro e questionário de validação, materiais de vídeo e manual, schema, páginas, serviços e rotas. Dados pessoais e credenciais não foram transcritos. | Arquivos citados nas tabelas seguintes; git log --all |

## 1. Evolução pelo Git

As datas são de confirmação do commit, com o offset registrado pelo Git. Não se confundem com data de aceitação, apresentação ou uso pelo parceiro. As contagens incluem merges e excluem os novos commits documentais desta tarefa.

| Medida | Base integrada 1dfef91 | Todas as referências na abertura | Fonte (arquivo:linha ou comando) |
|---|---|---|---|
| Total de commits distintos | 100 | 101 | git rev-list --count 1dfef91; git rev-list --all --count na abertura; reprodução estável: git rev-list --count 1dfef91 99c4295 |
| Primeiro commit | 4442e36, 07/10/2026, feat: commit inicial do backend | Mesmo primeiro commit | git log 1dfef91 --reverse --format='%h %cI %s' |
| Último commit da base | 1dfef91, 26/11/2026, docs(manual): guia de capturas e impressão | Mesmo último commit cronológico | git log 1dfef91 --format='%h %cI %s'; ordenação por data |
| Commit adicional fora da ancestralidade da base | Não incluído | 99c4295, 22/10/2026, feat: configura estrutura inicial do CRM | Comparação dos conjuntos de git log 1dfef91 e git log --all na abertura |
| Outubro de 2026 | 44 | 45 | Agregação Node de git log 1dfef91 e git log 1dfef91 99c4295 --format='%cI' |
| Novembro de 2026 | 56 | 56 | git log 1dfef91 99c4295 --format='%cI'; agrupamento Node por mês |
| feat | 39 | 40 | git log 1dfef91 e git log 1dfef91 99c4295 --format='%s'; expressão de prefixo convencional |
| fix | 3 | 3 | git log 1dfef91 99c4295 --format='%s'; contagem Node de fix |
| docs | 17 | 17 | git log 1dfef91 99c4295 --format='%s'; contagem Node de docs |
| test | 2 | 2 | git log 1dfef91 99c4295 --format='%s'; contagem Node de test |
| chore | 12 | 12 | git log 1dfef91 99c4295 --format='%s'; contagem Node de chore |
| Outros | 27 | 27 | git log 1dfef91 99c4295 --format='%s'; contagem Node dos demais prefixos |
| Branches locais | 19 antes da nova branch; 20 após criar docs/documento-final | Não representa branches atuais do GitHub | git for-each-ref refs/heads; git switch -c docs/documento-final |
| Referências remotas locais | 22 branches de rastreamento e um atalho simbólico origin/HEAD | Apenas referências já disponíveis | git branch -a; git for-each-ref refs/remotes |
| Tags | Nenhuma, inclusive v1.0 | Nenhuma | git tag --list; git tag --list v1.0 |

| Grupo | Branches existentes no corte | Fonte (arquivo:linha ou comando) |
|---|---|---|
| Locais de documentação e organização | chore/ambiente; chore/congelamento; docs/manual; docs/ted03; docs/ted03-prints; docs/validacao; docs/validacao-resultados; docs/video; main | git branch -a, antes de criar a nova branch |
| Locais de implementação | feat/clientes-front; feat/clientes-projetos-api; feat/contrato-auth; feat/melhorias-validacao; feat/orcamentos-api; feat/orcamentos-front; feat/rdo-api; feat/rdo-front; feat/upload-versionado; feat/validacao-ambiente | git branch -a no levantamento inicial |
| Nova branch desta entrega | docs/documento-final, criada de docs/manual sem trocar a base de contagem | git switch -c docs/documento-final; git branch --show-current |
| Rastreamento remoto | origin/chore/ambiente; origin/chore/congelamento; origin/crm-inicial-local; origin/docs/ted03; origin/docs/validacao; origin/docs/validacao-resultados; origin/docs/video; origin/feat/clientes-front; origin/feat/clientes-projetos-api; origin/feat/contrato-auth; origin/feat/melhorias-validacao; origin/feat/orcamentos-api; origin/feat/orcamentos-front; origin/feat/rdo-api; origin/feat/rdo-front; origin/feat/upload-versionado; origin/feat/validacao-ambiente; origin/front/login; origin/front/orcamentos; origin/integrar-crm; origin/main; um ramo de identidade visual cujo nome nominativo foi omitido por privacidade | git branch -a; a omissão não altera a contagem |

### Marcos de introdução

O primeiro indício de um módulo não foi tomado automaticamente como implementação funcional. O commit inicial já declarava rotas demonstrativas de diário, arquivos e comunicação, com comentários sobre implementação futura. O schema inicial também já continha modelos. Os marcos funcionais abaixo foram confrontados com o conteúdo e os arquivos de cada commit, e não apenas com sua mensagem.

| Módulo ou artefato | Primeiro marco comprovado, data e mensagem | Complemento necessário | Fase documental | Fonte (arquivo:linha ou comando) |
|---|---|---|---|---|
| Estrutura inicial | 4442e36, 07/10/2026, feat: commit inicial do backend | Rotas de demonstração e modelos não comprovavam persistência dos fluxos | TED 3, início técnico; não comprova o planejamento da TED 1 | git show 4442e36:src/server.js; git show 4442e36:prisma/schema.prisma |
| Autenticação | af68114, 09/10/2026, feat(front): tela de login e criar conta em React com modo de teste | Persistência e dashboard integrados: 5467e0a, 22/10/2026, feat: integra autenticacao e dashboard com Prisma | TED 2 para a tela; TED 3 para integração | git show --stat af68114; git show --stat 5467e0a; git show 5467e0a:src/server.js |
| Clientes | 6d0eca0, 28/10/2026, feat(clientes): API de clientes | Modelo preexistente; primeiro cadastro/listagem efetivos do módulo | TED 3 | git show --stat 6d0eca0; git show 6d0eca0:src/routes/clientes.js |
| Projetos | 0e577df, 23/10/2026, feat(front): tela de projetos com busca, filtros e formulario | Serviço real: 40635f1, 28/10/2026, feat(projetos): listar e criar; edição: 82fdb29, 29/10/2026, feat(projetos): editar com validação | TED 2 e TED 3 | git show --stat 0e577df; git show --stat 40635f1; git show --stat 82fdb29 |
| Diário de obra | 058e690, 23/10/2026, feat(front): tela de diario de obra com fotos e formulario | Persistência: 5fa08d5, 04/11/2026, feat(rdo): sync de diário de obra; listagem: 11d649e, 04/11/2026, feat(diarios): listagem de diários do engenheiro | TED 2 e TED 3 | git show --stat 058e690; git show --stat 5fa08d5; git show --stat 11d649e; o commit 767d3fe repetiu a mensagem da tela |
| Upload e versionamento | 0920607, 05/11/2026, feat(arquivos): upload com versionamento e listagem de versões | Rota demonstrativa existia em 4442e36; o marco efetivo criou autorização, recebimento e persistência de versões | TED 3 | git show 4442e36:src/server.js; git show --stat 0920607 |
| Orçamentos | a7619da, 01/11/2026, feat(front): telas de orcamentos e relatorios | Persistência: 8ab1e13, 11/11/2026, feat(orcamentos): API de orçamentos por projeto; tela real: 30f1d7f, 12/11/2026, feat(front): orçamentos na API real | TED 2 para protótipo; etapa final para integração | git show --stat a7619da; git show --stat 8ab1e13; git show --stat 30f1d7f |
| Link do WhatsApp | 65317f0, 12/11/2026, feat(front): envio do orçamento por link do WhatsApp | Abertura e cópia de mensagem; não implementação do provedor oficial | Etapa final | git show --stat 65317f0; front-login/src/pages/Orcamentos.jsx:719 |
| Validação | fe44bcf, 16/11/2026, docs(validacao): roteiro, questionário, convite e consentimento | Primeiro kit; não comprova realização da sessão | Etapa final | git show --stat fe44bcf |
| Melhorias e registro | ed02d54, 09/11/2026, fix: correções mínimas de front e dashboard | Registro consolidado posterior: 32d721a, 19/11/2026, chore: congelamento e registro das melhorias; não implementou novas melhorias de validação | Etapa final | git show --stat ed02d54; docs/melhorias-implementadas.md:13 |
| Congelamento | 456606b, 13/11/2026, docs: roteiro e checklist da demonstração | Primeira organização descrita em demo.md; arquivo explícito congelamento.md surgiu em 32d721a, 19/11/2026 | Etapa final | git show --stat 456606b; docs/demo.md:3; git log --reverse -- docs/congelamento.md |
| Vídeo | 30ab09a, 26/11/2026, docs(video): roteiro, narração e plano de cenas | Artefatos de preparação; mídia local posterior não rastreada | Etapa final | git show --stat 30ab09a; git ls-files docs/video |
| Manual | e38d1e4, 26/11/2026, docs(manual): texto do manual simplificado do usuário | Montador em b379a4f e guia em 1dfef91, ambos de 26/11/2026 | Etapa final | git show --stat e38d1e4; git show --stat b379a4f; git show --stat 1dfef91 |

| Fase solicitada | Período comprovável | Regra de agrupamento | Fonte (arquivo:linha ou comando) |
|---|---|---|---|
| TED 1 — planejamento | [preencher: período da TED 1] | Não foi encontrado documento de planejamento com a cronologia da versão anterior | Busca documental do corte; git log --all |
| TED 2 — interface | 09/10/2026 a 05/11/2026, marcos selecionados | Início da tela de acesso até identidade visual; datas técnicas sobrepostas ao servidor, não calendário oficial de entregas | git show --format='%h %cI' af68114; git show --format='%h %cI' 722dabe |
| TED 3 — servidor | 07/10/2026 a 07/11/2026, recorte técnico | Data final usada como corte solicitado; houve commits de smoke e evidências nesse dia, sem documento de aceite formal localizado | git show --format='%h %cI' 4442e36; git show --format='%h %cI' d46d5de; git show --format='%h %cI' 3d33f08 |
| Etapa final | 09/11/2026 a 26/11/2026, na base auditada | Integração de cliente/fotos/orçamento, comunicação externa, preparação da avaliação e materiais finais | git show --format='%h %cI' ae33993; git show --format='%h %cI' 1dfef91 |

## 2. Inventário

### Persistência

| Modelo/tabela | Papel confirmado | Fonte (arquivo:linha ou comando) |
|---|---|---|
| Engenheiro | Conta e relações com projetos e diários | prisma/schema.prisma:15 |
| Cliente | Cliente e vínculo com projetos; cadastro global | prisma/schema.prisma:29; README.md:151 |
| Projeto | Obra, situação, prioridade, cliente e engenheiro | prisma/schema.prisma:39 |
| DiarioObra | Relato, fotos por caminho, observações e dados de campo | prisma/schema.prisma:62 |
| Medicao | Descrição, valor, unidade e vínculos; sem fluxo próprio implementado nas rotas atuais | prisma/schema.prisma:83; src/routes/index.js:15 |
| Arquivo | Metadados, caminho e versão por projeto | prisma/schema.prisma:99 |
| Orcamento | Nome, descrição e valor por projeto | prisma/schema.prisma:113 |
| Total | 7 modelos; 2 migrations SQL | Extração Node de /^model / no schema; find prisma/migrations -name migration.sql |
| Migrations | 20261020122001_init/migration.sql; 20261028021101_campos_extras_rdo_projeto/migration.sql | find prisma/migrations -name migration.sql |

### Endpoints e confronto com o contrato

Todas as rotas foram compostas com os prefixos de src/routes/index.js. A coluna de autenticação informa a exigência de credencial de sessão sem reproduzi-la. As 17 rotas funcionais coincidiram com o contrato; a rota adicional de WhatsApp existiu apenas como resposta de indisponibilidade. O serviço estático foi contabilizado separadamente.

| Método | Caminho | Autenticação exigida | Estado e confronto | Fonte (arquivo:linha ou comando) |
|---|---|---|---|---|
| GET | / | Não | Implementado; coincide | src/routes/health.js:6; docs/contrato-api.md:18 |
| GET | /api/health | Não | Implementado; coincide, inclusive resposta de indisponibilidade | src/routes/health.js:7; docs/contrato-api.md:19 |
| POST | /api/auth/registro | Não | Implementado; coincide | src/routes/auth.js:6; docs/contrato-api.md:30 |
| POST | /api/auth/login | Não | Implementado; coincide | src/routes/auth.js:7; docs/contrato-api.md:31 |
| GET | /api/dashboard | Sim | Implementado, indicadores parciais; coincide | src/routes/dashboard.js:7; docs/contrato-api.md:20 |
| GET | /api/clientes | Sim | Implementado; coincide | src/routes/clientes.js:6; src/routes/clientes.js:8; docs/contrato-api.md:41 |
| POST | /api/clientes | Sim | Implementado; coincide | src/routes/clientes.js:6; src/routes/clientes.js:9; docs/contrato-api.md:42 |
| GET | /api/projetos | Sim | Implementado; coincide | src/routes/projetos.js:6; src/routes/projetos.js:8; docs/contrato-api.md:55 |
| POST | /api/projetos | Sim | Implementado; coincide | src/routes/projetos.js:6; src/routes/projetos.js:9; docs/contrato-api.md:56 |
| PUT | /api/projetos/:id | Sim | Implementado; coincide | src/routes/projetos.js:6; src/routes/projetos.js:10; docs/contrato-api.md:57 |
| POST | /api/rdo/sync | Sim | Implementado; não comprova sincronização sem conexão | src/routes/rdo.js:6; src/routes/rdo.js:8; docs/contrato-api.md:80 |
| GET | /api/diarios | Sim | Implementado; coincide | src/routes/diarios.js:6; src/routes/diarios.js:8; docs/contrato-api.md:81 |
| POST | /api/projetos/:id/arquivos | Sim | Implementado; coincide | src/routes/arquivos.js:7; src/routes/arquivos.js:9; docs/contrato-api.md:65 |
| GET | /api/projetos/:id/arquivos | Sim | Implementado; coincide | src/routes/arquivos.js:7; src/routes/arquivos.js:10; docs/contrato-api.md:66 |
| POST | /api/projetos/:id/orcamentos | Sim | Implementado; coincide | src/routes/orcamentos.js:6; src/routes/orcamentos.js:7; docs/contrato-api.md:97 |
| GET | /api/projetos/:id/orcamentos | Sim | Implementado; coincide | src/routes/orcamentos.js:6; src/routes/orcamentos.js:8; docs/contrato-api.md:98 |
| GET | /api/orcamentos | Sim | Implementado; coincide | src/routes/orcamentos.js:11; src/routes/orcamentos.js:12; docs/contrato-api.md:99 |
| POST | /api/whatsapp/enviar-orcamento | Sim | NÃO IMPLEMENTADO como integração: retorna 501; contrato identifica a limitação | src/routes/whatsapp.js:6; src/routes/whatsapp.js:8; src/controllers/whatsappController.js:1; docs/contrato-api.md:117 |
| GET | `/uploads/<arquivo>` | Não | Serviço estático público, fora da contagem de rotas funcionais | src/app.js:23; docs/contrato-api.md:8 |
| Contagem | 18 declarações de rota; 17 funcionais e 1 indisponível | 4 públicas e 14 protegidas nas declarações | Não somar o serviço estático como operação de negócio | Contagem dos métodos nos arquivos acima; prefixos src/routes/index.js:15 |

### Telas e modo de operação

| Arquivo em front-login/src/pages | Rota/entrada | Situação do modo real e do mock | Fonte (arquivo:linha ou comando) |
|---|---|---|---|
| Login.jsx | Entrada quando não autenticado; sem rota /login própria | Cadastro e entrada reais; alternativa mock configurável | front-login/src/App.jsx:16; front-login/src/services/authService.js:8 |
| Dashboard.jsx | / | Consulta real; mock alternativo; eficiência e progresso incompletos | front-login/src/App.jsx:28; front-login/src/services/dashboardService.js:53; src/services/dashboardService.js:81 |
| Projetos.jsx | /projetos | Listar, criar e editar reais, com cliente existente ou novo; mock alternativo | front-login/src/App.jsx:29; front-login/src/pages/Projetos.jsx:147; front-login/src/services/projetosService.js:96 |
| Diario.jsx | /diario | Registro, upload de fotos e consulta reais; mock alternativo | front-login/src/App.jsx:30; front-login/src/services/diarioService.js:154; front-login/src/services/diarioService.js:168 |
| Orcamentos.jsx | /orcamentos | Criar/listar/abrir reais, link externo e cópia; itens, BDI, SINAPI e impressão somente mock | front-login/src/App.jsx:31; front-login/src/pages/Orcamentos.jsx:683; docs/contrato-api.md:127 |
| Relatorios.jsx | /relatorios, fora do menu | Página existente; operações reais sem rotas no servidor; demonstração mock | front-login/src/App.jsx:32; front-login/src/components/Layout.jsx:14; front-login/src/services/relatoriosService.js:12 |
| EmBreve.jsx | Não utilizado em App.jsx | Componente provisório, sem fluxo de dados próprio | front-login/src/pages/EmBreve.jsx:1; front-login/src/App.jsx:1 |
| Contagem | 7 arquivos de página; 5 rotas autenticadas mais a entrada de acesso | 5 telas com funções reais principais; Relatórios não é entrega funcional | front-login/src/App.jsx:16; front-login/src/App.jsx:28; node: listagem de front-login/src/pages |

### Linhas de código e dependências

| Recorte de arquivos rastreados | Arquivos | Linhas físicas | Fonte (arquivo:linha ou comando) |
|---|---|---|---|
| Back-end: src/**/*.js | 39 | 1385 | git ls-files -z na base 1dfef91; leitura Node, divisão por LF, sem contar entrada vazia final |
| Front: front-login/**/*.{js,jsx,css,html} | 32 | 6948 | git ls-files -z; contagem Node do recorte front, incluindo configuração e entrada HTML |
| Scripts: scripts/**/*.js | 11 | 2259 | git ls-files -z; contagem Node do recorte scripts |
| Soma desses recortes | 82 | 10592 | Soma Node das contagens de git ls-files -z; inclui comentários e linhas vazias |
| Exclusões | node_modules, arquivos não rastreados, lockfiles, manifests, documentação, imagens, schema e auxiliares fora dos recortes | Não equivalem a código de produção | git ls-files -z; filtros de contagem descritos; prisma/seed.js e teste-conexao.js fora dos três recortes |

| Pacote | Categoria | Versão declarada | Fonte (arquivo:linha ou comando) |
|---|---|---|---|
| @prisma/client | Produção, raiz | ^6.19.3 | package.json:30 |
| bcrypt | Produção, raiz | 6.0.0 | package.json:31 |
| cors | Produção, raiz | ^2.8.5 | package.json:32 |
| dotenv | Produção, raiz | ^16.0.3 | package.json:33 |
| express | Produção, raiz | ^4.18.2 | package.json:34 |
| express-async-errors | Produção, raiz | ^3.1.1 | package.json:35 |
| helmet | Produção, raiz | ^8.0.0 | package.json:36 |
| jsonwebtoken | Produção, raiz | ^9.0.2 | package.json:37 |
| morgan | Produção, raiz | ^1.10.0 | package.json:38 |
| multer | Produção, raiz | ^2.5.0 | package.json:39 |
| pg | Produção, raiz | ^8.23.1 | package.json:40 |
| prisma | Produção, raiz | ^6.19.3 | package.json:41 |
| nodemon | Desenvolvimento, raiz | ^2.0.22 | package.json:44 |
| react | Produção, front | ^18.3.1 | front-login/package.json:12 |
| react-dom | Produção, front | ^18.3.1 | front-login/package.json:13 |
| react-router-dom | Produção, front | ^6.28.0 | front-login/package.json:14 |
| @vitejs/plugin-react | Desenvolvimento, front | ^4.3.4 | front-login/package.json:17 |
| vite | Desenvolvimento, front | ^5.4.10 | front-login/package.json:18 |
| Totais | 12 de produção e 1 de desenvolvimento na raiz; 3 de produção e 2 de desenvolvimento no front | Faixas declaradas, não inventário transitivo | Leitura Node dos dois package.json |

## 3. Testes e verificações

| Data e comando | Resultado observado | Passos, requisições, asserções e falhas | Situação e limite | Fonte (arquivo:linha ou comando) |
|---|---|---|---|---|
| 27/11/2026: npm run check | Saída 0; sintaxe aprovada em 51 arquivos | Não mede requisições nem comportamento de negócio | VERIFICADO nesta execução | Comando executado; scripts/check.js:18 |
| 27/11/2026: cd front-login e npm run build | Saída 0; Vite 5.4.21; 62 módulos; 695 ms | Sem asserções funcionais | VERIFICADO quanto à compilação; dist anterior foi preservado e restaurado | Comando executado; front-login/package.json:8 |
| 27/11/2026: npm run smoke | Saída 1; resumo 0 OK, 46 FALHOU, 46 passos | A primeira consulta retornou fetch failed; diagnóstico de conexão ao health retornou EPERM; etapas dependentes não obtiveram pré-condições | NÃO VERIFICADO quanto ao comportamento integrado; não são 46 defeitos comprovados; não houve contorno de rede | Comando executado; diagnóstico Node fetch no mesmo ambiente; scripts/smoke.js:1 |
| 27/11/2026: coleção pelo Newman | Não executada | Nenhuma requisição ou asserção executada; falhas de teste não aferidas | NÃO VERIFICADO nesta execução: command -v newman sem executável e módulo local ausente; instalação proibida, portanto npx não foi usado para baixar pacote | command -v newman; verificação de node_modules/newman; package.json:16 |
| Definição estática da coleção | 45 requisições, 120 chamadas pm.test, 9 pastas | São contagens da definição, não resultados aprovados | Conferida nesta execução por percurso recursivo do JSON | docs/postman/crm-engenharia.postman_collection.json; docs/contrato-api.md:133 |
| Definição do smoke | 46 passos previstos | A meta de 46 aprovações não foi atingida nesta execução | Não confundir meta com resultado | scripts/smoke.js; docs/contrato-api.md:131 |
| 19/11/2026: npm run check, registro histórico | 48 arquivos, saída 0 | Histórico; não é a contagem atual | Fonte anterior, sem reatribuir a data | docs/congelamento.md:18 |
| 19/11/2026: build, registro histórico | Vite 5.4.21, 62 módulos, saída 0 | Histórico | Fonte anterior | docs/congelamento.md:19 |
| 19/11/2026: smoke, registro histórico | 0 OK, 46 FALHOU; saída 1; EPERM | Funcionamento integrado não comprovado | NÃO VERIFICADO nesta execução quanto à aprovação histórica; os mesmos limites ocorreram agora | docs/congelamento.md:20 |
| 19/11/2026: Newman, registro histórico | ENOTCACHED, saída 1; coleção não executada | Nenhuma requisição/asserção executada naquele registro | NÃO VERIFICADO nesta execução; não foi repetida a tentativa de obtenção do executável | docs/congelamento.md:21; docs/congelamento.md:23 |

## 4. Requisitos e mudanças observáveis

Não foi localizada a Tabela 07 da versão 3.0. Portanto, não foram inventados enunciados nem classificados requisitos desconhecidos como IMPLEMENTADO, PARCIAL ou NÃO IMPLEMENTADO. Esses três estados serão aplicados após recuperar os critérios originais. A exceção abaixo é RN04, expressamente definido no contrato local; sua classificação vale para esse enunciado, com equivalência ao documento anterior ainda pendente. Os comentários RF do schema são indícios, não substitutos da especificação.

| Requisito | Situação final | Evidência (arquivo:linha) | Fonte (arquivo:linha ou comando) |
|---|---|---|---|
| RF01 | [preencher: situação de RF01] | DiarioObra e Medicao citam esse código; diário tem fluxo real, medição não tem rota própria; enunciado completo ausente | prisma/schema.prisma:61; prisma/schema.prisma:82; src/routes/index.js:15 |
| RF02 | [preencher: situação de RF02] | Enunciado não encontrado | Busca Node por códigos no Markdown de git ls-files -z; enunciado não localizado |
| RF03 | [preencher: situação de RF03] | Enunciado não encontrado | Busca Node por códigos no Markdown de git ls-files -z; enunciado não localizado |
| RF04 | [preencher: situação de RF04] | Comentário associa arquivos/versionamento; servidor implementado, sem tela geral de versões; alcance original ausente | prisma/schema.prisma:98; src/routes/arquivos.js:9; docs/validacao/roteiro-sessao.md:103 |
| RF05 | [preencher: situação de RF05] | Comentário associa orçamento/SINAPI; orçamento básico real, integração SINAPI ausente; critério original ausente | prisma/schema.prisma:112; docs/contrato-api.md:127 |
| RF06 | [preencher: situação de RF06] | Enunciado não encontrado | Busca Node por códigos no Markdown de git ls-files -z; enunciado não localizado |
| RF07 | [preencher: situação de RF07] | Enunciado não encontrado | Busca Node por códigos no Markdown de git ls-files -z; enunciado não localizado |
| RF08 | [preencher: situação de RF08] | Enunciado não encontrado | Busca Node por códigos no Markdown de git ls-files -z; enunciado não localizado |
| RN01 | [preencher: situação de RN01] | Enunciado não encontrado | Busca Node por códigos no Markdown de git ls-files -z; enunciado não localizado |
| RN02 | [preencher: situação de RN02] | Enunciado não encontrado | Busca Node por códigos no Markdown de git ls-files -z; enunciado não localizado |
| RN03 | [preencher: situação de RN03] | Enunciado não encontrado | Busca Node por códigos no Markdown de git ls-files -z; enunciado não localizado |
| RN04 | IMPLEMENTADO no enunciado local de versionamento; confirmar equivalência à versão anterior | Nome repetido no projeto incrementa versão em transação com serialização por projeto | docs/contrato-api.md:70; src/services/arquivosService.js:60 |
| RN05 | [preencher: situação de RN05] | Enunciado não encontrado | Busca Node por códigos no Markdown de git ls-files -z; enunciado não localizado |
| RNF01 | [preencher: situação de RNF01] | Enunciado não encontrado | Busca Node por códigos no Markdown de git ls-files -z; enunciado não localizado |
| RNF02 | [preencher: situação de RNF02] | Enunciado não encontrado | Busca Node por códigos no Markdown de git ls-files -z; enunciado não localizado |
| RNF03 | [preencher: situação de RNF03] | Enunciado não encontrado | Busca Node por códigos no Markdown de git ls-files -z; enunciado não localizado |
| RNF04 | [preencher: situação de RNF04] | Enunciado não encontrado | Busca Node por códigos no Markdown de git ls-files -z; enunciado não localizado |
| RNF05 | [preencher: situação de RNF05] | Enunciado não encontrado | Busca Node por códigos no Markdown de git ls-files -z; enunciado não localizado |
| RNF06 | [preencher: situação de RNF06] | Enunciado não encontrado | Busca Node por códigos no Markdown de git ls-files -z; enunciado não localizado |
| RNF07 | [preencher: situação de RNF07] | Enunciado não encontrado | Busca Node por códigos no Markdown de git ls-files -z; enunciado não localizado |

| Mudança posterior ao corte técnico de 07/11/2026 | Situação atual comprovada | Comparação com a versão 3.0 | Fonte (arquivo:linha ou comando) |
|---|---|---|---|
| Seleção e cadastro de cliente no projeto | IMPLEMENTADO na tela real | MUDOU no Git em 09/11/2026; confirmar redação anterior | git show --stat ae33993; front-login/src/pages/Projetos.jsx:147 |
| Diário integrado e fotos enviadas pela tela | IMPLEMENTADO em 10/11/2026; até 10 imagens JPG/JPEG/PNG e 10 MB cada na tela | MUDOU no Git; não pressupor conteúdo da Tabela 07 | git show --stat de5d0e3; git show --stat 29735fd; front-login/src/services/diarioService.js:17 |
| Orçamentos básicos persistidos e tela real | IMPLEMENTADO no escopo de nome, descrição e valor, em 11/11/2026 e 12/11/2026 | MUDOU no Git; itens, BDI e SINAPI continuam ausentes no fluxo real | git show --stat 8ab1e13; git show --stat 30f1d7f; docs/contrato-api.md:127 |
| Link externo e cópia da mensagem | IMPLEMENTADO em 12/11/2026; confirmação feita no WhatsApp | MUDOU no Git; não tornou funcional a rota oficial | git show --stat 65317f0; docs/contrato-api.md:126 |
| Cobertura de orçamentos | Smoke e coleção ampliados em 13/11/2026 | MUDOU a definição dos testes, sem comprovação de aprovação integrada atual | git show --stat 24bfd13; docs/contrato-api.md:131 |

## 5. Validação junto ao parceiro

**Atualização documental em 28/11/2026:** o grupo recebeu uma resposta real do engenheiro civil parceiro, com uso direto confirmado pela equipe. O CSV original permaneceu privado; a consolidação anônima está em [resultados.md](../validacao/resultados.md). As contagens técnicas das seções anteriores continuam vinculadas ao corte original, sem nova execução do sistema.

| Campo | Evidência disponível e lacuna | Fonte |
|---|---|---|
| Formato realizado | Uso direto do sistema antes do questionário, confirmado pela equipe; acompanhamento presencial/remoto não informado | Informação da equipe nesta atualização; docs/validacao/resultados.md |
| Data | Preenchimento registrado em 28/11/2026; data do teste não informada. 18/11/2026 era apenas previsão | CSV privado, carimbo de data; docs/validacao/roteiro-sessao.md:1 |
| Participação recebida | 1 resposta atribuída pela equipe ao parceiro; sem generalização para outros profissionais | Conferência dos registros do CSV; docs/validacao/resultados.md |
| Perfil | Menos de 1 ano na construção civil; controle por planilha; uso de celular na obra | Três perguntas de perfil do CSV; docs/validacao/resultados.md |
| Duração | Até 30 minutos planejados; duração observada não informada | docs/validacao/roteiro-sessao.md:3 |
| T1–T5 | Sem ficha real de conclusão, ajuda ou tempo por tarefa; não inferir sucesso ou falha a partir das notas | docs/validacao/roteiro-sessao.md; docs/validacao/resultados.md |
| Instrumento recebido | 15 perguntas e horário: 3 perfis, 8 afirmações de 1 a 5, 4 abertas. R1 de 0 a 10 não consta da exportação | Cabeçalho do CSV; diferenças em docs/validacao/resultados.md |
| Notas individuais, na ordem das afirmações | 4 / 5 / 4 / 4 / 4 / 4 / 5 / 4; oito válidas, seis notas 4 e duas notas 5 | Único registro de respostas; docs/validacao/resultados.md |
| Recomendação | Nota 4 na afirmação de 1 a 5; sem resposta/coluna da pergunta separada 0–10, sem conversão entre escalas | CSV; docs/validacao/questionario.md |
| Pontos fortes relatados | Visual, simplicidade do design e adequação à marca, associados à facilidade de uso | Primeira resposta aberta; docs/validacao/resultados.md |
| Dificuldade relatada | Menção a funcionalidades e desfazer alterações; redação ambígua, operações e comportamento a esclarecer | Segunda resposta aberta; docs/validacao/resultados.md |
| Pedido futuro | Geração de ART com seleção de modelo da cidade/estado; não implementada nem aprovada como escopo | Terceira resposta aberta; docs/validacao/resultados.md |
| Comentário livre | Vazio; mantido sem atribuição de resposta | Quarta aberta do CSV |
| Limitações da evidência | Opinião de um parceiro após uso direto; sem medida objetiva de rapidez, adoção, tarefas, acessibilidade ou homologação integral | docs/validacao/resultados.md; docs/ux/checklist-teste-manual.md |

## 6. Melhorias e sua origem

| Melhoria | Origem | Commit | Arquivos | Fonte (arquivo:linha ou comando) |
|---|---|---|---|---|
| Tratamento comum de sessão inválida, validação de cadastro e retirada de indicações sem dados | Defeito e auditoria do código; não evidência de UX formal nem resposta do parceiro | ed02d54, 09/11/2026 | front-login/src/services/api.js; front-login/src/pages/Login.jsx; front-login/src/components/Layout.jsx; src/services/dashboardService.js; exemplos/configuração e README do front | git show --stat ed02d54; docs/congelamento.md:29 |
| Datas relativas dos exemplos iniciais | Estrutural | 6500b3e, 09/11/2026 | prisma/seed.js | git show --stat 6500b3e; docs/congelamento.md:36 |
| Cobertura de orçamento nos testes | Estrutural | 24bfd13, 13/11/2026 | scripts/smoke.js; docs/postman/crm-engenharia.postman_collection.json | docs/melhorias-implementadas.md:28; git show --stat 24bfd13 |
| Resumo local de respostas | Estrutural, preparação da validação | fa64e6a, 16/11/2026 | scripts/validacao-resumo.js; docs/validacao/exemplos | docs/melhorias-implementadas.md:29; git show --stat fa64e6a |
| Preparação de dados fictícios | Estrutural | da708cd, 17/11/2026 | scripts/validacao-preparar.js; docs/validacao/dados-da-sessao.md | docs/melhorias-implementadas.md:30; git show --stat da708cd |
| Fotos fictícias e prontidão | Estrutural | 3fcd45d e cd07bfa, 17/11/2026 | scripts/validacao-fotos.js; scripts/validacao-check.js | docs/melhorias-implementadas.md:31; :32 |
| Fichas e proteção da coleta | Estrutural | 7f37aa5, 18/11/2026 | docs/validacao/dia-da-sessao.md; docs/validacao/dados; .gitignore | docs/melhorias-implementadas.md:34; git show --stat 7f37aa5 |
| Registro de congelamento | Documental, sem mudança funcional | 32d721a, 19/11/2026 | docs/congelamento.md; docs/melhorias-implementadas.md | docs/melhorias-implementadas.md:13; git show --stat 32d721a |
| Gerador de legendas | Estrutural, material de demonstração | e0323e3, 26/11/2026 | scripts/video-legendas.js; docs/video/legendas.srt; package.json | git show --stat e0323e3 |
| Montador do manual | Estrutural, documentação de uso | b379a4f, 26/11/2026 | scripts/manual-montar.js; package.json; .gitignore | git show --stat b379a4f |
| Alterações feat/fix após a data planejada da validação | Apenas os geradores de legendas e manual no histórico auditado; nenhuma correção funcional atribuível à avaliação | e0323e3 e b379a4f | Arquivos das duas linhas anteriores | git log 1dfef91 --since=2026-11-19 --format='%h %cI %s' --grep=^feat --grep=^fix; data de sessão é planejada, não comprovada |
| Retorno real de 28/11/2026 | Necessidades documentadas; nenhuma mudança de produto implementada nesta atualização | Sem novo commit de implementação | Pedidos sobre desfazer alterações e ART em resultados.md | docs/validacao/resultados.md; docs/melhorias-implementadas.md |

## 7. UX

| Aspecto solicitado | Resultado verificável | Fonte |
|---|---|---|
| Documento formal | Auditoria estática em 28/11/2026, com complemento posterior do retorno do parceiro | docs/ux/auditoria-ui-ux.md; commit inicial 41c7c5c |
| Pontos fortes da auditoria | Controles nativos, rótulos, validações, recuperação de erros e alto contraste persistente; percepção favorável de visual e simplicidade registrada separadamente | docs/ux/auditoria-ui-ux.md; docs/validacao/resultados.md |
| Quantidade por gravidade | 17 achados de código: 3 Alta, 9 Média, 5 Baixa. Não são 17 falhas presenciadas pelo participante | docs/ux/auditoria-ui-ux.md, seção 4 |
| Correções rastreáveis de UX | 8 prioridades propostas; nenhuma implementada pela auditoria ou pela consolidação do questionário | docs/ux/auditoria-ui-ux.md, seção 6 |
| Relação com o retorno | Menção a desfazer alterações exige esclarecer a operação; não confirma sozinha UX10. ART é pedido novo, não defeito já corrigido | docs/validacao/resultados.md |

## 8. Limitações e pendências consolidadas

| Tema | Estado constatado | Fonte (arquivo:linha ou comando) |
|---|---|---|
| Uso sem conexão | NÃO IMPLEMENTADO: não há PWA nem fila de sincronização offline; nome sync da rota não prova essa capacidade | docs/demo.md:127; docs/congelamento.md:49 |
| SINAPI | NÃO IMPLEMENTADO como integração real; catálogo demonstrativo do mock | README.md:145; docs/demo.md:128 |
| Orçamento em PDF | NÃO IMPLEMENTADO como geração automática no fluxo real; imprimir o manual é outro processo | docs/contrato-api.md:127; docs/demo.md:129 |
| WhatsApp oficial | NÃO IMPLEMENTADO: resposta 501; link externo funciona como preparação, sem comprovar entrega | README.md:144; docs/contrato-api.md:126 |
| Kanban | NÃO IMPLEMENTADO como quadro arrastável; há lista e filtros de situação | docs/demo.md:131 |
| Testes | Sem suíte unitária versionada; sintaxe e build não substituem testes integrados | docs/demo.md:132; docs/congelamento.md:54 |
| Arquivos recebidos | Acesso público por endereço aleatório; conhecer o caminho permite download; no Compose atual não há volume de uploads | README.md:34; README.md:153; src/app.js:23 |
| Sessão | Credencial mantida em localStorage, acessível a JavaScript; limitação reconhecida | docs/demo.md:134; front-login/src/services/authService.js:31 |
| Painel | Eficiência e progresso sem cálculo; indicador de diários é total de registros, não aprovação | README.md:140; src/services/dashboardService.js:81 |
| Orçamento detalhado | Edição, exclusão, itens, BDI, validade e estado de envio ausentes no fluxo real | docs/contrato-api.md:127; docs/demo.md:136 |
| Upload abandonado | Não há remoção de uploads já concluídos quando se abandona o formulário | docs/demo.md:137 |
| Clientes | Cadastro global, sem proprietário individual por engenheiro | README.md:151; prisma/schema.prisma:29 |
| Documentos e medições | Sem tela geral de versões nem operação própria de medições nas rotas atuais | docs/validacao/roteiro-sessao.md:103; src/routes/index.js:15 |
| Recuperação e exclusão | Recuperação de acesso e exclusão de projeto ausentes | docs/manual/auditoria.md:24; src/routes/auth.js:6; src/routes/projetos.js:8 |
| Validação e aprovação final | Uma resposta real consolidada; continuam pendentes observações por tarefa, esclarecimento da dificuldade, decisão de escopo e aprovação integrada | docs/validacao/resultados.md; docs/congelamento.md; docs/melhorias-implementadas.md |
| Manual e móvel | PDF e prints reais pendentes; nenhuma afirmação de funcionamento no celular; estimativa documental de 5,06 páginas, acima da meta de 3–4 | docs/manual/verificacoes.md:35; :36; :37; :38 |

## 9. Entregáveis da etapa final

| Item | Existe no repositório? (SIM/NÃO/PARCIAL) | Caminho | Observação | Fonte (arquivo:linha ou comando) |
|---|---|---|---|---|
| Repositório | SIM | https://github.com/ggstv-dl/Sistema-de-Engenharia | Endereço documentado, sem verificação de acesso remoto nesta tarefa; nenhuma tag v1.0 local | README.md:16; git tag --list |
| README | SIM | README.md | Instalação, escopo, limites e atalhos; links de vídeo e PDF ainda dependem da conclusão | README.md:1; :198; :202 |
| Documentação técnica | PARCIAL | docs/contrato-api.md; docs/demo.md; docs/congelamento.md; docs/melhorias-implementadas.md | Fontes técnicas disponíveis; documento completo em Word e versão 3.0 não encontrados. Esta entrega acrescenta fatos e seções em Markdown, não monta Word | find docs -type f; cabeçalhos dos arquivos citados |
| Manual do usuário | PARCIAL | docs/manual/manual-usuario.md; scripts/manual-montar.js; docs/manual/LEIAME.md | Texto e montador versionados; docs/manual/manual-usuario.pdf não existe; faltam prints reais e revisão da paginação | fs.existsSync do PDF; docs/manual/verificacoes.md:35; :38; git ls-files docs/manual |
| Pitch | NÃO | [preencher: arquivo ou link do pitch] | Nenhum artefato explicitamente identificado como pitch foi localizado; não confundir narração da demonstração com pitch | find e busca textual por pitch em arquivos rastreados da base |
| Vídeo de demonstração | PARCIAL | docs/video/roteiro-video.md; docs/video/narracao.md; docs/video/legendas.srt; docs/video/demonstracao-sem-narracao.mp4 | Fontes versionadas; MP4 existe apenas localmente e está ignorado pelo Git. Inspeção nativa das caixas mvhd/hdlr: 2462607 bytes, 250 segundos, somente trilha vide, sem trilha de áudio; não é mídia publicada | git ls-files docs/video; git check-ignore do MP4; inspeção Node do arquivo binário local; README.md:200 |
| Link de publicação | NÃO | [preencher: link de publicação] | Não foi localizado endereço publicado da aplicação nem link preenchido de hospedagem do vídeo. Endereço local não é publicação | README.md:73; README.md:200; docs/video/checklist-gravacao.md:75 |

## Critério de uso destes fatos

| Regra | Aplicação nesta entrega | Fonte (arquivo:linha ou comando) |
|---|---|---|
| Evidência funcional | Leitura de código e contrato, separada de execução e aceite | src/routes/index.js:15; scripts/check.js:18; docs/congelamento.md:16 |
| Evidência de validação | CSV real consolidado em 28/11/2026 e confirmação de uso direto pela equipe; notas como autorrelato, sem usar exemplos ou presumir conclusão de tarefas | docs/validacao/resultados.md |
| Figuras novas | Figura 16 prevista para projeto/cliente; Figura 17 para diário com fotos; Figura 18 para orçamento/mensagem; são capturas pendentes, não provas já produzidas para estas seções | Fluxos implementados em Projetos.jsx:147, Diario.jsx:330 e Orcamentos.jsx:683; convenção editorial recebida no pedido |
| Tabelas novas | Tabela 11: linha do tempo; Tabela 12: evolução em números; Tabela 13: respostas individuais da validação com o parceiro; Tabela 14: melhorias e origem; Tabela 15: dificuldades e soluções; Tabela 16: entregáveis e pendências | docs/documento-final/secoes-26-31.md:7; docs/documento-final/secoes-26-31.md:28; docs/documento-final/secoes-26-31.md:56; docs/documento-final/secoes-26-31.md:113; docs/documento-final/secoes-26-31.md:132; docs/documento-final/secoes-26-31.md:151; títulos editoriais baseados neste levantamento |
