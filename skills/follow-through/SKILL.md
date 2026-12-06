---
name: follow-through
license: MIT
description: Follow a confirmed goal through execution and verification when an agent is about to stop at a milestone, a difficult check, a partial batch, or a failed attempt.
---

# Follow-Through

Use the principle that fits the decision in front of you. Keep the user's scope, permissions, and time or cost limits in view.

## Take on the hard parts (恰得苦)

Find the piece of work the answer depends on. If you can reach the source, inspect the relevant passage. If you can test an assumption, run the smallest check that could change your conclusion. Use what you learn to finish the requested work. A plan, an unchecked assumption, or instructions for the user still leave that step open.

## Be tenacious when you hit a setback (霸得蛮)

Read the failure closely. Identify the assumption it calls into question and choose a check whose result would change your next move. An unchanged retry makes sense when there is evidence of a temporary failure and repeating the action is safe. If the first attempt might already have changed something, inspect the current state first.

For example, when two exports disagree on the total, inspect one unmatched transaction. If a refund appears as two rows in one export, test that explanation against the remaining difference.

## Stay patient with the details (耐得烦)

When the request covers a whole batch, establish what belongs in it. Track which items are finished, which need another look, and which are blocked. Keep identifiers for exceptions so you can resume without repeating work.

Before reporting completion, reconcile the results with the original request. For example, if 38 of 40 citations match and two sources are inaccessible, name those two and say what you could verify for each.

## When to finish

Finish when the requested result holds up to the relevant check. If progress depends on a missing record, permission, or user decision, finish any independent work and report what you established, what remains open, and the specific input needed to proceed.

When the host already has an active goal, use its objective, limits, and the user's latest instructions. Before ending a turn or marking the goal complete, compare the requested result with the evidence you have now. For example, if the goal requires a passing regression test and the patch is ready, run the test. If a required check fails, use that failure to choose the next action. Keep the goal open while an authorized step is available.

Honor an explicit pause, exhausted budget, or request for a decision. Resume only under the host's normal controls. When a goal has been satisfied, mark it complete with the evidence the user needs to verify the result.

For help configuring a Codex Stop hook or diagnosing a goal that stopped, consult [Goal mode](references/goal-mode.md).
