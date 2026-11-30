# CRM para Engenheiros Civis — entrega final

O engenheiro civil autônomo precisa reunir informações de clientes, obras e visitas em um mesmo lugar.
O sistema reúne clientes, projetos, diários com fotos, documentos versionados, orçamentos detalhados e relatórios.
A interface trabalha com a API real e prepara mensagens de orçamento para abertura no WhatsApp do engenheiro.

**Equipe:** Gustavo Barros Martins, Hugo Alexandre Carvalho Coelho Coutinho, Jeferson Machado dos Santos e Maicon de Sousa Pontes.
**Disciplina:** Programação para Web — Centro Universitário de Balsas, Análise e Desenvolvimento de Sistemas (ADS).
**Tecnologias:** Node.js/CommonJS, Express, Prisma, PostgreSQL, React e Vite.

## 1. Escopo implementado e dependências externas

Implementado:

- Cadastro e acesso de engenheiros; carteira de clientes por engenheiro e projetos vinculados ao engenheiro autenticado.
- Seleção e cadastro de cliente durante a criação de projeto; consulta, filtros e edição de projeto.
- Aba Clientes com busca por nome, e-mail ou telefone, cadastro, edição e exclusão; clientes com projetos vinculados não podem ser excluídos.
- Diário de obra com data, relato, clima, equipes, equipamentos e fotos JPG/JPEG/PNG.
- Upload e versionamento de arquivos pela API; envio de fotos pela interface.
- Orçamentos reais simples ou detalhados; abertura/cópia de mensagem e integração opcional com WhatsApp.
- Painel com contagens, custo mensal e atividades; alto contraste com preferência persistente.

Funcionalidades adicionadas ao fluxo real:

- Orçamentos com itens, quantidades, preços, BDI, edição, exclusão e PDF. Orçamentos antigos continuam disponíveis.
- Relatórios privados em CSV/PDF com filtros por projeto e período.
- Aba Documentos com upload, download autenticado e histórico de versões.
- Quadro Kanban por etapa, com arraste, seletor acessível e detecção de conflito; modo escuro independente do alto contraste.
- Uso offline opcional para registrar diários e fotos, com fila persistente por conta e sincronização com a aplicação aberta.
- Importação de referências SINAPI em CSV normalizado, com UF, competência, regime, origem e identificação do arquivo.
- Integração Meta WhatsApp Cloud API com modelo aprovado, controle de tentativas e atualização de entrega por webhook assinado; ativação depende das credenciais externas.
- Fichas auxiliares de ART, acompanhamento da situação informada e vínculo ao PDF emitido pelo CREA. O sistema não registra ART no conselho.

Configuração, limites e roteiro de uso: [Novos módulos](docs/modulos.md).

Hospedagem gratuita para apresentação: [roteiro Render + Supabase](docs/hospedagem.md). O `render.yaml` publica React e API em um serviço Free; fotos e documentos novos podem usar um bucket privado com `STORAGE_DRIVER=supabase`.

Referências: [fatos do Documento Técnico](docs/documento-final/fatos.md), [contrato](docs/contrato-api.md) e [limites da demonstração](docs/demo.md).

## 2. Pré-requisitos e instalação

Use Node.js 22 ou superior como referência do ambiente do projeto (`Dockerfile`); o `package.json` não declara uma versão mínima por `engines`.
São necessários npm, Git, Docker Engine e Docker Compose v2. O banco configurado no Compose é PostgreSQL 16.

### API no host e banco no Docker

Em uma máquina limpa:

```bash
git clone https://github.com/ggstv-dl/Sistema-de-Engenharia.git
cd Sistema-de-Engenharia
cp .env.example .env
```

Edite `.env` antes de usar o Compose. Defina um valor aleatório próprio para `JWT_SECRET`, obrigatório; o modelo é apenas exemplo de desenvolvimento.
Ajuste a conexão para o banco local: usuário, credencial e nome em `DATABASE_URL` devem corresponder ao Compose, e sua porta deve ser `POSTGRES_PORT`.

