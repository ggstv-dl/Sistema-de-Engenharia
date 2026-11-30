const assert = require('node:assert/strict');
const { chromium } = require('playwright');
module.exports = async function verificarNavegador(front, base) {
  const browser = await chromium.launch({ headless: true });
  const erros = [];
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-BR' });
    const page = await context.newPage(); page.on('pageerror', e => { erros.push(e.message); console.error('Erro no navegador:', e.message); });
    page.on('response', r => { if (r.url().includes('/api/') && r.status() >= 400) console.log('Resposta no navegador:', r.status(), r.url()); });
    const login = await context.request.post(base + '/api/auth/login', { data: { email: 'teste@example.com', senha: 'Teste12345' } });
    const session = await login.json();
    await context.addInitScript(s => { localStorage.setItem('se_token', s.token); localStorage.setItem('se_user', JSON.stringify(s.usuario)); }, session);
    const headers = { Authorization: 'Bearer ' + session.token };
    const projetos = await (await context.request.get(base + '/api/projetos', { headers })).json(); const projeto = projetos[0];
    const rotas = [['/', 'Dashboard'], ['/clientes', 'Clientes'], ['/projetos', 'Projetos'], ['/diario', 'Diário de Obra'], ['/orcamentos', 'Orçamentos']];
    async function pronto() { await page.locator('[aria-busy=true]').first().waitFor({ state: 'detached' }); await page.evaluate(() => document.fonts.ready); if (await page.locator('.state-error').count()) throw new Error(await page.locator('.state-error').innerText()); }
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const [rota, titulo] of rotas) {
        await page.goto(front + rota); await page.getByRole('heading', { name: titulo, exact: true }).waitFor(); await pronto();
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `Transbordamento: ${rota} ${width}`);
        assert.equal(await page.getByRole('navigation', { name: 'Principal' }).isVisible(), width > 800);
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(front + '/projetos'); await pronto();
    await page.getByRole('button', { name: 'Editar ' + projeto.titulo, exact: true }).click();
    const projetoModal = page.getByRole('dialog');
    assert.equal(await projetoModal.locator('#dataInicio').inputValue(), '');
    await projetoModal.locator('#titulo').fill('Título alterado pelo navegador');
    await projetoModal.getByRole('button', { name: 'Salvar', exact: true }).click();
    await page.getByText('Projeto atualizado com sucesso.', { exact: true }).waitFor();
    const aposEdicao = await (await context.request.get(base + '/api/projetos', { headers })).json(); assert.equal(aposEdicao[0].dataInicio, null);
    await page.goto(front + '/clientes'); await pronto();
    await page.getByRole('button', { name: 'Novo cliente', exact: true }).click();
    let dialog = page.getByRole('dialog');
    await dialog.getByRole('button', { name: 'Salvar cliente', exact: true }).click(); assert.equal(await dialog.getByRole('alert').count(), 3);
    await dialog.getByLabel('Nome ou razão social', { exact: true }).fill('Cliente do navegador');
    await dialog.getByLabel('E-mail', { exact: true }).fill('navegador@example.com');
    await dialog.getByLabel('Telefone', { exact: true }).fill('11912345678');
    await dialog.getByRole('button', { name: 'Salvar cliente', exact: true }).click(); await page.getByText('Cliente cadastrado com sucesso.', { exact: true }).waitFor();
    const clientes = await (await context.request.get(base + '/api/clientes', { headers })).json(); const novoCliente = clientes.find(c => c.email === 'navegador@example.com'); assert.ok(novoCliente);
    await page.goto(front + '/projetos'); await pronto();
    await page.getByRole('button', { name: 'Editar Título alterado pelo navegador', exact: true }).click(); dialog = page.getByRole('dialog');
    await dialog.locator('#cliente').selectOption(novoCliente.id); await dialog.getByRole('button', { name: 'Salvar', exact: true }).click(); await page.getByText('Projeto atualizado com sucesso.', { exact: true }).waitFor();
    assert.equal((await (await context.request.get(base + '/api/projetos', { headers })).json())[0].cliente.id, novoCliente.id);
    await page.goto(front + '/diario'); await pronto(); await page.getByRole('button', { name: 'Novo Registro', exact: true }).click();
    const diario = page.locator('dialog').filter({ has: page.locator('#descricao') });
    await diario.locator('select').first().selectOption(projeto.id);
    await diario.locator('#descricao').fill('Diário preservado após expiração da sessão');
    const nome = diario.getByLabel('Mão de obra: nome (linha 1)', { exact: true }); await nome.fill('Pedreiro');
    await diario.getByRole('button', { name: 'Salvar registro', exact: true }).click();
    assert.equal(await nome.getAttribute('aria-invalid'), 'true'); assert.ok(await nome.evaluate(n => n === document.activeElement));
    await diario.getByLabel('Mão de obra: quantidade (linha 1)', { exact: true }).fill('2');
    const encoded = await page.evaluate(() => { const canvas = document.createElement('canvas'); canvas.width = 8; canvas.height = 8; canvas.getContext('2d').fillRect(0, 0, 8, 8); return canvas.toDataURL('image/png').split(',')[1]; });
    const png = Buffer.from(encoded, 'base64');
    await diario.locator('input[type=file]').setInputFiles({ name: 'navegador.png', mimeType: 'image/png', buffer: png });
    let expirar = true;
    await page.route('**/api/rdo/sync', route => { if (expirar) { expirar = false; return route.fulfill({ status: 401, json: { message: 'Sessão expirada simulada' } }); } return route.continue(); });
    await diario.getByRole('button', { name: 'Salvar registro', exact: true }).click();
    const reauth = page.getByRole('dialog', { name: 'Confirmar acesso', exact: true }); await reauth.waitFor();
    assert.equal(await diario.locator('#descricao').inputValue(), 'Diário preservado após expiração da sessão');
    assert.equal(await diario.locator('input[type=file]').evaluate(n => n.files.length), 0); // prévia e File ficam no estado do formulário
    assert.equal(await diario.locator('.foto-item').count(), 1);
    await reauth.getByLabel('Senha', { exact: true }).fill('Teste12345'); await reauth.getByRole('button', { name: 'Entrar', exact: true }).click(); await reauth.waitFor({ state: 'detached' });
    await diario.getByRole('button', { name: 'Salvar registro', exact: true }).click(); await page.getByText('Registro de diário de obra salvo com sucesso.', { exact: true }).waitFor();
    const tokenAtual = await page.evaluate(() => localStorage.getItem('se_token'));
    const diarios = await (await context.request.get(base + '/api/diarios', { headers: { Authorization: 'Bearer ' + tokenAtual } })).json();
    assert.equal(diarios.filter(d => d.descricao === 'Diário preservado após expiração da sessão').length, 1);
    const arquivos = await (await context.request.get(base + '/api/projetos/' + projeto.id + '/arquivos', { headers })).json(); assert.equal(arquivos.filter(a => a.nome === 'navegador.png').length, 1);
    await page.getByRole('searchbox', { name: 'Buscar registros', exact: true }).fill('clinica');
    await page.getByText('205 de 208 registros', { exact: true }).waitFor();
    await page.getByRole('button', { name: 'Próximo', exact: true }).click(); await page.getByLabel('Página 2 de 52', { exact: true }).waitFor();
    await page.getByRole('button', { name: 'Abrir menu', exact: true }).click(); await page.keyboard.press('Escape'); assert.equal(await page.getByRole('navigation', { name: 'Principal' }).isVisible(), false);
    await page.getByRole('button', { name: 'Abrir menu', exact: true }).click(); await page.getByRole('switch', { name: 'Alto contraste' }).click(); await page.getByRole('link', { name: 'Clientes', exact: true }).click(); await pronto();
    assert.equal(await page.evaluate(() => document.documentElement.dataset.contrast), 'high');
    await page.goto(front + '/relatorios'); await page.getByRole('button', { name: 'Gerar relatório', exact: true }).waitFor();
    assert.deepEqual(erros, []);
  } finally { await browser.close(); }
};
