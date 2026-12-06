# Keep an existing goal moving

Use the goal already attached to the session. If pasting a prompt from a goal-writing skill activates Goal mode in your client, continue using that workflow. The goal's original acceptance criteria and stop conditions still apply.

## Codex

Codex normally continues an active goal when the chat becomes idle. Follow-Through adds an optional check a little earlier, when Codex emits a main-agent `Stop` event. The hook queries `thread/goal/get` for that event's session ID. If the goal is active and has budget left, it asks Codex to recheck the goal and carry out the next permitted step. When `stop_hook_active` is already true, the hook yields to Codex. [Codex Stop hooks](https://developers.openai.com/codex/hooks/#stop)

### Enable the optional hook

1. Install the skill in the project. The hook needs Node.js 18 or later and a local Codex CLI with Stop hooks and the app-server goal API. The CLI must use the same Codex home as the chat. On Windows, if only a `codex.cmd` shim is on PATH, set `FOLLOW_THROUGH_CODEX_BIN` to the full path to `codex.exe`.
2. In the project's `.codex/hooks.json`, configure the command below. Replace the example path with the **absolute path** to the installed script. Forward slashes also work in Windows paths such as `C:/work/project/.agents/skills/follow-through/scripts/goal-stop.mjs`. If the file already contains hooks, append this command to its `Stop` handlers.

   ```json
   {
     "hooks": {
       "Stop": [
         {
           "hooks": [
             {
               "type": "command",
               "command": "node \"/absolute/path/to/.agents/skills/follow-through/scripts/goal-stop.mjs\""
             }
           ]
         }
       ]
     }
   }
   ```

3. Start Codex in the trusted project. Open `/hooks`, review the command, and trust it. To disable it, remove that command from the hook configuration. [Codex hook configuration and trust](https://developers.openai.com/codex/hooks/#where-codex-looks-for-hooks)

The hook returns control to Codex if the goal is paused, blocked, complete, out of budget, or unavailable. It runs a local app-server query with a short timeout. It does not read chat transcripts or change goal status.

### Understand a stop

| What happened | What can help |
| --- | --- |
| A normal turn ends while the native goal is active | The hook can request one additional pass for that turn, even if the final message is empty. |
| The agent marked the goal complete too early | Compare the claimed result with the goal's acceptance criteria. The skill asks the agent to verify them before marking completion. The hook leaves completed goals closed. |
| The goal needs approval, input, or more budget | Resolve that condition in Codex. Check `/goal` for status and the available controls. |
| The client exited, crashed, or is already idle without a Stop event | Reopen the chat and inspect its native goal status. This hook runs only when Codex delivers a Stop event. |

## Claude Code

With a native `/goal` active, Claude Code already evaluates the completion condition after each turn and can start the next turn automatically. Keep the acceptance criteria concrete enough for that evaluator to check. For example, a goal that requires a regression test should specify which behavior the test must demonstrate. Use `/goal` to inspect the state if the session stops. Failed turns and permission prompts can require user action. The executable hook above targets Codex. [Claude Code goal evaluation](https://code.claude.com/docs/en/goal#how-evaluation-works)
