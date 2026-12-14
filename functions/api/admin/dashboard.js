import {
  buildDashboardSummary,
  DASHBOARD_EVENTS_SQL,
  DASHBOARD_REGISTRATIONS_SQL,
} from '../../../shared/dashboardQueries.js';
import { requireCloudflareAdmin } from '../../_shared/auth.js';
import {
  ensureTablesAndSeed,
  jsonResponse,
  openDatabaseConnection,
} from '../../_shared/db.js';

export async function onRequestGet({ request, env }) {
  const auth = await requireCloudflareAdmin(request, env);
  if (!auth.ok) return auth.response;

  let conn;
  try {
    conn = await openDatabaseConnection(env);
    let events;
    try {
      [events] = await conn.query(DASHBOARD_EVENTS_SQL);
    } catch (err) {
      if (err?.code === 'ER_NO_SUCH_TABLE') {
        await ensureTablesAndSeed(conn);
        [events] = await conn.query(DASHBOARD_EVENTS_SQL);
      } else {
        throw err;
      }
    }

    const [registrations] = await conn.query(DASHBOARD_REGISTRATIONS_SQL);
    const summary = buildDashboardSummary(events, registrations);

    return jsonResponse({
      admin: { username: auth.admin.sub, role: auth.admin.role },
      summary,
      events,
      registrations,
    });
  } catch (err) {
    console.error('Admin Dashboard Error:', err);
    return jsonResponse({ error: 'Unable to load dashboard data.' }, 500);
  } finally {
    if (conn) await conn.end().catch(() => {});
  }
}
