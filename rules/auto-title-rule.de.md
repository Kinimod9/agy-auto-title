<!-- agy-auto-title:start -->
# Automatischer Terminal-Fenstertitel (Antigravity CLI)

- **Geltungsbereich:** Nur wenn die Session in der Antigravity CLI (`agy`) läuft (erkennbar an `App Data Directory` mit Endung `antigravity-cli` in `<user_information>`).
- **Beim Start neuer Konversationen:** Setze bereits bei der ersten Antwort stillschweigend einen kurzen, passenden Thema-Titel (2–5 Wörter, z. B. `Drucker HP ENVY Fix`, `Docker Setup Prüfen`) für die aktuelle `Conversation ID` via:
  `node "{{SET_TITLE_PATH}}" "<conversation_id>" "<Kurztitel>"`
- **Bei Themenwechsel im Chat:** Sobald der Benutzer im selben Chat ein klar neues Thema beginnt, aktualisiere den Titel derselben `Conversation ID` automatisch auf das neue Thema.
- **Wann nicht überschreiben:** Bei bloßen Rückfragen oder Folgefragen zum selben Thema den Titel behalten; ebenso keinen vom Benutzer explizit gewünschten festen Titel überschreiben.
<!-- agy-auto-title:end -->
