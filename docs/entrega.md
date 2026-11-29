# Roteiro de entrega final — 29/11/2026

Esta entrega prepara o repositório, sem executar merge, tag ou push. A branch é `chore/entrega-final`, criada de `docs/ux-auditoria` na base `41c7c5c`. Não houve atualização das referências remotas. O fechamento ainda depende dos materiais e verificações abaixo.

## Antes de enviar: 12 itens

1. [ ] Documento Técnico v4.0 completo, exportado em PDF e revisado, incluindo resultados reais e lacunas preservadas.
2. [ ] Apêndice com links reais e acessíveis; nenhum marcador do README ficou sem decisão explícita.
3. [ ] Vídeo narrado, revisado e abrindo em janela anônima.
4. [ ] Manual em PDF revisado, com capturas reais e sem identificação indevida.
5. [ ] Pitch produzido e disponível no formato exigido pela disciplina.
6. [ ] Repositório público ou professor adicionado como colaborador, com acesso conferido.
7. [ ] Alterações locais anteriores revisadas e registradas pelo usuário em commits próprios; árvore limpa.
8. [ ] Branches revisadas e integradas em main; conflitos resolvidos sem descartar trabalho alheio.
9. [ ] Nenhuma credencial real, dump, upload ou resposta original privada foi incluída no Git; exemplos continuam fictícios.
10. [ ] Smoke e coleção executados em ambiente autorizado, com API/banco ativos, e resumo de resultados guardado.
11. [ ] Clone limpo funciona seguindo o README; verificador examinado, tag v1.0 revista e publicada com main.
12. [ ] Arquivos e links da plataforma da disciplina conferidos, incluindo ambiente publicado ou declaração de demonstração local.

## Pendências do checkout: preservar antes de integrar

Na abertura havia 12 arquivos modificados: README.md, .dockerignore, docs/2026-10-26.md e os nove documentos abaixo. O README foi incorporado à revisão autorizada desta entrega; os outros 11 arquivos continuam fora dos novos commits. Nenhum era arquivo de troca do editor nesta abertura.

Os nove documentos contêm a consolidação real da validação e precisam ser revisados e registrados pelo usuário para que o README final não aponte para uma versão antiga. Execute primeiro a revisão; só depois, se o conteúdo estiver aprovado pelo grupo, execute o bloco de registro:

```bash
git diff -- docs/congelamento.md docs/documento-final/fatos.md docs/documento-final/lacunas.md docs/documento-final/secoes-26-31.md docs/melhorias-implementadas.md docs/ux/auditoria-ui-ux.md docs/validacao/auditoria.md docs/validacao/questionario.md docs/validacao/resultados.md
git add -- docs/congelamento.md docs/documento-final/fatos.md docs/documento-final/lacunas.md docs/documento-final/secoes-26-31.md docs/melhorias-implementadas.md docs/ux/auditoria-ui-ux.md docs/validacao/auditoria.md docs/validacao/questionario.md docs/validacao/resultados.md
git commit -m "docs(validacao): consolida retorno real do parceiro"
```

Revise também `git diff -- .dockerignore docs/2026-10-26.md` e registre essas duas alterações em commit próprio se decidir incluí-las. Não execute checkout/merge enquanto houver mudanças reais pendentes. Os comandos acima são instruções para o usuário; não foram executados pelo agente.

## Decisão necessária sobre o critério literal de arquivos

O verificador segue literalmente os padrões de proibição do pedido e marca FALHA para estes arquivos já rastreados:

- prisma/migrations/20261020122001_init/migration.sql
- prisma/migrations/20261028021101_campos_extras_rdo_projeto/migration.sql
- docs/validacao/dados/observacoes-modelo.csv

Os dois SQL são migrations necessárias para reproduzir o banco; o CSV é modelo vazio, não uma resposta real. Todos foram preservados. O grupo precisa resolver a incompatibilidade da política com essas fontes e revisar explicitamente o critério antes de declarar aprovação; não remova migrations ou o modelo para obter resultado verde. Nenhuma exceção silenciosa foi incluída.

Nomes como JWT_SECRET e token são necessários na documentação. A verificação de credenciais trata valores literais, não a simples ocorrência do nome de um campo. O scanner distingue exemplos conhecidos e usa heurísticas: não certifica ausência de todos os segredos possíveis nem examina o histórico completo. Nunca divulga valores.