| Variável da raiz | Uso |
|---|---|
| `PORT` | Porta da API no host e porta publicada da API no Compose; padrão 3000. |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | Credenciais e banco usados pelo Compose; escolha valores locais coerentes com a conexão. |
| `POSTGRES_PORT` | Porta PostgreSQL publicada em 127.0.0.1; padrão 5432. |
| `DATABASE_URL` | Conexão Prisma; no host aponta para localhost e a porta publicada; na API do Compose é montada com o serviço db. |
| `JWT_SECRET` | Segredo obrigatório, definido somente no ambiente local. |
| `JWT_EXPIRES_IN` | Validade da sessão; padrão 8h; aceita duração como 30m ou segundos. |
| `CORS_ORIGIN` | Origem do front; padrão http://localhost:5173; aceita lista separada por vírgula. |
| `UPLOAD_DIR` | Diretório dos arquivos recebidos; padrão uploads, criado na inicialização. |
| `MAX_FILE_SIZE_MB` | Limite por upload; padrão 10 MB, também usado se o valor informado for inválido. |
| `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_ID`, `WHATSAPP_API_VERSION`, `WHATSAPP_TEMPLATE_NAME`, `WHATSAPP_TEMPLATE_LANG` | Credenciais, versão da Graph API e modelo aprovado para envio; opcionais até ativar a integração. |
| `WHATSAPP_APP_SECRET`, `WHATSAPP_VERIFY_TOKEN` | Validam assinatura e configuração do webhook; ficam somente no servidor. |
| `NODE_ENV` | Opcional; production altera o log HTTP; não consta do modelo. |

Depois da configuração:

```bash
docker compose up -d db
docker compose ps db
npm ci
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

Aguarde o banco aparecer saudável antes da migration. A API inicia em http://localhost:3000, salvo ajuste de porta.
`db:migrate` executa `prisma migrate dev`. Use o seed somente no ambiente de demonstração: ele redefine o acesso das contas de exemplo e não cria arquivos físicos para as referências de fotos.
Alterar o ambiente não redefine as credenciais de um volume PostgreSQL já inicializado.

### Front em outro terminal

Na raiz do clone:

```bash
npm --prefix front-login ci
cp front-login/.env.example front-login/.env
```

Configure `VITE_API_URL=http://localhost:3000` e `VITE_USE_MOCK=false` em `front-login/.env`.
Se já houver `front-login/.env.local`, alinhe essas variáveis: esse arquivo tem precedência. Então execute:

```bash
npm --prefix front-login run dev
```

Abra http://localhost:5173. Se alterar a origem do front, ajuste também CORS_ORIGIN e reinicie a API.
Para executar a API em container, a alternativa é `docker compose up -d --build`, seguida de `docker compose exec api npm run db:seed` no ambiente de demonstração.
Nesse modo, o Compose aplica `prisma migrate deploy` ao iniciar. O serviço API recebe UPLOAD_DIR/MAX_FILE_SIZE_MB e mantém os arquivos no volume persistente uploads_data.

### Problemas comuns

- **P1001/banco não conecta:** confira serviço saudável e igualdade entre a porta de DATABASE_URL e a publicada em POSTGRES_PORT.
- **Porta ocupada:** pare a instância conflitante ou ajuste PORT, VITE_API_URL, origem CORS e endereços dos testes.
- **Token expirado:** confirme o acesso na janela de reautenticação; o formulário e as fotos permanecem na aba.
- **Dados simulados:** confira VITE_USE_MOCK=false em .env e .env.local do front e reinicie o Vite.
- **Foto não aparece:** confira a URL da API em VITE_API_URL e se o arquivo físico existe; o seed não cria as imagens.

## 3. Usuários de demonstração

- joao@engineer.com
- maria@engineer.com

