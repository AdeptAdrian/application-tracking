# Job Tracker

A web application that helps you track job applications by scanning your Gmail inbox and/or adding applications manually. Uses a local Ollama LLM to parse and categorize job-related emails.

## Prerequisites

- **Node.js 18+**
- **Ollama** installed locally ([ollama.ai](https://ollama.ai))
- **Google Cloud project** with Gmail API enabled (for Gmail scanning)

## Setup

1. **Install dependencies:**

   ```bash
   npm run install:all
   ```

2. **Configure environment:**

   ```bash
   cp .env.example .env
   ```

   Edit `.env` with your Google OAuth credentials.

3. **Set up Google OAuth credentials:**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a project (or use existing)
   - Enable the **Gmail API** and **People API**
   - Create OAuth 2.0 credentials (Web application type)
   - Add `http://localhost:3001/api/gmail/callback` as an authorized redirect URI
   - Copy the Client ID and Client Secret into `.env`

4. **Start Ollama:**

   ```bash
   ollama run gemma3
   ```

5. **Start the app:**

   ```bash
   npm run dev
   ```

   This starts both the backend (port 3001) and frontend (port 5173).

6. Open **http://localhost:5173** in your browser.

## Usage

- **Add manually:** Click "+ Add Application" to track a job application.
- **Gmail scanning:** Connect your Gmail in Settings, then click "Scan Now" to find job-related emails. Ollama parses them into structured application records.
- **Filter & search:** Use the status cards, dropdown, or search bar to filter applications.
- **Export:** Click "Export CSV" to download your data.
- **Dark mode:** Toggle in Settings panel (gear icon).

## Running Tests

```bash
npm test
```

## Tech Stack

- **Frontend:** React (Vite), Tailwind CSS, Lucide React
- **Backend:** Node.js, Express
- **Database:** SQLite (better-sqlite3)
- **Gmail:** Google APIs (OAuth2)
- **LLM:** Ollama (local)
