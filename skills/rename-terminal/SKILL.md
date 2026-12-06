---
name: rename-terminal
description: >-
  Sets or clears a custom terminal window/tab title for the active Antigravity
  CLI (agy) conversation via ~/.gemini/antigravity-cli/custom_titles.json.
  Use when the user asks to rename the current CMD/terminal window or tab,
  assign a custom title to the active session, or reset it back to automatic
  title formatting.
---

# Rename Terminal Skill

Use this skill when the user wants the agent to set, update, or clear the
terminal window/tab title for the current `agy` conversation.

## Prerequisites & Scope

- `~/.gemini/antigravity-cli/settings.json` must have the `"title"` command
  configured pointing to `node ~/.gemini/antigravity-cli/title.cjs` (using the
  resolved home path on Windows/macOS/Linux).
- `title.cjs` checks `~/.gemini/antigravity-cli/custom_titles.json` by
  `conversation_id`, falls back to `conversation_title`, and otherwise reads an
  initial prompt preview from `transcript_path` on every agent state transition.
- Adding the optional auto-title rule to `~/.gemini/GEMINI.md` automatically
  keeps the title synced to the conversation topic and refines it whenever the
  topic becomes more specific or shifts, unless locked via `--manual`.

## Steps

1. Read the current session's `Conversation ID` from `<user_information>` in
   your context.
2. Run the helper script [set-title.cjs](./scripts/set-title.cjs) using your
   home directory (`~/.gemini/config/skills/rename-terminal/scripts/set-title.cjs`):
   - Set an explicit user-requested title (locks it against auto-updates):
     ```bash
     node ~/.gemini/config/skills/rename-terminal/scripts/set-title.cjs --manual "<conversation_id>" "<new_title>"
     ```
   - Set or refine an automatic title (respects `--manual` lock):
     ```bash
     node ~/.gemini/config/skills/rename-terminal/scripts/set-title.cjs "<conversation_id>" "<new_title>"
     ```
     *(On Windows PowerShell / CMD, use `"$env:USERPROFILE/.gemini/config/skills/rename-terminal/scripts/set-title.cjs"` or forward slashes with the resolved user profile path.)*
   - Clear the custom override (revert to automatic `conversation_title` / workspace):
     ```bash
     node ~/.gemini/config/skills/rename-terminal/scripts/set-title.cjs --clear "<conversation_id>"
     ```
3. Verify the resulting title output by piping a sample JSON payload with the
   `conversation_id` through `title.cjs`:
   ```bash
   echo '{"agent_state":"idle","conversation_id":"<conversation_id>","workspace":{"current_dir":"/path/to/workspace"}}' | node ~/.gemini/antigravity-cli/title.cjs
   ```
4. Report the new title clearly. If the current session was started before
   `"title"` was enabled in `settings.json`, remind the user once to run
   `/title on` or restart with `agy -c` so `agy` picks up the title script.
