# Follow-Through

Follow-Through is an agent skill inspired by a saying from Hunan, China: take on hard work, persist through setbacks, and stay patient with the details.

| Principle | When to use it | What the agent does |
| --- | --- | --- |
| Take on hard work | An answer hinges on a difficult check. | Read the source, inspect the data, or run the test that can settle the question. |
| Persist through setbacks | The first approach stalls. | Use evidence from the failure to choose a different approach. |
| Stay patient with the details | The work is repetitive and almost finished. | Account for every requested item, including the exceptions. |

## Install

From the project where you use Codex, run the following command:

```sh
npx skills add lw-liuwang/follow-through --skill follow-through -a codex
```

Add `-g` to install for your user account across projects. For manual installation, place the [follow-through folder](skills/follow-through) in your agent's skills directory. A Codex project installation should contain `.agents/skills/follow-through/SKILL.md`. [Codex skill discovery](https://developers.openai.com/codex/skills/)

Upgrading from `hunan-grit`? Run the install command above and use `$follow-through` in prompts. If you enabled the Stop hook, change its script path from `skills/hunan-grit/` to `skills/follow-through/` and review the updated command in `/hooks`.

## Use

Invoke the skill by name in a Codex prompt:

```text
$follow-through Reconcile the March export with the ledger. Account for every difference and flag any transaction you cannot verify.
```

If 38 of 40 transactions match, the agent should identify the remaining two. If the discrepancy comes from a split refund, it should check whether the amounts add up. If a refund record is missing, it should tell you which record would settle the difference.

For a standing instruction, the [short AGENTS.md version](examples/AGENTS.md) contains three English bullets you can merge into an existing project or personal configuration.

## When an agent stops early

Keep using your existing goal-writing skill. With a native goal active, Follow-Through asks the agent to check each acceptance criterion before it marks the goal complete.

For Codex, an optional Stop hook can request one more pass when the turn ends with an active goal and budget remaining. Enable it separately in each project where you want that behavior. Claude Code has its own end-of-turn evaluator for native goals. See [Goal mode and hook setup](skills/follow-through/references/goal-mode.md).

## About the name

In its discussion of the saying, the Hunan Research Institute of Culture and History connects persistence with courage and a willingness to take responsibility. For an agent, that means following up on a failed check and verifying that the next attempt actually solved the problem. [Original article in Chinese](https://css.hunan.gov.cn/tslm/hxws/wssy/201602/hxwhyj/201609/t20160905_3253042.html)
