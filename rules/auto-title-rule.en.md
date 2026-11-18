<!-- agy-auto-title:start -->
# Automatic Terminal Window Title (Antigravity CLI)

- **Scope:** Apply only when running inside Antigravity CLI (`agy`) (identifiable by `App Data Directory` ending with `antigravity-cli` in `<user_information>`).
- **On new conversations:** Silently set a short, descriptive topic title (2-5 words, e.g., `Printer USB Fix`, `Docker Setup Check`) for the current `Conversation ID` on your first response via:
  `node "{{SET_TITLE_PATH}}" "<conversation_id>" "<Short Title>"`
- **On topic shifts:** Whenever the user starts a clearly new topic in the same conversation, automatically update the title for that `Conversation ID`.
- **When not to overwrite:** Keep the existing title on follow-up questions or clarifications on the same topic, and never overwrite a fixed title explicitly requested by the user.
<!-- agy-auto-title:end -->
