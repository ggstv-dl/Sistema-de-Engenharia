const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const app = require('../src/app');
const prisma = require('../src/lib/prisma');
let server, base, token, outroToken;
async function api(method, route, body, auth = token, expected = 200) {
  const response = await fetch(base + route, { method, headers: { ...(auth ? { Authorization: `Bearer ${auth}` } : {}), ...(body instanceof FormData ? {} : { 'Content-Type': 'application/json' }) }, body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body) });
  const text = await response.text();
  assert.equal(response.status, expected, `${method} ${route}: ${text}`);
  return text ? JSON.parse(text) : null;
}
before(async () => {
  server = app.listen(0, '127.0.0.1'); await once(server, 'listening'); base = `http://127.0.0.1:${server.address().port}`;
  for (const email of ['teste@example.com', 'outro@example.com']) await api('POST', '/api/auth/registro', { nome: 'Engenheiro teste', email, senha: 'Teste12345' }, null, 201);
  token = (await api('POST', '/api/auth/login', { email: 'teste@example.com', senha: 'Teste12345' }, null)).token;
  outroToken = (await api('POST', '/api/auth/login', { email: 'outro@example.com', senha: 'Teste12345' }, null)).token;
});
after(async () => { await new Promise(resolve => server.close(resolve)); await prisma.$disconnect(); });
test('login, clientes, projetos, diário, orçamento e isolamento dos projetos', async () => {
  await api('GET', '/api/health');
  await api('GET', '/api/clientes', undefined, null, 401);
  const cliente = await api('POST', '/api/clientes', { nome: 'Cliente teste', email: 'cliente@example.com', telefone: '11912345678' }, token, 201);
  const projeto = await api('POST', '/api/projetos', { titulo: 'Projeto teste', clienteId: cliente.id, status: 'planejamento', prioridade: 'media', dataInicio: null }, token, 201);
  assert.equal(projeto.dataInicio, null);
  await api('PUT', '/api/projetos/' + projeto.id, { titulo: 'Título atualizado' });
  const lista = await api('GET', '/api/projetos'); assert.equal(lista[0].dataInicio, null);
  await api('PUT', '/api/projetos/' + projeto.id, { titulo: 'Não autorizado' }, outroToken, 404);
  await api('POST', '/api/rdo/sync', { projetoId: projeto.id, data: '2026-01-01', descricao: 'Registro de teste' }, token, 201);
  await api('POST', '/api/projetos/' + projeto.id + '/orcamentos', { nome: 'Orçamento teste', valor: 120.5 }, token, 201);
  assert.ok((await api('GET', '/api/diarios')).length);
  assert.ok((await api('GET', '/api/orcamentos')).length);
  await api('DELETE', '/api/clientes/' + cliente.id, undefined, token, 409);
});
module.exports = { api };
test('uploads remotos privados: persistência, autorização, repetição, quota e limpeza', async () => {
  const http = require('node:http');
  const fs = require('node:fs/promises');
  const path = require('node:path');
  const env = require('../src/config/env');
  const objetos = new Map(); let publico = false, quota = false, leituras = 0;
  const storage = http.createServer(async (req, res) => {
    assert.equal(req.headers.authorization, 'Bearer chave-de-teste');
    assert.equal(req.headers.apikey, 'chave-de-teste');
    res.setHeader('Content-Type', 'application/json');
    if (req.url === '/storage/v1/bucket/teste') return res.end(JSON.stringify({ public: publico }));
    const nome = req.url.split('/').at(-1);
    if (req.method === 'POST') {
      if (quota) { res.statusCode = 429; req.resume(); return res.end('{"message":"quota"}'); }
      const partes = []; for await (const parte of req) partes.push(parte);
      objetos.set(nome, Buffer.concat(partes)); return res.end('{}');
    }
    if (req.method === 'DELETE') { objetos.delete(nome); return res.end('{}'); }
    leituras++;
    if (!objetos.has(nome)) { res.statusCode = 400; return res.end('{"statusCode":"404"}'); }
    res.end(objetos.get(nome));
  });
  storage.listen(0, '127.0.0.1'); await once(storage, 'listening');
  const anterior = { driver: env.storageDriver, supabase: env.supabase };
  const configuracao = { url: `http://127.0.0.1:${storage.address().port}`, chave: 'chave-de-teste', bucket: 'teste' };
  try {
    publico = true;
    await assert.rejects(require('../src/services/armazenamentoService').criarClienteSupabase(configuracao).verificarBucket(), /privado/);
    publico = false; env.storageDriver = 'supabase'; env.supabase = configuracao;
    const projeto = (await api('GET', '/api/projetos'))[0];
    const conteudo = Buffer.from([0x89, 0x50, 0x4e, 0x47, 1, 2, 3]);
    async function enviar(nome, esperado = 201) {
      const form = new FormData(); form.append('arquivo', new Blob([conteudo]), nome);
      return api('POST', `/api/projetos/${projeto.id}/arquivos?temporario=true&loteId=storage-teste-123456`, form, token, esperado);
    }
    const arquivo = await enviar('remota.png');
    assert.equal((await prisma.arquivo.findUnique({ where: { id: arquivo.id } })).armazenamento, 'supabase');
    await assert.rejects(fs.access(path.join(env.uploadDir, path.basename(arquivo.caminho))));
    assert.equal((await fetch(base + arquivo.caminho)).status, 401);
    assert.equal((await fetch(base + arquivo.caminho, { headers: { Authorization: 'Bearer ' + outroToken } })).status, 404);
    assert.equal(leituras, 0);
    const download = await fetch(base + arquivo.caminho, { headers: { Authorization: 'Bearer ' + token } });
    assert.equal(download.status, 200); assert.equal(download.headers.get('content-type'), 'image/png');
    assert.equal(download.headers.get('cache-control'), 'private, no-store');
    assert.deepEqual(Buffer.from(await download.arrayBuffer()), conteudo);
    assert.equal((await enviar('remota.png')).id, arquivo.id);
    assert.equal(objetos.size, 1);
    quota = true; const falha = await enviar('sem-cota.png', 503); quota = false;
    assert.ok(!JSON.stringify(falha).includes('chave-de-teste'));
    assert.equal(await prisma.arquivo.count({ where: { nome: 'sem-cota.png' } }), 0);
    assert.equal(objetos.size, 1);
    await prisma.arquivo.update({ where: { id: arquivo.id }, data: { criadoEm: new Date(Date.now() - 25 * 60 * 60 * 1000) } });
    await require('../src/services/arquivosService').limparTemporarios();
    assert.equal(objetos.size, 0);
    assert.equal(await prisma.arquivo.findUnique({ where: { id: arquivo.id } }), null);
  } finally {
    env.storageDriver = anterior.driver; env.supabase = anterior.supabase;
    await new Promise(resolve => storage.close(resolve));
  }
});
test('clientes privados, mesmo e-mail em carteiras diferentes e vínculo autorizado', async () => {
  const clientes = await api('GET', '/api/clientes'); const cliente = clientes[0];
  assert.deepEqual(await api('GET', '/api/clientes', undefined, outroToken), []);
  await api('PUT', '/api/clientes/' + cliente.id, { nome: 'Intruso', email: cliente.email, telefone: '11912345678' }, outroToken, 404);
  await api('DELETE', '/api/clientes/' + cliente.id, undefined, outroToken, 404);
  await api('POST', '/api/projetos', { titulo: 'Vínculo inválido', clienteId: cliente.id, status: 'planejamento', prioridade: 'media' }, outroToken, 404);
  const outro = await api('POST', '/api/clientes', { nome: 'Outra carteira', email: cliente.email, telefone: '11912345678' }, outroToken, 201);
  assert.notEqual(outro.id, cliente.id);
});
test('fotos autenticadas, uploads temporários e confirmação idempotente do diário', async () => {
  const projeto = (await api('GET', '/api/projetos'))[0];
  const form = new FormData(); form.append('arquivo', new Blob([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0, 0])]), 'teste.png');
  const arquivo = await api('POST', `/api/projetos/${projeto.id}/arquivos?temporario=true&loteId=teste-upload-123456`, form, token, 201);
  assert.equal((await fetch(base + arquivo.caminho)).status, 401);
  assert.equal((await fetch(base + arquivo.caminho, { headers: { Authorization: 'Bearer ' + outroToken } })).status, 404);
  assert.equal((await fetch(base + arquivo.caminho, { headers: { Authorization: 'Bearer ' + token } })).status, 200);
  assert.equal((await api('GET', `/api/projetos/${projeto.id}/arquivos`)).length, 0);
  const body = { projetoId: projeto.id, data: '2026-01-02', descricao: 'Diário com foto', fotos: [arquivo.caminho] };
  async function enviar() { const r = await fetch(base + '/api/rdo/sync', { method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json', 'X-Idempotency-Key': 'teste-requisicao-123456' }, body: JSON.stringify(body) }); assert.equal(r.status, 201); return r.json(); }
  const a = await enviar(); const b = await enviar(); assert.equal(a.id, b.id);
  assert.equal((await api('GET', `/api/projetos/${projeto.id}/arquivos`)).length, 1);
  assert.equal((await prisma.arquivo.findUnique({ where: { id: arquivo.id } })).temporario, false);
});
test('paginação acessa registros além de 200, busca sem acentos e soma integral', async () => {
  const projeto = (await api('GET', '/api/projetos'))[0];
  const engenheiroId = projeto.engenheiro.id;
  await prisma.diarioObra.createMany({ data: Array.from({ length: 205 }, (_, i) => ({ projetoId: projeto.id, engenheiroId, data: new Date('2026-02-01'), descricao: `Inspeção Clínica paginada ${String(i).padStart(3, '0')}`, fotos: [] })) });
  await prisma.orcamento.createMany({ data: Array.from({ length: 205 }, (_, i) => ({ projetoId: projeto.id, nome: `Orçamento paginado ${i}`, valor: 1.25 })) });
  const diarios = await api('GET', '/api/diarios?pagina=21&limite=10&busca=clinica%20inspecao');
  assert.equal(diarios.total, 205); assert.equal(diarios.itens.length, 5); assert.equal(diarios.paginas, 21);
  const orcamentos = await api('GET', '/api/orcamentos?pagina=21&limite=10&busca=paginado');
  assert.equal(orcamentos.total, 205); assert.equal(orcamentos.soma, 256.25);
  assert.equal((await api('GET', '/api/orcamentos?pagina=1&limite=10', undefined, outroToken)).total, 0);
  const clientes = await api('GET', '/api/clientes?pagina=1&limite=8'); assert.equal(clientes.total, 1);
  const projetos = await api('GET', '/api/projetos?pagina=1&limite=6&status=planejamento'); assert.equal(projetos.total, 1);
  for (const query of ['pagina=-1', 'pagina=1&limite=101', 'pagina=1&de=2026-02-31', 'pagina=1&de=2026-02-01&ate=2026-01-01']) await api('GET', '/api/diarios?' + query, undefined, token, 400);
});
test('navegador: fluxos, rascunhos com fotos, teclado, paginação e responsividade', { skip: process.env.TEST_BROWSER !== '1', timeout: 120000 }, async () => {
  const { spawn } = require('node:child_process');
  const vite = spawn(process.execPath, ['front-login/node_modules/vite/bin/vite.js', 'front-login', '--host', '127.0.0.1', '--port', '5179', '--strictPort'], { env: { ...process.env, VITE_API_URL: base, VITE_USE_MOCK: 'false' }, stdio: ['ignore', 'pipe', 'pipe'] });
  let logs = ''; vite.stdout.on('data', b => logs += b); vite.stderr.on('data', b => logs += b);
  try {
    for (let i = 0; i < 100; i++) { try { if ((await fetch('http://127.0.0.1:5179')).ok) break; } catch {} await new Promise(r => setTimeout(r, 50)); if (i === 99) throw new Error(logs); }
    await require('./navegador.cjs')('http://127.0.0.1:5179', base);
  } finally { vite.kill('SIGTERM'); await once(vite, 'exit').catch(() => {}); }
});
test('migração preserva clientes individuais, compartilhados e sem vínculo', async () => {
  const { Client } = require('pg'); const { readFile } = require('node:fs/promises'); const { randomBytes } = require('node:crypto');
  const schema = 'legado_' + randomBytes(8).toString('hex'); const db = new Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  try {
    await db.query(`CREATE SCHEMA "${schema}"`); await db.query(`SET search_path TO "${schema}"`);
    for (const nome of ['20261020122001_init', '20261028021101_campos_extras_rdo_projeto']) await db.query(await readFile(`prisma/migrations/${nome}/migration.sql`, 'utf8'));
    await db.query(`INSERT INTO "Engenheiro" (id, nome, email, senha, "atualizadoEm") VALUES ('e1','Um','um@example.com','hash',now()),('e2','Dois','dois@example.com','hash',now());
      INSERT INTO "Cliente" (id,nome,email,telefone) VALUES ('solo','Individual','solo@example.com','11912345678'),('shared','Compartilhado','shared@example.com','11912345678'),('orphan','Sem vínculo','orphan@example.com','11912345678');
      INSERT INTO "Projeto" (id,titulo,status,prioridade,"clienteId","engenheiroId","atualizadoEm") VALUES ('p1','Projeto 1','planejamento','media','solo','e1',now()),('p2','Projeto 2','planejamento','media','shared','e1',now()),('p3','Projeto 3','planejamento','media','shared','e2',now());`);
    await db.query(await readFile('prisma/migrations/20261129220000_privacidade_uploads/migration.sql', 'utf8'));
    const { rows } = await db.query('SELECT c.id, c."donoId", count(a."engenheiroId")::int AS acessos FROM "Cliente" c LEFT JOIN "ClienteAcesso" a ON a."clienteId"=c.id GROUP BY c.id ORDER BY c.id');
    assert.deepEqual(rows, [{ id: 'orphan', donoId: null, acessos: 0 }, { id: 'shared', donoId: null, acessos: 2 }, { id: 'solo', donoId: 'e1', acessos: 1 }]);
    assert.equal((await db.query('SELECT count(*)::int AS n FROM "Projeto"')).rows[0].n, 3);
  } finally { await db.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`); await db.end(); }
});
test('limpeza remove só uploads temporários expirados e mantém fotos confirmadas', async () => {
  const projeto = (await api('GET', '/api/projetos'))[0];
  const form = new FormData(); form.append('arquivo', new Blob([Buffer.from([0x89,0x50,0x4e,0x47])]), 'expirada.png');
  const arquivo = await api('POST', `/api/projetos/${projeto.id}/arquivos?temporario=true`, form, token, 201);
  await prisma.arquivo.update({ where: { id: arquivo.id }, data: { criadoEm: new Date(Date.now() - 25 * 60 * 60 * 1000) } });
  await require('../src/services/arquivosService').limparTemporarios();
  assert.equal(await prisma.arquivo.findUnique({ where: { id: arquivo.id } }), null);
  assert.equal((await fetch(base + arquivo.caminho, { headers: { Authorization: 'Bearer ' + token } })).status, 404);
  assert.ok((await prisma.arquivo.count({ where: { projetoId: projeto.id, temporario: false } })) >= 1);
});
test('orçamento: centavos, BDI, edição concorrente e exclusão autorizada', async () => {
  const projeto = (await api('GET', '/api/projetos'))[0];
  const dados = { nome: 'Orçamento detalhado', bdi: '20.00', itens: [{ descricao: 'Piso cerâmico', unidade: 'm²', qtd: '2.345', preco: '10.11' }] };
  const o = await api('POST', `/api/projetos/${projeto.id}/orcamentos`, dados, token, 201);
  assert.equal(o.valor, 28.45); assert.equal(o.subtotal, '23.71'); assert.equal(o.itens[0].total, '23.71');
  await api('PUT', '/api/orcamentos/' + o.id, { ...dados, revisao: 1 }, outroToken, 404);
  const novo = await api('PUT', '/api/orcamentos/' + o.id, { ...dados, bdi: 0, revisao: 1 });
  assert.equal(novo.revisao, 2); assert.equal(novo.valor, 23.71);
  await api('PUT', '/api/orcamentos/' + o.id, { ...dados, revisao: 1 }, token, 409);
  await api('POST', `/api/projetos/${projeto.id}/orcamentos`, { ...dados, itens: [{ descricao: 'Inválido', unidade: 'un', qtd: -1, preco: 10 }] }, token, 400);
  await api('DELETE', `/api/orcamentos/${o.id}?revisao=2`, undefined, outroToken, 404);
  await api('DELETE', `/api/orcamentos/${o.id}?revisao=1`, undefined, token, 409);
  await api('DELETE', `/api/orcamentos/${o.id}?revisao=2`, undefined, token, 204);
});
test('relatórios privados: CSV protegido contra fórmulas, PDF e filtros por ID', async () => {
  const projeto=(await api('GET','/api/projetos'))[0];
  await api('PUT','/api/projetos/'+projeto.id,{titulo:'=Projeto para exportação'});
  const r=await api('POST','/api/relatorios',{tipo:'projetos',projeto:projeto.id,formato:'csv'},token,201);
  const response=await fetch(base+`/api/relatorios/${r.id}/download`,{headers:{Authorization:'Bearer '+token}});
  const csv=await response.text();assert.ok(csv.includes("'=Projeto para exportação"));assert.ok(csv.includes('Cliente'));
  await api('GET',`/api/relatorios/${r.id}/download`,undefined,outroToken,404);
  assert.deepEqual(await api('GET','/api/relatorios',undefined,outroToken),[]);
  await api('POST','/api/relatorios',{tipo:'diarios',de:'2026-02-31'},token,400);
  const pdf=await api('POST','/api/relatorios',{tipo:'orcamentos',projeto:projeto.id,formato:'pdf'},token,201);
  const bytes=Buffer.from(await (await fetch(base+`/api/relatorios/${pdf.id}/download`,{headers:{Authorization:'Bearer '+token}})).arrayBuffer());assert.equal(bytes.subarray(0,5).toString(),'%PDF-');assert.ok(bytes.length>1000);
  const o=(await api('GET','/api/orcamentos'))[0];const orc=await fetch(base+`/api/orcamentos/${o.id}/pdf`,{headers:{Authorization:'Bearer '+token}});assert.equal(orc.headers.get('content-type'),'application/pdf');assert.equal(orc.status,200);
  await api('DELETE','/api/relatorios/'+r.id,undefined,token,204);
});
test('histórico de documentos mantém duas versões com download privado', async()=>{
  const p=(await api('GET','/api/projetos'))[0];const versoes=[];
  for(let i=0;i<2;i++){const f=new FormData();f.append('arquivo',new Blob(['%PDF-1.4 teste '+i]),'memorial.pdf');versoes.push(await api('POST',`/api/projetos/${p.id}/arquivos`,f,token,201));}
  assert.equal(versoes[1].versao,versoes[0].versao+1);
  const arquivos=await api('GET',`/api/projetos/${p.id}/arquivos`);assert.equal(arquivos.filter(a=>a.nome==='memorial.pdf').length,2);
  await api('GET',`/api/projetos/${p.id}/arquivos`,undefined,outroToken,404);
});
test('Kanban modifica somente a etapa e detecta movimentação concorrente',async()=>{
  const p=(await api('GET','/api/projetos'))[0];
  await api('PUT',`/api/projetos/${p.id}/status`,{status:'em_andamento',statusAnterior:p.status},outroToken,404);
  await api('PUT',`/api/projetos/${p.id}/status`,{status:'em_andamento',statusAnterior:p.status});
  await api('PUT',`/api/projetos/${p.id}/status`,{status:'concluido',statusAnterior:p.status},token,409);
  const atual=(await api('GET','/api/projetos'))[0];assert.equal(atual.dataInicio,p.dataInicio);assert.equal(atual.cliente.id,p.cliente.id);assert.equal(atual.status,'em_andamento');
});
test('SINAPI importa CSV com origem, evita duplicação e isola referências por usuário',async()=>{
  const corpo='codigo;descricao;unidade;preco\r\n123;"Cimento; Portland";saco;38,50\r\n456;Sem preço;un;0\r\n';
  async function importar(csv=corpo,expected=201){const f=new FormData();f.append('arquivo',new Blob([csv]),'sinapi.csv');f.append('uf','PI');f.append('competencia','2026-10');f.append('regime','nao_desonerado');f.append('fonte','https://www.caixa.gov.br/Downloads/sinapi/arquivo.xlsx');return api('POST','/api/sinapi/importar',f,token,expected);}
  const t=await importar();const repetida=await importar();assert.equal(t.id,repetida.id);assert.equal(t.hash.length,64);
  const itens=await api('GET',`/api/sinapi?tabelaId=${t.id}&busca=123`);assert.equal(itens[0].preco,'38.5');
  assert.equal((await api('GET',`/api/sinapi?tabelaId=${t.id}&busca=456`))[0].preco,null);
  assert.deepEqual(await api('GET','/api/sinapi/tabelas',undefined,outroToken),[]);
  await api('GET',`/api/sinapi?tabelaId=${t.id}`,undefined,outroToken,404);
  await importar('codigo;descricao;unidade;preco\n123;A;un;1\n123;B;un;2',400);
});
test('WhatsApp: configuração, envio idempotente e webhook assinado sem mensagens reais',async()=>{
  const originalFetch=global.fetch;const nomes=['WHATSAPP_TOKEN','WHATSAPP_PHONE_ID','WHATSAPP_API_VERSION','WHATSAPP_TEMPLATE_NAME','WHATSAPP_APP_SECRET','WHATSAPP_VERIFY_TOKEN'];const antigas=Object.fromEntries(nomes.map(n=>[n,process.env[n]]));let chamadas=0;
  const o=(await api('GET','/api/orcamentos'))[0];const dados={orcamentoId:o.id,revisao:o.revisao,chave:'teste-whatsapp-chave-123456',consentimento:true};
  try{
    for(const n of nomes)delete process.env[n];await api('POST','/api/whatsapp/enviar-orcamento',dados,token,503);
    Object.assign(process.env,{WHATSAPP_TOKEN:'token-falso-de-teste',WHATSAPP_PHONE_ID:'123456',WHATSAPP_API_VERSION:'v23.0',WHATSAPP_TEMPLATE_NAME:'orcamento',WHATSAPP_APP_SECRET:'segredo-teste',WHATSAPP_VERIFY_TOKEN:'verificacao-teste'});
    global.fetch=async(url,options)=>{if(String(url).startsWith('https://graph.facebook.com/')){chamadas++;const body=JSON.parse(options.body);assert.equal(body.type,'template');assert.equal(body.template.components[0].parameters.length,4);return new Response(JSON.stringify({messages:[{id:'wamid.teste'}]}),{status:200});}return originalFetch(url,options);};
    await api('POST','/api/whatsapp/enviar-orcamento',{...dados,consentimento:false},token,400);
    await api('POST','/api/whatsapp/enviar-orcamento',dados,outroToken,404);
    const envio=await api('POST','/api/whatsapp/enviar-orcamento',dados,token,202);assert.equal(envio.status,'aceito');
    await api('POST','/api/whatsapp/enviar-orcamento',dados,token,202);assert.equal(chamadas,1);
    const desafio=await originalFetch(base+'/api/whatsapp/webhook?hub.mode=subscribe&hub.verify_token=verificacao-teste&hub.challenge=123');assert.equal(await desafio.text(),'123');
    const {createHmac}=require('node:crypto');
    async function evento(status,timestamp,assinado=true){const body=JSON.stringify({object:'whatsapp_business_account',entry:[{changes:[{value:{metadata:{phone_number_id:'123456'},statuses:[{id:'wamid.teste',status,timestamp}]}}]}]});const r=await originalFetch(base+'/api/whatsapp/webhook',{method:'POST',headers:{'Content-Type':'application/json',...(assinado?{'X-Hub-Signature-256':'sha256='+createHmac('sha256','segredo-teste').update(body).digest('hex')}:{})},body});assert.equal(r.status,assinado?200:403);}
    await evento('read','200');await evento('sent','100');await evento('failed','201');await evento('delivered','300',false);
    const envios=await api('GET','/api/whatsapp/envios?orcamentoId='+o.id);assert.equal(envios[0].status,'read');assert.deepEqual(await api('GET','/api/whatsapp/envios',undefined,outroToken),[]);
    global.fetch=async(url,options)=>{if(String(url).startsWith('https://graph.facebook.com/')){chamadas++;throw Error('timeout simulado');}return originalFetch(url,options);};
    const incerto=await api('POST','/api/whatsapp/enviar-orcamento',{...dados,chave:'teste-incerteza-123456'},token,202);assert.equal(incerto.status,'incerto');
    await api('POST','/api/whatsapp/enviar-orcamento',{...dados,chave:'teste-incerteza-123456'},token,202);assert.equal(chamadas,2);
    await api('POST',`/api/whatsapp/envios/${incerto.id}/revisar`,{confirmacao:'nao_enviado'},outroToken,409);
    await api('POST',`/api/whatsapp/envios/${incerto.id}/revisar`,{},token,400);
    const revisado=await api('POST',`/api/whatsapp/envios/${incerto.id}/revisar`,{confirmacao:'nao_enviado'});assert.equal(revisado.status,'revisado');
  }finally{global.fetch=originalFetch;for(const [n,v]of Object.entries(antigas)){if(v===undefined)delete process.env[n];else process.env[n]=v;}}
});
test('ART: ficha auxiliar, estados exigem anexo e edição é privada',async()=>{
  const p=(await api('GET','/api/projetos'))[0];const anexo=(await api('GET',`/api/projetos/${p.id}/arquivos`)).find(a=>a.nome==='memorial.pdf');
  const dados={projetoId:p.id,registroProfissional:'12345',uf:'PI',atividade:'Execução de obra',objeto:'Construção de residência',valorContrato:'15000.00',dataInicio:'2026-01-01',status:'rascunho'};
  await api('POST','/api/arts',{...dados,dataInicio:''},token,400);
  const a=await api('POST','/api/arts',dados,token,201);assert.equal(a.revisao,1);
  await api('PUT','/api/arts/'+a.id,{...dados,revisao:1},outroToken,404);
  await api('PUT','/api/arts/'+a.id,{...dados,revisao:1,status:'registrada'},token,400);
  await api('PUT','/api/arts/'+a.id,{...dados,revisao:1,status:'registrada',numero:'ART-12345',dataRegistro:'2026-01-01',anexoId:anexo.id});
  await api('PUT','/api/arts/'+a.id,{...dados,revisao:1},token,409);
  await api('DELETE',`/api/arts/${a.id}?revisao=2`,undefined,token,409);
  assert.deepEqual(await api('GET','/api/arts',undefined,outroToken),[]);
  const pdf=await fetch(base+`/api/arts/${a.id}/pdf`,{headers:{Authorization:'Bearer '+token}});assert.equal(pdf.status,200);assert.equal(Buffer.from(await pdf.arrayBuffer()).subarray(0,5).toString(),'%PDF-');
});
test('navegador produção: novos módulos, PDF e fila offline persistente com foto', {skip:process.env.TEST_BROWSER!=='1',timeout:180000},async()=>{
  const {spawn,spawnSync}=require('node:child_process');
  const build=spawnSync(process.execPath,['node_modules/vite/bin/vite.js','build'],{cwd:'front-login',env:{...process.env,NODE_ENV:'production',VITE_API_URL:base,VITE_USE_MOCK:'false'},encoding:'utf8'});assert.equal(build.status,0,build.stderr);
  const worker=spawnSync(process.execPath,['front-login/scripts/offline-build.mjs'],{encoding:'utf8'});assert.equal(worker.status,0,worker.stderr);
  const preview=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','5180','--strictPort'],{cwd:'front-login',stdio:['ignore','pipe','pipe']});let logs='';preview.stdout.on('data',b=>logs+=b);preview.stderr.on('data',b=>logs+=b);
  try{for(let i=0;i<100;i++){try{if((await fetch('http://127.0.0.1:5180')).ok)break;}catch{}await new Promise(r=>setTimeout(r,50));if(i===99)throw Error(logs);}await require('./modulos-navegador.cjs')('http://127.0.0.1:5180',base);}finally{preview.kill('SIGTERM');await once(preview,'exit').catch(()=>{});}
});
