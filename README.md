<div align="center">

<img src="./assets/banner.svg" alt="agy-auto-title — Dynamic terminal titles for Google Antigravity CLI" width="100%">

<p>
  <a href="https://github.com/Kinimod9/agy-auto-title/releases/latest"><img src="https://img.shields.io/github/v/release/Kinimod9/agy-auto-title?style=flat&label=Release&labelColor=161b22&color=58a6ff" alt="Latest Release"></a>
  <img src="https://img.shields.io/badge/Node.js-18%2B-30363d?style=flat&labelColor=161b22" alt="Node.js 18+">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-30363d?style=flat&labelColor=161b22" alt="License: MIT"></a>
</p>

<p>
  <a href="https://github.com/Kinimod9/agy-auto-title/releases/latest/download/agy-auto-title.zip"><img src="./assets/btn-download.svg" alt="Download v1.1.0 (.zip)" width="210" height="38"></a><br>
  <sub><a href="#quick-start">Quick Start</a> · <a href="https://github.com/Kinimod9/agy-auto-title/releases">All Releases</a></sub>
</p>

</div>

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

| Tier | Source | Behavior |
| :---: | :--- | :--- |
| **1** | **Custom / Agent Topic**<br>`custom_titles.json` | Set automatically via `set-title.cjs` at conversation start, topic concretization, and topic shifts. User-set titles (`--manual`) are locked against auto-updates. |
| **2** | **Session Title**<br>`conversation_title` | Uses the built-in title set via `/rename` inside `agy`. |
| **3** | **Transcript Fallback**<br>`transcript_path` | Reads the first `<USER_REQUEST>` from the session log and strips conversational lead-ins (*"Hey, can you..."*) for instant context on new sessions. |
| **4** | **Workspace + State**<br>Default fallback | Displays `emoji workspace (state)` when no prompt exists yet. Redundant home or duplicate workspace suffixes are omitted to save tab width. |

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

### What `install.cjs` sets up

| Target | Action |
| :--- | :--- |
| `~/.gemini/antigravity-cli/` | Installs `title.cjs` and `title-config.json`. |
| `~/.gemini/config/skills/rename-terminal/` | Installs the `rename-terminal` skill and `set-title.cjs`. |
| `~/.gemini/antigravity-cli/settings.json` | Configures the `"title"` command (backs up to `settings.json.bak` first) and whitelists `set-title.cjs` in `permissions.allow`. |
| `~/.gemini/GEMINI.md` *(with `--with-rule`)* | Adds or updates the auto-title rule so the agent writes concise 2–5 word `<Project/Tool> + <Action/Issue>` titles, refines them on topic concretization or shifts, and respects `--manual` locks. |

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