Senha: **definida no seed (`prisma/seed.js`)**. As contas de demonstração são diferentes do cadastro público, cujos limites estão no contrato.

## 4. Scripts npm

Na raiz, os nomes e comandos abaixo vêm de `package.json`:

| Nome | Comando definido |
|---|---|
| `dev` | `nodemon --watch src src/server.js` |
| `start` | `node src/server.js` |
| `db:migrate` | `prisma migrate dev` |
| `db:generate` | `prisma generate` |
| `db:seed` | `prisma db seed` |
| `db:studio` | `prisma studio` |
| `check` | `node scripts/check.js` |
| `smoke` | `node scripts/smoke.js` |
| `prints:preparar` | `node scripts/prints-preparar.js` |
| `prints:check` | `node scripts/prints-check.js` |
| `postman:run` | `npx --yes newman run docs/postman/crm-engenharia.postman_collection.json -e docs/postman/local.postman_environment.json --working-dir docs/postman` |
| `validacao:resumo` | `node scripts/validacao-resumo.js` |
| `validacao:preparar` | `node scripts/validacao-preparar.js` |
| `validacao:fotos` | `node scripts/validacao-fotos.js` |
| `validacao:check` | `node scripts/validacao-check.js` |
| `video:legendas` | `node scripts/video-legendas.js` |
| `video:check` | `node scripts/video-check.js` |
| `manual:montar` | `node scripts/manual-montar.js` |
| `entrega:check` | `node scripts/entrega-check.js` |


No front, use `npm --prefix front-login run <nome>`; definições de `front-login/package.json`:

| Nome | Comando definido |
|---|---|
| `dev` | `vite` |
| `build` | `vite build && node scripts/offline-build.mjs` |
| `preview` | `vite preview` |


Scripts de preparação, seed e testes de fluxo podem criar dados; não os trate como verificações somente de leitura.
O resumo de validação espera o instrumento originalmente planejado: o CSV real recebido sem a pergunta R1 não é aceito diretamente por ele.

## 5. Estrutura de pastas

| Pasta | Conteúdo |
|---|---|
| `src/routes/` | Métodos, caminhos e montagem dos grupos HTTP. |
| `src/controllers/` | Entrada, validações e respostas. |
| `src/services/` | Regras, propriedade dos registros e persistência. |
| `src/middlewares/` | Autenticação, upload e erros. |
| `src/config/` | Ambiente da API. |
| `src/lib/` | Prisma, erros e constantes. |
| `prisma/` | Schema, migrations e seed. |
| `front-login/` | Front React/Vite e seus próprios scripts. |
| `scripts/` | Verificações e preparação de demonstração e materiais. |
| `docs/postman/` | Coleções, ambiente de exemplo e amostra de upload. |
| `docs/documento-final/` | Fontes e pendências do Documento Técnico. |
| `docs/manual/` | Texto, guia de capturas e verificação do manual. |
| `docs/video/` | Roteiro, narração, legendas e checklist. |
| `docs/ux/` | Auditoria estática e checklist de testes manuais. |
| `docs/validacao/` | Instrumentos, consolidação anônima e exemplos separados. |
| `uploads/` | Destino gerado para arquivos recebidos; não versionado. |

## 6. Endpoints

