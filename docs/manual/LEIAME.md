# Capturas e impressão do manual

Use um ambiente exclusivo de demonstração, sem dados reais, e uma conta fictícia. Os serviços de aplicação e o front devem estar disponíveis, com `VITE_USE_MOCK=false`. A preparação existente é `npm run validacao:preparar`, descrita em [ambiente da validação](../validacao/ambiente.md): leia as condições antes de executá-la; este trabalho não a executou nem limpou dados. Para cadastrar uma conta de demonstração, use `engenheiro@exemplo.com` e uma credencial própria, nunca publicada. A [auditoria](auditoria.md) registra os fluxos disponíveis.

## Capturas

Crie `docs/manual/prints/` e salve os arquivos abaixo. Use janela de **1366 × 768 ou maior**, zoom **100%**, sem barra de favoritos. Recorte somente a área útil do navegador, mantendo os controles necessários e largura de pelo menos 1000 px. Salve em PNG, preferencialmente até 700 KB. Oculte credenciais e qualquer identificação pessoal, inclusive nome, logotipo nominativo ou contato do perfil. Todos os nomes e contatos abaixo são fictícios.

| Arquivo | Tela | O que deixar visível | Dados a digitar (fictícios) |
|---|---|---|---|
| prints/01-login.png | Acesso | Entrar e Criar conta; campos vazios | Nenhum; apague o preenchimento antes do print |
| prints/02-painel.png | Dashboard | Obras Ativas, Diários Registrados, Custo Total (MTD) e Atividades Recentes | Registros da demonstração; sem dados pessoais |
| prints/03-projetos.png | Projetos | Busca, filtros e obra fictícia com ícone de lápis | Buscar Obra Vila Modelo |
| prints/04-novo-projeto.png | Novo Projeto | Campos e opção + Novo cliente; se abrir o cadastro, mostre seus campos | Obra Vila Modelo; Cliente Modelo; cliente@exemplo.com; telefone 00000000000; localização Cidade Modelo |
| prints/05-novo-diario.png | Novo Registro | Projeto, campos do dia e área Fotos; role ou recorte com cuidado | Obra Vila Modelo; Conferência da laje; data atual; Ensolarado; Conferida a laje no cenário fictício; Pedreiros, 2; Betoneira, 1; duas fotos de exemplo sem identificação |
| prints/06-diario-registrado.png | Ver detalhes | Relato e fotos carregadas do registro salvo | Diário da linha anterior; use Fechar para voltar |
| prints/07-orcamento.png | Orçamento aberto | Projeto, Cliente, Valor, Enviar ao cliente e Copiar mensagem | Crie Reparo da laje, descrição Estrutura e alvenaria, valor 12.500,50; salve e clique Abrir |
| prints/08-whatsapp-mensagem.png | WhatsApp | Mensagem preparada, ainda sem envio | Texto do orçamento anterior; destinatário fictício |

**Print 08:** não aperte enviar. Use somente número fictício, como o telefone com onze zeros acima, que serve para ensaio e não comprova contato válido. Esse número pode impedir a abertura da conversa: nesse caso, a captura 08 fica pendente; não use um contato real para completá-la. Se abrir WhatsApp Web com contato real de uma sessão anterior, recorte a janela antes do nome e do número e confira todo o restante antes de compartilhar. Não invente uma tela nem reutilize imagem de outro produto. A caixa Selecione e copie a mensagem só aparece no sistema se a cópia automática falhar; não é uma prévia sempre disponível do WhatsApp.

## Conferir e gerar

Preencha o endereço e o contato no manual e resolva a confirmação de uso no celular após conferir com a equipe. Rode na raiz:

```bash
npm run manual:montar -- --verificar
npm run manual:montar
```

`--verificar` não grava HTML. `--estrito`, combinado ou não com `--verificar`, retorna 1 se houver qualquer alerta e não altera o HTML anterior. `MANUAL_PRINTS_DIR` permite usar outra pasta de imagens em testes; deixe a variável ausente para usar os prints reais. A prévia HTML fica ignorada pelo Git; prints e PDF são versionáveis. As caixas amarelas indicam imagens faltantes ou inválidas.

Abra `docs/manual/manual-usuario.html` no Chrome ou Chromium. Pressione **Ctrl+P**, destino **Salvar como PDF**, papel **A4**, margens **Padrão**, **Gráficos de segundo plano** ativados. Desmarque **Cabeçalhos e rodapés** do navegador se atrapalharem; o rodapé do próprio manual permanece ao final. Salve como `docs/manual/manual-usuario.pdf`.

**Paginação pendente:** com 839 palavras e oito imagens, a fórmula solicitada estima 5,06 páginas. Mesmo 600 palavras resultariam em 4,53. Esse alerta permanece no modo estrito. Confira a impressão com os prints reais; se ultrapassar quatro páginas, a equipe precisará rever o requisito de figuras/texto ou aprovar uma edição do conteúdo. Não reduza a fonte abaixo de 11 pt nem declare aprovado sem conferir. O PDF ainda será produzido por você.

## Checklist final

- [ ] O PDF tem 3 a 4 páginas.
- [ ] Nenhuma imagem está cortada ao meio.
- [ ] Todas as legendas estão junto das figuras.
- [ ] Não há lacunas de preenchimento, confirmação pendente nem caixa amarela.
- [ ] Não há dados pessoais ou credenciais.
- [ ] O texto e os prints são legíveis com zoom de 100%.
- [ ] O arquivo tem menos de 5 MB.
- [ ] O PDF abre corretamente em outro leitor.
