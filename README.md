<div align="center">

<img src="./assets/banner.svg" alt="agy-auto-title — Dynamic terminal titles for Google Antigravity CLI" width="100%">

<p>
  <a href="https://github.com/Kinimod9/agy-auto-title/releases/latest"><img src="https://img.shields.io/github/v/release/Kinimod9/agy-auto-title?style=flat&label=Release&labelColor=161b22&color=58a6ff" alt="Latest Release"></a>
  <img src="https://img.shields.io/badge/Node.js-18%2B-30363d?style=flat&labelColor=161b22" alt="Node.js 18+">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-30363d?style=flat&labelColor=161b22" alt="License: MIT"></a>
</p>

<p>
  <a href="https://github.com/Kinimod9/agy-auto-title/releases/latest/download/agy-auto-title.zip"><strong>Download Latest (.zip)</strong></a> ·
  <a href="#quick-start">Quick Start</a> ·
  <a href="https://github.com/Kinimod9/agy-auto-title/releases">All Releases</a>
</p>

</div>

Turns every Antigravity CLI terminal window and tab into a live status and topic indicator with zero external dependencies.

## What It Looks Like

| Agent State | Example Terminal Title |
| :--- | :--- |
| Thinking | `🤔 Printer USB Fix · workspace` |
| Working | `🏃 Printer USB Fix · workspace` |
| Running tool | `🔧 Printer USB Fix · workspace` |
| Waiting for tool approval | `⏳ Confirm: Printer USB Fix · workspace` |
| Idle | `😴 Printer USB Fix · workspace` |
| Error | `❌ Printer USB Fix · workspace` |

### 4-Tier Title Resolution
1. **Custom / Agent Topic Title (`custom_titles.json`):** Set via the included `rename-terminal` skill (`set-title.cjs`) or automatically by the agent at conversation start, topic concretization, and topic shifts. User-set titles (`--manual`) are locked so automatic updates never overwrite them.
2. **Built-in Session Title (`conversation_title`):** Set via `/rename` inside `agy`.
3. **Instant Transcript Fallback (`transcript_path`):** Extracts and cleans the first `<USER_REQUEST>` (stripping conversational lead-ins like *"Hey, can you..."*) directly from the session JSONL log so even brand-new sessions show crisp context immediately.
4. **Workspace + State Fallback:** Displays `emoji workspace (state)` when no prompt exists yet. Redundant workspace suffixes (home directory or names already included in the title) are automatically omitted to save tab width.

## Quick Start

Works on Windows Terminal, macOS, and Linux with pure Node.js (18+, zero npm dependencies).

### 1. Download or Clone, then Install
Download and extract [agy-auto-title.zip](https://github.com/Kinimod9/agy-auto-title/releases/latest/download/agy-auto-title.zip), or clone the repository:
```bash
git clone https://github.com/Kinimod9/agy-auto-title.git
cd agy-auto-title
node install.cjs --with-rule
```
*(For German state labels & German auto-title rule, run `node install.cjs --lang de --with-rule`. Re-running `install.cjs --with-rule` updates existing scripts and the auto-title rule block in `~/.gemini/GEMINI.md`.)*

### What `install.cjs` sets up:
- Copies `title.cjs` and `title-config.json` to `~/.gemini/antigravity-cli/`.
- Installs the `rename-terminal` skill to `~/.gemini/config/skills/rename-terminal/`.
- Configures `"title"` in `~/.gemini/antigravity-cli/settings.json` (creating a `settings.json.bak` backup first) and whitelists `set-title.cjs` under `permissions.allow`.
- With `--with-rule`, adds or updates the auto-title instruction block in `~/.gemini/GEMINI.md` so the agent writes sharp `<Project/Tool> + <Action/Issue>` titles (2–5 words), refines them whenever a broad chat narrows into a specific task or shifts topics, and respects `--manual` locks.

### 2. Activate in `agy`
Restart `agy` (or run `/title on` in an already-open session).

### 3. Manual Rename / Reset Commands
Ask the agent directly (e.g. *"Rename this terminal to API Refactor"*), or run manually:
```bash
# Lock a custom title (protected from automatic updates)
node ~/.gemini/config/skills/rename-terminal/scripts/set-title.cjs --manual "<conversation_id>" "My Fixed Title"

# Set an automatic title (can be refined later)
node ~/.gemini/config/skills/rename-terminal/scripts/set-title.cjs "<conversation_id>" "API Auth Refactor"

# Clear custom override (revert to automatic title)
node ~/.gemini/config/skills/rename-terminal/scripts/set-title.cjs --clear "<conversation_id>"
```

### Uninstall
```bash
node install.cjs --uninstall
```

## License

Licensed under the [MIT License](LICENSE).
