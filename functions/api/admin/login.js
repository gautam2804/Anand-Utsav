import {
  buildSessionCookie,
  createAdminToken,
  verifyAdminCredentials,
} from '../../../shared/adminAuth.js';
import { jsonResponse } from '../../_shared/db.js';

export async function onRequestPost({ request, env }) {
  const body = await request.json().catch(() => null);
  const username = body?.username;
  const password = body?.password;

  if (!verifyAdminCredentials(username, password, env)) {
    return jsonResponse({ error: 'Invalid username or password.' }, 401);
  }

  const cleanUser = String(username).trim();
  const token = await createAdminToken(cleanUser, env);
  const isSecure = new URL(request.url).protocol === 'https:';

  return new Response(
    JSON.stringify({
      ok: true,
      admin: { username: cleanUser, role: 'super_admin' },
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
        'Set-Cookie': buildSessionCookie(token, isSecure),
      },
    },
  );
}
