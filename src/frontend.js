const express = require('express');
const fs = require('node:fs');
const path = require('node:path');

function servirFrontend(app, pasta = path.resolve(__dirname, '../front-login/dist')) {
  if (!fs.existsSync(path.join(pasta, 'index.html'))) throw new Error('Compile o frontend com npm run build:deploy antes de iniciar.');
  app.use(express.static(pasta, {
    index: false,
    setHeaders(res, arquivo) {
      // O shell e o SW devem descobrir novas versões; assets têm hash no nome.
      res.setHeader('Cache-Control', arquivo.includes(`${path.sep}assets${path.sep}`) ? 'public, max-age=31536000, immutable' : 'no-cache');
    },
  }));
  app.get('*', (req, res, next) => {
    if (/^\/(api|uploads)(\/|$)/.test(req.path) || path.extname(req.path) || !req.accepts('html')) return next();
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(pasta, 'index.html'));
  });
}
module.exports = servirFrontend;
