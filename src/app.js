const express = require('express');
// Precisa ser importado depois do express e antes de qualquer rota ser registrada.
require('express-async-errors');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const fs = require('node:fs');
const path = require('node:path');
const { Readable } = require('node:stream');
const { pipeline } = require('node:stream/promises');
const env = require('./config/env');
const rotas = require('./routes');
const naoEncontrado = require('./middlewares/naoEncontrado');
const tratadorErros = require('./middlewares/tratadorErros');

fs.mkdirSync(env.uploadDir, { recursive: true });

const app = express();

app.use(helmet(env.serveFrontend ? { contentSecurityPolicy: { directives: { imgSrc: ["'self'", 'data:', 'blob:'] } } } : {}));
app.use(cors({ origin: env.corsOrigem }));
app.use(morgan(env.ehProducao ? 'combined' : 'dev', { skip: req => req.path === '/api/whatsapp/webhook' }));
app.use(express.json({ limit: '2mb', verify: (req, res, buffer) => { if (req.originalUrl.split('?')[0] === '/api/whatsapp/webhook') req.rawBody = Buffer.from(buffer); } }));

app.get('/uploads/:nome', require('./middlewares/autenticarToken'), async (req, res) => {
  const arquivo = await require('./services/arquivosService').obterConteudo(req.params.nome, req.usuario.sub);
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Content-Disposition', `${['jpg', 'jpeg', 'png'].includes(arquivo.tipo) ? 'inline' : 'attachment'}; filename*=UTF-8''${encodeURIComponent(arquivo.nome)}`);
  if (arquivo.armazenamento === 'supabase') {
    const resposta = await require('./services/armazenamentoService').baixarRemoto(path.basename(arquivo.caminho));
    res.type(arquivo.tipo);
    await pipeline(Readable.fromWeb(resposta.body), res);
    return;
  }
  res.sendFile(path.basename(arquivo.caminho), { root: env.uploadDir, dotfiles: 'deny' }, erro => {
    if (erro && !res.headersSent) res.status(404).json({ message: 'Arquivo indisponível.' });
  });
});

app.use(rotas);
if (env.serveFrontend) require('./frontend')(app);

app.use(naoEncontrado);
app.use(tratadorErros);

module.exports = app;
