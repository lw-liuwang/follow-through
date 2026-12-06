import assert from 'node:assert/strict';
import test from 'node:test';
import { decideCodexStop } from '../skills/follow-through/scripts/goal-stop.mjs';

const threadId = '019abcde-1234-7000-8000-000000000001';
const otherThreadId = '019abcde-1234-7000-8000-000000000002';
const stop = {
  hook_event_name: 'Stop',
  session_id: threadId,
  cwd: process.cwd(),
  stop_hook_active: false,
  last_assistant_message: null,
};
const activeGoal = {
  threadId,
  objective: 'Reconcile every receipt with the ledger.',
  status: 'active',
  tokenBudget: null,
  tokensUsed: 0,
};

test('only eligible main-session Stop events read the goal', async (t) => {
  const readGoal = t.mock.fn(async () => activeGoal);
  const ineligibleEvents = [
    null,
    {},
    { ...stop, hook_event_name: 'UserPromptSubmit' },
    { ...stop, session_id: undefined },
    { ...stop, session_id: '   ' },
    { ...stop, session_id: 123 },
    { ...stop, stop_hook_active: true },
    { ...stop, agent_id: otherThreadId },
  ];

  for (const event of ineligibleEvents) {
    assert.deepEqual(await decideCodexStop(event, readGoal), {}, JSON.stringify(event));
  }
  assert.equal(readGoal.mock.callCount(), 0);
});

test('an active goal can continue after the first Stop, even with no assistant message', async (t) => {
  for (const message of [null, 'I have checked receipts A and B.']) {
    const readGoal = t.mock.fn(async () => activeGoal);
    const result = await decideCodexStop({ ...stop, last_assistant_message: message }, readGoal);
    assert.equal(readGoal.mock.callCount(), 1);
    assert.deepEqual(readGoal.mock.calls[0].arguments, [threadId]);
    assert.equal(result.decision, 'block');
    assert.equal(typeof result.reason, 'string');
    assert.ok(result.reason.trim().length > 0);
  }
});

test('a missing goal or any status other than active allows the turn to stop', async () => {
  assert.deepEqual(await decideCodexStop(stop, async () => null), {});
  for (const status of ['paused', 'blocked', 'complete', 'budget_limited', 'unknown', undefined]) {
    const readGoal = async () => ({ ...activeGoal, status });
    assert.deepEqual(await decideCodexStop(stop, readGoal), {}, String(status));
  }
});

test('continuation requires an active objective belonging to this thread', async () => {
  for (const goal of [{ ...activeGoal, threadId: otherThreadId }, { ...activeGoal, objective: '  ' }]) {
    assert.deepEqual(await decideCodexStop(stop, async () => goal), {});
  }
});

test('a finite token budget permits continuation only while tokens remain', async () => {
  for (const tokensUsed of [9, 10, 11]) {
    const readGoal = async () => ({ ...activeGoal, tokenBudget: 10, tokensUsed });
    const result = await decideCodexStop(stop, readGoal);
    if (tokensUsed < 10) {
      assert.equal(result.decision, 'block');
    } else {
      assert.deepEqual(result, {}, String(tokensUsed));
    }
  }
});

test('an unavailable goal reader allows the turn to stop', async () => {
  const readGoal = async () => { throw new Error('Goal service unavailable'); };
  assert.deepEqual(await decideCodexStop(stop, readGoal), {});
});
