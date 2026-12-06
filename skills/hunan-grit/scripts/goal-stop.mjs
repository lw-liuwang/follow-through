import { pathToFileURL } from 'node:url';
import { readCodexGoal } from './read-codex-goal.mjs';

const continuation = [
  'This chat had an active native goal when the turn tried to stop.',
  'Check its current status, the latest user instruction, and the original acceptance criteria.',
  'If it is still active and a permitted step remains, do that step now and verify its result.',
  'Respect any pause, approval, budget, or genuine blocker. If the goal is satisfied, present the evidence and close it through the native goal controls.',
].join(' ');

export async function decideCodexStop(event, readGoal = readCodexGoal) {
  if (event?.hook_event_name !== 'Stop' || event.stop_hook_active !== false ||
      event.agent_id || typeof event.session_id !== 'string' || !event.session_id.trim()) {
    return {};
  }

  try {
    const goal = await readGoal(event.session_id);
    if (goal?.threadId !== event.session_id || goal.status !== 'active' ||
        typeof goal.objective !== 'string' || !goal.objective.trim()) return {};
    if (goal.tokenBudget !== null &&
        (!Number.isFinite(goal.tokenBudget) || !Number.isFinite(goal.tokensUsed) ||
         goal.tokensUsed < 0 || goal.tokensUsed >= goal.tokenBudget)) return {};
    return { decision: 'block', reason: continuation };
  } catch {
    return {};
  }
}

async function run() {
  let input = '';
  process.stdin.setEncoding('utf8');
  for await (const chunk of process.stdin) {
    input += chunk;
    if (input.length > 4 * 1024 * 1024) return {};
  }
  return decideCodexStop(JSON.parse(input));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.stdout.write(JSON.stringify(await run().catch(() => ({}))) + '\n');
}
