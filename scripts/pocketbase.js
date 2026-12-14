// Runs the PocketBase program of pb/ for npm run setup and npm start.
import { spawn, execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createServer } from 'node:net';
import { pocketbasePath, dataDir, migrationsDir } from './paths.js';

export const freePort = () => new Promise((ok, fail) => {
  const s = createServer().once('error', fail).listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => ok(port)); });
});

// A different program on the port must not pass as our PocketBase at the health check.
export function checkFree(http) {
  const [host, port] = http.split(':');
  return new Promise((ok, fail) => {
    const s = createServer().once('error', () => fail(new Error(`${http} is already in use. Stop the other program or change PB_HTTP in .env.`)))
      .listen(Number(port), host, () => s.close(ok));
  });
}

function executable() {
  const exe = pocketbasePath();
  if (!existsSync(exe)) throw new Error('PocketBase is not installed. Run "npm run setup" first.');
  return exe;
}

// One PocketBase command that ends by itself, for example 'migrate up'.
export function runCommand(...args) {
  execFileSync(executable(), [...args, '--dir', dataDir, '--migrationsDir', migrationsDir], { stdio: ['ignore', 'ignore', 'inherit'] });
}

// Starts 'pocketbase serve' on http (127.0.0.1:<port>) and waits until /api/health answers.
// Returns the child process; stop it with child.kill().
export async function serve(http, ms = 15000) {
  await checkFree(http);
  const child = spawn(executable(), ['serve', '--automigrate=false', '--http', http, '--dir', dataDir, '--migrationsDir', migrationsDir], { stdio: ['ignore', 'ignore', 'inherit'] });
  let exit = null;
  child.once('exit', (code) => { exit = code ?? 'signal'; });
  for (const end = Date.now() + ms; Date.now() < end; await new Promise((r) => setTimeout(r, 100))) {
    if (exit !== null) throw new Error(`PocketBase stopped (exit code ${exit}).`);
    try { if ((await fetch(`http://${http}/api/health`)).ok) return child; } catch { /* not ready yet */ }
  }
  child.kill();
  throw new Error(`PocketBase did not start on ${http}.`);
}
