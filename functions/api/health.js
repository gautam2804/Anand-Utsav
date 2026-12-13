import { jsonResponse, openDatabaseConnection } from '../_shared/db.js';

export async function onRequestGet({ env }) {
  let conn;
  try {
    conn = await openDatabaseConnection(env);
    await conn.query('SELECT 1');
    return jsonResponse({ ok: true, database: 'connected' });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message }, 500);
  } finally {
    if (conn) await conn.end().catch(() => {});
  }
}
