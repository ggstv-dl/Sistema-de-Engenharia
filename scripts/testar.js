// Banco e uploads isolados; o finally remove somente os recursos desta execução.
require('dotenv').config();
const { Client } = require('pg');
const { spawn, spawnSync } = require('node:child_process');
const { mkdtemp, rm } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const path = require('node:path');
const { randomBytes } = require('node:crypto');

(async () => {
  const schema = `teste_${randomBytes(8).toString('hex')}`;
  const url = new URL(process.env.DATABASE_URL);
  const admin = new Client({ connectionString: url.href });
  url.searchParams.set('schema', schema);
  const uploads = await mkdtemp(path.join(tmpdir(), 'engenharia-testes-'));
  const env = { ...process.env, DATABASE_URL: url.href, UPLOAD_DIR: uploads, JWT_SECRET: randomBytes(32).toString('hex'), NODE_ENV: 'test', CORS_ORIGIN: 'http://127.0.0.1:5179,http://127.0.0.1:5180', TEST_BROWSER: process.argv.includes('--browser') ? '1' : '0' };
  try {
    await admin.connect();
    await admin.query(`CREATE SCHEMA "${schema}"`);
    const migration = spawnSync(process.execPath, ['node_modules/prisma/build/index.js', 'migrate', 'deploy'], { env, stdio: 'inherit' });
    if (migration.status !== 0) throw new Error('Falha nas migrações de teste.');
    const status = await new Promise((resolve, reject) => {
      const child = spawn(process.execPath, ['--test', 'tests/calculos.test.cjs', 'tests/hospedagem.test.cjs', 'tests/integracao.test.cjs'], { env, stdio: 'inherit' });
      child.on('error', reject); child.on('exit', resolve);
    });
    process.exitCode = status || 0;
  } finally {
    await admin.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`).catch(() => {});
    await admin.end();
    await rm(uploads, { recursive: true, force: true });
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
