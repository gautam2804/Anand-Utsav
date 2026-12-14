import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { getPool, initDatabase } from './db/pool.js';
import eventsRouter from './routes/events.js';
import registrationsRouter from './routes/registrations.js';
import adminRouter from './routes/admin.js';

dotenv.config();

const app = express();
const port = Number(process.env.PORT || 4100);
const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

app.use(cors({ origin: clientOrigin, credentials: true }));
app.use(express.json({ limit: '256kb' }));

app.get('/api/health', async (_req, res) => {
  try {
    await getPool().query('SELECT 1');
    res.json({ ok: true, database: 'connected' });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.use('/api/events', eventsRouter);
app.use('/api/registrations', registrationsRouter);
app.use('/api/admin', adminRouter);

app.use((err, _req, res, _next) => {
  console.error('API Error:', err);
  res.status(500).json({ error: 'An unexpected server error occurred.' });
});

async function startServer() {
  await initDatabase();
  app.listen(port, () => {
    console.log(`Anandotsav API running on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Anandotsav API:', err);
  process.exit(1);
});
