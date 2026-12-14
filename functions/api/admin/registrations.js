import { requireCloudflareAdmin } from '../../_shared/auth.js';
import { jsonResponse, openDatabaseConnection } from '../../_shared/db.js';

export async function onRequestDelete({ request, env }) {
  const auth = await requireCloudflareAdmin(request, env);
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const id = Number(url.searchParams.get('id'));
  if (!Number.isInteger(id) || id <= 0) {
    return jsonResponse({ error: 'Valid registration id is required.' }, 400);
  }

  let conn;
  try {
    conn = await openDatabaseConnection(env);
    const [result] = await conn.execute('DELETE FROM registrations WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return jsonResponse({ error: 'Registration record not found.' }, 404);
    }
    return jsonResponse({ ok: true, deletedId: id });
  } catch (err) {
    console.error('Admin Delete Registration Error:', err);
    return jsonResponse({ error: 'Unable to delete registration.' }, 500);
  } finally {
    if (conn) await conn.end().catch(() => {});
  }
}
