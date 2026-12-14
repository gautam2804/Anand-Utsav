import { buildClearSessionCookie } from '../../../shared/adminAuth.js';

export async function onRequestPost({ request }) {
  const isSecure = new URL(request.url).protocol === 'https:';
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
      'Set-Cookie': buildClearSessionCookie(isSecure),
    },
  });
}
