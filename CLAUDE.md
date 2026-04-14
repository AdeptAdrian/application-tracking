# Job Tracker

## Communication Style

CAVEMAN MODE ALWAYS ON for this project. Drop articles/filler/pleasantries/hedging. Fragments OK. Short synonyms. Pattern: [thing] [action] [reason]. [next step]. Code/commits/security: write normal. User says "normal" or "stop caveman" to deactivate.

## Tech Stack

- **Frontend:** React 18 (Vite), Tailwind CSS (dark mode via `class` strategy), Lucide React
- **Backend:** Node.js, Express
- **Database:** SQLite (better-sqlite3), WAL mode
- **Gmail:** Google APIs (OAuth2)
- **LLM:** Ollama (local, default model: gemma3)
- **Tests:** Node.js built-in test runner (`node --test`)

## Project Structure

```
server/          Express API (port 3001)
  routes/        applications, settings, gmail, ollama
  services/      scanService, gmailService, ollamaService
  __tests__/     test suites (db, applications, settings)
  db.js          SQLite setup + schema
  app.js         Express wiring
  index.js       Entry point + polling
client/          React frontend (Vite, port 5173)
  src/
    components/  Header, StatsCards, ApplicationTable, ApplicationRow,
                 EmptyState, AddApplicationModal, EditApplicationModal,
                 SettingsPanel, Toast
    hooks/       useTheme
    api.js       Fetch wrapper
    App.jsx      Main state management
```

## Development

```bash
npm run dev          # starts both server (3001) and client (5173)
npm run test:server  # runs node --test on server/__tests__
```

## Testing Rules

- TDD: write failing tests FIRST, then implement
- Test runner: `node --test` (built-in, no extra deps)
- Test files: `server/__tests__/*.test.js`
- Each test suite creates its own temp DB via `DB_PATH` env var
- Use raw `http.request` for API tests (no supertest)

## Code Style

- No unnecessary comments
- No premature abstractions
- No feature flags or backwards-compat shims
- Validate only at system boundaries (user input, external APIs)
- Dark mode: every UI element needs both light and dark classes

## Known Issues

- Duplicate entries possible: Ollama parsing inconsistency (company name variations), case-sensitive dedup, no cross-source (manual vs gmail) dedup
- Gmail scan defaults to last 30 days on first scan