# Hospedagem gratuita para apresentação

Configuração preparada: **um Web Service Free no Render**, servindo React e API no mesmo endereço HTTPS, com **PostgreSQL e Storage privados no Supabase Free**. O `render.yaml` não cria banco pago, disco ou serviço adicional. As contas e o projeto remoto ainda precisam ser criados pelo titular.

## 1. Criar o projeto no Supabase

1. Entre em <https://supabase.com/dashboard>, crie uma organização gratuita e um projeto **Free**. Escolha uma região próxima do Render (o Blueprint usa Virginia) e uma senha forte para o banco. Guarde-a no seu gerenciador de senhas.
2. No **SQL Editor**, execute no novo projeto:

   ```sql
   CREATE SCHEMA IF NOT EXISTS engenharia AUTHORIZATION postgres;
   REVOKE ALL ON SCHEMA engenharia FROM PUBLIC, anon, authenticated;
   ```

   As tabelas da aplicação ficam nesse schema, separado de `public`. Não adicione `engenharia` aos schemas expostos na Data API do Supabase. A aplicação usa sua própria API e seu próprio login.
3. Abra **Connect**, selecione **Session pooler**, porta **5432**, e copie a conexão PostgreSQL. O pooler de sessão funciona por IPv4 e atende a API e as migrações Prisma; não use o pooler de transação na porta 6543 neste roteiro.
4. Substitua a senha na conexão pela senha do banco, codificada para URL caso contenha caracteres especiais. Acrescente os parâmetros abaixo (use `&` se já houver `?`):

   ```text
   ?schema=engenharia&sslmode=require&connection_limit=3&pool_timeout=30
   ```

   O resultado será a variável secreta **DATABASE_URL no Render**. Não use a URL do banco Docker local e não coloque essa conexão em variáveis `VITE_`.
5. Em **Storage**, crie o bucket `engenharia-arquivos`, com **Public bucket desativado** e limite de arquivo de pelo menos 10 MB. Não crie políticas de acesso anônimo. O backend usa a chave de serviço e verifica o proprietário do projeto antes de fornecer qualquer arquivo.
6. Em **Project Settings → API / API Keys**, copie a **Project URL** para `SUPABASE_URL` e a chave JWT **service_role**, na área de chaves legadas, para `SUPABASE_SERVICE_ROLE_KEY`. Não use a chave `anon` nem a publishable key. A chave de serviço fica somente no ambiente da API no Render.

## 2. Atualizar o repositório GitHub

Envie a versão atual do projeto ao seu repositório, incluindo `render.yaml`, `src/`, `shared/`, `prisma/`, `scripts/`, os dois `package.json`/`package-lock.json` e o código de `front-login/`. O build instala as dependências e compila o frontend no Render.

Não envie `.env`, arquivos `.env.*` reais, `node_modules/`, `uploads/`, `.cache/`, backups SQL nem credenciais locais de `.aws/` ou `.codex/`. O `.gitignore` já exclui esses itens; arquivos já versionados precisam ser retirados do controle de versão separadamente. Arquivos `.env.example` contêm apenas modelos.

Se estiver usando uma cópia baixada sem metadados Git válidos, clone o repositório em outra pasta e transfira os arquivos alterados para uma branch desse clone antes de usar `git push`. Preserve os arquivos privados e não sobrescreva o histórico remoto com `--force`.

## 3. Criar o serviço no Render

1. Entre em <https://dashboard.render.com>, conecte sua conta GitHub e autorize acesso ao repositório desejado.
2. Selecione **New → Blueprint**, escolha o repositório e a branch que contém esta versão. O Render encontrará `render.yaml`.
3. Confira que existe apenas **um Web Service**, no plano **Free**. Não ative banco Render ou disco pago.
4. Preencha os três valores solicitados pelo Blueprint: `DATABASE_URL`, `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY`, obtidos no passo 1. O `JWT_SECRET` é gerado automaticamente. Os demais valores já estão no YAML.
5. Inicie a publicação. O build executa `npm ci --include=dev && npm run build:deploy`. A inicialização executa `npm run start:deploy`, aplica as migrações pendentes e valida que o bucket existe e é privado.
6. Quando o serviço estiver **Live**, abra o endereço HTTPS retornado pelo Render, normalmente `https://<nome-disponivel>.onrender.com`. Use o endereço que o painel informar; o nome pode receber um sufixo.

O frontend usa a mesma origem (`VITE_API_URL=/`), sem URL da API ou chave secreta embutida no JavaScript. O servidor oferece as rotas React e mantém erros 404 reais para APIs e arquivos ausentes. `SERVE_FRONTEND=true` ativa esse modo; no desenvolvimento local, o comportamento padrão continua sendo API e Vite separados.

## 4. Conferir a publicação

- Abra `/api/health`: deve responder `{"api":"online","banco":"conectado"}`.
- Cadastre um engenheiro pela tela de acesso. O deploy cria um banco vazio; ele não copia contas locais nem executa a carga de demonstração automaticamente.
- Crie cliente, projeto e diário com foto; faça upload de um documento e confira o download autenticado.
- Reabra uma rota direta como `/clientes` e confirme que a página carrega.
- Faça um **Manual Deploy** no Render e confirme que a foto e o documento continuam disponíveis. O disco local é temporário; os arquivos novos ficam no bucket privado.
- Cadastre-se em outra conta e confirme que ela não acessa projetos/arquivos da primeira.

Os arquivos existentes no ambiente local não são enviados ao Supabase automaticamente. A coluna `Arquivo.armazenamento` conserva `local` para registros anteriores. Para uma apresentação, use o banco remoto vazio e cadastre dados de demonstração. Uma transferência dos dados reais exige backup, cópia dos objetos e atualização controlada dos registros.

## Limites do plano gratuito

- O Render pausa o serviço após 15 minutos sem tráfego; o primeiro acesso pode levar cerca de um minuto. Abra o site antes da apresentação. Não há garantia de disponibilidade contínua.
- O Render inclui 750 horas gratuitas por workspace/mês e cotas de tráfego/build; confira o painel e não ative recursos pagos. O PostgreSQL gratuito do próprio Render expira em 30 dias, por isso ele não é usado aqui.
- O Supabase Free informa 500 MB de banco e 1 GB de arquivos, além das cotas de transferência. Projetos com pouca atividade podem ser pausados após uma semana; confira o painel e reative antes de apresentar. Backups automáticos não estão incluídos no Free.
- WhatsApp Cloud API depende de ativação e regras de cobrança da Meta; não faz parte da gratuidade desta hospedagem. A abertura manual do WhatsApp continua disponível.

Referências oficiais consultadas em 30/11/2026: [Render Free](https://render.com/docs/free), [Blueprint](https://render.com/docs/blueprint-spec), [Supabase Free](https://supabase.com/pricing), [Prisma no Supabase](https://supabase.com/docs/guides/database/prisma) e [buckets privados](https://supabase.com/docs/guides/storage/buckets/fundamentals).
