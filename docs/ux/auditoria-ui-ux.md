# Auditoria de UI e UX do front

## 1. Resumo

O código contém validações locais, estados de carregamento, recuperação de erros e alto contraste persistente; a acessibilidade efetiva ainda exige teste manual.
Foram identificados **7 arquivos de página**, **5 telas principais com integração real**, uma página adicional de relatórios sem suporte da API real e uma página provisória sem rota.
Os cinco pontos prioritários são: sessão recusada sem retorno ao acesso (UX01); projetos do diário sem estado de erro (UX02); espera sem prazo com saídas bloqueadas (UX03); associação incompleta entre campos e erros (UX04); contraste opaco insuficiente no indicador desligado (UX05).
Os **17 achados** distribuem-se em **3 de gravidade Alta, 9 Média e 5 Baixa**; são registros de análise estática, sem alegação de problemas observados em uso.
O programa avaliou **98 pares/contextos de tema: 76 calculáveis, 1 abaixo do mínimo e 22 NÃO CALCULÁVEIS** por transparência ou gradiente.
**RNF03: PARCIAL**, tomando responsividade como o escopo pedido: há regras adaptativas, mas largura mínima suportada, zoom e uso em celular não foram demonstrados.
**RNF05: PARCIAL quanto à comprovação documental**, pois o enunciado original não foi localizado; nenhuma equivalência automática com acessibilidade foi assumida (docs/documento-final/fatos.md:200).

## 2. Metodologia e limites

Análise estática em **28/11/2026**, sobre a base `4c2b20d`, na branch `docs/ux-auditoria`. O grupo manteve o congelamento: esta entrega documenta e recomenda; não altera o produto. Foram lidos README, contrato da API, contexto de validação, HTML inicial, App, todas as páginas, componentes, hook, os 7 CSS e os 10 serviços do front. Os arquivos de docs/validacao/exemplos são fictícios e não foram tratados como respostas de usuários. O retorno real recebido depois da auditoria estática está separado no complemento 5.10. Não foram executados navegador, leitor de tela, serviços, migrações ou testes com usuários nesta auditoria. Como complemento documental de 28/11/2026, o grupo consolidou uma resposta do parceiro após uso direto, confirmado pela equipe; isso não equivale à execução do checklist pela auditoria.

