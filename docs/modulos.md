# Novos módulos: configuração e uso

Implementados na ordem: orçamentos; relatórios/PDF; documentos; Kanban/tema; diários offline; referências SINAPI; integração WhatsApp; fichas de ART.

## Atualização de uma instalação existente

Faça backup do PostgreSQL e de uploads. Não execute seed para atualizar dados reais.

```bash
npm ci
npm --prefix front-login ci
npx prisma generate
npx prisma migrate deploy
npm run check
npm test
npx playwright install chromium
npm run test:e2e
npm --prefix front-login run build
```

As migrações acrescentam campos e tabelas. Orçamentos existentes mantêm seus valores, sem inventar itens históricos. Pare/reinicie a API após gerar o Prisma Client e aplicar as migrações.

## Orçamentos

Crie um orçamento em um projeto próprio. Informe um valor total para um orçamento simples ou adicione até 200 itens para calcular subtotal e BDI de 0 a 100%. Quantidades têm até três casas decimais; preços e percentuais têm duas. Cada item é arredondado em centavos, o subtotal soma esses itens e o BDI é arredondado sobre o subtotal. O servidor usa aritmética inteira, recalcula os valores e ignora totais informados pelo cliente.

Abra o orçamento para baixar PDF, editar ou excluir. A revisão evita sobrescrever alterações realizadas em outra aba: uma revisão antiga retorna 409. O projeto do orçamento é mantido na edição. O PDF reflete a revisão atual e inclui os preços e a identificação das referências copiadas do catálogo.

## Relatórios e documentos

Relatórios permite gerar instantâneos privados em CSV ou PDF de projetos, diários e orçamentos. O filtro usa o ID do projeto, mesmo que existam títulos repetidos. As datas incluem o dia final. Em projetos, filtram a data de início; em diários, a data do registro; em orçamentos, a emissão. Mais de 10.000 registros retorna erro e pede refinar o período. O CSV preserva acentos e neutraliza células que poderiam executar fórmulas ao abrir em planilhas.

Documentos permite selecionar projeto, enviar arquivos e baixar a versão atual ou anteriores. Enviar o mesmo nome, sem diferenciar maiúsculas/minúsculas, gera nova versão. Downloads exigem token e acesso ao projeto; URLs não contêm tokens. Os tipos e o tamanho seguem a política de upload existente.

## Kanban e temas

Em Projetos, alterne Lista / Quadro Kanban. Arraste cartões entre etapas no desktop ou utilize o seletor em cada cartão, inclusive por teclado e em telas de toque. Cada coluna tem paginação própria e total; não há limite silencioso de registros. Uma movimentação baseada em etapa desatualizada é recusada e o quadro é atualizado.

Modo escuro é independente de Alto contraste. O alto contraste tem precedência visual sem apagar a preferência de tema.

## Diários offline

1. Entre com a conta desejada e abra Sincronização com conexão.
2. Ative o uso offline neste dispositivo. A aplicação guarda os projetos para preencher novos diários.
3. No Diário de Obra, registre normalmente. Sem rede ou em falha de conexão, o diário e seus arquivos são guardados no IndexedDB, até 50 pendências por conta.
4. Consulte Sincronização para ver o texto, quantidade de fotos, erro de envio ou descartar uma pendência.
5. Ao retornar a conexão com a mesma conta e a aplicação aberta, a fila tenta enviar. Também existe Sincronizar agora. Erros 401 pedem reautenticação; erros de dados/permissão ficam indicados para revisão.

A fila não guarda tokens. Sair preserva as pendências da conta; outra conta não as lista nem as sincroniza. A confirmação de acesso exige a mesma conta. A consulta de recebimento por chave, os lotes estáveis de fotos e a chave de idempotência evitam duplicação quando uma resposta se perde. A API confirma uploads e diário em transação; tentativas entre abas são coordenadas por Web Locks quando disponível.

Desativar e limpar remove os dados offline somente da conta atual e pede confirmação por descartar pendências. Ative em dispositivos pessoais: o armazenamento do navegador não oferece isolamento contra alguém com acesso ao perfil local/devtools, pode ser removido pelo navegador e não substitui backup. O envio não ocorre com o navegador fechado.

O service worker guarda somente HTML e recursos estáticos do build. Nunca coloca APIs ou uploads em Cache Storage. O build precisa ser carregado previamente por HTTPS ou localhost para reabrir sem rede. O Vite de desenvolvimento não registra service worker; com a aba aberta, a fila funciona normalmente. Gere e execute a prévia de produção para verificar recarga offline:

```bash
npm --prefix front-login run build
npm --prefix front-login run preview -- --host 127.0.0.1
```