| Método | Caminho | Exige token | Finalidade |
|---|---|---|---|
| GET | `/` | Não | Identifica a API. |
| GET | `/api/health` | Não | Verifica API/banco; indisponibilidade retorna 503. |
| POST | `/api/auth/registro` | Não | Cadastra engenheiro. |
| POST | `/api/auth/login` | Não | Autentica e emite a sessão. |
| GET | `/api/clientes` | Sim | Lista os clientes da carteira autenticada. |
| POST | `/api/clientes` | Sim | Cria cliente. |
| PUT | `/api/clientes/:id` | Sim | Atualiza nome, e-mail e telefone do cliente. |
| DELETE | `/api/clientes/:id` | Sim | Exclui cliente sem projetos vinculados. |
| GET | `/api/projetos` | Sim | Lista projetos próprios. |
| POST | `/api/projetos` | Sim | Cria projeto próprio com cliente. |
| PUT | `/api/projetos/:id` | Sim | Atualiza parcialmente projeto próprio. |
| POST | `/api/projetos/:id/orcamentos` | Sim | Cria orçamento com itens/BDI ou valor total no projeto. |
| GET | `/api/projetos/:id/orcamentos` | Sim | Lista orçamentos do projeto próprio. |
| GET | `/api/orcamentos` | Sim | Lista orçamentos próprios; filtro opcional por projeto. |
| POST | `/api/rdo/sync` | Sim | Cria diário no projeto próprio. |
| GET | `/api/diarios` | Sim | Lista diários próprios; filtro opcional por projeto. |
| POST | `/api/projetos/:id/arquivos` | Sim | Recebe arquivo e cria versão. |
| GET | `/api/projetos/:id/arquivos` | Sim | Lista arquivos e suas versões. |
| GET | `/api/dashboard` | Sim | Retorna indicadores e atividades próprios. |
| PUT / DELETE | `/api/orcamentos/:id` | Sim | Edita/exclui orçamento próprio com revisão obrigatória. |
| GET | `/api/orcamentos/:id/pdf` | Sim | Gera PDF do orçamento. |
| PUT | `/api/projetos/:id/status` | Sim | Move etapa com conferência da etapa anterior. |
| GET | `/api/rdo/sync/:chave` | Sim | Confere recebimento antes de repetir envio offline. |
| GET / POST | `/api/relatorios` | Sim | Lista/gera relatórios próprios. |
| GET | `/api/relatorios/:id/download` | Sim | Baixa CSV/PDF privado. |
| DELETE | `/api/relatorios/:id` | Sim | Exclui relatório próprio. |
| GET | `/api/sinapi/tabelas` | Sim | Lista referências importadas pela conta. |
| POST | `/api/sinapi/importar` | Sim | Importa CSV normalizado e metadados. |
| GET | `/api/sinapi?tabelaId=…&busca=…` | Sim | Consulta até 30 itens da referência. |
| POST | `/api/whatsapp/enviar-orcamento` | Sim | Envia modelo aprovado após confirmação explícita; 503 sem configuração. |
| GET | `/api/whatsapp/configuracao`, `/api/whatsapp/envios` | Sim | Disponibilidade e histórico privado de envios. |
| POST | `/api/whatsapp/envios/:id/revisar` | Sim | Libera tentativa incerta após conferência manual pelo usuário. |
| GET / POST | `/api/whatsapp/webhook` | Verificação Meta | Configura webhook / recebe eventos assinados. |
| GET / POST | `/api/arts` | Sim | Lista/cria fichas auxiliares próprias. |
| PUT / DELETE | `/api/arts/:id` | Sim | Edita com revisão / exclui somente rascunho. |
| GET | `/api/arts/:id/pdf` | Sim | Gera ficha de conferência; não é ART registrada. |

O download `/uploads/<arquivo>` exige Bearer e propriedade do projeto. A interface busca as imagens autenticadas e cria URLs temporárias de Blob; nenhum token é colocado na URL.
Detalhes de corpos, limites e respostas: [contrato da API](docs/contrato-api.md). Coleções: [docs/postman/](docs/postman/).

## 7. Autenticação e autorização

- A API armazena hash bcrypt e emite JWT no login, com validade configurável e padrão de oito horas.
- Rotas protegidas exigem Authorization: Bearer; ausência, invalidez ou expiração resulta em 401.
- A propriedade restringe projetos, diários, arquivos e orçamentos; operações por projeto inacessível respondem 404.
- Filtros por projeto inacessível retornam lista vazia. Clientes novos são privados; vínculos compartilhados legados são preservados e identificados na tela.
- Uploads exigem autenticação e acesso ao projeto, inclusive quando sua URL é conhecida.

