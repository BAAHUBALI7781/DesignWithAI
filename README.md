# DesignAI

A whiteboard for system design with an AI reviewer. Drag components onto the canvas, connect them, write down your requirements, and ask for improvements.

## Features

- Components for client, CDN, API gateway, load balancer, server, message queue, cache, database and text notes
- One-way and two-way connections, copy and paste, double-click to rename
- **Ask AI** (Google Gemini) reviews the board against the functional and non-functional requirements in your notes or chat
- Accounts with email and password, and multiple saved designs per user
- Autosave, with detection of conflicting edits
- Dark and light themes

## Tech stack

| Part | Folder | Built with |
|---|---|---|
| Web app | `hlsd-app` | React, Vite, React Flow |
| API server | `hlsd-server` | Node.js, Express, MySQL |

## Setup

### Prerequisites

- Node.js 22.12 or newer
- MySQL 8 or MariaDB
- A Gemini API key (optional, only for Ask AI)

### 1. Clone

```bash
git clone https://github.com/BAAHUBALI7781/DesignWithAI.git
cd DesignWithAI
```

### 2. Create the database

Run in the MySQL shell, using your own password:

```sql
CREATE DATABASE designai CHARACTER SET utf8mb4;
CREATE USER 'designai'@'localhost' IDENTIFIED BY 'change-me';
GRANT ALL PRIVILEGES ON designai.* TO 'designai'@'localhost';
```

### 3. Start the server

```bash
cd hlsd-server
npm install
cp .env.example .env   # then set DB_PASSWORD and, optionally, GEMINI_API_KEY
npm run migrate
npm run dev
```

The API runs on http://localhost:4000.

### 4. Start the web app

In a second terminal, from the repository root:

```bash
cd hlsd-app
npm install
npm run dev
```

Open http://localhost:5173 and create an account.

## Configuration

Set these in `hlsd-server/.env`.

| Variable | Default | Purpose |
|---|---|---|
| `DB_USER`, `DB_PASSWORD`, `DB_NAME` | required | Database credentials |
| `DB_HOST`, `DB_PORT` | `localhost`, `3306` | Database address |
| `PORT` | `4000` | API port. If you change it, update the proxy in `hlsd-app/vite.config.js` |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Allowed web origins, comma separated |
| `NODE_ENV` | `development` | Set to `production` when deploying |
| `DB_SSL` | `false` | Set to `true` for databases that require TLS |
| `TRUST_PROXY` | `0` | Number of reverse proxies in front of the server |
| `GEMINI_API_KEY` | empty | Enables Ask AI |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | Model used by Ask AI |

## Deploy for free (Render and TiDB Cloud)

1. Create a TiDB Cloud Starter database, and create a database named `designai` in its SQL editor.
2. On Render, create a free **Web Service** from this repository, with the root directory left empty.
   - Build command: `npm ci --include=dev --prefix hlsd-app && npm run build --prefix hlsd-app && npm ci --prefix hlsd-server`
   - Start command: `npm run migrate --prefix hlsd-server && npm start --prefix hlsd-server`
3. Add these environment variables:

| Variable | Value |
|---|---|
| `NODE_VERSION` | `22` |
| `NODE_ENV` | `production` |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` | From the TiDB **Connect** dialog |
| `DB_NAME` | `designai` |
| `DB_SSL` | `true` |
| `TRUST_PROXY` | `1` |
| `GEMINI_API_KEY` | Your key (optional) |

On Render, the allowed web origin is picked up automatically. Set `CLIENT_ORIGIN` only if you add a custom domain.

## Using Ask AI

Put your requirements in a text note, draw the design, then click **Ask AI** and ask something like "What should I improve?".

- Each question sends the text of your notes, component names and connections to Google Gemini. Do not put sensitive information on a board you ask about.
- Each user can ask 5 questions per minute and 50 per day.

## License

[MIT](LICENSE)