Inclua a origem da prévia (normalmente http://127.0.0.1:4173) em CORS_ORIGIN e reinicie a API. A API continua precisando de conexão com PostgreSQL.

## Referências SINAPI

O catálogo real não inclui preços fictícios. Obtenha a publicação desejada no [portal da CAIXA](https://www.caixa.gov.br/sinapi), extraia a UF/tipo de referência da planilha e exporte para CSV UTF-8 normalizado. Não há importação direta de XLSX/ZIP nem promessa de atualização remota automática.

Cabeçalho obrigatório, com delimitador ponto e vírgula ou vírgula:

```csv
codigo;descricao;unidade;preco
```

Cada linha contém código único, descrição, unidade e preço com até duas casas decimais. Aceita vírgula decimal quando o separador é ponto e vírgula. Campos entre aspas permitem separadores e quebras de linha. O limite é 10 MB e 50.000 itens. Preço vazio ou zero é guardado como indisponível, pois publicações sem preços não devem gerar orçamento com custo zero.

Informe UF, competência AAAA-MM, regime desonerado/não desonerado e URL HTTPS da CAIXA. O servidor guarda SHA-256 do CSV, preserva importações anteriores e evita duplicar o mesmo arquivo para a mesma conta/referência. Esses metadados documentam a origem informada; não atestam autenticidade ou correspondência do conteúdo à publicação.

No orçamento, selecione a referência e busque código ou descrição. A consulta mostra até 30 resultados por busca; refine o termo. Adicionar copia preço e identificação da referência para o item. Importar um mês novo não altera orçamentos existentes. Consulte disponibilidade e notas de preços na publicação original.

## WhatsApp Cloud API

O envio real permanece desativado sem configuração. Nenhuma mensagem real é disparada nos testes. As credenciais pertencem ao servidor e nunca devem ser expostas com prefixo VITE_.

Configure no `.env` ou no ambiente de execução:

| Variável | Uso |
|---|---|
| WHATSAPP_TOKEN | Token com as permissões de mensagens para a conta/número autorizados. |
| WHATSAPP_PHONE_ID | ID numérico do telefone na plataforma. |
| WHATSAPP_API_VERSION | Versão suportada da Graph API, no formato vNN.0; consulte a versão do seu aplicativo. |
| WHATSAPP_TEMPLATE_NAME | Nome do modelo aprovado para envio de orçamento. |
| WHATSAPP_TEMPLATE_LANG | Idioma aprovado, padrão pt_BR. |
| WHATSAPP_APP_SECRET | Segredo do aplicativo, usado para verificar HMAC-SHA256 dos eventos. |
| WHATSAPP_VERIFY_TOKEN | Valor próprio para configurar o desafio do webhook. |

O modelo aprovado deve ter quatro parâmetros de corpo, nesta ordem: nome do cliente, nome do orçamento, título do projeto e valor total formatado em reais. Não deve exigir cabeçalho ou botões parametrizados, pois estes não são enviados por esta implementação. O envio utiliza modelos aprovados para não depender de uma janela ativa de atendimento; aprovação, categoria e cobrança seguem a Meta.

Cadastre uma URL pública HTTPS terminando em `/api/whatsapp/webhook`, configure o token de verificação e assine eventos de mensagens para o número correto. GET valida o desafio; POST exige assinatura válida e ignora eventos de outros números. Esses caminhos ficam fora do JWT; os demais caminhos da integração exigem o usuário autenticado. O logger não registra a URL do webhook para evitar gravar o token de verificação.

Abra um orçamento, confira telefone e revisão e confirme a autorização do cliente. Enviar pela integração pede confirmação explícita antes de chamar a Meta. Aceito pelo provedor não significa entregue. Os estados Enviado/Entregue/Lido/Falha são atualizados por eventos assinados, sem regredir uma leitura já registrada.

Se houver timeout/falha ambígua, o sistema registra Sem confirmação e não tenta enviar automaticamente de novo. Confira o histórico da conta/número no WhatsApp. Apenas após confirmar que a mensagem não foi enviada use Conferi e não foi enviado para liberar uma nova tentativa manual. Processamentos interrompidos exigem ao menos um minuto antes dessa revisão. O histórico preserva a declaração do usuário. A exclusão de um orçamento não apaga o histórico de envios.

Referências oficiais: [plataforma e requisitos](https://developers.facebook.com/documentation/business-messaging/whatsapp/about-the-platform), [mensagens e autorização do destinatário](https://developers.facebook.com/documentation/business-messaging/whatsapp/messages/send-messages), [webhooks](https://developers.facebook.com/documentation/business-messaging/whatsapp/webhooks/overview).

## ART

ART permite criar uma ficha auxiliar com projeto, registro profissional, UF, atividade, objeto, valor de contrato e datas. O PDF traz a identificação de ficha auxiliar e informa expressamente que não é uma ART registrada.

As situações Rascunho, Protocolada, Registrada, Baixada e Cancelada são declaradas pelo usuário. Para informar Registrada/Baixada, o sistema exige número, data e PDF do mesmo projeto, previamente enviado em Documentos. Essa conferência é estrutural: não verifica autenticidade, pagamento ou existência junto ao CREA. Somente rascunhos podem ser excluídos; os demais permanecem para acompanhamento. Edições exigem revisão atual.

O registro válido deve ser realizado pelo profissional no conselho competente: [orientação do Confea](https://www.confea.org.br/servicos-prestados/anotacao-de-responsabilidade-tecnica-art). A aplicação não armazena credenciais do CREA nem realiza registro automático.

## Verificação

`npm test` cobre cálculo monetário, permissões, concorrência, relatórios, versões, importação, eventos assinados e requisitos das fichas de ART em schema e uploads isolados. `npm run test:e2e` verifica os fluxos anteriores e os novos módulos em Chromium, nas larguras 320/390/768/1440, e inicia build/prévia de produção para testar reabertura offline, preservação de foto, isolamento entre contas e sincronização sem duplicação. As portas de teste são 5179/5180. O build usa temporariamente a API isolada do teste; gere o build novamente para preparar outra implantação.

As verificações não incluem envio real pela Meta, validação de arquivo SINAPI oficial fornecido externamente ou comunicação com o CREA. Os documentos acadêmicos históricos e a coleção Postman descrevem versões anteriores e não substituem estes testes.

## Dependências legadas

A auditoria final do npm apontou 7 alertas de severidade alta em Prisma CLI/nodemon e suas dependências transitivas. Foi aplicada a atualização compatível disponível de body-parser. A eliminação dos demais alertas requer revisar as versões principais dessas ferramentas; não foi executado npm audit fix --force nem uma migração automática para Prisma 7. O resultado local está em .cache/auditoria-dependencias-final.json. Esses alertas permanecem uma pendência técnica separada da validação funcional dos módulos.
