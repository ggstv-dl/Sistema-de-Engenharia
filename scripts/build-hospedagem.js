const { spawnSync } = require('node:child_process');
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const env = { ...process.env, VITE_API_URL: '/', VITE_USE_MOCK: 'false' };
for (const args of [['exec', '--', 'prisma', 'generate'], ['--prefix', 'front-login', 'ci', '--include=dev'], ['--prefix', 'front-login', 'run', 'build']]) {
  const resultado = spawnSync(npm, args, { env, stdio: 'inherit' });
  if (resultado.status !== 0) process.exit(resultado.status || 1);
}
