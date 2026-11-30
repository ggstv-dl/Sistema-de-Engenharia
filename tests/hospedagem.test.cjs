const { test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { mkdtemp, writeFile, mkdir, rm } = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const express = require('express');

test('hospedagem: rotas React, cache de atualização e 404 de APIs/assets ausentes', async () => {
  const pasta = await mkdtemp(path.join(os.tmpdir(), 'engenharia-spa-'));
  let server;
  try {
    await mkdir(path.join(pasta, 'assets'));
    await writeFile(path.join(pasta, 'index.html'), '<!doctype html><title>CRM</title>');
    await writeFile(path.join(pasta, 'sw.js'), '// service worker');
    await writeFile(path.join(pasta, 'assets', 'app-hash.js'), '// app');
    const app = express();
    app.get('/api/health', (req, res) => res.json({ api: 'online' }));
    require('../src/frontend')(app, pasta);
    app.use((req, res) => res.status(404).json({ message: 'Não encontrado.' }));
    server = app.listen(0, '127.0.0.1'); await once(server, 'listening');
    const base = `http://127.0.0.1:${server.address().port}`;
    for (const rota of ['/', '/clientes', '/diario', '/projetos']) {
      const r = await fetch(base + rota);
      assert.equal(r.status, 200); assert.match(r.headers.get('content-type'), /text\/html/);
      assert.equal(r.headers.get('cache-control'), 'no-cache');
      assert.match(await r.text(), /<title>CRM<\/title>/);
    }
    assert.equal((await fetch(base + '/sw.js')).headers.get('cache-control'), 'no-cache');
    assert.match((await fetch(base + '/assets/app-hash.js')).headers.get('cache-control'), /immutable/);
    assert.deepEqual(await (await fetch(base + '/api/health')).json(), { api: 'online' });
    for (const rota of ['/api/inexistente', '/uploads/inexistente.png', '/assets/ausente.js']) assert.equal((await fetch(base + rota)).status, 404);
  } finally {
    if (server) await new Promise(resolve => server.close(resolve));
    await rm(pasta, { recursive: true, force: true });
  }
});