## Git: comandos para o usuário executar

Após revisar e registrar as alterações anteriores, execute na ordem. `pull --ff-only` interrompe se main divergir, para não escolher uma reconciliação silenciosa. Confira cada merge antes de prosseguir.

```bash
git fetch origin
git checkout main
git pull --ff-only origin main
git merge --no-ff chore/entrega-final
git merge --no-ff chore/ambiente
git merge --no-ff chore/congelamento
git merge --no-ff docs/documento-final
git merge --no-ff docs/manual
git merge --no-ff docs/ted03
git merge --no-ff docs/ted03-prints
git merge --no-ff docs/ux-auditoria
git merge --no-ff docs/validacao
git merge --no-ff docs/validacao-resultados
git merge --no-ff docs/video
git merge --no-ff feat/clientes-front
git merge --no-ff feat/clientes-projetos-api
git merge --no-ff feat/contrato-auth
git merge --no-ff feat/melhorias-validacao
git merge --no-ff feat/orcamentos-api
git merge --no-ff feat/orcamentos-front
git merge --no-ff feat/rdo-api
git merge --no-ff feat/rdo-front
git merge --no-ff feat/upload-versionado
git merge --no-ff feat/validacao-ambiente
npm run entrega:check
git tag -a v1.0 -m "Versão final do projeto (Programação para Web)"
npm run entrega:check
git push origin main
git push origin v1.0
```

A lista contém os nomes reais de `git branch --no-merged main` na auditoria; branches já incorporadas pelo primeiro merge podem informar que estão atualizadas. Reavalie a lista depois do fetch e de cada integração, pois as referências locais não comprovam o estado atual do GitHub. Uma branch com implementação antiga também precisa de revisão: a lista não é aprovação de conteúdo.

O primeiro verificador ainda acusa a ausência esperada da tag. **Antes de criá-la, resolva as demais FALHAs**, inclusive a política SQL/modelo, e revise todos os alertas. Se houver falha diferente da ausência da tag, pare; os comandos seguintes não são autorização para ignorá-la. A segunda execução confere se a tag aponta para o HEAD integrado. Abra a página do repositório após o push e confirme main, tag, arquivos e links.

Fluxo equivalente por pull requests, em três passos:

1. Publique a branch com `git push -u origin chore/entrega-final` e abra PR para main; registre antes os documentos pendentes que fizerem parte da entrega.
2. Revise e integre o PR e somente os demais ramos ainda necessários, conferindo conflitos e verificações na plataforma.
3. Atualize main local com `git checkout main` e `git pull --ff-only origin main`; confira o verificador e siga a sequência de criação, conferência e publicação da tag acima.

## Clone limpo: seis comandos

Escolha um ambiente autorizado e um destino ainda inexistente; não apague um clone anterior. O terceiro comando exibe o README: siga a instalação inteira e mantenha API/front nos terminais indicados antes dos três últimos comandos. `cat` sozinho não instala nem inicia o sistema.

```bash
git clone https://github.com/ggstv-dl/Sistema-de-Engenharia.git /tmp/teste-final
cd /tmp/teste-final
cat README.md
npm run check
npm run entrega:check
npm run smoke
```

Smoke e Newman criam dados e uploads de teste. Use a coleção com Newman já disponível e confira as instruções do README; não envie arquivos privados ou um ambiente Postman preenchido com sessões reais.

## O que enviar na plataforma da disciplina

- Documento Técnico v4.0 completo em PDF, revisado e com apêndice atualizado.
- Manual do usuário em PDF, com capturas reais.
- Link do vídeo narrado, link/arquivo do pitch e link do repositório na versão entregue.
- Referência da tag v1.0 e ambiente publicado, ou declaração de demonstração local quando essa for a decisão do grupo.
- Materiais complementares pedidos pelo professor: coleção Postman, resultados anônimos e auditoria de UX, disponíveis no repositório; não anexar o CSV privado original.

## Plano B: cinco situações

