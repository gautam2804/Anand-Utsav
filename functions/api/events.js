import {
  ensureTablesAndSeed,
  jsonResponse,
  openDatabaseConnection,
} from '../_shared/db.js';

const EVENTS_QUERY = `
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
`;

export async function onRequestGet({ env }) {
  let conn;
  try {
    conn = await openDatabaseConnection(env);

    let rows;
    try {
      [rows] = await conn.query(EVENTS_QUERY);
    } catch (err) {
      if (err?.code === 'ER_NO_SUCH_TABLE') {
        await ensureTablesAndSeed(conn);
        [rows] = await conn.query(EVENTS_QUERY);
      } else {
        throw err;
      }
    }

    if (rows.length === 0) {
      await ensureTablesAndSeed(conn);
      [rows] = await conn.query(EVENTS_QUERY);
    }

    return jsonResponse({ events: rows });
  } catch (err) {
    console.error('Events API Error:', err);
    return jsonResponse({ error: 'Unable to load events from database.' }, 500);
  } finally {
    if (conn) await conn.end().catch(() => {});
  }
}
