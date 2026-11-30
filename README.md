# CRM para Engenheiros Civis — entrega final

O engenheiro civil autônomo precisa reunir informações de clientes, obras e visitas em um mesmo lugar.
O sistema permite cadastrar clientes e projetos, registrar diários com fotos, versionar arquivos pela API e cadastrar orçamentos básicos.
A interface trabalha com a API real e prepara mensagens de orçamento para abertura no WhatsApp do engenheiro.

**Equipe:** Gustavo Barros Martins, Hugo Alexandre Carvalho Coelho Coutinho, Jeferson Machado dos Santos e Maicon de Sousa Pontes.
**Disciplina:** Programação para Web — Centro Universitário de Balsas, Análise e Desenvolvimento de Sistemas (ADS).
**Tecnologias:** Node.js/CommonJS, Express, Prisma, PostgreSQL, React e Vite.

## 1. Escopo implementado e ausente

Implementado:

- Cadastro e acesso de engenheiros; clientes globais e projetos vinculados ao engenheiro autenticado.
- Seleção e cadastro de cliente durante a criação de projeto; consulta, filtros e edição de projeto.
- Diário de obra com data, relato, clima, equipes, equipamentos e fotos JPG/JPEG/PNG.
- Upload e versionamento de arquivos pela API; envio de fotos pela interface.
- Orçamento real com nome, descrição opcional e valor; abertura e cópia da mensagem para WhatsApp.
- Painel com contagens, custo mensal e atividades; alto contraste com preferência persistente.

Não implementado no fluxo real:

- Operação offline ou fila de sincronização; consulta oficial de preços SINAPI e orçamento com itens/BDI.
- Geração automática de PDF; a impressão do orçamento pertence à demonstração.
- Integração oficial do WhatsApp: a rota existente responde 501; o fluxo real abre mensagem preparada para confirmação externa.
- Quadro Kanban arrastável, modo escuro independente e suíte de testes unitários.
- Relatórios com dados reais, geração de ART e tela geral de consulta das versões de documentos.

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
| `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_ID`, `WHATSAPP_API_URL` | Campos reservados do modelo, sem provedor implementado; podem permanecer vazios. |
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
Nesse modo, o Compose aplica `prisma migrate deploy` ao iniciar. O serviço API não recebe UPLOAD_DIR/MAX_FILE_SIZE_MB nem possui volume de uploads; arquivos podem ser perdidos ao recriar o container.

### Problemas comuns

- **P1001/banco não conecta:** confira serviço saudável e igualdade entre a porta de DATABASE_URL e a publicada em POSTGRES_PORT.
- **Porta ocupada:** pare a instância conflitante ou ajuste PORT, VITE_API_URL, origem CORS e endereços dos testes.
- **Token expirado:** saia e entre novamente; a interface ainda tem a pendência de tratamento automático registrada na auditoria de UX.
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
| `dev` | `nodemon src/server.js` |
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
| `build` | `vite build` |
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
| GET | `/api/clientes` | Sim | Lista clientes globais. |
| POST | `/api/clientes` | Sim | Cria cliente. |
| GET | `/api/projetos` | Sim | Lista projetos próprios. |
| POST | `/api/projetos` | Sim | Cria projeto próprio com cliente. |
| PUT | `/api/projetos/:id` | Sim | Atualiza parcialmente projeto próprio. |
| POST | `/api/projetos/:id/orcamentos` | Sim | Cria orçamento básico no projeto. |
| GET | `/api/projetos/:id/orcamentos` | Sim | Lista orçamentos do projeto próprio. |
| GET | `/api/orcamentos` | Sim | Lista orçamentos próprios; filtro opcional por projeto. |
| POST | `/api/rdo/sync` | Sim | Cria diário no projeto próprio. |
| GET | `/api/diarios` | Sim | Lista diários próprios; filtro opcional por projeto. |
| POST | `/api/projetos/:id/arquivos` | Sim | Recebe arquivo e cria versão. |
| GET | `/api/projetos/:id/arquivos` | Sim | Lista arquivos e suas versões. |
| GET | `/api/dashboard` | Sim | Retorna indicadores e atividades próprios. |
| POST | `/api/whatsapp/enviar-orcamento` | Sim | Responde 501 após autenticação; integração não implementada. |

