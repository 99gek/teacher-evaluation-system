// npm run setup: installs PocketBase, makes .env, prepares the database and loads the sample data.
// It is safe to run again: each step is done only when it is necessary.
// npm run reset: deletes all data first, then does the same.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, chmodSync } from 'node:fs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname, basename } from 'node:path';
import { randomBytes, createHash } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { root, PB_VERSION, PB_SHA256, pocketbasePath, dataDir } from './paths.js';
import { runCommand, serve, freePort, checkFree } from './pocketbase.js';
import { seed } from './seed.js';
import { loadConfig } from '../src/config.js';
import { Database } from '../src/core/Database.js';

const OS = { win32: 'windows', linux: 'linux', darwin: 'darwin' };
const ARCH = { x64: 'amd64', arm64: 'arm64' };

async function installPocketBase() {
  const exe = pocketbasePath();
  if (existsSync(exe)) return;
  const os = OS[process.platform], arch = ARCH[process.arch];
  const sha256 = PB_SHA256[`${os}_${arch}`];
  if (!sha256) throw new Error(`PocketBase has no download for ${process.platform} ${process.arch}.`);
  const file = `pocketbase_${PB_VERSION}_${os}_${arch}.zip`;
  console.log(`Downloading ${file} (about 12 MB, one time only). This can take some minutes. Please wait.`);
  // The download link that pocketbase.io/docs gives for this release.
  const res = await fetch(`https://ganigeorgiev.com/meta/pocketbase/pocketbase/download/v${PB_VERSION}/${file}`);
  if (!res.ok) throw new Error(`The download of PocketBase failed (HTTP ${res.status}).`);
  const data = Buffer.from(await res.arrayBuffer());
  if (createHash('sha256').update(data).digest('hex') !== sha256) throw new Error(`The checksum of ${file} is not correct. The file was not installed.`);
  const tmp = await mkdtemp(join(tmpdir(), 'te-pocketbase-'));
  try {
    const zip = join(tmp, file);
    await writeFile(zip, data);
    // Only the executable: the zip also has a license and a changelog.
    // Windows 10 and later have bsdtar, which reads zip files.
    if (os === 'windows') execFileSync(join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'tar.exe'), ['-xf', zip, '-C', dirname(exe), basename(exe)]);
    else { execFileSync('unzip', ['-o', zip, basename(exe), '-d', dirname(exe)]); chmodSync(exe, 0o755); }
  } finally {
    await rm(tmp, { recursive: true, force: true });
  }
}

function makeEnv() {
  const env = join(root, '.env');
  const source = existsSync(env) ? env : join(root, '.env.example');
  if (source === env && !/^PB_ADMIN_PASSWORD=\s*$/m.test(readFileSync(env, 'utf8'))) return;
  const text = readFileSync(source, 'utf8')
    .replace(/^PB_ADMIN_PASSWORD=.*$/m, `PB_ADMIN_PASSWORD=${randomBytes(24).toString('hex')}`);
  writeFileSync(env, text, { mode: 0o600 });
  console.log('Made .env with a random PocketBase superuser password.');
}

// The sample data goes only into an empty database, so a second run does not change real data.
// Stops if a program uses the database file.
function checkUnlocked(file) {
  if (!existsSync(file)) return;
  let db;
  try {
    db = new DatabaseSync(file, { timeout: 0 });
    db.exec('PRAGMA locking_mode=EXCLUSIVE; BEGIN IMMEDIATE; ROLLBACK');
  } catch {
    throw new Error('The server is running. Stop it first, then run npm run reset again.');
  } finally {
    db?.close();
  }
}

async function loadSampleData(config) {
  const http = `127.0.0.1:${await freePort()}`;
  const pocketbase = await serve(http);
  try {
    const db = Database.getInstance(`http://${http}`);
    await db.connect(config.pbEmail, config.pbPassword);
    if ((await db.list('users', '', {}, { limit: 1 })).length) return console.log('The database has data. The sample data was not loaded.');
    await seed(db);
    console.log('Loaded the sample data. Password of each account: password123');
  } finally {
    pocketbase.kill();
  }
}

try {
  await installPocketBase();
  makeEnv();
  const config = loadConfig();
  if (process.argv.includes('--reset')) {
    await checkFree(config.pbHttp); // the server must not run
    checkUnlocked(join(dataDir, 'data.db')); // also if the server uses a different address
    await rm(dataDir, { recursive: true, force: true });
    console.log('Deleted all data.');
  }
  runCommand('migrate', 'up');
  // PocketBase reads a value that starts with '-' as an option.
  if (config.pbPassword.startsWith('-')) throw new Error('PB_ADMIN_PASSWORD in .env must not start with "-".');
  runCommand('superuser', 'upsert', config.pbEmail, config.pbPassword);
  await loadSampleData(config);
  console.log('Setup is complete. Start the system with: npm start');
} catch (e) {
  console.error(`Setup stopped: ${e.message}`);
  process.exitCode = 1;
}
