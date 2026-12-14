// npm start: starts PocketBase (127.0.0.1 only, NFR-15), connects to it and starts the web server.
import { loadConfig } from './config.js';
import { Database } from './core/Database.js';
import { createApp } from './app.js';
import { listen } from './listen.js';
import { serve } from '../scripts/pocketbase.js';

let pocketbase = null;
let stopping = false;
const stopPocketBase = () => { if (pocketbase?.exitCode === null) pocketbase.kill(); };
const fail = (message) => { console.error(message); stopPocketBase(); process.exit(1); };

process.once('exit', stopPocketBase);
// Ctrl+C can reach PocketBase first, so its exit is not an error while the server stops.
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => { stopping = true; process.exit(0); });

try {
  const config = loadConfig();
  pocketbase = await serve(config.pbHttp);
  pocketbase.once('exit', (code) => { if (!stopping) fail(`PocketBase stopped (exit code ${code}). The server stops too.`); });
  const db = Database.getInstance(config.pbUrl);
  await db.connect(config.pbEmail, config.pbPassword);
  const app = createApp({ db, scoring: config.scoring, secureCookie: config.secureCookie });
  listen(app, config.port, fail);
} catch (e) {
  fail(e.message);
}
