const env = require('./config/env');
const app = require('./app');
const prisma = require('./lib/prisma');

const servidor = require('node:http').createServer(app);
require('./services/armazenamentoService').verificar().then(() => {
  servidor.listen(env.porta, () => console.log(`CRM API disponível em http://localhost:${env.porta}`));
}).catch(async erro => {
  console.error('Falha ao iniciar armazenamento:', erro.message);
  await prisma.$disconnect();
  process.exit(1);
});

const arquivos = require('./services/arquivosService');
const limpar = () => arquivos.limparTemporarios().catch(e => console.error('Falha na limpeza dos uploads temporários:', e.message));
limpar();
const limpeza = setInterval(limpar, 60 * 60 * 1000);
limpeza.unref();
let encerrando = false;

function encerrarServidor() {
  if (encerrando) return;
  encerrando = true;
  clearInterval(limpeza);

  servidor.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', encerrarServidor);
process.on('SIGTERM', encerrarServidor);