Critérios: [as dez heurísticas de Nielsen](https://www.nngroup.com/articles/ten-usability-heuristics/), [WCAG 2.1](https://www.w3.org/TR/WCAG21/), consistência, prevenção de erros e tarefas do engenheiro em campo. A classificação estática registra presença e lacunas de código; não certifica conformidade. **2.5.5, alvos de 44 × 44 CSS px, é nível AAA na WCAG 2.1** e foi usado como referência adicional de campo. Preferência automática de esquema de cores também não é requisito AA isolado. O atributo de idioma atende ao escopo de 3.1.1, embora tenha sido solicitado junto de 2.4.2.

Um `<dialog>` aberto com `showModal()` tem semântica e comportamento modal nativos: a ausência de `role="dialog"`, `aria-modal` ou de um bloqueio manual de Tab **não é evidência automática de falha**. Fechamento, foco e anúncio reais dependem do navegador e da tecnologia assistiva. Não foi inferida uma armadilha formal de teclado a partir do bloqueio de saída durante envio.

O inventário usou parsers PostCSS e Babel já disponíveis no projeto, sem instalar dependências e sem executar a aplicação. Contaram-se declarações e estruturas JSX, incluindo demonstrações e regras posteriormente sobrescritas. Isso mede variedade no código, não variedade percebida. As sugestões e horas são estimativas técnicas, sem implementação ou cronometragem. Alta significa obstáculo a tarefa principal; Média, atrito recuperável; Baixa, polimento. O marcador **sim** exige até 1 h, até 2 arquivos, sem novo recurso, contrato ou estrutura de banco.

### 2.1 Inventário de telas e navegação

| Tela / rota | Funções encontradas | Modo e evidência |
|---|---|---|
| Login, antes do roteador | Entrar, criar conta, alternar exibição da credencial e alto contraste | API ou demonstração conforme configuração; front-login/src/App.jsx:17; front-login/src/pages/Login.jsx:69; front-login/src/services/authService.js:8 |
| Dashboard, `/` | Indicadores, atividade recente, progresso, impressão e acesso à lista de projetos | API real ou exemplos; indicador indisponível fica sem valor inventado; front-login/src/pages/Dashboard.jsx:197; front-login/src/pages/Dashboard.jsx:262; front-login/src/services/dashboardService.js:53 |
| Projetos, `/projetos` | Pesquisa, filtros, paginação local de 6, criação/edição, cadastro de cliente no mesmo modal | API ou demonstração; sem ação de exclusão nesta tela; front-login/src/pages/Projetos.jsx:13; front-login/src/pages/Projetos.jsx:461; front-login/src/pages/Projetos.jsx:681; front-login/src/services/projetosService.js:109 |
| Diário de Obra, `/diario` | Filtrar, mostrar lotes de 4, detalhes, registrar clima, relato, equipes, equipamentos e fotos | API ou demonstração; front-login/src/pages/Diario.jsx:28; front-login/src/pages/Diario.jsx:423; front-login/src/services/diarioService.js:154 |
| Orçamentos, `/orcamentos` | No real: projeto, nome, descrição opcional, valor; abrir orçamento, mensagem e cópia para WhatsApp | Fluxo real separado do assistente de demonstração; front-login/src/pages/Orcamentos.jsx:683; front-login/src/pages/Orcamentos.jsx:800; front-login/src/pages/Orcamentos.jsx:1019 |
| Relatórios, `/relatorios` | Formulário de período, gerar/listar/baixar/excluir | Rota existe, menu não a divulga; demonstração implementada e chamadas reais a caminhos sem suporte contratual; front-login/src/App.jsx:32; front-login/src/components/Layout.jsx:13; front-login/src/services/relatoriosService.js:104; docs/contrato-api.md:127 |
| EmBreve, sem rota | Título recebido e aviso provisório | Arquivo existente sem importação no App; não há botão do menu apontando para ele; front-login/src/pages/EmBreve.jsx:2; front-login/src/App.jsx:3 |

O menu contém **4 itens**: Dashboard, Projetos, Diário de Obra e Orçamentos (front-login/src/components/Layout.jsx:13). `NavLink` diferencia o item ativo e usa correspondência exata no painel (front-login/src/components/Layout.jsx:44). A volta ocorre pelo menu, fechamento dos modais ou histórico nativo; não há trilha de navegação própria. Rotas inexistentes redirecionam a `/`, sem página 404 (front-login/src/App.jsx:33). O login preserva o endereço corrente: o estado muda e o roteador é montado, sem redirecionamento explícito para uma rota fixa (front-login/src/App.jsx:17). Recarregar usa a presença da credencial local, sem checar validade nesse ponto (front-login/src/services/authService.js:79); publicação com BrowserRouter precisa devolver o HTML nas rotas diretas, algo NÃO VERIFICÁVEL nesta análise. Sessão recusada é UX01; existe saída manual em front-login/src/components/Layout.jsx:66.

### 2.2 Inventário de valores visuais

Escopo: **7 CSS**, **19 nomes de propriedades customizadas**, **67 definições** nas camadas e temas. As colunas de valores dentro/fora podem se sobrepor: uma mesma cor pode estar nos dois conjuntos. Repetido fora significa valor presente em mais de uma declaração não customizada. Cores hex foram normalizadas para seis dígitos e caixa baixa; espaços em rgba foram removidos. Não foram contados números em comentários.

| Categoria | Distintos | Em variáveis | Fora de variáveis | Valores repetidos fora | Ocorrências fora |
|---|---|---|---|---|---|
| Cores | 41 | 29 | 18 | 4 | 41 |
| Tamanhos de fonte | 16 | 0 | 16 | 10 | 57 |
| Pilhas de família tipográfica | 2 | 0 | 2 | 0 | 2 |
| Espaçamentos | 20 | 0 | 20 | 17 | 264 |
| Raios de borda | 10 | 0 | 10 | 7 | 42 |

**Lista de cores distintas, incluindo transparent e rgba:**

| Valor normalizado | Primeira declaração encontrada |
|---|---|
| `#ececec` | front-login/src/styles/app.css:6 |
| `#f1f1f1` | front-login/src/styles/app.css:7 |
| `#111111` | front-login/src/styles/app.css:8 |
| `#333333` | front-login/src/styles/app.css:12 |
| `transparent` | front-login/src/styles/app.css:144 |
| `#fafafa` | front-login/src/styles/login.css:3 |
| `#ffffff` | front-login/src/styles/login.css:4 |
| `#525252` | front-login/src/styles/login.css:6 |
| `#bab9b9` | front-login/src/styles/login.css:9 |
| `#939292` | front-login/src/styles/login.css:10 |
| `#b3261e` | front-login/src/styles/login.css:11 |
| `#fdecea` | front-login/src/styles/login.css:12 |
| `#70b2b9` | front-login/src/styles/login.css:13 |
| `#d4d4d4` | front-login/src/styles/login.css:17 |
| `#000000` | front-login/src/styles/login.css:22 |
| `#ff8a80` | front-login/src/styles/login.css:30 |
| `#fbfbf7` | front-login/src/styles/login.css:34 |
| `#fbf6f6` | front-login/src/styles/login.css:36 |
| `rgba(0,0,0,0.3)` | front-login/src/styles/login.css:95 |
| `rgba(0,0,0,0.04)` | front-login/src/styles/login.css:115 |
| `rgba(0,0,0,0.12)` | front-login/src/styles/login.css:157 |
| `rgba(0,0,0,0.55)` | front-login/src/styles/projetos.css:285 |
| `#f2f1e9` | front-login/src/styles/tema.css:8 |
| `#fbfaf6` | front-login/src/styles/tema.css:9 |
| `#1a2238` | front-login/src/styles/tema.css:10 |
| `#4b5368` | front-login/src/styles/tema.css:11 |
| `#dad5c4` | front-login/src/styles/tema.css:14 |
| `#6c7286` | front-login/src/styles/tema.css:15 |
| `#e8e5d8` | front-login/src/styles/tema.css:16 |
| `#9b7842` | front-login/src/styles/tema.css:20 |
| `#c1a678` | front-login/src/styles/tema.css:21 |
| `#eee3c7` | front-login/src/styles/tema.css:21 |
| `#ffd400` | front-login/src/styles/tema.css:40 |
| `#00e5ff` | front-login/src/styles/tema.css:48 |
| `rgba(26,34,56,0.06)` | front-login/src/styles/tema.css:107 |
| `#af9069` | front-login/src/styles/tema.css:111 |
| `#efebdd` | front-login/src/styles/tema.css:117 |
| `#e4e1d3` | front-login/src/styles/tema.css:137 |
| `rgba(242,241,233,0.1)` | front-login/src/styles/tema.css:141 |
| `rgba(193,166,120,0.35)` | front-login/src/styles/tema.css:150 |
| `#c9c5b4` | front-login/src/styles/tema.css:158 |

As **4 cores repetidas fora de variáveis** são `transparent`, `#f2f1e9`, `#1a2238` e `#af9069`. A maior parte das repetições douradas e azuis está restrita ao tema normal, não é fuga comprovada do alto contraste.

**16 tamanhos de fonte:** `1rem`; `0.85rem`; `0.95rem`; `0.8rem`; `1.7rem`; `1.9rem`; `1.1rem`; `0.9rem`; `1.05rem`; `0.7rem`; `1.3rem`; `0.75rem`; `0.92rem`; `1.6rem`; `1.15rem`; `1.2rem`. Exemplos de origem: front-login/src/styles/app.css:71; front-login/src/styles/app.css:115; front-login/src/styles/app.css:124; front-login/src/styles/app.css:130.

**2 pilhas tipográficas:** `Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`; `Montserrat, Inter, system-ui, -apple-system, "Segoe UI", sans-serif`. Exemplos de origem: front-login/src/styles/login.css:45; front-login/src/styles/tema.css:31.

**20 valores de espaçamento:** `28px`; `32px`; `48px`; `24px`; `20px`; `16px`; `4px`; `0`; `12px`; `auto`; `10px`; `8px`; `6px`; `14px`; `40px`; `18px`; `22px`; `96px`; `2px`; `-1px`. Exemplos de origem: front-login/src/styles/app.css:28; front-login/src/styles/app.css:37.

**10 raios:** `8px`; `50%`; `12px`; `999px`; `6px`; `14px`; `10px`; `7px`; `0`; `2px`. Exemplos de origem: front-login/src/styles/app.css:53; front-login/src/styles/app.css:119; front-login/src/styles/app.css:202; front-login/src/styles/app.css:254.

As pilhas reúnem **7 nomes de família**: Montserrat, Inter, system-ui, -apple-system, Segoe UI, Roboto e sans-serif. A pilha de tema é posterior; disponibilidade e download efetivos das fontes não foram verificados (front-login/index.html:7; front-login/src/styles/tema.css:26). Não há variáveis de fonte, espaçamento ou raio. Os tamanhos vêm de font-size; os font shorthands encontrados apenas herdam a fonte. Espaçamento foi definido como valores atômicos de margin/padding, suas direções e gap; inclui 0, auto e -1px, exclui largura, altura e espaçamento de letras. Raios representam valores de border-radius.

Valores próximos incluem `#fafafa`, `#fbfaf6`, `#fbfbf7`, `#fbf6f6` e `#f2f1e9`; `#ececec` e `#f1f1f1`; `#bab9b9` e `#939292`; dourados `#9b7842`, `#af9069` e `#c1a678`. Há camadas de protótipo e tema que sobrescrevem valores, além de papéis distintos (fundo, trilha, borda, foco): sem evidência de equivalência semântica, não se recomenda unificá-los só por proximidade (front-login/src/styles/login.css:3; front-login/src/styles/login.css:35; front-login/src/styles/app.css:5; front-login/src/styles/tema.css:8; front-login/src/styles/tema.css:20).

Propriedades customizadas encontradas: `--surface-2`, `--nav-active-bg`, `--nav-active-text`, `--bg`, `--card`, `--text`, `--muted`, `--primary`, `--primary-text`, `--border`, `--border-input`, `--error`, `--error-bg`, `--focus`, `--tab-bg`, `--tab-active-bg`, `--tab-active-text`, `--track-off`, `--ouro`. O CSS de impressão gerado dentro do JSX do orçamento é uma saída separada e foi explicitamente excluído destas contagens de arquivos CSS (front-login/src/pages/Orcamentos.jsx:139).

### 2.3 Componentes e repetição

Foram encontrados **3 arquivos de componentes compartilhados** (Layout, ContrastSwitch e icons) e **1 hook** (useHighContrast). O arquivo de ícones exporta **22 componentes de ícone**; isso não significa 22 variantes de um botão. Componentes locais das páginas entram nos grupos abaixo, sem dupla contagem como arquivo compartilhado.

| Tipo | Contagem e definição | Variantes e localização |
|---|---|---|
| Botões | **14 combinações estáticas de classes** nos templates JSX | `btn` — front-login/src/pages/Dashboard.jsx:204; `btn btn-primary` — front-login/src/pages/Dashboard.jsx:213; `btn btn-sm` — front-login/src/pages/Diario.jsx:120; `thumb thumb-more` — front-login/src/pages/Diario.jsx:144; `icon-btn` — front-login/src/pages/Diario.jsx:191; `btn btn-add btn-sm` — front-login/src/pages/Diario.jsx:311; `foto-remove` — front-login/src/pages/Diario.jsx:620; `contrast-switch` — front-login/src/pages/Login.jsx:88; `tab` — front-login/src/pages/Login.jsx:107; `show-password` — front-login/src/pages/Login.jsx:179; `submit` — front-login/src/pages/Login.jsx:216; `(sem classe)` — front-login/src/pages/Orcamentos.jsx:368; `chip` — front-login/src/pages/Orcamentos.jsx:921; `logout` — front-login/src/components/Layout.jsx:66 |
| Campos | **4 wrappers locais**; **47 declarações de controles**: 29 input, 12 select, 6 textarea | Campo — front-login/src/pages/Diario.jsx:239; Field — front-login/src/pages/Login.jsx:25; Campo — front-login/src/pages/Orcamentos.jsx:168; Campo — front-login/src/pages/Projetos.jsx:55 |
| Modais | **3 combinações de tamanho**, **5 templates dialog** | `modal modal-lg` — front-login/src/pages/Diario.jsx:177; front-login/src/pages/Diario.jsx:487; `modal modal-xl` — front-login/src/pages/Orcamentos.jsx:349; `modal` — front-login/src/pages/Orcamentos.jsx:771; front-login/src/pages/Projetos.jsx:213 |
| Tabelas | **3 combinações de classes**, **5 templates table JSX** | `previa-tabela tabela` — front-login/src/pages/Orcamentos.jsx:77; `itens-tabela tabela` — front-login/src/pages/Orcamentos.jsx:480; `tabela` — front-login/src/pages/Orcamentos.jsx:966; front-login/src/pages/Projetos.jsx:641; front-login/src/pages/Relatorios.jsx:201 |
| Cartões | **8 combinações contendo card** | `card stat` — front-login/src/pages/Dashboard.jsx:34; `card reg` — front-login/src/pages/Diario.jsx:100; `card state state-error` — front-login/src/pages/Dashboard.jsx:227; `card state` — front-login/src/pages/Diario.jsx:783; `card envio-ok state` — front-login/src/pages/Orcamentos.jsx:623; `card table-card` — front-login/src/pages/Orcamentos.jsx:964; `card` — front-login/src/pages/Projetos.jsx:598; `card rel-form` — front-login/src/pages/Relatorios.jsx:119 |
| Selos de situação | **6 variantes de domínio**: 4 de projeto e 2 de orçamento da demonstração | planejamento, em_andamento, concluido, cancelado — front-login/src/services/projetosService.js:12; rascunho, enviado — front-login/src/services/orcamentosService.js:14; estilos em front-login/src/styles/projetos.css:173 e front-login/src/styles/orcamentos.css:16 |

Contagens são estruturas de origem, sem multiplicar linhas geradas por map. Estados hover/disabled não são novas combinações de classe. A prévia com classe propria não entra em card; a tabela da janela de impressão não entra nos templates JSX. Existem **5 form físicos**: Login, Projeto (inclui Cliente), Diário, Orçamento real e Relatórios. O assistente de demonstração não usa form. A classe btn-sm declara min-height 36px em front-login/src/styles/diario.css:5, mas a regra posterior .btn declara 44px em front-login/src/styles/app.css:180; não foi tratada como alvo computado de 36px. Os alvos independentes de 30/40px permanecem em UX06.

### 2.4 Heurísticas de Nielsen

| Heurística | Situação | Evidências, de 2 a 4 por item | Impacto |
|---|---|---|---|
| H1 — Visibilidade do estado | ATENDE PARCIALMENTE | front-login/src/pages/Dashboard.jsx:123; front-login/src/pages/Diario.jsx:659; front-login/src/pages/Diario.jsx:710; front-login/src/pages/Projetos.jsx:497 | Há espera e progresso, mas a consulta auxiliar de projetos mascara falhas e a confirmação final depende da lista. |
| H2 — Relação com o trabalho real | ATENDE PARCIALMENTE | front-login/src/pages/Diario.jsx:552; front-login/src/pages/Diario.jsx:588; front-login/src/pages/Orcamentos.jsx:800; front-login/src/pages/Dashboard.jsx:251 | Clima, equipe e destinatário são reconhecíveis; siglas e rótulos de ação podem criar expectativas imprecisas. |
| H3 — Controle e liberdade | ATENDE PARCIALMENTE | front-login/src/pages/Projetos.jsx:408; front-login/src/pages/Diario.jsx:620; front-login/src/pages/Diario.jsx:492; front-login/src/pages/Orcamentos.jsx:780 | Cancelar e remover foto existem; espera de envio impede fechar e o descarte de edição não é confirmado. |
| H4 — Consistência e padrões | ATENDE PARCIALMENTE | front-login/src/styles/app.css:176; front-login/src/pages/Login.jsx:25; front-login/src/pages/Diario.jsx:239; front-login/src/pages/Login.jsx:106 | Botões compartilham estilos, mas campos repetem quatro implementações e as abas anunciam padrão incompleto. |
| H5 — Prevenção de erros | ATENDE PARCIALMENTE | front-login/src/pages/Diario.jsx:437; front-login/src/services/diarioService.js:34; front-login/src/pages/Relatorios.jsx:98; front-login/src/pages/Login.jsx:11 | Data futura e limites de foto são validados; exclusão de relatório pede confirmação, mas limites de conta divergem do contrato. |
| H6 — Reconhecimento em vez de memorização | ATENDE PARCIALMENTE | front-login/src/pages/Projetos.jsx:266; front-login/src/pages/Diario.jsx:263; front-login/src/pages/Diario.jsx:619; front-login/src/pages/Orcamentos.jsx:839 | Seleções, sugestões e prévias ajudam; obrigatoriedade e ligação dos erros ainda não têm padrão comum. |
| H7 — Flexibilidade e eficiência | ATENDE PARCIALMENTE | front-login/src/pages/Projetos.jsx:461; front-login/src/pages/Diario.jsx:338; front-login/src/pages/Projetos.jsx:298; front-login/src/pages/Diario.jsx:811 | Pesquisa e data atual economizam ações; Enter do cliente é suprimido e histórico só cresce no lote local. Sem foco inicial explícito. |
| H8 — Estética e informação essencial | ATENDE PARCIALMENTE | front-login/src/pages/Dashboard.jsx:262; front-login/src/pages/Projetos.jsx:615; front-login/src/pages/Orcamentos.jsx:908; front-login/src/styles/tema.css:7 | O código evita preencher indicador inexistente e separa a oferta real da demonstração; clareza e densidade percebidas precisam de inspeção visual. |
| H9 — Reconhecer e recuperar erros | ATENDE PARCIALMENTE | front-login/src/services/api.js:42; front-login/src/pages/Projetos.jsx:205; front-login/src/pages/Orcamentos.jsx:835; front-login/src/pages/Diario.jsx:710 | Dados ficam no formulário e há repetição de consultas, mas nem toda falha é exposta nem todo erro é ligado ao campo. |
| H10 — Ajuda e documentação | ATENDE PARCIALMENTE | README.md:73; docs/contrato-api.md:126; front-login/src/pages/Diario.jsx:648; front-login/src/pages/Relatorios.jsx:170 | Há documentação externa e instruções locais de fotos e período, mas não há entrada de ajuda no menu; a capacidade de uso sem orientação não foi medida. |

Os estados acima são pareceres por inspeção, sem notas numéricas. Nenhuma heurística foi marcada como integralmente comprovada, pois cada uma tem lacunas ou comportamento dependente de uso.

## 3. Pontos fortes

- **Estrutura semântica e idioma:** idioma e título existem (front-login/index.html:2; front-login/index.html:13); navegação tem nome e conteúdo principal usa `main` (front-login/src/components/Layout.jsx:40; front-login/src/components/Layout.jsx:73).
- **Controles nativos com nomes:** ações usam botões; nenhum `div` ou `span` com `onClick` foi encontrado nos JSX inventariados. Ícones internos são decorativos e ações de edição/remoção têm nomes (front-login/src/components/icons.jsx:14; front-login/src/pages/Projetos.jsx:684; front-login/src/pages/Diario.jsx:623).
- **Validação útil ao registro de campo:** proíbe data futura, limita relato e linhas, confere tipo/extensão e tamanho das fotos; não depende apenas de `accept` (front-login/src/pages/Diario.jsx:437; front-login/src/pages/Diario.jsx:443; front-login/src/services/diarioService.js:34).
- **Recuperação preserva trabalho enquanto o modal fica aberto:** erros do servidor não limpam os dados; há ação explícita de repetir consultas (front-login/src/pages/Login.jsx:75; front-login/src/pages/Projetos.jsx:205; front-login/src/pages/Diario.jsx:476; front-login/src/pages/Orcamentos.jsx:835).
- **Fotos com prévia, remoção e progresso:** URLs locais são liberadas, erros de arquivo são tratados e uploads bem-sucedidos podem ser reaproveitados na tentativa seguinte do mesmo modal (front-login/src/pages/Diario.jsx:396; front-login/src/pages/Diario.jsx:619; front-login/src/pages/Diario.jsx:659; front-login/src/services/diarioService.js:205).
- **Alto contraste disponível antes e após entrar:** há estado acessível, persistência local e proteção contra falha de armazenamento (front-login/src/pages/Login.jsx:88; front-login/src/components/ContrastSwitch.jsx:8; front-login/src/hooks/useHighContrast.js:9; front-login/src/hooks/useHighContrast.js:18).
- **Indicação além de cor:** selos têm texto, prioridade alta usa peso e erros têm mensagem; não se depende só da cor nessas estruturas (front-login/src/pages/Projetos.jsx:668; front-login/src/styles/projetos.css:194; front-login/src/pages/Login.jsx:31).
- **Integração real delimitada:** orçamento real não exibe etapas SINAPI/BDI como operação da API, e abrir WhatsApp é descrito como ação externa (front-login/src/pages/Orcamentos.jsx:800; front-login/src/pages/Orcamentos.jsx:1019).

## 4. Achados

Cada linha aponta código verificável; condições não executadas são explicitadas. Os limites de esforço incluem alteração local estimada, sem prometer tempo de revisão ou validação com usuários. São **17 achados: 3 Alta, 9 Média, 5 Baixa; 12 sim e 5 não** no critério de congelamento. O marcador sim é viabilidade estimada, não autorização para corrigir nesta tarefa.

| ID | Eixo (Nielsen Hn, WCAG x.y.z, UI ou UX) | Tela | Evidência (arquivo:linha) | Impacto no usuário (1 frase) | Gravidade (Alta/Média/Baixa) | Correção sugerida | Esforço (h) | Corrigível como defeito no congelamento? (sim/não) |
|---|---|---|---|---|---|---|---|---|
| UX01 | UX; Nielsen H1/H9 | Todas as áreas autenticadas | front-login/src/services/api.js:5; front-login/src/services/api.js:7; front-login/src/services/api.js:19; front-login/src/App.jsx:15; front-login/src/services/authService.js:79 | Uma resposta 401 não encerra a sessão na interface, mantendo o usuário na área autenticada com operações recusadas. | Alta | Registrar e limpar o callback já existente no App, usando a saída atual e uma orientação de novo acesso; até 2 arquivos. | 1 | sim |
| UX02 | UX; Nielsen H1/H9 | Diário de Obra | front-login/src/pages/Diario.jsx:708; front-login/src/pages/Diario.jsx:710; front-login/src/pages/Diario.jsx:517; front-login/src/pages/Diario.jsx:672 | Falha ou espera da consulta de projetos é confundida com ausência de cadastro e pode impedir criar o registro. | Alta | Distinguir carregamento, erro e lista vazia da consulta de projetos e permitir repetir essa consulta, seguindo o padrão já usado em Orçamentos; 1 arquivo. | 1 | sim |
| UX03 | UX; Nielsen H1/H3 | Salvar projeto, diário e orçamento | front-login/src/services/api.js:35; front-login/src/pages/Projetos.jsx:218; front-login/src/pages/Diario.jsx:492; front-login/src/pages/Orcamentos.jsx:776 | Enquanto uma requisição não termina, os formulários bloqueiam as saídas e o cliente HTTP não estabelece prazo de término. | Alta | Aplicar prazo e cancelamento técnico no cliente HTTP existente, com aviso de resultado indeterminado para gravações e orientação para conferir a lista antes de repetir; 1 arquivo. A ocorrência de espera prolongada exige teste. | 1 | sim |
| UX04 | WCAG 1.3.1/3.3.1; Nielsen H9 | Projeto, diário e orçamento real | front-login/src/pages/Projetos.jsx:246; front-login/src/pages/Diario.jsx:245; front-login/src/pages/Diario.jsx:570; front-login/src/pages/Orcamentos.jsx:174; front-login/src/pages/Orcamentos.jsx:827; front-login/src/pages/Orcamentos.jsx:841 | Há mensagens e estado inválido, mas vários campos não apontam para a explicação do erro, dificultando localizar a correção por tecnologia assistiva. | Média | Adicionar identificadores às mensagens que não os têm e ligar cada campo ao erro com aria-describedby, mantendo os componentes atuais; 3 arquivos. | 1,5 | não |
| UX05 | WCAG 1.4.11; UI | Interruptor de alto contraste no login e no layout | front-login/src/styles/login.css:17; front-login/src/styles/login.css:82; front-login/src/styles/login.css:93; front-login/src/components/ContrastSwitch.jsx:16 | O par opaco branco/cinza do indicador desligado atinge somente 1,48:1, abaixo da referência de 3:1 para componentes. | Média | Ajustar a cor opaca ou o contorno do indicador no tema normal e recalcular. A sombra translúcida e a identificação efetiva do estado precisam de conferência visual; 1 arquivo. | 0,5 | sim |
| UX06 | UX em campo; WCAG 2.5.5 (AAA) | Ações com ícone, fotos, filtros e login | front-login/src/styles/projetos.css:221; front-login/src/styles/projetos.css:57; front-login/src/styles/diario.css:292; front-login/src/styles/login.css:217 | Dimensões declaradas de 30 ou 40 px reduzem a margem para toque em campo; o alvo efetivo ainda depende de medição no navegador. | Média | Revisar localmente ícones, remoção de foto, chips e controle de exibição para a referência de 44 px, sem ampliar todos os estilos; 3 CSS. O tamanho isolado não demonstra falha AA. | 1,5 | não |
| UX07 | Nielsen H7; UX | Novo cliente dentro de Projeto | front-login/src/pages/Projetos.jsx:298; front-login/src/pages/Projetos.jsx:300; front-login/src/pages/Projetos.jsx:339 | Enter dentro dos campos do cliente é cancelado e não aciona o cadastro, exigindo alcançar o botão próprio. | Média | Encaminhar Enter dos inputs para a rotina existente de salvar cliente, respeitando ocupado e evitando envio do projeto; 1 arquivo. | 0,5 | sim |
| UX08 | Nielsen H5; UI versus contrato | Login e criação de conta | front-login/src/pages/Login.jsx:11; front-login/src/pages/Login.jsx:16; front-login/src/pages/Login.jsx:136; docs/contrato-api.md:33 | O nome mínimo do cadastro e os limites máximos não coincidem com o contrato, gerando recusa local desnecessária ou erro tardio do servidor. | Média | Alinhar o nome a 2–100 caracteres, o e-mail a 254 e a credencial de cadastro a 8–72, com validação e limites nos controles existentes; 1 arquivo. | 0,5 | sim |
| UX09 | Nielsen H2/H5; UX | Relatórios por endereço direto | front-login/src/App.jsx:32; front-login/src/pages/Relatorios.jsx:115; front-login/src/services/relatoriosService.js:109; front-login/src/services/relatoriosService.js:135; docs/contrato-api.md:127 | A rota oferece geração e consulta no modo real embora os endpoints assumidos não integrem o contrato implementado. | Média | Restringir a rota existente ao modo de demonstração e usar o redirecionamento já disponível no modo real, sem implementar API; 1 arquivo. | 0,5 | sim |
| UX10 | Nielsen H3/H5; UX | Modais de projeto, diário e orçamento real | front-login/src/pages/Projetos.jsx:222; front-login/src/pages/Projetos.jsx:728; front-login/src/pages/Diario.jsx:496; front-login/src/pages/Diario.jsx:819; front-login/src/pages/Orcamentos.jsx:780; front-login/src/pages/Orcamentos.jsx:1027 | Fechar pelo fundo ou cancelar desmonta o formulário e descarta os dados não gravados, sem verificar se foram editados. | Média | Confirmar descarte somente quando houver alterações, nos manipuladores existentes, sem criar armazenamento de rascunho; 3 arquivos. | 1,5 | não |
| UX11 | Nielsen H2/H4; microcopy | Dashboard | front-login/src/pages/Dashboard.jsx:207; front-login/src/pages/Dashboard.jsx:210; front-login/src/pages/Dashboard.jsx:216; front-login/src/pages/Dashboard.jsx:219 | Exportar abre a impressão e Novo Projeto abre a lista, criando expectativa de ações mais diretas que as executadas. | Baixa | Usar Imprimir painel e Abrir projetos nos dois rótulos, preservando as ações atuais; 1 arquivo. | 0,25 | sim |
| UX12 | Nielsen H9; microcopy | Erros de conexão em todas as telas | front-login/src/services/api.js:42; front-login/src/services/api.js:75 | A orientação menciona apenas a internet, embora a mesma falha possa ocorrer com o servidor indisponível. | Baixa | Orientar a verificar conexão e disponibilidade do sistema e tentar novamente, sem presumir a causa; 1 arquivo. | 0,25 | sim |
| UX13 | WCAG 4.1.2; UI | Modos Entrar e Criar conta | front-login/src/pages/Login.jsx:106; front-login/src/pages/Login.jsx:109; front-login/src/pages/Login.jsx:118; front-login/src/pages/Login.jsx:134 | Os papéis de abas não têm painel associado nem comportamento específico de setas; Tab e Enter dos botões continuam disponíveis. | Média | Representar a alternância como grupo de botões com estado pressionado e nome acessível, sem anunciar o padrão incompleto de abas; 1 arquivo. | 0,5 | sim |
| UX14 | Nielsen H2/H4; microcopy | Painel, projetos e diário | front-login/src/pages/Dashboard.jsx:197; front-login/src/pages/Dashboard.jsx:251; front-login/src/pages/Projetos.jsx:507; front-login/src/pages/Diario.jsx:735 | Dashboard, MTD e a descrição de todas as obras como em andamento misturam vocabulário técnico e descrições menos precisas. | Baixa | Revisar apenas rótulos para Painel, custo no mês e descrição que inclua todos os estados; 2 arquivos. | 0,5 | sim |
| UX15 | Nielsen H1/H2; microcopy | Consulta de diário antigo | front-login/src/pages/Diario.jsx:724; front-login/src/pages/Diario.jsx:811; docs/contrato-api.md:81 | Carregar Registros Anteriores expande apenas quatro itens já recebidos, sem consultar outra página do servidor. | Baixa | Explicitar Mostrar mais registros carregados; não prometer acesso a todo o histórico nem acrescentar paginação nesta auditoria; 1 arquivo. | 0,25 | sim |
| UX16 | WCAG 3.3.2; Nielsen H5 | Formulários reais | front-login/src/pages/Login.jsx:134; front-login/src/pages/Projetos.jsx:188; front-login/src/pages/Diario.jsx:433; front-login/src/pages/Orcamentos.jsx:745 | As validações exigem campos sem um padrão comum de indicação prévia de obrigatoriedade no rótulo ou nas propriedades acessíveis. | Média | Indicar obrigatório/opcional nos rótulos existentes e aplicar aria-required ou required de forma compatível com noValidate, sem substituir as mensagens locais; pelo menos 4 arquivos. | 2 | não |
| UX17 | Nielsen H1; WCAG 4.1.3 (verificação parcial) | Salvar projeto, diário e orçamento real | front-login/src/pages/Projetos.jsx:497; front-login/src/pages/Diario.jsx:726; front-login/src/pages/Orcamentos.jsx:760; front-login/src/pages/Diario.jsx:659 | A gravação concluída fecha o formulário e atualiza a lista, mas não oferece confirmação textual uniforme como a existente durante o envio de fotos. | Baixa | Reutilizar mensagens de estado nas páginas após a gravação, sem novos fluxos; 3 arquivos. A falta de uma mensagem inexistente não é, sozinha, reprovação formal de 4.1.3. | 1,5 | não |


## 5. Tabelas

### 5.1 Matriz de estados por tela

SIM indica estrutura explícita; PARCIAL indica cobertura incompleta ou efeito indireto; NÃO indica ausência ou não aplicabilidade, explicada na célula. Aparência e anúncios reais continuam pendentes.

| Tela | Carregando | Vazio | Erro de rede | Erro de validação | Sucesso | Botão desabilitado durante envio |
|---|---|---|---|---|---|---|
| Login / criar conta | SIM — front-login/src/pages/Login.jsx:68 | NÃO — formulário, sem listagem; front-login/src/pages/Login.jsx:134 | SIM — front-login/src/pages/Login.jsx:75 | SIM — front-login/src/pages/Login.jsx:64 | PARCIAL — muda a área, sem confirmação própria; front-login/src/pages/Login.jsx:74 | SIM — front-login/src/pages/Login.jsx:216 |
| Dashboard | SIM — front-login/src/pages/Dashboard.jsx:123 | SIM — gráficos/atividades; front-login/src/pages/Dashboard.jsx:299; front-login/src/pages/Dashboard.jsx:321 | SIM — alerta e repetir; front-login/src/pages/Dashboard.jsx:227 | NÃO — sem formulário; front-login/src/pages/Dashboard.jsx:204 | PARCIAL — conteúdo carregado, sem aviso de conclusão; front-login/src/pages/Dashboard.jsx:239 | NÃO — sem envio de formulário; front-login/src/pages/Dashboard.jsx:207 |
| Projetos / cliente | SIM — listagem e clientes; front-login/src/pages/Projetos.jsx:598; front-login/src/pages/Projetos.jsx:261 | SIM — cadastro e filtro; front-login/src/pages/Projetos.jsx:615; front-login/src/pages/Projetos.jsx:628 | SIM — listagem, consulta e gravação; front-login/src/pages/Projetos.jsx:606; front-login/src/pages/Projetos.jsx:273 | SIM — front-login/src/pages/Projetos.jsx:153; front-login/src/pages/Projetos.jsx:188 | PARCIAL — cliente selecionado; projeto fecha e recarrega; front-login/src/pages/Projetos.jsx:167; front-login/src/pages/Projetos.jsx:497 | SIM — front-login/src/pages/Projetos.jsx:408; front-login/src/pages/Projetos.jsx:411 |
| Diário / detalhes / registro | PARCIAL — registros sim, projetos não; front-login/src/pages/Diario.jsx:766; front-login/src/pages/Diario.jsx:708 | SIM — lista/filtro, com risco UX02; front-login/src/pages/Diario.jsx:783; front-login/src/pages/Diario.jsx:792 | PARCIAL — registros e envio sim, projetos ocultam falha; front-login/src/pages/Diario.jsx:774; front-login/src/pages/Diario.jsx:710 | SIM — front-login/src/pages/Diario.jsx:433 | PARCIAL — fechamento e recarga; front-login/src/pages/Diario.jsx:726 | SIM — front-login/src/pages/Diario.jsx:669; front-login/src/pages/Diario.jsx:672 |
| Orçamentos real | SIM — lista e projetos; front-login/src/pages/Orcamentos.jsx:934; front-login/src/pages/Orcamentos.jsx:826 | SIM — front-login/src/pages/Orcamentos.jsx:946 | SIM — repetir lista/projetos, manter envio; front-login/src/pages/Orcamentos.jsx:937; front-login/src/pages/Orcamentos.jsx:834; front-login/src/pages/Orcamentos.jsx:764 | SIM — front-login/src/pages/Orcamentos.jsx:745 | PARCIAL — salvar fecha; copiar tem status; front-login/src/pages/Orcamentos.jsx:762; front-login/src/pages/Orcamentos.jsx:806 | SIM — front-login/src/pages/Orcamentos.jsx:853 |
| Orçamentos demonstração | SIM — busca e gravação; front-login/src/pages/Orcamentos.jsx:219; front-login/src/pages/Orcamentos.jsx:309 | SIM — reutiliza lista; front-login/src/pages/Orcamentos.jsx:946 | PARCIAL — simulação e falhas locais não comprovam rede; front-login/src/services/orcamentosService.js:179 | SIM — front-login/src/pages/Orcamentos.jsx:276 | SIM — mensagem de rascunho e etapa; front-login/src/pages/Orcamentos.jsx:316; front-login/src/pages/Orcamentos.jsx:623 | PARCIAL — fluxo próprio e fundo não protegido; front-login/src/pages/Orcamentos.jsx:355; front-login/src/pages/Orcamentos.jsx:669 |
| Relatórios | SIM — front-login/src/pages/Relatorios.jsx:181 | SIM — front-login/src/pages/Relatorios.jsx:193 | PARCIAL — lista e ações sim, projetos ocultam falha; front-login/src/pages/Relatorios.jsx:184; front-login/src/pages/Relatorios.jsx:57 | SIM — período; front-login/src/pages/Relatorios.jsx:68 | SIM — status de geração; front-login/src/pages/Relatorios.jsx:173 | PARCIAL — gerar e baixar sim, excluir sem estado de espera; front-login/src/pages/Relatorios.jsx:166; front-login/src/pages/Relatorios.jsx:97 |
| EmBreve, sem rota | NÃO — conteúdo fixo; front-login/src/pages/EmBreve.jsx:2 | NÃO — aviso fixo; front-login/src/pages/EmBreve.jsx:11 | NÃO — sem consulta; front-login/src/pages/EmBreve.jsx:2 | NÃO — sem formulário; front-login/src/pages/EmBreve.jsx:2 | NÃO — sem operação; front-login/src/pages/EmBreve.jsx:12 | NÃO — sem envio; front-login/src/pages/EmBreve.jsx:2 |

### 5.2 Contraste: método, total e falhas

Foram enumerados **49 contextos/seletor-grupos × 2 temas = 98 pares**: **76 razões calculadas**, **75 atendem ao mínimo do par**, **1 falha**, **22 NÃO CALCULÁVEIS**. Repetições de uma combinação de cores em seletores diferentes contam como contextos distintos; seletores agrupados com a mesma regra contam uma vez. Não é contagem de pixels, estados possíveis do navegador ou prova de cobertura visual integral.

O cálculo aplicou `c = canal_sRGB/255`; linearização `c/12,92` para `c ≤ 0,04045`, senão `((c+0,055)/1,055)^2,4`; luminância `L = 0,2126 R + 0,7152 G + 0,0722 B`; razão `(L_maior+0,05)/(L_menor+0,05)`. A comparação usa valor sem arredondar, exibido com duas casas. O autoteste preto/branco resultou em 21:1. Todo cálculo foi feito em programa temporário fora do repositório.

A cascata considerada foi login → projetos → diário → orçamentos → relatórios → app → tema, com `tema.css` importado ao final (front-login/src/App.jsx:11; front-login/src/App.jsx:12). Atributos de alto contraste prevalecem sobre `:root`; cores antigas não foram tratadas como as finais. Superfícies de ancestrais opacos foram usadas somente quando o contexto é conhecido no JSX. Transparência declarada, opacidade e gradientes foram conservadoramente marcados **NÃO CALCULÁVEL**, sem simular composição. Estados inativos com opacidade não receberam reprovação de contraste. Fotos/logos, sombra do indicador e impressão em nova janela exigem inspeção própria; o CSS de impressão embutido em front-login/src/pages/Orcamentos.jsx:139 não pertence aos 7 arquivos CSS contados.

Para títulos de 1,6/1,7 rem, o mínimo 3:1 pressupõe a base usual de 16 CSS px; tamanho computado é pendente. Outros textos foram tratados conservadoramente com 4,5:1. Contornos necessários, indicador e foco usam referência de 3:1; bordas meramente decorativas e sombras não foram reprovadas como texto. O par do indicador calcula somente as duas superfícies opacas; sua sombra translúcida impede concluir, sem navegador, a conformidade do componente completo com 1.4.11.

| Par que falha | Tema | Cor do indicador | Fundo | Razão | Mínimo | Evidência |
|---|---|---|---|---|---|---|
| `.switch-knob` / `.switch-track` desligado — UX05 | Normal | #ffffff | #d4d4d4 | **1,48:1** | 3:1 | front-login/src/styles/login.css:82; front-login/src/styles/login.css:93 |

#### Tabela completa de cálculo

A coluna Cor do texto também representa indicador, contorno ou foco nas linhas explicitamente identificadas. `N` significa normal; `AC`, alto contraste. A trilha foi calculada nos estados alcançáveis: N desligado e AC ligado. O hook não mantém a combinação normal/ligado após aplicar o efeito (front-login/src/hooks/useHighContrast.js:16).

| Par (seletor e tema) | Cor do texto | Fundo | Razão | Mínimo exigido | Passa? | Evidência |
|---|---|---|---|---|---|---|
| body / fundo principal (N) | #1a2238 | #f2f1e9 | 13,94:1 | 4,5:1 | SIM | front-login/src/styles/login.css:46; front-login/src/styles/tema.css:8 |
| body / fundo principal (AC) | #ffffff | #000000 | 21,00:1 | 4,5:1 | SIM | front-login/src/styles/login.css:46; front-login/src/styles/tema.css:8 |
| .page-header h1 (N) | #1a2238 | #f2f1e9 | 13,94:1 | 3:1 | SIM | front-login/src/styles/app.css:160; front-login/src/styles/tema.css:10 |
| .page-header h1 (AC) | #ffffff | #000000 | 21,00:1 | 3:1 | SIM | front-login/src/styles/app.css:160; front-login/src/styles/tema.css:10 |
| .login-card h1 (N) | #1a2238 | #f2f1e9 | 13,94:1 | 3:1 | SIM | front-login/src/styles/login.css:160; front-login/src/styles/tema.css:182 |
| .login-card h1 (AC) | #ffffff | #000000 | 21,00:1 | 3:1 | SIM | front-login/src/styles/login.css:160; front-login/src/styles/tema.css:182 |
| .login-card label / texto (N) | #1a2238 | #f2f1e9 | 13,94:1 | 4,5:1 | SIM | front-login/src/styles/login.css:178; front-login/src/styles/tema.css:182 |
| .login-card label / texto (AC) | #ffffff | #000000 | 21,00:1 | 4,5:1 | SIM | front-login/src/styles/login.css:178; front-login/src/styles/tema.css:182 |
| .subtitle (login) (N) | #4b5368 | #f2f1e9 | 6,77:1 | 4,5:1 | SIM | front-login/src/styles/login.css:166; front-login/src/styles/tema.css:182 |
| .subtitle (login) (AC) | #ffffff | #000000 | 21,00:1 | 4,5:1 | SIM | front-login/src/styles/login.css:166; front-login/src/styles/tema.css:182 |
| .page-subtitle / .cell-sub sobre página (N) | #4b5368 | #f2f1e9 | 6,77:1 | 4,5:1 | SIM | front-login/src/styles/app.css:165; front-login/src/styles/projetos.css:156 |
| .page-subtitle / .cell-sub sobre página (AC) | #ffffff | #000000 | 21,00:1 | 4,5:1 | SIM | front-login/src/styles/app.css:165; front-login/src/styles/projetos.css:156 |
| .card / td / títulos e relato (N) | #1a2238 | #fbfaf6 | 15,12:1 | 4,5:1 | SIM | front-login/src/styles/app.css:198; front-login/src/styles/projetos.css:141 |
| .card / td / títulos e relato (AC) | #ffffff | #000000 | 21,00:1 | 4,5:1 | SIM | front-login/src/styles/app.css:198; front-login/src/styles/projetos.css:141 |
| input / textarea / select / option (N) | #1a2238 | #fbfaf6 | 15,12:1 | 4,5:1 | SIM | front-login/src/styles/login.css:184; front-login/src/styles/diario.css:14; front-login/src/styles/projetos.css:91 |
| input / textarea / select / option (AC) | #ffffff | #000000 | 21,00:1 | 4,5:1 | SIM | front-login/src/styles/login.css:184; front-login/src/styles/diario.css:14; front-login/src/styles/projetos.css:91 |
| .btn (padrão) (N) | #1a2238 | #fbfaf6 | 15,12:1 | 4,5:1 | SIM | front-login/src/styles/app.css:176 |
| .btn (padrão) (AC) | #ffffff | #000000 | 21,00:1 | 4,5:1 | SIM | front-login/src/styles/app.css:176 |
| .btn-primary / .submit (N) | #f2f1e9 | #1a2238 | 13,94:1 | 4,5:1 | SIM | front-login/src/styles/app.css:191; front-login/src/styles/login.css:245 |
| .btn-primary / .submit (AC) | #000000 | #ffd400 | 14,67:1 | 4,5:1 | SIM | front-login/src/styles/app.css:191; front-login/src/styles/login.css:245 |
| .error no login (N) | #b3261e | #f2f1e9 | 5,77:1 | 4,5:1 | SIM | front-login/src/styles/login.css:228; front-login/src/styles/tema.css:182 |
| .error no login (AC) | #ff8a80 | #000000 | 9,20:1 | 4,5:1 | SIM | front-login/src/styles/login.css:228; front-login/src/styles/tema.css:182 |
| .error / .state-error no cartão (N) | #b3261e | #fbfaf6 | 6,26:1 | 4,5:1 | SIM | front-login/src/styles/login.css:228; front-login/src/styles/app.css:372 |
| .error / .state-error no cartão (AC) | #ff8a80 | #000000 | 9,20:1 | 4,5:1 | SIM | front-login/src/styles/login.css:228; front-login/src/styles/app.css:372 |
| .server-error (N) | #b3261e | #fdecea | 5,72:1 | 4,5:1 | SIM | front-login/src/styles/login.css:235 |
| .server-error (AC) | #ff8a80 | #000000 | 9,20:1 | 4,5:1 | SIM | front-login/src/styles/login.css:235 |
| .nav-link inativo (N) | #e4e1d3 | #1a2238 | 12,04:1 | 4,5:1 | SIM | front-login/src/styles/tema.css:131; front-login/src/styles/tema.css:136 |
| .nav-link inativo (AC) | #ffffff | #000000 | 21,00:1 | 4,5:1 | SIM | front-login/src/styles/tema.css:131; front-login/src/styles/tema.css:136 |
| .nav-link:hover (N) | #e4e1d3 | rgba(242,241,233,0.1) | NÃO CALCULÁVEL | 4,5:1 | NÃO CALCULÁVEL | front-login/src/styles/tema.css:140 |
| .nav-link:hover (AC) | #ffffff | #333333 | 12,63:1 | 4,5:1 | SIM | front-login/src/styles/tema.css:140 |
| .nav-link.active (N) | #1a2238 | linear-gradient(135deg, #c1a678, #eee3c7) | NÃO CALCULÁVEL | 4,5:1 | NÃO CALCULÁVEL | front-login/src/styles/tema.css:144 |
| .nav-link.active (AC) | #000000 | #ffd400 | 14,67:1 | 4,5:1 | SIM | front-login/src/styles/tema.css:144 |
| .user-name (N) | #f2f1e9 | #1a2238 | 13,94:1 | 4,5:1 | SIM | front-login/src/styles/tema.css:153 |
| .user-name (AC) | #ffffff | #000000 | 21,00:1 | 4,5:1 | SIM | front-login/src/styles/tema.css:153 |
| .user-role (N) | #c9c5b4 | #1a2238 | 9,12:1 | 4,5:1 | SIM | front-login/src/styles/tema.css:157 |
| .user-role (AC) | #ffffff | #000000 | 21,00:1 | 4,5:1 | SIM | front-login/src/styles/tema.css:157 |
| .avatar (N) | #1a2238 | linear-gradient(135deg, #c1a678, #eee3c7) | NÃO CALCULÁVEL | 4,5:1 | NÃO CALCULÁVEL | front-login/src/styles/tema.css:161 |
| .avatar (AC) | #000000 | #ffd400 | 14,67:1 | 4,5:1 | SIM | front-login/src/styles/tema.css:161 |
| .logout (N) | #f2f1e9 | transparent | NÃO CALCULÁVEL | 4,5:1 | NÃO CALCULÁVEL | front-login/src/styles/app.css:134; front-login/src/styles/tema.css:166 |
| .logout (AC) | #ffffff | transparent | NÃO CALCULÁVEL | 4,5:1 | NÃO CALCULÁVEL | front-login/src/styles/app.css:134; front-login/src/styles/tema.css:166 |
| .contrast-switch (N) | #f2f1e9 | transparent | NÃO CALCULÁVEL | 4,5:1 | NÃO CALCULÁVEL | front-login/src/styles/login.css:59; front-login/src/styles/tema.css:171 |
| .contrast-switch (AC) | #ffffff | #000000 | 21,00:1 | 4,5:1 | SIM | front-login/src/styles/login.css:59; front-login/src/styles/tema.css:171 |
| .switch-knob / .switch-track (estado alcançável) (N) | #ffffff | #d4d4d4 | 1,48:1 | 3:1 | NÃO — UX05 | front-login/src/styles/login.css:78; front-login/src/styles/login.css:87 |
| .switch-knob / .switch-track (estado alcançável) (AC) | #000000 | #ffd400 | 14,67:1 | 3:1 | SIM | front-login/src/styles/login.css:78; front-login/src/styles/login.css:87 |
| .tab não selecionada (N) | #4b5368 | transparent | NÃO CALCULÁVEL | 4,5:1 | NÃO CALCULÁVEL | front-login/src/styles/login.css:142 |
| .tab não selecionada (AC) | #ffffff | transparent | NÃO CALCULÁVEL | 4,5:1 | NÃO CALCULÁVEL | front-login/src/styles/login.css:142 |
| .tab selecionada (N) | #1a2238 | linear-gradient(135deg, #c1a678, #eee3c7) | NÃO CALCULÁVEL | 4,5:1 | NÃO CALCULÁVEL | front-login/src/styles/tema.css:188 |
| .tab selecionada (AC) | #000000 | #ffd400 | 14,67:1 | 4,5:1 | SIM | front-login/src/styles/tema.css:188 |
| .show-password (N) | #1a2238 | transparent | NÃO CALCULÁVEL | 4,5:1 | NÃO CALCULÁVEL | front-login/src/styles/login.css:213 |
| .show-password (AC) | #ffffff | transparent | NÃO CALCULÁVEL | 4,5:1 | NÃO CALCULÁVEL | front-login/src/styles/login.css:213 |
| .stat-title / .stat-detail / .bar-label / small de atividade (N) | #4b5368 | #fbfaf6 | 7,35:1 | 4,5:1 | SIM | front-login/src/styles/app.css:225; front-login/src/styles/app.css:244; front-login/src/styles/app.css:323; front-login/src/styles/app.css:356 |
| .stat-title / .stat-detail / .bar-label / small de atividade (AC) | #ffffff | #000000 | 21,00:1 | 4,5:1 | SIM | front-login/src/styles/app.css:225; front-login/src/styles/app.css:244; front-login/src/styles/app.css:323; front-login/src/styles/app.css:356 |
| .tabela th (N) | #1a2238 | #efebdd | 13,23:1 | 4,5:1 | SIM | front-login/src/styles/tema.css:115 |
| .tabela th (AC) | #ffffff | #000000 | 21,00:1 | 4,5:1 | SIM | front-login/src/styles/tema.css:115 |
| .cell-sub em td / mês / rótulo RDO / imagem indisponível (N) | #4b5368 | #fbfaf6 | 7,35:1 | 4,5:1 | SIM | front-login/src/styles/projetos.css:156; front-login/src/styles/diario.css:86; front-login/src/styles/diario.css:141; front-login/src/styles/diario.css:325 |
| .cell-sub em td / mês / rótulo RDO / imagem indisponível (AC) | #ffffff | #000000 | 21,00:1 | 4,5:1 | SIM | front-login/src/styles/projetos.css:156; front-login/src/styles/diario.css:86; front-login/src/styles/diario.css:141; front-login/src/styles/diario.css:325 |
| .badge-planejamento / .badge-orc-rascunho (N) | #1a2238 | #e8e5d8 | 12,51:1 | 4,5:1 | SIM | front-login/src/styles/projetos.css:173; front-login/src/styles/orcamentos.css:16 |
| .badge-planejamento / .badge-orc-rascunho (AC) | #ffffff | #333333 | 12,63:1 | 4,5:1 | SIM | front-login/src/styles/projetos.css:173; front-login/src/styles/orcamentos.css:16 |
| .badge-em_andamento / clima (sobre cartão) (N) | #1a2238 | #fbfaf6 | 15,12:1 | 4,5:1 | SIM | front-login/src/styles/projetos.css:178; front-login/src/styles/diario.css:118 |
| .badge-em_andamento / clima (sobre cartão) (AC) | #ffffff | #000000 | 21,00:1 | 4,5:1 | SIM | front-login/src/styles/projetos.css:178; front-login/src/styles/diario.css:118 |
| .badge-cancelado (sobre cartão) (N) | #4b5368 | #fbfaf6 | 7,35:1 | 4,5:1 | SIM | front-login/src/styles/projetos.css:189 |
| .badge-cancelado (sobre cartão) (AC) | #ffffff | #000000 | 21,00:1 | 4,5:1 | SIM | front-login/src/styles/projetos.css:189 |
| .badge-concluido / .chip[aria-pressed=true] (N) | #f2f1e9 | #1a2238 | 13,94:1 | 4,5:1 | SIM | front-login/src/styles/projetos.css:183; front-login/src/styles/projetos.css:69 |
| .badge-concluido / .chip[aria-pressed=true] (AC) | #000000 | #ffd400 | 14,67:1 | 4,5:1 | SIM | front-login/src/styles/projetos.css:183; front-login/src/styles/projetos.css:69 |
| .chip (padrão) / .foto-remove (N) | #1a2238 | #fbfaf6 | 15,12:1 | 4,5:1 | SIM | front-login/src/styles/projetos.css:56; front-login/src/styles/diario.css:286 |
| .chip (padrão) / .foto-remove (AC) | #ffffff | #000000 | 21,00:1 | 4,5:1 | SIM | front-login/src/styles/projetos.css:56; front-login/src/styles/diario.css:286 |
| .icon-btn (N) | #1a2238 | transparent | NÃO CALCULÁVEL | 4,5:1 | NÃO CALCULÁVEL | front-login/src/styles/projetos.css:218 |
| .icon-btn (AC) | #ffffff | transparent | NÃO CALCULÁVEL | 4,5:1 | NÃO CALCULÁVEL | front-login/src/styles/projetos.css:218 |
| .icon-btn:hover (N) | #1a2238 | #e8e5d8 | 12,51:1 | 4,5:1 | SIM | front-login/src/styles/projetos.css:229 |
| .icon-btn:hover (AC) | #ffffff | #333333 | 12,63:1 | 4,5:1 | SIM | front-login/src/styles/projetos.css:229 |
| .thumb-more (N) | #1a2238 | #e8e5d8 | 12,51:1 | 4,5:1 | SIM | front-login/src/styles/diario.css:162; front-login/src/styles/diario.css:171 |
| .thumb-more (AC) | #ffffff | #333333 | 12,63:1 | 4,5:1 | SIM | front-login/src/styles/diario.css:162; front-login/src/styles/diario.css:171 |
| .stepper button / .passo-num inativo (mock) (N) | #4b5368 | transparent | NÃO CALCULÁVEL | 4,5:1 | NÃO CALCULÁVEL | front-login/src/styles/orcamentos.css:44; front-login/src/styles/orcamentos.css:73 |
| .stepper button / .passo-num inativo (mock) (AC) | #ffffff | transparent | NÃO CALCULÁVEL | 4,5:1 | NÃO CALCULÁVEL | front-login/src/styles/orcamentos.css:44; front-login/src/styles/orcamentos.css:73 |
| .stepper .feito button (mock) (N) | #1a2238 | transparent | NÃO CALCULÁVEL | 4,5:1 | NÃO CALCULÁVEL | front-login/src/styles/orcamentos.css:60 |
| .stepper .feito button (mock) (AC) | #ffffff | transparent | NÃO CALCULÁVEL | 4,5:1 | NÃO CALCULÁVEL | front-login/src/styles/orcamentos.css:60 |
| .stepper .feito button:hover (mock) (N) | #1a2238 | #e8e5d8 | 12,51:1 | 4,5:1 | SIM | front-login/src/styles/orcamentos.css:65 |
| .stepper .feito button:hover (mock) (AC) | #ffffff | #333333 | 12,63:1 | 4,5:1 | SIM | front-login/src/styles/orcamentos.css:65 |
| .stepper .passo-num ativo (mock) (N) | #1a2238 | linear-gradient(135deg, #c1a678, #eee3c7) | NÃO CALCULÁVEL | 4,5:1 | NÃO CALCULÁVEL | front-login/src/styles/tema.css:124 |
| .stepper .passo-num ativo (mock) (AC) | #000000 | #ffd400 | 14,67:1 | 4,5:1 | SIM | front-login/src/styles/tema.css:124 |
| .sinapi-vazio / .totais dt / .previa-topo p / .previa-dados dt (mock) (N) | #4b5368 | #fbfaf6 | 7,35:1 | 4,5:1 | SIM | front-login/src/styles/orcamentos.css:128; front-login/src/styles/orcamentos.css:174; front-login/src/styles/orcamentos.css:215; front-login/src/styles/orcamentos.css:232 |
| .sinapi-vazio / .totais dt / .previa-topo p / .previa-dados dt (mock) (AC) | #ffffff | #000000 | 21,00:1 | 4,5:1 | SIM | front-login/src/styles/orcamentos.css:128; front-login/src/styles/orcamentos.css:174; front-login/src/styles/orcamentos.css:215; front-login/src/styles/orcamentos.css:232 |
| .badge-orc-enviado (mock) (N) | #1a2238 | transparent | NÃO CALCULÁVEL | 4,5:1 | NÃO CALCULÁVEL | front-login/src/styles/orcamentos.css:22 |
| .badge-orc-enviado (mock) (AC) | #ffffff | transparent | NÃO CALCULÁVEL | 4,5:1 | NÃO CALCULÁVEL | front-login/src/styles/orcamentos.css:22 |
| input::placeholder / textarea::placeholder (opacidade 0,8) (N) | #4b5368 × opacity(0.8) | #fbfaf6 | NÃO CALCULÁVEL | 4,5:1 | NÃO CALCULÁVEL | front-login/src/styles/login.css:195; front-login/src/styles/diario.css:28 |
| input::placeholder / textarea::placeholder (opacidade 0,8) (AC) | #ffffff × opacity(0.8) | #000000 | NÃO CALCULÁVEL | 4,5:1 | NÃO CALCULÁVEL | front-login/src/styles/login.css:195; front-login/src/styles/diario.css:28 |
| contorno de input / select / textarea / botão (N) | #6c7286 | #fbfaf6 | 4,58:1 | 3:1 | SIM | front-login/src/styles/login.css:191; front-login/src/styles/projetos.css:99; front-login/src/styles/diario.css:23 |
| contorno de input / select / textarea / botão (AC) | #ffffff | #000000 | 21,00:1 | 3:1 | SIM | front-login/src/styles/login.css:191; front-login/src/styles/projetos.css:99; front-login/src/styles/diario.css:23 |
| contorno de input inválido (N) | #b3261e | #fbfaf6 | 6,26:1 | 3:1 | SIM | front-login/src/styles/login.css:200 |
| contorno de input inválido (AC) | #ff8a80 | #000000 | 9,20:1 | 3:1 | SIM | front-login/src/styles/login.css:200 |
| :focus-visible sobre cartão (N) | #9b7842 | #fbfaf6 | 3,90:1 | 3:1 | SIM | front-login/src/styles/login.css:262; front-login/src/styles/diario.css:38 |
| :focus-visible sobre cartão (AC) | #00e5ff | #000000 | 13,65:1 | 3:1 | SIM | front-login/src/styles/login.css:262; front-login/src/styles/diario.css:38 |
| :focus-visible sobre login (N) | #9b7842 | #f2f1e9 | 3,59:1 | 3:1 | SIM | front-login/src/styles/login.css:262; front-login/src/styles/tema.css:182 |
| :focus-visible sobre login (AC) | #00e5ff | #000000 | 13,65:1 | 3:1 | SIM | front-login/src/styles/login.css:262; front-login/src/styles/tema.css:182 |
| :focus-visible na lateral (N) | #9b7842 | #1a2238 | 3,88:1 | 3:1 | SIM | front-login/src/styles/login.css:262; front-login/src/styles/tema.css:131 |
| :focus-visible na lateral (AC) | #00e5ff | #000000 | 13,65:1 | 3:1 | SIM | front-login/src/styles/login.css:262; front-login/src/styles/tema.css:131 |
| .meter > span / .bar-fill sobre trilha (N) | #1a2238 | #e8e5d8 | 12,51:1 | 3:1 | SIM | front-login/src/styles/app.css:249; front-login/src/styles/app.css:257; front-login/src/styles/app.css:300; front-login/src/styles/app.css:309 |
| .meter > span / .bar-fill sobre trilha (AC) | #ffd400 | #333333 | 8,83:1 | 3:1 | SIM | front-login/src/styles/app.css:249; front-login/src/styles/app.css:257; front-login/src/styles/app.css:300; front-login/src/styles/app.css:309 |


### 5.3 Acessibilidade por critério

| Critério / aspecto | Situação estática | Evidência e limites |
|---|---|---|
| 1.1.1 — alternativas | PARCIAL | Logos têm alt, ícones decorativos são ocultos e falha de foto tem alternativa: front-login/src/components/Layout.jsx:37; front-login/src/components/icons.jsx:14; front-login/src/pages/Diario.jsx:68. Fotos usam número/nome do arquivo: front-login/src/pages/Diario.jsx:141; front-login/src/pages/Diario.jsx:619. Adequação do texto ao conteúdo da imagem é NÃO VERIFICÁVEL sem navegador. |
| 1.3.1 — rótulos, landmarks e títulos | PARCIAL | htmlFor/id e labels envolventes estão presentes: front-login/src/pages/Login.jsx:28; front-login/src/pages/Projetos.jsx:558; front-login/src/pages/Diario.jsx:634. Há nav/main e títulos de página, seção e detalhe: front-login/src/components/Layout.jsx:40; front-login/src/components/Layout.jsx:73; front-login/src/pages/Diario.jsx:108; front-login/src/pages/Diario.jsx:128. A página usa h1, cartões usam h2 e subseções usam h3: front-login/src/pages/Diario.jsx:735; front-login/src/pages/Diario.jsx:108; front-login/src/pages/Diario.jsx:80. Associação de erros é UX04; árvore final e relações das tabelas precisam de leitor. |
| 1.4.1 — informação além de cor | ATENDE no escopo inspecionado | Selos mostram texto e inválidos têm mensagens: front-login/src/pages/Projetos.jsx:668; front-login/src/pages/Login.jsx:31; front-login/src/pages/Orcamentos.jsx:998. Gráficos também têm rótulos: front-login/src/pages/Dashboard.jsx:63. Diferenciação visual sob daltonismo é pendente. |
| 1.4.3 — contraste textual, complementação | PARCIAL | Textos opacos enumerados atingem seus mínimos; há 22 pares não calculados, inclusive textos sobre gradiente/transparência: front-login/src/styles/tema.css:144; front-login/src/styles/login.css:195. Não equivale a conformidade da página. |
| 1.4.11 — contraste não textual, complementação | PARCIAL | UX05 registra o par de 1,48:1 e a limitação da sombra: front-login/src/styles/login.css:82; front-login/src/styles/login.css:93; front-login/src/styles/login.css:95. Contornos e foco enumerados atendem ao cálculo, mas visibilidade final exige navegador. |
| 1.4.4 — ampliar texto | NÃO VERIFICÁVEL sem navegador | Predominam rem nas fontes, mas há caixas/dimensões fixas: front-login/src/styles/login.css:188; front-login/src/styles/diario.css:79; front-login/src/styles/projetos.css:221. Verificar 200% sem perda de conteúdo. |
| 1.4.10 — refluxo | NÃO VERIFICÁVEL sem navegador | Há media queries e rolagem local de tabela: front-login/src/styles/app.css:410; front-login/src/styles/projetos.css:121. Tabela larga pode ter exceção bidimensional; não justifica rolagem da página inteira. Testar também equivalente a 320 CSS px. |
| 2.1.1 — teclado | PARCIAL | Não há div/span clicável inventariado; botões e selects são nativos: front-login/src/pages/Projetos.jsx:528; front-login/src/pages/Diario.jsx:742. Enter do cliente é cancelado (UX07): front-login/src/pages/Projetos.jsx:298. Acesso por teclado ao seletor de arquivos e a todos os controles é pendente. |
| 2.1.2 — sem bloqueio de teclado | NÃO VERIFICÁVEL sem navegador | Dialog nativo e cancelamento impedido somente enquanto salva: front-login/src/pages/Diario.jsx:353; front-login/src/pages/Diario.jsx:492. UX03 é risco de espera sem saída, não comprovação de armadilha de Tab. |
| 2.4.2 — título | PARCIAL | Existe título do sistema, porém não há atualização específica de página no App: front-login/index.html:13; front-login/src/App.jsx:24. Adequação da identificação ao navegar precisa de conferência. |
| 3.1.1 — idioma, pedido junto ao título | ATENDE no HTML | `lang="pt-BR"`: front-login/index.html:2. Pronúncia e leitura dos termos técnicos dependem de leitor. |
| 2.4.3 — ordem de foco | NÃO VERIFICÁVEL sem navegador | Ordem deriva do DOM, sem autofocus explícito; diálogos abrem nativamente: front-login/src/pages/Projetos.jsx:108; front-login/src/pages/Diario.jsx:351. Foco no primeiro erro e devolução ao acionador não estão explicitamente coordenados. |
| 2.4.7 — foco visível | PARCIAL | Outline de 3 px para inputs e botões, textarea e file-label: front-login/src/styles/login.css:262; front-login/src/styles/diario.css:38; front-login/src/styles/diario.css:306. Nenhum outline:none/0 foi encontrado nos 7 CSS; select depende também do estilo nativo. Ocultação por rolagem/recorte e foco real não foram testados. |
| 2.5.5 — alvo 44 px, AAA | PARCIAL, referência adicional | Botão comum declara 44 e submit 54; ícone 40 e remover foto 30 (UX06): front-login/src/styles/app.css:180; front-login/src/styles/login.css:247; front-login/src/styles/projetos.css:221; front-login/src/styles/diario.css:292. Há exceções normativas e medidas computadas pendentes; não reprovar AA por este critério. |
| 3.3.1 — identificar erros | PARCIAL | Texto, role alert e aria-invalid existem; associação varia (UX04): front-login/src/pages/Login.jsx:31; front-login/src/pages/Diario.jsx:245; front-login/src/pages/Orcamentos.jsx:827. Anúncio efetivo pendente. |
| 3.3.2 — rótulos e instruções | PARCIAL | Há rótulos visíveis e limites de foto, mas obrigatoriedade não é padronizada (UX16): front-login/src/pages/Login.jsx:28; front-login/src/pages/Diario.jsx:648; front-login/src/pages/Orcamentos.jsx:745. Placeholder não substitui o rótulo nos formulários examinados. |
| 3.3.3 — sugerir correção | PARCIAL | Limites e recuperação são explícitos: front-login/src/pages/Projetos.jsx:154; front-login/src/pages/Diario.jsx:439; front-login/src/pages/Orcamentos.jsx:835. Erro de rede supõe a internet (UX12): front-login/src/services/api.js:42. |
| 4.1.2 — nome, função e valor | PARCIAL | Switch e botões com ícone têm nome/estado: front-login/src/components/ContrastSwitch.jsx:10; front-login/src/pages/Diario.jsx:623. UX13 trata abas sem painel; diálogos nativos têm aria-labelledby: front-login/src/pages/Projetos.jsx:216; front-login/src/pages/Orcamentos.jsx:774. Esc, contenção e retorno de foco são NÃO VERIFICÁVEIS sem navegador/leitor. |
| 4.1.3 — mensagens de status | PARCIAL | Envio usa status polite, cópia usa status e erros usam alert: front-login/src/pages/Diario.jsx:659; front-login/src/pages/Orcamentos.jsx:806; front-login/src/pages/Login.jsx:211. Sucesso de gravação não tem padrão (UX17); anúncio real e excesso de anúncios exigem leitor. |
| prefers-reduced-motion | PARCIAL | Skeleton deixa de animar: front-login/src/styles/app.css:397. Transições do switch continuam declaradas: front-login/src/styles/login.css:84; front-login/src/styles/login.css:96. Isso, isoladamente, não demonstra descumprimento AA. |
| prefers-color-scheme / modo escuro | PARCIAL quanto à preferência | Não há consulta automática nas 9 media queries. `color-scheme: dark` só acompanha alto contraste: front-login/src/styles/projetos.css:3. Não há modo escuro independente nem obrigação AA de seguir o sistema operacional. |

### 5.4 Formulários, erros e dados preservados

A análise encontrou 5 elementos form e 6 formulários conceituais principais, pois login/cadastro compartilham form e cliente ocupa o form do projeto. Relatórios é o quinto form físico adicional; o assistente de orçamento de demonstração usa etapas sem form. Nenhum controle inventariado declara `required` ou `aria-required`, nem há `autoFocus` nas telas. Isso não significa ausência de validação: todas as gravações reais têm verificações em JavaScript e `noValidate`. Não há máscara de telefone no cliente nem máscara de moeda no orçamento real; formatos aceitos são tratados por validação/conversão.

| Formulário | Controles, tipos, teclado e preenchimento | Validação, erro e recuperação |
|---|---|---|
| Entrar | E-mail com type/email, inputMode/email, autoComplete/email; credencial mascarada ou visível, autocomplete de acesso existente; rótulos próprios e descrições ligadas; ordem e-mail → credencial → envio; front-login/src/pages/Login.jsx:151; front-login/src/pages/Login.jsx:170 | Ao enviar, não em cada edição; valida mínimo local e formato, preserva valores em catch; Enter usa submit nativo. Foco inicial/primeiro erro não é programado; front-login/src/pages/Login.jsx:60; front-login/src/pages/Login.jsx:75; front-login/src/pages/Login.jsx:216. UX01/UX13/UX16. |
| Criar conta | Nome text/autocomplete name, e-mail, credencial com autocomplete de novo cadastro e confirmação; sem máximos equivalentes aos do contrato. Ordem igual à apresentação, sem foco explícito; front-login/src/pages/Login.jsx:136; front-login/src/pages/Login.jsx:190 | Verifica nome mínimo 3, formato, mínimo 8 e confirmação; valores sobrevivem a falha e troca de modo, erros são limpos na troca. Contrato aceita nome de 2 e impõe máximos; front-login/src/pages/Login.jsx:11; front-login/src/pages/Login.jsx:53; docs/contrato-api.md:33. UX08. |
| Projeto | Título text; cliente select; responsável preenchido e desabilitado; localização text; situação e prioridade selects; início date. Sem inputMode/autocomplete específicos nos textos. Rótulos explícitos; placeholder é exemplo, não nome; front-login/src/pages/Projetos.jsx:240; front-login/src/pages/Projetos.jsx:283; front-login/src/pages/Projetos.jsx:390 | Ao enviar exige título mínimo 3 e cliente na criação; responsável não é digitado. Consulta de clientes tem erro/repetição. Catch preserva valores; Enter submete o form fora da área cliente. Erro de título sem describedby; front-login/src/pages/Projetos.jsx:182; front-login/src/pages/Projetos.jsx:205; front-login/src/pages/Projetos.jsx:263. UX03/UX04/UX10/UX16. |
| Cliente, dentro do projeto | Nome text, e-mail type/email e telefone type/tel, sem máscara, inputMode ou autocomplete explícitos. Campos têm label e describedby de erro; ordem nome → e-mail → telefone; front-login/src/pages/Projetos.jsx:303; front-login/src/pages/Projetos.jsx:313; front-login/src/pages/Projetos.jsx:324 | Botão próprio valida nome 2–100, e-mail até 254 e telefone 10–13 dígitos; conflito de e-mail tem mensagem humana. Enter é cancelado. Sucesso seleciona o cliente e fecha só a área interna; falha preserva dados; front-login/src/pages/Projetos.jsx:153; front-login/src/pages/Projetos.jsx:171; front-login/src/pages/Projetos.jsx:298. UX07. |
| Diário | Projeto select; atividade text/max200; data date/máximo hoje; clima select; relato e observações textarea; linhas text/max60 e number/min1/max1000/step1/inputMode numeric. Sem autocomplete explícito; datalists sugerem funções e equipamentos; front-login/src/pages/Diario.jsx:263; front-login/src/pages/Diario.jsx:282; front-login/src/pages/Diario.jsx:508 | Validação principal no submit; fotos na seleção e no submit. Projeto, data e relato são exigidos; data e clima já começam preenchidos. Relato 3–5000, observações até 2000, até 30 linhas por grupo. Erros preservam dados/fotos; Enter em textarea insere linha, submit tem botão. Foco automático e associação de erros incompletos; front-login/src/pages/Diario.jsx:335; front-login/src/pages/Diario.jsx:423; front-login/src/pages/Diario.jsx:476. UX02/UX03/UX04/UX10. |
| Orçamento real | Projeto select → nome text/max150 → descrição opcional textarea/max2000 → valor text/inputMode decimal. Placeholder 12.500,50 é exemplo com rótulo Valor (R$); não há máscara; front-login/src/pages/Orcamentos.jsx:820; front-login/src/pages/Orcamentos.jsx:840; front-login/src/pages/Orcamentos.jsx:846 | Projeto, nome e valor são exigidos. Nome 3–150, descrição até 2000 e conversão monetária positiva com até 2 casas; catch mantém valores. Enter submete, exceto textarea. Consulta auxiliar diferencia erro/espera e oferece repetição; front-login/src/pages/Orcamentos.jsx:740; front-login/src/pages/Orcamentos.jsx:764; front-login/src/services/orcamentoMapeamento.js:1. UX03/UX04/UX10/UX16. |
| Orçamento demonstração, escopo separado | Etapas Dados/Itens/Prévia/Enviar, selects, busca SINAPI, quantidades, BDI e contato; máscara telefônica própria somente aqui; front-login/src/pages/Orcamentos.jsx:19; front-login/src/pages/Orcamentos.jsx:40; front-login/src/pages/Orcamentos.jsx:379 | Validação por etapa; não é form e não se deve prometer Enter de envio como no fluxo real; dados e operações simulados não demonstram persistência de rede real; front-login/src/pages/Orcamentos.jsx:276; front-login/src/pages/Orcamentos.jsx:365; front-login/src/services/orcamentosService.js:179. |
| Relatórios, escopo adicional | Tipo, projeto e duas datas date, rótulos explícitos, sem autocomplete/required; datas vazias têm instrução; front-login/src/pages/Relatorios.jsx:123; front-login/src/pages/Relatorios.jsx:144; front-login/src/pages/Relatorios.jsx:170 | Verifica ordem do período, usa form/submit e status; erro de data não é ligado por describedby e consulta de projetos é silenciada. Recurso real sem suporte contratual; front-login/src/pages/Relatorios.jsx:68; front-login/src/pages/Relatorios.jsx:155; front-login/src/pages/Relatorios.jsx:57. UX09. |

**Fotos no diário:** `accept` admite JPG/JPEG/PNG, há `multiple` e não há `capture` (front-login/src/pages/Diario.jsx:637). A câmera disponível no seletor dependerá do navegador/dispositivo; não há captura direta implementada como controle separado. O contador exibe o limite de **10** e a instrução exibe **10 MB por foto**, antes do envio (front-login/src/pages/Diario.jsx:612; front-login/src/pages/Diario.jsx:648; front-login/src/services/diarioService.js:17). Há prévia, remoção individual com nome e validação de extensão/tamanho (front-login/src/pages/Diario.jsx:619; front-login/src/pages/Diario.jsx:623; front-login/src/services/diarioService.js:34). Compressão no serviço existe somente na demonstração; no real, arquivos são enviados sequencialmente, com cache dos já enviados durante a permanência do modal (front-login/src/services/diarioService.js:177; front-login/src/services/diarioService.js:204). Não foi implementada fila offline ou preservação do rascunho ao fechar/recarregar.

### 5.5 Responsividade e uso em campo

**9 blocos @media, 7 condições distintas, 5 breakpoints de largura:** 480, 560, 700, 800 e 900 px; mais impressão e movimento reduzido.

| Arquivo:linha | Condição | Alteração declarada |
|---|---|---|
| front-login/src/styles/app.css:397 | `(prefers-reduced-motion: reduce)` | Desativa animação do skeleton; não remove as transições do interruptor. |
| front-login/src/styles/app.css:404 | `(max-width: 900px)` | Painéis do dashboard passam para uma coluna. |
| front-login/src/styles/app.css:410 | `(max-width: 800px)` | Layout em coluna, menu com rolagem horizontal, rodapé com quebra, ajustes de área principal e gráfico. |
| front-login/src/styles/app.css:453 | `print` | Oculta menu e ações na impressão e remove recuos do conteúdo. |
| front-login/src/styles/diario.css:311 | `(max-width: 700px)` | Conteúdo do registro em uma coluna, linhas de quantidade mais compactas e filtro largo adaptado. |
| front-login/src/styles/login.css:268 | `(max-width: 480px)` | Controle de contraste entra no fluxo; login vira coluna alinhada ao início. |
| front-login/src/styles/orcamentos.css:284 | `(max-width: 700px)` | Totais ocupam a largura, etapas ficam compactas e nomes das etapas inativas são ocultados; afeta sobretudo demonstração. |
| front-login/src/styles/projetos.css:327 | `(max-width: 560px)` | Formulário em uma coluna; pesquisa e ações ocupam a largura. |
| front-login/src/styles/tema.css:198 | `(max-width: 800px)` | Grade com minmax(0,1fr) e marca com largura máxima menor. |


Há `meta viewport` (front-login/index.html:5), imagens de marca limitadas à largura disponível (front-login/src/styles/tema.css:70; front-login/src/styles/tema.css:77) e fotos de detalhe adaptadas ao contêiner (front-login/src/styles/diario.css:222). A grade de indicadores parte de colunas mínimas de 210 px e o gráfico quebra rótulos longos (front-login/src/styles/app.css:207; front-login/src/styles/app.css:322). A tabela mantém mínimo de 760 px dentro de overflow horizontal próprio (front-login/src/styles/projetos.css:121; front-login/src/styles/projetos.css:127). O menu passa a uma faixa horizontal rolável em 800 px (front-login/src/styles/app.css:425). Diálogos têm largura limitada ao viewport menos 32 px, altura máxima e rolagem interna (front-login/src/styles/projetos.css:273); o rodapé de modal usa flex sem wrap (front-login/src/styles/projetos.css:319), o que merece teste com textos ampliados.

Login, layout/painel, projetos, diário e orçamento têm tratamento adaptativo explícito, próprio ou compartilhado. Relatórios herda layout, grid e tabela, mas seu CSS não tem media query específica (front-login/src/styles/relatorios.css:12); EmBreve só herda o layout e não é uma tela navegável atual. **Nenhuma largura mínima suportada é declarada ou certificada.** Larguras de 375 e 768 px, 320 CSS px para refluxo e zoom 200% são NÃO VERIFICÁVEIS sem navegador. Não há base para afirmar que funciona no celular ou para afirmar quebra certa em uma largura específica.

| Contexto de campo | Apoio no código | Limite / teste necessário |
|---|---|---|
| Sol forte | Alto contraste manual, persistente e disponível no login/layout; front-login/src/hooks/useHighContrast.js:16 | Cores calculadas não demonstram leitura sob sol; imagens e gradientes precisam de inspeção. UX05. |
| Uma mão / mãos ocupadas | Botão comum 44 px e submit 54 px; front-login/src/styles/app.css:180; front-login/src/styles/login.css:247 | Remoção de foto e ícones são menores; alcance do polegar e posição percebida dependem de dispositivo. UX06. |
| Conexão ruim | Mensagens humanas, dados em estado React e reaproveitamento de uploads no mesmo modal; front-login/src/services/api.js:42; front-login/src/services/diarioService.js:205 | Sem fila offline, sem prazo HTTP explícito e sem persistência de rascunho entre recargas. Repetir a gravação após resposta perdida exige conferir a lista; não há garantia de evitar duplicação no POST final. UX02/UX03/UX10/UX12. |
| Registro rápido | Data/clima padrão, sugestões de linhas, seleção múltipla de fotos; front-login/src/pages/Diario.jsx:335; front-login/src/pages/Diario.jsx:263; front-login/src/pages/Diario.jsx:642 | Tempo, esforço com luvas, carga cognitiva e rapidez reais não foram medidos. Câmera direta não é configurada por capture. |

### 5.6 Alto contraste, cores fixas e preferência de tema

O Login declara seu controle e o Layout usa ContrastSwitch para todas as rotas autenticadas, inclusive Relatórios se aberto diretamente (front-login/src/pages/Login.jsx:88; front-login/src/components/Layout.jsx:54). A escolha usa `se_high_contrast` no armazenamento local, valores 1/0, e aplica `document.documentElement.dataset.contrast` como high/normal; falha de armazenamento é capturada (front-login/src/hooks/useHighContrast.js:3; front-login/src/hooks/useHighContrast.js:9; front-login/src/hooks/useHighContrast.js:16; front-login/src/hooks/useHighContrast.js:18). Persistência efetiva e eventual mudança visual antes do efeito são NÃO VERIFICÁVEIS sem navegador. Não há tema escuro independente: color-scheme dark acompanha AC (front-login/src/styles/projetos.css:3).

| Ocorrências fixas fora de variáveis | Evidência | Interpretação da cascata |
|---|---|---|
| Branco do indicador e sombras rgba | front-login/src/styles/login.css:93; front-login/src/styles/login.css:95; front-login/src/styles/login.css:115; front-login/src/styles/login.css:157 | Indicador é sobrescrito por primary-text quando ligado. UX05 refere-se ao estado normal desligado; sombras não foram calculadas como texto. |
| Backdrop translúcido | front-login/src/styles/projetos.css:285 | Fundo de modal deliberadamente translúcido; composição não calculável. Não demonstra texto ilegível por si só. |
| Gradiente sob h1 | front-login/src/styles/tema.css:103 | Linha decorativa fixa, inclusive em AC; não é texto nem informação única de estado. Conferir visibilidade, sem declarar quebra do tema. |
| Sombra normal e bordas douradas | front-login/src/styles/tema.css:108; front-login/src/styles/tema.css:111; front-login/src/styles/tema.css:112; front-login/src/styles/tema.css:121; front-login/src/styles/tema.css:127 | Todas protegidas por `:root:not([data-contrast="high"])`; não substituem AC. |
| Cabeçalho da tabela e etapa do assistente | front-login/src/styles/tema.css:116; front-login/src/styles/tema.css:117; front-login/src/styles/tema.css:125 | Regras somente do tema normal; etapa também usa gradiente. |
| Menu azul, links claros, hover, item ativo e separador | front-login/src/styles/tema.css:132; front-login/src/styles/tema.css:137; front-login/src/styles/tema.css:141; front-login/src/styles/tema.css:145; front-login/src/styles/tema.css:150 | Regras somente do tema normal; hover tem transparência. |
| Nome, função, avatar e saída no menu | front-login/src/styles/tema.css:154; front-login/src/styles/tema.css:158; front-login/src/styles/tema.css:162; front-login/src/styles/tema.css:167; front-login/src/styles/tema.css:168 | Protegidos contra AC; avatar normal é gradiente. |
| Controle de tema, tela e cartão de login, aba selecionada | front-login/src/styles/tema.css:172; front-login/src/styles/tema.css:174; front-login/src/styles/tema.css:179; front-login/src/styles/tema.css:183; front-login/src/styles/tema.css:185; front-login/src/styles/tema.css:189 | Protegidos contra AC; não são defeitos de alto contraste apenas por conterem hex. |
| Documento de impressão da demonstração | front-login/src/pages/Orcamentos.jsx:139; front-login/src/pages/Orcamentos.jsx:140; front-login/src/pages/Orcamentos.jsx:143 | CSS embutido de outra janela usa cores próprias; não herda o seletor high. Sua leitura/impressão e fundo efetivo não foram verificados. |

As declarações literais fora de variáveis são inventariadas, não rotuladas todas como quebra de tema. A inspeção não encontrou texto interativo com regra fixa incondicional que demonstrasse, por si, abandono das cores de AC. A aparência das marcas com filtro de inversão é pendente (front-login/src/styles/tema.css:85).

### 5.7 Microcopy e coerência entre interface e sistema

| Par / mensagem | Evidência | Parecer |
|---|---|---|
| Dashboard / títulos em português | front-login/src/pages/Dashboard.jsx:197; front-login/src/pages/Projetos.jsx:506 | Preferir Painel para o público definido; UX14. |
| Custo Total (MTD) / valor do mês | front-login/src/pages/Dashboard.jsx:251 | Sigla inglesa sem expansão; trocar só rótulo, sem atribuir nova regra ao indicador; UX14. |
| Exportar / window.print | front-login/src/pages/Dashboard.jsx:210; front-login/src/pages/Dashboard.jsx:207 | Ação real é impressão; UX11. |
| Novo Projeto / abrir lista | front-login/src/pages/Dashboard.jsx:219; front-login/src/pages/Dashboard.jsx:216 | O mesmo texto é ação direta no catálogo, mas passa pela lista no painel; front-login/src/pages/Projetos.jsx:528; UX11. |
| Todas as obras em andamento / estados concluído e cancelado | front-login/src/pages/Projetos.jsx:507; front-login/src/services/projetosService.js:12 | Subtítulo não descreve todos os itens possíveis; UX14. |
| Projetos / Diário de Obra | front-login/src/components/Layout.jsx:15; front-login/src/components/Layout.jsx:16 | Vocabulário relacionado ao domínio, não erro automático; validar com usuários se obra e projeto são entendidos como o mesmo contexto. |
| Diário / RDO | front-login/src/pages/Diario.jsx:735; front-login/src/services/diarioMapeamento.js:12 | Nome técnico do serviço difere do rótulo visível, sem alternância visível comprovada. Não inventar inconsistência de interface. |
| Orçamento / Proposta | front-login/src/pages/Orcamentos.jsx:907; front-login/src/pages/Orcamentos.jsx:148 | A tela e a impressão usam Orçamento; não foi encontrado uso visível de Proposta que sustente uma inconsistência. |
| Enviar ao cliente / abrir WhatsApp | front-login/src/pages/Orcamentos.jsx:802; front-login/src/pages/Orcamentos.jsx:800; front-login/src/pages/Orcamentos.jsx:726 | O texto auxiliar esclarece abertura externa; envio final e entrega não são comprovados pelo sistema. Botão pode ser mais preciso como Abrir no WhatsApp. |
| Verifique sua internet / erro de fetch | front-login/src/services/api.js:42; front-login/src/services/api.js:75 | Causa não distinguida; UX12. |
| Carregar Registros Anteriores / expandir slice | front-login/src/pages/Diario.jsx:811; front-login/src/pages/Diario.jsx:724 | Expansão local, não requisição de histórico; UX15. |
| Vazio / orientação para agir | front-login/src/pages/Projetos.jsx:617; front-login/src/pages/Diario.jsx:785; front-login/src/pages/Orcamentos.jsx:948 | Ponto forte: botões levam ao primeiro cadastro. Filtros vazios oferecem limpar/mostrar todos. |

Nos trechos inspecionados, Cliente e os verbos de cadastro são estáveis; não foi identificado erro de acentuação que justifique achado próprio. Isso não substitui revisão editorial em contexto visual.

O orçamento real envia nome, descrição e valor, usando o projeto no caminho; SINAPI, itens, BDI e PDF pertencem à demonstração e não foram contados como capacidade real (front-login/src/services/orcamentosService.js:204; front-login/src/services/orcamentosService.js:210; docs/contrato-api.md:127). O responsável no projeto é mostrado como leitura e não é transferido pelo adaptador; o vínculo é determinado pelo servidor, sem prometer edição (front-login/src/pages/Projetos.jsx:283; front-login/src/services/projetosService.js:46; docs/contrato-api.md:59). Progresso ausente vira traço, sem inventar percentual (front-login/src/services/projetosService.js:41; front-login/src/pages/Projetos.jsx:37). Atividade, clima, relato, observações, equipes, equipamentos e caminhos de fotos do diário são mapeados para o corpo real (front-login/src/services/diarioMapeamento.js:12). Não foi encontrado, nesses formulários reais, campo editável demonstradamente ignorado em silêncio pela API; o problema confirmado de oferta sem suporte é Relatórios (UX09). EmBreve não recebe navegação do menu atual.

O filtro de diário agrupa pelo **nome** do projeto, embora o adaptador tenha projetoId; projetos distintos com o mesmo nome seriam agrupados (inferido, sem afirmar que existam dados assim): front-login/src/pages/Diario.jsx:714; front-login/src/pages/Diario.jsx:720; front-login/src/services/diarioMapeamento.js:42. Validar esse caso antes de propor ajuste local por identificador. Não foi acrescentado como defeito observado nos 17 achados.

### 5.8 Fluxos críticos: contagem estática

Modelo de contagem: partida no login ou no Dashboard já autenticado; cada ativação de botão/link, troca de valor de select e abertura do seletor de arquivo conta **1 ação lógica**. Digitação, foco nos textos, escolha interna do sistema operacional e confirmação final no WhatsApp ficam fora. São mínimos de um caminho sem falha; não são cliques medidos, tempo ou esforço real. Tela significa página, modal ou área interna explicitamente visitada. Campos obrigatórios significam os exigidos pelo código; valores padrão são separados dos que precisam ser informados.

| Fluxo | Ações lógicas / superfícies | Campos obrigatórios | Maior atrito e recuperação, com evidência |
|---|---|---|---|
| Entrar | **1** enviar; **2 superfícies**, login e rota de destino | **2**: e-mail e credencial | Erro mantém dados; sessão expirada não faz o caminho inverso (UX01). front-login/src/pages/Login.jsx:60; front-login/src/App.jsx:17. Recarregamento e rota inicial podem alterar o destino. |
| Criar projeto com cliente existente | **4**: atalho do painel → novo da lista → selecionar cliente → salvar; **3 superfícies**, painel/lista/modal | **2 a informar**: título e cliente; situação, prioridade e data já têm padrão | Atalho passa pela lista; erro do servidor preserva formulário. front-login/src/pages/Dashboard.jsx:216; front-login/src/pages/Projetos.jsx:528; front-login/src/pages/Projetos.jsx:73; front-login/src/pages/Projetos.jsx:205. |
| Criar projeto e cliente | **5**: atalho → novo → opção + Novo cliente → salvar cliente → salvar projeto; **4 superfícies**, incluindo área interna | **4 a informar**: título do projeto, nome/e-mail/telefone do cliente; seleção do cliente é automática | Enter não salva cliente; conflito é recuperável com dados preservados. front-login/src/pages/Projetos.jsx:269; front-login/src/pages/Projetos.jsx:153; front-login/src/pages/Projetos.jsx:167; front-login/src/pages/Projetos.jsx:298. |
| Registrar diário com 2 fotos | **5**: menu diário → novo → selecionar projeto → adicionar fotos uma vez → salvar; **3 superfícies**, painel/diário/modal | **3 campos exigidos**: projeto, data e relato; **2 a informar**, pois data já vem preenchida. Fotos são opcionais na regra, mas 2 fazem parte deste cenário | Seletor pode exigir outra abertura dependendo do dispositivo; projetos sem erro visível e uploads sequenciais geram atrito. Prévias e cache de uploads ajudam; front-login/src/pages/Diario.jsx:433; front-login/src/pages/Diario.jsx:634; front-login/src/services/diarioService.js:204. |
| Criar orçamento e abrir mensagem WhatsApp | **6**: menu → novo → escolher projeto → salvar → abrir orçamento na lista → enviar ao cliente; **5 superfícies**, painel/lista/modal de criação/modal de leitura/aplicativo externo | **3 a informar**: projeto, nome e valor; descrição opcional; telefone vem do cliente | Salvar fecha o modal e exige abrir o item. Consulta de projeto tem repetição; copiar mensagem é alternativa existente. Telefone ausente avisa e abre sem contato. front-login/src/pages/Orcamentos.jsx:745; front-login/src/pages/Orcamentos.jsx:762; front-login/src/pages/Orcamentos.jsx:1001; front-login/src/pages/Orcamentos.jsx:719; front-login/src/pages/Orcamentos.jsx:803. |
| Encontrar diário antigo e abrir detalhe | **3 + k**: menu → filtrar projeto → expandir k lotes → ver detalhes; **3 superfícies**, painel/lista/detalhe | **0 campos de formulário**; filtro é opcional, mas incluído no caminho contado | Cada expansão mostra mais 4 dos dados recebidos; k depende da posição do registro no conjunto filtrado. Não consulta além do lote retornado, limitado pelo contrato. front-login/src/pages/Diario.jsx:28; front-login/src/pages/Diario.jsx:724; front-login/src/pages/Diario.jsx:811; docs/contrato-api.md:81. Se alvo já estiver visível e filtro dispensável, são 2 ações. |

### 5.9 Itens NÃO VERIFICÁVEIS e motivo

- Aparência, alinhamento, densidade visual, corte de texto, contraste composto de transparências/gradientes/sombras, imagens e estados hover reais: dependem de estilos computados e renderização.
- Ordem, visibilidade, contenção/devolução do foco, Esc e seletor de arquivos: dependem de interação do navegador; controles nativos não foram substituídos por suposições.
- Anúncios de rótulos, erros, estados e gráficos; suficiência do texto alternativo: exigem leitor de tela e conteúdo efetivo.
- Zoom, refluxo, larguras 375/768/320, alvos efetivos, câmera e alcance com uma mão: exigem viewport/dispositivo e medição.
- Persistência do tema, rotas diretas ao recarregar, expiração efetiva de sessão, falhas e espera durante gravação: exigem ambiente executado e simulação controlada.
- Download, impressão, abertura externa, bloqueio de janela, cópia e entrega de mensagem: dependem de permissões do navegador, serviço externo ou dispositivo. O retorno nulo de window.open com noopener não é um diagnóstico confiável de bloqueio.
- Eficiência medida, entendimento observado dos termos, uso sob sol e rapidez de execução: exigem observação e medidas de tarefas. O questionário real fornece percepções de um parceiro após uso direto, não esses testes nem resultados generalizáveis.
- Conformidade integral de RNF03/RNF05: faltam testes e, para a segunda, o enunciado original. Não foram inventados requisitos a partir das siglas.

Os procedimentos correspondentes estão em [checklist-teste-manual.md](checklist-teste-manual.md), com resultados propositalmente em branco.

### 5.10 Complemento: retorno real do parceiro em 28/11/2026

Após a auditoria estática, a equipe forneceu o CSV `Formulário - Programação para Web.csv` e confirmou que o engenheiro civil parceiro usou diretamente o sistema antes de responder. O grupo registrou a consolidação anônima em [resultados da validação](../validacao/resultados.md), com identificação da fonte e link do formulário. O preenchimento ocorreu em 28/11/2026; data/duração do teste e execução de cada tarefa não foram informadas.

As oito notas individuais, na ordem do instrumento, foram **4 / 5 / 4 / 4 / 4 / 4 / 5 / 4**. O parceiro valorizou o visual e a simplicidade do design. Mencionou funcionalidades e desfazer alterações, com redação que exige esclarecer a operação e o comportamento esperado; solicitou também gerar ART por modelo de cidade/estado. O comentário livre ficou vazio. A pergunta adicional de recomendação de 0 a 10 não consta do CSV, e a nota 4 de recomendação pertence à afirmação de 1 a 5.

Esses dados são percepção após uso direto. A nota 5 de rapidez não é cronometragem; a intenção de uso não comprova adoção. A menção a desfazer pode orientar a revisão de controle e descarte, mas não comprova UX10 ou outra falha técnica específica. A demanda de ART é futura, não uma funcionalidade existente nem correção aprovada no congelamento. Os **17 achados e suas gravidades continuam resultados da inspeção de código**, sem serem reclassificados como falhas observadas pelo parceiro. Os **38 testes manuais continuam sem resultados registrados**.

## 6. Recomendações

### 6.1 Defeitos para corrigir agora

Lista limitada a **8**, todos sim no critério de congelamento. A auditoria não executou essas correções. Após cada alteração autorizada, repetir o teste correspondente do checklist.

1. **UX01 — 1 h:** conectar tratamento de sessão recusada à saída existente.
2. **UX02 — 1 h:** separar espera/erro/vazio dos projetos no diário e permitir repetir consulta.
3. **UX03 — 1 h:** limitar a espera do cliente HTTP, preservando distinção entre falha e resultado de gravação indeterminado.
4. **UX05 — 0,5 h:** ajustar o par opaco do indicador desligado e conferir também sombra/estado.
5. **UX09 — 0,5 h:** restringir Relatórios ao modo compatível com a API disponível.
6. **UX13 — 0,5 h:** corrigir semântica dos controles de alternância do acesso.
7. **UX07 — 0,5 h:** usar a rotina existente ao pressionar Enter no cadastro interno de cliente.
8. **UX08 — 0,5 h:** alinhar limites do cadastro ao contrato atual.

### 6.2 Próximos passos

- **Acessibilidade dos formulários:** UX04 (1,5 h, 3 arquivos) e UX16 (2 h, pelo menos 4 arquivos) excedem o limite da classificação sim; planejar pequenos ajustes por tela, com revisão e teste de leitor, sem criar biblioteca de componentes.
- **Campo e preservação de trabalho:** UX06 (1,5 h, 3 CSS) e UX10 (1,5 h, 3 páginas) pedem ajuste local de alvos e confirmação de descarte. Não introduzir modo offline ou rascunhos persistentes durante este congelamento.
- **Retorno das operações:** UX17 (1,5 h, 3 páginas) pede confirmação textual uniforme com os estados já existentes; medir anúncio com Orca/NVDA.
- **Textos pequenos, elegíveis mas fora do limite de oito:** UX11 (0,25 h), UX12 (0,25 h), UX14 (0,5 h) e UX15 (0,25 h). Priorizar conforme janela de revisão, sem alterar navegação nem prometer histórico completo.
- **Decisões que dependem de evidência externa:** recuperar o enunciado RNF05; confirmar os termos com o grupo; medir o caso de projetos homônimos; testar navegador, leitor, dispositivo e condições de rede. Se o acesso a histórico além do conjunto atual for requisito, registrá-lo para avaliação de escopo, sem acrescentar paginação ou contrato nesta entrega.

### 6.3 Verificações de aceite desta entrega

No registro original da auditoria, commit 41c7c5c, as saídas programáticas foram apresentadas no terminal. O cálculo produziu `98 contextos de tema; 76 calculáveis; 22 não calculáveis; 1 falha: switch-knob normal, 1,482266131414131 < 3`. O inventário produziu `7 páginas; 3 arquivos de componentes; 22 ícones exportados; 14 combinações de botão; 4 wrappers de campo; 3 tamanhos/5 modais; 3 combinações/5 tabelas; 8 combinações de cartão; 6 selos; 41 cores; 16 tamanhos de fonte`.

A validação documental confere cada linha de achado com expressão regular de caminho:linha e verifica a existência das linhas citadas; uma amostra explícita de dez referências é exibida no terminal. Também compara os hashes dos **146 arquivos previamente inventariados** (145 versionados e um arquivo temporário preexistente do editor), verifica a ausência de literais de credenciais proibidos e confere que os dois campos de resultado do checklist continuam vazios. O estado inicial já tinha alterações em .dockerignore e docs/2026-10-26.md e um arquivo de troca do editor em docs/video; todos foram preservados e excluídos do commit. O diff daquele commit contém somente os dois documentos de docs/ux; o complemento posterior de validação pertence à atualização documental do retorno real.

**NÃO VERIFICADO:** build e execução do sistema, medição em navegador, leitor de tela, dispositivos e simulações de rede/sessão. Não houve mudança de código de produto que justificasse build/testes nesta tarefa; a análise não autoriza tratar o checklist como executado. As razões e procedimentos estão em 5.9 e no checklist. Os arquivos auxiliares de inventário e cálculo foram temporários e removidos ao concluir; nenhum foi adicionado ao repositório.

## 7. Texto pronto para o Documento Técnico

### Avaliação de UI e UX

O grupo realizou uma auditoria estática de UI e UX do sistema em 28 de novembro de 2026, com base nas heurísticas de Nielsen e nos critérios aplicáveis da WCAG 2.1. Foram examinados o código das páginas, componentes, estilos, navegação e serviços do front. A inspeção identificou sete arquivos de página, dos quais cinco compõem as telas principais integradas à API real. Relatórios mantém uma rota adicional sem suporte contratual no modo real, enquanto a página provisória não possui rota ativa.

Entre os pontos fortes estão os controles nativos, os rótulos de formulário, a validação de datas e fotos, as mensagens de erro e a escolha persistente de alto contraste. Também foram encontrados estados de carregamento e mecanismos de repetição de consultas. A auditoria registrou 17 achados: três de gravidade alta, nove média e cinco baixa. As prioridades incluem o tratamento de sessão recusada, a consulta de projetos do diário, a espera sem prazo durante gravações, a associação entre campos e erros e o contraste do indicador desligado.

O cálculo programático abrangeu 98 pares de contexto e tema. Destes, 76 permitiram calcular a razão de contraste; um ficou abaixo do mínimo adotado. Outros 22 dependeram de transparência ou gradiente. Esses números não certificam a acessibilidade das telas.

Nesta auditoria não foram executados navegador ou leitor de tela. Em complemento, uma resposta real após uso direto, confirmado pela equipe, registrou percepção favorável do visual e da simplicidade, menção a desfazer alterações e pedido de geração de ART. Sem tempos ou observações por tarefa, o questionário não comprova eficiência medida nem os achados de código. O checklist manual e o enunciado original de RNF05 permanecem pendentes; os pedidos não foram implementados.
