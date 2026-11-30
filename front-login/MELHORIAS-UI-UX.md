# Revisão funcional do front-end — 29/11/2026

## Escopo e preservação visual
Revisão do código React 18 / Vite 5 fornecido no projeto Sistema de Engenharia. Foram mantidos os logotipos originais, identidade azul/dourado/off-white, fonte Montserrat, menu lateral, estrutura dos cartões, tabelas e formulários, rotas e chamadas existentes à API. As alterações são incrementais: controles adicionais seguem classes e variáveis do tema original. Não foram alteradas as rotas do servidor, o esquema Prisma ou as regras de negócio do back-end. O módulo de Relatórios permanece como no original: sua API real ainda não existe, portanto não foi adicionado ao menu.

## Alterações implementadas

| Tela / componente | Achado | Alteração | Princípio de UX |
|---|---|---|---|
| Login | Validação não conduzia ao campo inválido; troca de modo preservava senha | Foco no primeiro campo inválido, limpeza de senha ao mudar de modo, bloqueio de envio em andamento, aviso de sessão expirada | Prevenção de erros, acessibilidade |
| Navegação | Ausência de atalho para o conteúdo e indicação de conexão | Link de salto acessível por teclado, título por rota, retorno ao topo, aviso offline e identificação do modo demo | Orientação, visibilidade do estado |
| Dashboard | Novo Projeto redirecionava sem abrir cadastro; Exportar acionava impressão | Cadastro abre diretamente; atualização manual; texto Imprimir / PDF representa ação real | Eficiência, correspondência entre ação e resultado |
| Projetos | Busca exigia acentos, listagem sem ordenação e paginação pouco clara | Busca normalizada multi-termo, ordenação por nome/data/prioridade, contagem, limpeza de filtros, intervalo correto de paginação, confirmação de cadastro/edição | Eficiência, feedback |
| Diário de Obra | Filtro apenas por projeto; falha na carga de projetos era silenciosa | Busca por texto, período, contagem, filtro combinado, nova tentativa de carregar projetos, confirmação de gravação, contador de descrição | Recuperação de erro, encontrabilidade |
| Orçamentos | Ausência de busca no modo real, listagem sem ordenação | Busca por orçamento/projeto/cliente/descrição, ordenação de valor, total numérico do conjunto filtrado, confirmação de cadastro real | Controle, eficiência |
| Formulários | Fechamento acidental por Escape, clique fora ou botão podia descartar alterações | Confirmação condicional de descarte, proteção ao recarregar/sair da página, bloqueio de fechamento durante gravação, foco em campo inválido e associação de erros a campos | Prevenção de perda de trabalho, acessibilidade |
| Sessão | Callback de HTTP 401 não era registrado | Retorno ao login com aviso quando a API rejeita o token da sessão atual | Recuperação de erro |
| Tabelas | Área de rolagem sem foco explícito | Área rolável com foco e nome acessível | Acessibilidade por teclado |

## Como executar

No projeto original, faça uma cópia da pasta `front-login`, substitua pelos arquivos deste pacote e mantenha sua configuração de ambiente original. Não copie `node_modules` do ZIP original; instale as dependências limpas.

```bash
cd front-login
npm ci
npm run dev
```

Para modo real, copie `.env.example` para `.env` se não houver configuração e ajuste `VITE_API_URL` e `VITE_USE_MOCK=false`. O back-end original precisa estar em execução e com banco configurado. Para testar sem o back-end, use `npm run dev:demo` (dados simulados, login com e-mail válido e senha de pelo menos seis caracteres). O modo demo não grava na API real; os dados de exemplo usam armazenamento do navegador. Para produção: `npm run build` (confira `VITE_USE_MOCK=false` e a URL da API antes de gerar). A pasta `dist` incluída foi compilada com modo real e API em `http://localhost:3000`.

## Evidências de verificação
- Compilação Vite em modo real: aprovada (65 módulos transformados).
- Compilação Vite em modo demonstrativo: aprovada (65 módulos transformados).
- `npm run test:ux`: 3 testes aprovados, sem falhas (normalização de busca, múltiplos termos e campos ausentes).
- A execução direta do Vite foi necessária neste ambiente porque os executáveis de `node_modules/.bin` no ZIP original estavam copiados como arquivos em vez dos links usuais. Uma instalação limpa com `npm ci` é a forma recomendada de executar no computador do usuário.
- Validação visual/interativa em Chromium: não concluída; política do navegador do ambiente retornou `ERR_BLOCKED_BY_ADMINISTRATOR` ao acessar o servidor local. Nenhum teste de integração real com o banco/API foi executado. Não há declaração de conformidade WCAG nem garantia de responsividade em todos os dispositivos.

## Checklist de aceite manual
- [ ] Entrar no modo demo; verificar logo, cores e menu; alternar alto contraste.
- [ ] Enviar login vazio; verificar foco no campo inválido e mensagens.
- [ ] Dashboard → Novo Projeto deve abrir o formulário imediatamente.
- [ ] Preencher nome e pressionar Escape: rejeitar descarte mantém formulário; confirmar fecha. Sem alterações, fecha sem perguntar.
- [ ] Criar/editar projeto; verificar confirmação e recarga da listagem. Buscar `clinica` deve localizar `Clínica São Lucas` nos dados demo.
- [ ] Ordenar projetos por nome, data e prioridade; conferir paginação e limpeza de filtros.
- [ ] Diário: combinar busca, projeto e período; limpar filtros; criar registro; testar bloqueio durante gravação.
- [ ] Orçamentos: pesquisar projeto/cliente e ordenar por valor; verificar soma filtrada e fluxo de cadastro real com API disponível.
- [ ] Simular perda de conexão e expiração do token real; confirmar aviso e recuperação de sessão.
- [ ] Conferir navegação Tab/Shift+Tab, foco, Escape e alto contraste; testar 390, 768 e 1366 px de largura.

## Limitações conhecidas
A proteção de descarte não é salvamento automático e não recupera dados depois de expiração da sessão ou perda abrupta de energia. A confirmação de saída é a caixa nativa do navegador. A busca e a ordenação operam sobre as listas recebidas da API, sem alteração de paginação no servidor. Os recursos SINAPI e envio simulado do orçamento permanecem limitados ao modo demonstrativo conforme a arquitetura original. Nenhuma nova rota ou integração foi inventada.
