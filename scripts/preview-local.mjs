import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const stateFile = join(tmpdir(), 'cf-workers-references-preview.json');

function parseArgs(argv) {
  let timeoutMinutes = Number(process.env.PREVIEW_TIMEOUT_MINUTES ?? 10);
  let preferredPort = Number(process.env.PREVIEW_PORT ?? 8787);
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--timeout' && argv[i + 1]) timeoutMinutes = Number(argv[++i]);
    else if (arg.startsWith('--timeout=')) timeoutMinutes = Number(arg.slice('--timeout='.length));
    else if (arg === '--port' && argv[i + 1]) preferredPort = Number(argv[++i]);
    else if (arg.startsWith('--port=')) preferredPort = Number(arg.slice('--port='.length));
  }
  if (!Number.isFinite(timeoutMinutes) || timeoutMinutes <= 0) {
    throw Error('无效的 --timeout 分钟数，必须大于 0');
  }
  if (!Number.isInteger(preferredPort) || preferredPort < 0 || preferredPort > 65535) {
    throw Error('无效的 --port 端口号');
  }
  return { timeoutMinutes, preferredPort };
}

function isAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function killGroup(pid, signal = 'SIGTERM') {
  if (!Number.isInteger(pid) || pid <= 0) return;
  try {
    process.kill(process.platform === 'win32' ? pid : -pid, signal);
  } catch {}
}

async function stopExistingPreview() {
  if (!existsSync(stateFile)) return;
  try {
    const prev = JSON.parse(readFileSync(stateFile, 'utf8'));
    const targetPid = Number(prev?.pid);
    if (isAlive(targetPid)) {
      console.log(`正在回收上一个本地预览实例 (PID ${targetPid}, port ${prev.port})...`);
      killGroup(targetPid, 'SIGTERM');
      for (let i = 0; i < 20 && isAlive(targetPid); i++) {
        await new Promise((r) => setTimeout(r, 100));
      }
      if (isAlive(targetPid)) killGroup(targetPid, 'SIGKILL');
    }
  } catch {}
  try {
    rmSync(stateFile, { force: true });
  } catch {}
}

async function findAvailablePort(preferredPort) {
  const tryListen = (port) =>
    new Promise((resolve, reject) => {
      const probe = createServer();
      probe.once('error', reject);
      probe.listen(port, '127.0.0.1', () => {
        const chosen = probe.address().port;
        probe.close(() => resolve(chosen));
      });
    });

  if (preferredPort > 0) {
    try {
      return await tryListen(preferredPort);
    } catch {
      return await tryListen(0);
    }
  }
  return await tryListen(0);
}

async function main() {
  const { timeoutMinutes, preferredPort } = parseArgs(process.argv.slice(2));
  if (!existsSync('dist/build.json')) {
    console.error('dist/build.json 不存在，请先执行 npm run build');
    process.exit(1);
  }

  await stopExistingPreview();
  const port = await findAvailablePort(preferredPort);
  const origin = `http://127.0.0.1:${port}`;
  let logs = '';

  const child = spawn(
    process.execPath,
    [
      'node_modules/wrangler/bin/wrangler.js',
      'dev',
      '--local',
      '--ip',
      '127.0.0.1',
      '--port',
      String(port),
      '--inspector-port',
      '0',
    ],
    {
      stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...process.env, WRANGLER_SEND_METRICS: 'false' },
      detached: process.platform !== 'win32',
    },
  );
  child.stdout.on('data', (chunk) => (logs = (logs + chunk).slice(-4000)));
  child.stderr.on('data', (chunk) => (logs = (logs + chunk).slice(-4000)));

  writeFileSync(
    stateFile,
    JSON.stringify({ pid: child.pid, port, startedAt: new Date().toISOString() }),
  );

  let timer;
  let cleaning = false;
  const cleanup = async (reason, code = 0) => {
    if (cleaning) return;
    cleaning = true;
    clearTimeout(timer);
    if (reason) console.log(reason);
    if (child.exitCode === null) {
      killGroup(child.pid, 'SIGTERM');
      const closed = await Promise.race([
        once(child, 'exit').then(() => true),
        new Promise((r) => setTimeout(() => r(false), 1500)),
      ]);
      if (!closed && child.exitCode === null) {
        killGroup(child.pid, 'SIGKILL');
        await Promise.race([once(child, 'exit'), new Promise((r) => setTimeout(r, 500))]);
      }
    }
    try {
      const current = JSON.parse(readFileSync(stateFile, 'utf8'));
      if (current?.pid === child.pid) rmSync(stateFile, { force: true });
    } catch {}
    process.exit(code);
  };

  process.once('SIGINT', () => cleanup('\n收到中断信号，已关闭本地预览服务。', 0));
  process.once('SIGTERM', () => cleanup('收到停止信号，已关闭本地预览服务。', 0));

  let ready = false;
  for (let i = 0; i < 120; i++) {
    if (child.exitCode !== null) break;
    try {
      ready = (await fetch(`${origin}/build.json`)).ok;
    } catch {}
    if (ready) break;
    await new Promise((r) => setTimeout(r, 250));
  }

  if (!ready) {
    console.error(`Wrangler 本地预览启动失败:\n${logs}`);
    await cleanup('', 1);
    return;
  }

  const timeoutMs = Math.max(100, Math.round(timeoutMinutes * 60 * 1000));
  const stopAt = new Date(Date.now() + timeoutMs).toLocaleTimeString('zh-CN', { hour12: false });
  console.log(`本地预览已就绪: ${origin}/`);
  console.log(`超时自动关闭: ${timeoutMinutes} 分钟（预计 ${stopAt} 自动退出释放端口）`);

  timer = setTimeout(() => {
    cleanup(`本地预览已运行满 ${timeoutMinutes} 分钟，自动关闭并释放端口 ${port}。`, 0);
  }, timeoutMs);

  const [code, signal] = await once(child, 'exit');
  if (!cleaning) {
    await cleanup(
      `Wrangler 进程提前退出 (${(signal || code) ?? 0})。`,
      code && code !== 0 ? code : 0,
    );
  }
}

main().catch((err) => {
  console.error(err?.message || err);
  process.exit(1);
});