## 8. Testes e alcance

`npm run check` verifica sintaxe de JavaScript do servidor, scripts e seed; não executa regras de negócio.
`npm --prefix front-login run build` compila o front; não demonstra teclado, navegação, responsividade ou integração.
`npm run smoke` é um alias da suíte isolada de integração, com remoção dos dados e uploads de teste ao final.
`npm run postman:run` executa a coleção e também exige API/banco; usa npx, que pode obter Newman se ausente. Não houve instalação nesta auditoria.
Com Newman já disponível, a coleção pode ser executada no Postman ou com o comando definido no script; mantenha o ambiente exportado sem valores de sessão.
Os testes de busca ficam em front-login/tests; a suíte isolada de integração e navegador fica em tests. Registros históricos de execução e impedimentos anteriores estão em [docs/congelamento.md](docs/congelamento.md); definição de testes não equivale a aprovação.

## 9. Documentação e materiais da entrega

| Material | Onde |
|---|---|
| Documento Técnico v4.0 | [Fontes das seções finais](docs/documento-final/secoes-26-31.md); versão completa exportada: [preencher: link ou caminho do Documento Técnico v4.0 em PDF] |
| Manual do usuário | [Texto e instruções](docs/manual/manual-usuario.md); PDF final: [preencher: link ou caminho do manual em PDF] |
| Vídeo de demonstração | [Roteiro e materiais](docs/video/roteiro-video.md); vídeo narrado e publicado: [preencher: link do vídeo] |
| Pitch | [preencher: link ou caminho do pitch] |
| Auditoria de UI e UX | [Auditoria](docs/ux/auditoria-ui-ux.md) e [checklist manual](docs/ux/checklist-teste-manual.md) |
| Validação com o parceiro | [Resposta real, fonte e limites](docs/validacao/resultados.md); uma resposta após uso direto, sem tempos por tarefa |
| Coleção Postman | [Coleção principal](docs/postman/crm-engenharia.postman_collection.json) e [ambiente de exemplo](docs/postman/local.postman_environment.json) |

**Ambiente publicado:** [preencher: endereço, ou escrever 'não publicado; demonstração executada localmente'].
A amostra PDF do Postman é um arquivo de teste; não substitui o Documento Técnico ou o manual.

Roteiro de fechamento e critérios do verificador: [docs/entrega.md](docs/entrega.md).

## 10. Limitações e dependências externas

- SINAPI: sem consulta remota automática ou importação direta de ZIP/XLSX. O responsável exporta a tabela oficial desejada para CSV UTF-8 normalizado; a origem é informada por ele e não é certificada pelo sistema. Preços zerados/vazios não podem ser adicionados pelo catálogo.
- WhatsApp: exige conta, número, token, versão suportada da Graph API e modelo aprovado na Meta. Entrega e leitura dependem dos webhooks e do provedor. Sem credenciais, o botão de envio oficial fica indisponível; o link externo continua funcionando. Testes usam um provedor simulado e não enviam mensagens reais.
- ART: a ficha é auxiliar; a emissão válida ocorre no CREA. O sistema não autentica documentos anexados nem confirma seu registro junto ao conselho.
- Offline: abrange novos diários e suas fotos; não permite editar outros módulos sem rede. Exige ativação por conta, armazenamento disponível e sincronização com a aplicação aberta. O build de produção deve ser carregado previamente por HTTPS/localhost para reabrir sem conexão. O navegador pode remover dados locais; guarde registros importantes no servidor assim que possível.
- Relatórios incluem no máximo 10.000 registros; períodos maiores devem ser refinados. Datas dos projetos filtram dataInicio; diários usam data; orçamentos usam dataCriacao.
- Testes automatizados não equivalem a certificação formal de acessibilidade nem a validação de serviços externos em produção.
- PDFs acadêmicos finais, vídeo, pitch e endereço publicado permanecem pendências de entrega descritas na seção 9.

