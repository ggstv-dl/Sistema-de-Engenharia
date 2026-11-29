# Verificações do manual — 26/11/2026

Escopo: texto, montador e guia de capturas, sem instalar dependências, iniciar serviços, executar preparação de dados ou alterar código do sistema. A auditoria tem base no código real; disponibilidade e navegação atualizadas do ambiente não foram exercitadas nesta tarefa.

| Verificação | Resultado observado |
|---|---|
| Tabela da Parte A | Completa em auditoria.md; pronta por leitura do código, com componentes, serviços e rotas confrontados. |
| node --check scripts/manual-montar.js | OK, saída 0. |
| npm run check | Sintaxe OK em 51 arquivos, saída 0. |
| Contagem de palavras | 839, excluindo as oito legendas; dentro de 600–1000. |
| Fixtures temporárias | Oito PNGs de 1200 × 700, placas cinza com nomes em blocos; zlib e CRC32 próprios; fora do repositório. |
| manual:montar -- --verificar com fixtures | Oito imagens citadas, existentes e válidas; assinaturas e CRC32 corretos, IHDR 1200 × 700; tamanhos de 5,5 a 6,4 KB. Saída 0 com alertas de lacunas e paginação. |
| manual:montar com fixtures | HTML autocontido de 75.566 bytes; oito data URIs PNG decodificadas e verificadas, sem imagens faltantes e sem recursos externos. Saída 0. |
| Sem imagens, pasta vazia | Lista os oito arquivos faltantes; HTML de 10.814 bytes com oito caixas amarelas tracejadas e o texto INSERIR PRINT; nenhuma imagem fictícia restante. |
| --estrito sem imagens | Saída 1, dez alertas: oito faltantes, um grupo de lacunas e um de paginação. Não altera HTML. |
| --verificar sem imagens | Conteúdo e data de modificação do HTML preservados. Saída 0 com alertas. |
| Conversor | Negrito, listas ordenada/não ordenada e tabela convertidos; texto de script escapado, sem elemento executável. |
| Entradas inválidas | Título duplicado, caminho de imagem indevido, tabela irregular e PNG com CRC32 corrompido rejeitados. |
| Alertas das imagens | Fixture com largura de 900 px, nome com maiúsculas/acentos/espaço e tamanho acima de 700 KB acionou os alertas esperados. |
| Privacidade e linguagem | Busca e revisão limitadas aos novos manual e LEIAME; único endereço de exemplo é cliente@exemplo.com, além de engenheiro@exemplo.com no guia. Não há valores de credenciais. Manual sem API, endpoint, token, JWT ou banco de dados. |
| Preservação do projeto | Comparação de hashes com os 137 arquivos rastreados da base: só README.md, .gitignore e package.json podem diferir; acréscimos preservam conteúdo anterior e comandos npm. As duas modificações locais preexistentes foram preservadas. |
| Arquivos temporários | Fixtures e auxiliares de validação removidos após os testes; não foram adicionados ao Git. HTML final regenerado com os caminhos reais, exibindo as imagens pendentes. |

Exemplo efetivamente produzido pelo teste do conversor:

```html
<p>&lt;script&gt;alert(1)&lt;/script&gt;</p>
<p><strong>negrito</strong></p>
<ul><li>item</li></ul>
<ol><li>primeiro</li></ol>
```

## Pendências que impedem declarar a entrega final pronta

- Endereço do ambiente e contato da equipe ainda precisam ser preenchidos. O uso no celular permanece literalmente `[confirmar: funciona no celular?]`, sem afirmação de suporte.
- Oito prints reais ainda não foram entregues. A integridade dos PNGs fictícios foi verificada programaticamente, mas isso não equivale a uma revisão visual das capturas reais.
- A fórmula requerida estima 5,06 páginas; há incompatibilidade matemática entre oito imagens, mínimo de 600 palavras e estimativa máxima de 4,5. A regra não foi alterada. O alerta persiste no modo estrito mesmo com todas as imagens e lacunas resolvidas.
- PDF, total físico de páginas, tamanho abaixo de 5 MB, legibilidade dos prints e abertura em outro leitor: **NÃO VERIFICADO**, pois a captura e a impressão final ficaram a cargo do usuário, conforme o pedido. Nenhum PDF fictício foi gerado.
- Ausência literal da palavra senha é incompatível com os campos e as instruções obrigatórias de acesso. A palavra permanece como rótulo; nenhuma senha foi reproduzida. O LEIAME usa nomes técnicos apenas para configuração e execução necessárias.

Decisões adicionais dentro dos caminhos autorizados: auditoria.md preserva a leitura da Parte A no commit da Parte B; este registro integra a Parte D. Não foram incluídas imagens fictícias na entrega nem feitos push, merge ou tag.