- **Repositório privado:** adicione o professor como colaborador e confira o acesso com antecedência.
- **Push recusado:** consulte o motivo, execute fetch e revise a divergência; não use push forçado como atalho.
- **Merge com conflito:** interrompa o fechamento; se não puder resolver com segurança, use `git merge --abort` e peça ajuda com os arquivos envolvidos.
- **Tag já existe:** confira destino e publicação; não apague, recrie ou force a tag sem decisão do grupo.
- **Vídeo não abre:** corrija o link e o acesso e repita a conferência em janela anônima antes de enviar.

## Auditoria da Parte A: registro de abertura

A tabela abaixo é a fotografia anterior aos novos commits, não um estado de aprovação final. Os exemplos sensíveis foram relatados somente por arquivo:linha e nome do campo, sem valores. A busca de marcadores e a lista dos dez maiores arquivos foram exibidas no terminal da execução.

| Item | Situação (OK / ATENÇÃO / FALHA) | Evidência | O que fazer |
|---|---|---|---|
| Árvore de trabalho | ATENÇÃO | git status --short: 12 arquivos modificados antes da tarefa, sem arquivo de editor nesta abertura | Preservar as alterações; revisar e registrar os documentos da validação antes do merge. |
| Arquivos rastreados proibidos | FALHA | 2 migrations *.sql e docs/validacao/dados/observacoes-modelo.csv; demais padrões ausentes | Critério literal do pedido; preservar as fontes e confirmar a política, sem apagar migrations ou modelo. |
| Literais sensíveis | ATENÇÃO | 0 suspeitos fora dos exemplos; 12 ocorrências de demonstração, só referências/campos no inventário | Retirar valores demo do README; manter exemplos distinguidos de credenciais reais. Scanner heurístico não certifica ausência absoluta. |
| 10 maiores arquivos rastreados | OK | Maior: docs/ux/auditoria-ui-ux.md, 96208 bytes; lista completa no terminal | Nenhum limite de tamanho foi definido; revisar conteúdo, sem remover arquivos. |
| Scripts npm do README | OK | Todos os nomes citados têm entrada no package.json correspondente | Atualizar tabelas para cobrir também os scripts adicionais existentes. |
| Comandos de instalação | ATENÇÃO | Dockerfile:1 usa Node 22; não há engines; Compose exige segredo antes de interpolar; banco/host precisam de mesma porta | Documentar ordem, saúde do banco, limites do seed, variável obrigatória e precedência do .env.local. |
| Rotas README e contrato versus código | OK | 18 declarações em src/routes/; README inclui a 501 fora da tabela principal; /uploads é estático | Unificar as 18 declarações na tabela final e preservar a ressalva da 501. |
| Caminhos e links locais do README | FALHA | docs/manual/manual-usuario.pdf citado mas ausente | Trocar a referência inexistente por pendência visível; links externos não foram validados. |
| Marcadores [preencher e TODO | ATENÇÃO | Busca com arquivo:linha exibida no terminal; pendências também em docs/ fora do escopo | Manter lacunas explícitas; não modificar documentos protegidos para esconder ocorrências. |
| Documento Técnico exportado | FALHA | Somente docs/postman/amostra.pdf encontrado; fontes Markdown em docs/documento-final/ | Exportar e revisar o Documento Técnico v4.0, sem usar amostra Postman como entregável. |
| Manual | ATENÇÃO | docs/manual/manual-usuario.md e montador presentes; PDF final ausente | Completar capturas, resolver lacunas e gerar/revisar PDF conforme docs/manual/LEIAME.md. |
| Vídeo | ATENÇÃO | docs/video/ presente; MP4 local ignorado pelo Git; link ainda vazio | Concluir/revisar narração e publicar link acessível; fontes não comprovam vídeo final. |
| Pitch e ambiente publicado | ATENÇÃO | Não encontrados artefato próprio de pitch nem endereço publicado confirmado | Preencher referências reais ou declarar demonstração local no campo previsto. |
| Auditoria de UI e UX | OK | docs/ux/auditoria-ui-ux.md: 17 achados; checklist manual separado | Preservar achados e testes pendentes; revisão estática não é certificação. |
| Resultados da validação | ATENÇÃO | Uma resposta real consolidada em arquivos locais modificados; origem Git ainda contém guia antigo | Usuário deve revisar e commitar as alterações preexistentes de validação; nenhuma tarefa/tempo foi inventada. |
| Postman e scripts de teste | OK | Coleção e ambiente local presentes; check.js e smoke.js presentes | Não publicar exportação preenchida com credenciais; executar com ambiente autorizado. |
| Sintaxe nesta execução | OK | npm run check: Sintaxe OK em 51 arquivos, saída 0 | Repetir após acrescentar o verificador. |
| Build nesta execução | OK | npm run build -- --outDir /tmp/entrega-final-build: 62 módulos, saída 0 | Saída temporária evita alterar o diretório de build do usuário; não prova navegação. |
| Smoke integrado nesta execução | ATENÇÃO | 0 OK, 46 FALHOU; health fetch failed, causa EPERM; pré-condições dos demais passos ausentes | Funcionamento integrado NÃO VERIFICADO; repetir fora da restrição com API/banco ativos, sem contornar neste ambiente. |
| Newman nesta execução | ATENÇÃO | Não há binário local nem executável no PATH; não foi instalado | Coleção NÃO VERIFICADA; executar quando Newman já estiver disponível. |
| Registro anterior de testes | ATENÇÃO | docs/congelamento.md: 48 arquivos, build 62 módulos; smoke 0/46 com EPERM e Newman ENOTCACHED | Registro anterior, não resultados novos; não usar como aprovação integrada. |
| Git de entrega | ATENÇÃO | Base 41c7c5c; 18 commits à frente da referência local origin/main; sem tags; 20 branches locais não mescladas em main na abertura | Não houve fetch; revisar roteiro, integrar e criar/publicar tag manualmente. |

## Fontes e divergências resolvidas no README

| Informação | Fonte conferida |
|---|---|
| Node de referência, ordem de instalação e scripts | Dockerfile:1; package.json:6; front-login/package.json:6; docker-compose.yml:1 |
| Variáveis obrigatórias, portas, CORS e upload | src/config/env.js:6; src/config/env.js:25; src/config/env.js:30; .env.example (somente nomes e papel das variáveis) |
| Métodos e caminhos | src/routes/index.js:15 e todas as declarações dos grupos; docs/contrato-api.md |
| Identidade e propriedade | src/services/authService.js:7; src/middlewares/autenticarToken.js:4; src/services/projetosService.js:23; src/app.js:23 |
| Limites reais e pendências | docs/documento-final/fatos.md; docs/demo.md; docs/congelamento.md; docs/ux/auditoria-ui-ux.md |
| Materiais e retorno do parceiro | docs/manual/LEIAME.md; docs/manual/verificacoes.md; docs/video/verificacoes.md; docs/validacao/resultados.md |

O README anterior tinha título TED 03, valores de acesso demo na tabela, apenas parte dos scripts na tabela principal e link para PDF de manual inexistente. O README final removeu esses valores, listou todos os scripts e as 18 declarações de rota, explicitou a 501 e preservou lacunas visíveis. O README do front dizia para habilitar CORS, embora já estivesse habilitado; foi corrigido para orientar o ajuste de CORS_ORIGIN.

Não foram alterados código de produto, schema, migrations, coleções ou documentos fora do escopo. Nenhum serviço foi iniciado e não houve instalação, Docker, migração, seed, merge, tag ou push nesta execução. O build foi direcionado a /tmp para preservar os artefatos locais existentes.

## Verificação da Parte C

O verificador passou na checagem de sintaxe e em testes nativos com Git simulado somente em memória: tag ausente, tag em HEAD, tag em outro commit, erro de Git, arquivos de editor, padrões proibidos, nomes de scripts e literais sem exposição de valores. Nenhuma tag real foi criada nesses testes. A nova execução de `npm run check` aprovou a sintaxe de 52 arquivos.

A execução real do verificador retornou saída 1: FALHA na tag ausente e nos três arquivos alcançados pelo padrão literal; ATENÇÃO para branch, árvore suja, exemplos fictícios e cinco marcadores do README. A prova do README conferiu 19 scripts da raiz e 3 do front, as 18 declarações de rota, caminhos existentes ou destinos de instalação identificados, ausência dos valores de acesso removidos e o limite de 247 linhas. Não foi afirmada disponibilidade dos links externos. O smoke e o Newman mantêm os limites registrados na Parte A.
