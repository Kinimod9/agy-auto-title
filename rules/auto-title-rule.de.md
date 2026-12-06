<!-- agy-auto-title:start -->
# Automatischer Terminal-Fenstertitel (Antigravity CLI)

- **Geltungsbereich:** Nur wenn die Session in der Antigravity CLI (`agy`) läuft (erkennbar an `App Data Directory` mit Endung `antigravity-cli` in `<user_information>`).
- **Kurztitel setzen:** Stillschweigend einen prägnanten Kurztitel (2–5 Wörter, max. ~35 Zeichen) für die aktuelle `Conversation ID` setzen via:
  `node "{{SET_TITLE_PATH}}" "<conversation_id>" "<Kurztitel>"`
- **Qualität:** Immer `<Projekt/Tool/Thema> + <konkrete Aktion/Problem>` (z. B. `Drucker HP ENVY Fix`, `Docker Setup Prüfen`); keine vagen Floskeln (`Test`, `Ideen`, `Check`, `Problem`, `Analyse` ohne Kontext) und Tippfehler aus dem Prompt korrigieren.
- **Aktualisieren:** Bei der ersten Antwort setzen **und** erneut aktualisieren, sobald sich das Thema deutlich konkretisiert (z. B. von allgemeiner Idee/Diagnose zu konkretem Projekt, Bug oder Feature) oder wechselt. Nur manuell gesetzte Titel (`--manual`) nicht überschreiben.
<!-- agy-auto-title:end -->