## 11. Uso

Projeto acadêmico.

## 12. Melhorias após a auditoria de arquitetura e UX

As correções foram implementadas em sequência: testes isolados; integridade e privacidade; recuperação dos fluxos; paginação no servidor; componentes e estilos compartilhados; performance e linguagem da interface.

### Verificações reproduzíveis

```bash
npm ci
npm --prefix front-login ci
npm run db:generate
npm run check
npm test
npx playwright install chromium
npm run test:e2e
npm --prefix front-login run test:ux
npm --prefix front-login run build
```

`npm test` cria um schema PostgreSQL aleatório, aplica as migrações, usa arquivos temporários e remove os recursos no finally. O usuário de DATABASE_URL precisa poder criar schemas. Nenhum teste depende das contas demo. `test:e2e` também inicia uma API em porta livre e um Vite em 127.0.0.1:5179 e uma prévia de produção em 127.0.0.1:5180; usa a origem CORS de teste e verifica cadastro, edição, foto e reautenticação, paginação, teclado, contraste e larguras de 320/390/768/1440 px. O Chromium precisa estar instalado pelo comando acima; PLAYWRIGHT_BROWSERS_PATH permite apontar para uma instalação já existente.

### Migração e acesso aos clientes

Faça backup do banco e dos uploads antes de `npx prisma migrate deploy`. A migração mantém os IDs e vínculos dos projetos. Um cliente ligado a um único engenheiro recebe essa carteira; clientes já ligados a vários engenheiros mantêm os acessos explícitos em ClienteAcesso e recebem indicação visual de compartilhamento. Um cliente compartilhado pode ser editado pelos engenheiros vinculados, mas sua exclusão pela API é bloqueada. Clientes novos não são compartilhados automaticamente e o mesmo e-mail pode existir em carteiras independentes.

Clientes legados sem projeto permanecem no banco, sem atribuição arbitrária. Um administrador local pode conferir e atribuir cada registro:

```bash
node scripts/clientes-atribuir.js --listar
node scripts/clientes-atribuir.js CLIENTE_ID ENGENHEIRO_ID
```

Não há endpoint público de administração ou compartilhamento de carteiras.

### Formulários, sessão e fotos

Uma resposta 401 apresenta uma confirmação de acesso sobre a aplicação. Os formulários e os objetos File permanecem em memória na aba, vinculados à mesma conta; após autenticar, o usuário tenta salvar novamente. Sair e descartar, fechar a aba ou recarregar não mantém esses rascunhos. Não gravamos fotos ou rascunhos sensíveis em localStorage. A fila offline, quando ativada explicitamente na aba Sincronização, usa IndexedDB e preserva diários e fotos por conta. O aviso de saída continua protegendo alterações não salvas.

Fotos podem ser otimizadas para 1920 px; desmarcar a opção envia o arquivo original. A leitura das imagens protegidas ocorre perto da área visível, com cancelamento e liberação de URLs Blob. Uploads de fotos do diário são temporários por até 24 horas e confirmados na mesma transação que cria o diário. A API limpa os temporários vencidos ao iniciar e a cada hora. Novas tentativas de envio usam loteId; o diário usa X-Idempotency-Key para evitar duplicação após falhas de rede.

### Estrutura do frontend

`components/projetos`, `components/diario` e `components/orcamentos` contêm os modais e apresentações das páginas. `Campo` e `Paginacao` são compartilhados. `componentes.css` reúne os controles; `responsivo.css` concentra a estrutura móvel; `tema.css` define identidade e cores. `shared/limites.json` mantém os limites de validação usados pelo servidor e pelo frontend. Relatórios, Documentos, SINAPI, ART, Sincronização e orçamento demonstrativo são carregados sob demanda. Os relatórios reais usam a API autenticada.
