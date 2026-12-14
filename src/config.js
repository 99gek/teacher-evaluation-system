import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const envFile = fileURLToPath(new URL('../.env', import.meta.url));

// Reads the settings from .env and the environment. Values set in the environment win over .env.
export function loadConfig(env = process.env) {
  if (env === process.env && existsSync(envFile)) process.loadEnvFile(envFile);
  const pbEmail = env.PB_ADMIN_EMAIL, pbPassword = env.PB_ADMIN_PASSWORD;
  if (!pbEmail || !pbPassword) throw new Error('PB_ADMIN_EMAIL and PB_ADMIN_PASSWORD are missing. Run "npm run setup" to make the .env file.');
  const port = Number(env.PORT || 3000);
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error(`PORT must be a port number, not "${env.PORT}".`);
  const pbHttp = env.PB_HTTP || '127.0.0.1:8090';
  // NFR-15: only this computer can reach the database; the users reach it through the web server.
  if (!/^127\.0\.0\.1:\d+$/.test(pbHttp)) throw new Error(`PB_HTTP must be 127.0.0.1:<port>, not "${pbHttp}".`);
  return { port, pbHttp, pbUrl: `http://${pbHttp}`, pbEmail, pbPassword, scoring: env.SCORING || 'weighted', secureCookie: env.HTTPS === 'true' };
}
