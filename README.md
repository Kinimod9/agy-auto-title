<div align="center">

# 🏷️ agy-auto-title

**Dynamic terminal window/tab titles for Google Antigravity CLI (`agy`) with live agent state emojis, automatic topic detection, and the `rename-terminal` skill.**

<p>
  <a href="https://github.com/Kinimod9/agy-auto-title/releases/latest">
    <img src="https://img.shields.io/github/v/release/Kinimod9/agy-auto-title?style=flat-square&logo=github&label=Release&color=2563eb" alt="Latest Release">
  </a>
  <a href="https://github.com/Kinimod9/agy-auto-title/releases">
    <img src="https://img.shields.io/github/downloads/Kinimod9/agy-auto-title/total?style=flat-square&logo=github&label=Downloads&color=16a34a" alt="Total Downloads">
  </a>
  <img src="https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js 18+">
  <img src="https://img.shields.io/badge/Platform-Windows_%7C_macOS_%7C_Linux-0284c7?style=flat-square" alt="Cross-Platform">
  <a href="LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-eab308?style=flat-square" alt="License: MIT">
  </a>
</p>

---

### 📥 Direct Download

Zero external npm dependencies — pure Node.js (`title.cjs`, `rename-terminal` skill, and cross-platform `install.cjs`).

<p>
  <a href="https://github.com/Kinimod9/agy-auto-title/releases/latest/download/agy-auto-title.zip">
    <img src="https://img.shields.io/badge/Download-agy--auto--title.zip-0284c7?style=for-the-badge&labelColor=1f2937&logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0id2hpdGUiPjxwYXRoIGQ9Ik0yMCA2aC04bC0yLTJINGMtMS4xIDAtMiAuOS0yIDJ2MTJjMCAxLjEuOSAyIDIgMmgxNmMxLjEgMCAyLS45IDItMlY4YzAtMS4xLS45LTItMi0yem0tMiA2aC0ydjJoMnYyaC0ydjJoLTJ2LTJoMnYtMmgtMnYtMmgydi0yaC0yVjhoMnYyaDJ2MnoiLz48L3N2Zz4%3D" alt="Download agy-auto-title.zip" height="34">
  </a>
</p>

<sub>Zero dependencies • Works on Windows Terminal, macOS, and Linux • <a href="https://github.com/Kinimod9/agy-auto-title/releases">All Releases</a></sub>

</div>

---

## ✨ What It Looks Like

Instead of generic terminal titles, `agy-auto-title` turns every terminal tab into a live status & topic indicator:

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

---

## 🚀 Quick Start

### 1. Clone & Install (or Update)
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

---

## 📄 License

Licensed under the [MIT License](LICENSE).
