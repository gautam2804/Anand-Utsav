import {
  extractTokenFromHeaders,
  verifyAdminToken,
} from '../../shared/adminAuth.js';
import { jsonResponse } from './db.js';

export async function requireCloudflareAdmin(request, env) {
  const token = extractTokenFromHeaders(
    request.headers.get('Cookie'),
    request.headers.get('Authorization'),
  );
  const payload = await verifyAdminToken(token, env);
  if (!payload) {
    return {
      ok: false,
      response: jsonResponse({ error: 'Unauthorized. Please log in as Super Admin.' }, 401),
    };
  }
  return { ok: true, admin: payload };
}
