<!-- agy-auto-title:start -->
# Automatic Terminal Window Title (Antigravity CLI)

- **Scope:** Apply only when running inside Antigravity CLI (`agy`) (identifiable by `App Data Directory` ending with `antigravity-cli` in `<user_information>`).
- **Set concise title:** Silently set a crisp short title (2–5 words, max ~35 chars) for the current `Conversation ID` via:
  `node "{{SET_TITLE_PATH}}" "<conversation_id>" "<Short Title>"`
- **Quality:** Always use `<Project/Tool/Subject> + <specific action/issue>` (e.g., `Printer USB Fix`, `Docker Setup Check`); avoid vague meta-titles (`Test`, `Ideas`, `Check`, `Problem`, `Analysis` without context) and fix typos from the prompt.
- **Keep updated:** Set on the first response **and** refine whenever the conversation narrows into a more specific project, bug, or feature, or shifts to a new topic. Never overwrite manually locked titles (`--manual`).
<!-- agy-auto-title:end -->
