import { Router } from 'express';
import { getPool } from '../db/pool.js';

const router = Router();

/**
 * GET /api/events
 * Returns all active Anandotsav events ordered by event_number with schedule & registration counts.
 */
router.get('/', async (_req, res, next) => {
  try {
    const pool = getPool();
    const [rows] = await pool.query(`
      SELECT
        e.id,
        e.event_number AS eventNumber,
        e.title,
        e.category,
        e.participation_type AS participationType,
        e.coordinator,
        e.description,
        e.fest_day AS festDay,
        e.fest_days AS festDays,
        e.event_date AS eventDate,
        e.day_name AS dayName,
        e.event_time AS eventTime,
        COUNT(r.id) AS registrationCount
      FROM events e
      LEFT JOIN registrations r ON r.event_id = e.id
      WHERE e.is_active = 1
      GROUP BY e.id
      ORDER BY e.event_number ASC
    `);

    res.json({ events: rows });
  } catch (err) {
    next(err);
  }
});

export default router;
