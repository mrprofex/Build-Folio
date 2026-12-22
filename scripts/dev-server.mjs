import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const nextBin = path.join(rootDir, 'node_modules', '.bin', 'next');

const rawArgs = process.argv.slice(2);
const mode = rawArgs[0] === 'start' ? 'start' : 'dev';
const inputArgs = rawArgs[0] === 'start' || rawArgs[0] === 'dev' ? rawArgs.slice(1) : rawArgs;

let port = process.env.PORT || '3000';
let hostname = '0.0.0.0';
const forwardedArgs = [];

for (let i = 0; i < inputArgs.length; i += 1) {
  const arg = inputArgs[i];

  if (arg === '--host' || arg === '--hostname' || arg === '-H') {
    const next = inputArgs[i + 1];
    if (next && !next.startsWith('-')) {
      hostname = next;
      i += 1;
    } else {
      hostname = '0.0.0.0';
    }
    continue;
  }

  if (arg.startsWith('--host=')) {
    hostname = arg.slice('--host='.length) || '0.0.0.0';
    continue;
  }

  if (arg.startsWith('--hostname=')) {
    hostname = arg.slice('--hostname='.length) || '0.0.0.0';
    continue;
  }

  if (arg === '--port' || arg === '-p') {
    const next = inputArgs[i + 1];
    if (next && !next.startsWith('-')) {
      port = next;
      i += 1;
    }
    continue;
  }

  if (arg.startsWith('--port=')) {
    port = arg.slice('--port='.length) || '3000';
    continue;
  }

  if (arg === '--strictPort' || arg === '--open') {
    continue;
  }

  forwardedArgs.push(arg);
}

const args = [mode, '-p', String(port), '-H', hostname, ...forwardedArgs];

const child = spawn(nextBin, args, {
  cwd: rootDir,
  stdio: 'inherit',
  shell: false,
  env: {
    ...process.env,
    PORT: String(port),
  },
});

for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
  process.on(signal, () => {
    if (!child.killed) {
      child.kill(signal);
    }
  });
}

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});

child.on('error', (err) => {
  console.error('Failed to start Next.js server:', err);
  process.exit(1);
});