O serviço estático `/uploads/<arquivo>` é público e está definido em `src/app.js`, separado das declarações acima.
Detalhes de corpos, limites e respostas: [contrato da API](docs/contrato-api.md). Coleções: [docs/postman/](docs/postman/).

## 7. Autenticação e autorização

- A API armazena hash bcrypt e emite JWT no login, com validade configurável e padrão de oito horas.
- Rotas protegidas exigem Authorization: Bearer; ausência, invalidez ou expiração resulta em 401.
- A propriedade restringe projetos, diários, arquivos e orçamentos; operações por projeto inacessível respondem 404.
- Filtros globais por projeto inacessível retornam lista vazia; clientes são globais, sem proprietário por engenheiro.
- Uploads são públicos por URL com nome aleatório: isso reduz descoberta, mas não é autorização; quem conhece o endereço pode baixar.

## 8. Testes e alcance

`npm run check` verifica sintaxe de JavaScript do servidor, scripts e seed; não executa regras de negócio.
`npm --prefix front-login run build` compila o front; não demonstra teclado, navegação, responsividade ou integração.
`npm run smoke` usa HTTP com API, banco e contas demo ativos; cobre fluxos e autorização, deixando dados e uploads de teste no ambiente.
`npm run postman:run` executa a coleção e também exige API/banco; usa npx, que pode obter Newman se ausente. Não houve instalação nesta auditoria.
Com Newman já disponível, a coleção pode ser executada no Postman ou com o comando definido no script; mantenha o ambiente exportado sem valores de sessão.
Não há suíte unitária. Registros de execução e impedimentos anteriores estão em [docs/congelamento.md](docs/congelamento.md); definição de testes não equivale a aprovação.

## 9. Documentação e materiais da entrega

| Material | Onde |
|---|---|
| Documento Técnico v4.0 | [Fontes das seções finais](docs/documento-final/secoes-26-31.md); versão completa exportada: [preencher: link ou caminho do Documento Técnico v4.0 em PDF] |
| Manual do usuário | [Texto e instruções](docs/manual/manual-usuario.md); PDF final: [Anexado junto com a TED04] |
| Vídeo de demonstração | [Roteiro e materiais](docs/video/roteiro-video.md); vídeo narrado e publicado: [Presente nos apendices do projeto] |
| Pitch | [https://docs.google.com/presentation/d/1w_HLNHORerjl-I4fHjntoyOA-__4OfRSGeVQgPoN0QI/edit?usp=sharing] |
| Auditoria de UI e UX | [Auditoria](docs/ux/auditoria-ui-ux.md) e [checklist manual](docs/ux/checklist-teste-manual.md) |
| Validação com o parceiro | [Resposta real, fonte e limites](docs/validacao/resultados.md); uma resposta após uso direto, sem tempos por tarefa |
| Coleção Postman | [Coleção principal](docs/postman/crm-engenharia.postman_collection.json) e [ambiente de exemplo](docs/postman/local.postman_environment.json) |

**Ambiente publicado:** [preencher: endereço, ou escrever 'não publicado; demonstração executada localmente'].
A amostra PDF do Postman é um arquivo de teste; não substitui o Documento Técnico ou o manual.

Roteiro de fechamento e critérios do verificador: [docs/entrega.md](docs/entrega.md).

## 10. Limitações conhecidas

- Relatórios e SINAPI pertencem à demonstração; orçamento real não oferece itens, BDI, edição ou exclusão.
- O painel apresenta eficiência indisponível e progresso sem dados; o custo usa os orçamentos do mês.
- Não há operação offline, confirmação de entrega pelo WhatsApp ou geração automática de PDF/ART.
- A sessão fica no armazenamento local do navegador, e o tratamento automático de 401 na interface tem pendência.
- Há consulta auxiliar do diário que mascara falha de projetos e formulários sem prazo HTTP explícito.
- Associação de erros, alvos de toque e contraste têm achados abertos; acessibilidade e uso móvel não estão certificados.
- Uploads concluídos não são removidos ao abandonar o formulário; persistência física depende do ambiente.

## 11. Uso

Projeto acadêmico.
