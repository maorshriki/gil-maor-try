/**
 * Social Revenue Copilot – Express API
 * Serves mock events and handles /api/query.
 */
import express from 'express';
import cors from 'cors';
import { handleQuery } from './queryHandler.js';
import type { QueryRequestBody } from './types.js';
import { applyEventAction, getAllEventsFromDb, seedDatabaseIfEmpty, storeQueryLog } from './repository.js';
import { initializeDatabase } from './db.js';

const app = express();
const PORT = process.env.PORT ?? 4000;

app.use(cors({ origin: true }));
app.use(express.json());

// GET /api/events – list all event cards
app.get('/api/events', async (_req, res) => {
  try {
    const events = await getAllEventsFromDb();
    res.json(events);
  } catch (err) {
    console.error('GET /api/events error', err);
    res.status(500).json({ error: 'Failed to load events' });
  }
});

// POST /api/query – natural language query → mocked AI answer
app.post('/api/query', async (req, res) => {
  try {
    const body = req.body as QueryRequestBody;
    const query = typeof body?.query === 'string' ? body.query.trim() : '';
    if (!query) {
      return res.status(400).json({ error: 'Missing or empty query' });
    }
    const events = await getAllEventsFromDb();
    const result = handleQuery(query, events);
    await storeQueryLog(query, result);
    res.json(result);
  } catch (err) {
    console.error('POST /api/query error', err);
    res.status(500).json({ error: 'Query failed', answer: 'Something went wrong. Try again.' });
  }
});

app.patch('/api/events/:id/action', async (req, res) => {
  try {
    const eventId = req.params.id;
    const action = req.body?.action as 'mark_closed' | 'mark_follow_up' | undefined;

    if (!eventId || !action || (action !== 'mark_closed' && action !== 'mark_follow_up')) {
      return res.status(400).json({ error: 'Invalid event action payload' });
    }

    const updated = await applyEventAction(eventId, action);
    if (!updated) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.json(updated);
  } catch (err) {
    console.error('PATCH /api/events/:id/action error', err);
    res.status(500).json({ error: 'Failed to update event action' });
  }
});

async function start(): Promise<void> {
  try {
    await initializeDatabase();
    await seedDatabaseIfEmpty();
    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Database connection failed. Check DATABASE_URL and PostgreSQL availability.', err);
    process.exit(1);
  }
}

void start();
