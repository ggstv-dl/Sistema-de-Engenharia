require('dotenv').config();

const jwt = require('jsonwebtoken');
const path = require('node:path');

if (!process.env.JWT_SECRET) {
  throw new Error('Configure JWT_SECRET no arquivo .env antes de iniciar a API.');
}

// Valor só com dígitos vira número (segundos); o jsonwebtoken o leria como milissegundos.
function lerExpiracao(valor) {
  if (!valor) return '8h';
  return /^\d+$/.test(valor) ? Number(valor) : valor;
}

const jwtExpiraEm = lerExpiracao(process.env.JWT_EXPIRES_IN);

// Falha na inicialização, e não no primeiro login, se o valor for inválido.
try {
  jwt.sign({}, 'validacao', { expiresIn: jwtExpiraEm });
} catch {
  throw new Error('JWT_EXPIRES_IN inválido. Use valores como 8h, 30m ou 3600.');
}

const origens = (process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origem) => origem.trim())
  .filter(Boolean);

const tamanhoInformado = Number(process.env.MAX_FILE_SIZE_MB);
const maxFileSizeMb = Number.isFinite(tamanhoInformado) && tamanhoInformado > 0 ? tamanhoInformado : 10;
const uploadDir = path.resolve(process.cwd(), process.env.UPLOAD_DIR?.trim() || 'uploads');
const storageDriver = process.env.STORAGE_DRIVER?.trim() || 'local';
if (!['local', 'supabase'].includes(storageDriver)) throw new Error('STORAGE_DRIVER deve ser local ou supabase.');
const supabase = {
  url: process.env.SUPABASE_URL?.trim(),
  chave: process.env.SUPABASE_SERVICE_ROLE_KEY?.trim(),
  bucket: process.env.SUPABASE_STORAGE_BUCKET?.trim() || 'engenharia-arquivos',
};
if (storageDriver === 'supabase') {
  let urlValida = false;
  try { const url = new URL(supabase.url); urlValida = url.protocol === 'https:' && !url.username && !url.password && url.pathname === '/' && !url.search && !url.hash; } catch {}
  if (!urlValida || !supabase.chave || !/^[a-zA-Z0-9_-]+$/.test(supabase.bucket)) {
    throw new Error('Configure SUPABASE_URL (HTTPS), SUPABASE_SERVICE_ROLE_KEY e SUPABASE_STORAGE_BUCKET na API.');
  }
}

module.exports = {
  ehProducao: process.env.NODE_ENV === 'production',
  porta: Number(process.env.PORT) || 3000,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiraEm,
  corsOrigem: origens.length === 1 ? origens[0] : origens,
  uploadDir,
  maxFileSizeMb,
  storageDriver,
  supabase,
  serveFrontend: process.env.SERVE_FRONTEND === 'true',
};
