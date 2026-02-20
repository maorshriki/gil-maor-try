# Social Revenue Copilot

AI-processed business inbox for WhatsApp + Instagram DMs (demo with mock data). Mobile-first feed of conversation event cards with AI summary, extracted data, and a natural-language query bar.

## Tech

- **Frontend:** React + TypeScript (Vite), TailwindCSS
- **Backend:** Node.js + TypeScript (Express)
- **Data:** Local PostgreSQL + Sequelize (auto-seeded from mock dataset on server start); no real WhatsApp/Instagram or calendar APIs

## Commands to run locally

```bash
# From repo root
cd /Users/maor.shriki/Desktop/business-copilot

# Install dependencies (root + server + client)
npm install

# Configure database URL (local PostgreSQL)
cp server/.env.example server/.env

# Ensure PostgreSQL is running locally on localhost:5432
# (DB/tables/seed are handled automatically by the server)

# Run server (port 4000) + client (port 5173) in one command
# server auto-creates DB tables and auto-seeds mock data if DB is empty
npm run dev
```

- **App:** [http://localhost:5173](http://localhost:5173)
- **API:** [http://localhost:4000](http://localhost:4000)

## What to verify

1. **Events load** – Feed shows 15 mock conversation cards (WhatsApp / Instagram style).
2. **Cards show** – Raw chat, AI Summary, and Extracted (source, type, status, amounts, next action, dates).
3. **Modal** – Click “Add closing date to calendar” on a card that has a closing date; modal opens with event title, date, notes (preview only).
4. **Query bar** – Try:
   - “How much did I earn this month?”
   - “How much deposits did I get this month?”
   - “Which conversations need follow-up?”
   - “How many deals closed from Instagram?”

Answers are computed from the database dataset. “This month” uses the latest month present in the data so the demo always returns meaningful numbers.

## Project layout

- `server/` – Express API, `GET /api/events`, `POST /api/query`, `PATCH /api/events/:id/action`, Sequelize models in `server/src/db.ts`
- `client/` – React app, EventFeed, EventCard, PromptBar, Modal
