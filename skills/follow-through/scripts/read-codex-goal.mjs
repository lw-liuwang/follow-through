import { spawn } from 'node:child_process';

const maxResponseBytes = 256 * 1024;

/** Set FOLLOW_THROUGH_CODEX_BIN to the native executable if PATH only has an npm .cmd shim. */
export async function readCodexGoal(threadId, { timeoutMs = 3500 } = {}) {
  if (typeof threadId !== 'string' || !threadId.trim() || !Number.isFinite(timeoutMs) || timeoutMs <= 0) {
    return null;
  }

  const binary = process.env.FOLLOW_THROUGH_CODEX_BIN || process.env.HUNAN_GRIT_CODEX_BIN ||
    (process.platform === 'win32' ? 'codex.exe' : 'codex');
  let child;
  try {
    child = spawn(binary, ['app-server', '--listen', 'stdio://'], {
      shell: false,
      windowsHide: true,
      stdio: ['pipe', 'pipe', 'ignore'],
    });
  } catch {
    return null;
  }

  return new Promise((resolve) => {
    let settled = false;
    let expectedId = 1;
    let receivedBytes = 0;
    let pending = '';
    const timer = setTimeout(() => finish(null), timeoutMs);

    function finish(goal) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      child.stdin.destroy();
      child.stdout.destroy();
      if (child.pid && child.exitCode === null && child.signalCode === null) {
        child.kill('SIGKILL');
      }
      resolve(goal);
    }

    function send(message) {
      child.stdin.write(JSON.stringify(message) + '\n');
    }

    function accept(line) {
      if (!line.trim()) return;
      const reply = JSON.parse(line);
      if (reply.id !== expectedId || reply.method) return;
      if (reply.error || !reply.result || typeof reply.result !== 'object') {
        finish(null);
        return;
      }
      if (expectedId === 1) {
        expectedId = 2;
        send({ method: 'initialized' });
        send({ id: 2, method: 'thread/goal/get', params: { threadId } });
        return;
      }
      const goal = reply.result.goal;
      finish(goal && typeof goal === 'object' && !Array.isArray(goal) ? goal : null);
    }

    child.on('error', () => finish(null));
    child.once('close', () => finish(null));
    child.stdin.on('error', () => finish(null));
    child.stdout.on('error', () => finish(null));
    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (chunk) => {
      receivedBytes += Buffer.byteLength(chunk);
      if (receivedBytes > maxResponseBytes) return finish(null);
      const lines = (pending + chunk).split('\n');
      pending = lines.pop();
      try {
        for (const line of lines) {
          if (settled) break;
          accept(line);
        }
      } catch {
        finish(null);
      }
    });

    send({
      id: 1,
      method: 'initialize',
      params: {
        clientInfo: { name: 'follow-through', version: '1' },
        capabilities: { experimentalApi: true },
      },
    });
  });
}
