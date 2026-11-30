// Uso administrativo local: não é exposto pela API.
require('dotenv').config();
const prisma = require('../src/lib/prisma');
(async () => {
  const [clienteId, engenheiroId] = process.argv.slice(2);
  if (clienteId === '--listar') {
    console.table(await prisma.cliente.findMany({ where: { acessos: { none: {} } }, select: { id: true, nome: true } }));
    return;
  }
  if (!clienteId || !engenheiroId) throw new Error('Uso: node scripts/clientes-atribuir.js --listar OU <clienteId> <engenheiroId>');
  await prisma.$transaction(async db => {
    await db.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${clienteId}))`;
    const cliente = await db.cliente.findFirst({ where: { id: clienteId, acessos: { none: {} } } });
    const engenheiro = await db.engenheiro.findUnique({ where: { id: engenheiroId } });
    if (!cliente || !engenheiro) throw new Error('Cliente sem acesso ou engenheiro não encontrado.');
    await db.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${cliente.email}))`;
    if (await db.cliente.findFirst({ where: { email: cliente.email, acessos: { some: { engenheiroId } } } })) throw new Error('A carteira já contém um cliente com este e-mail.');
    await db.cliente.update({ where: { id: clienteId }, data: { donoId: engenheiroId, acessos: { create: { engenheiroId } } } });
  });
  console.log('Cliente atribuído à carteira informada.');
})().catch(e => { console.error(e.message); process.exitCode = 1; }).finally(() => prisma.$disconnect());
