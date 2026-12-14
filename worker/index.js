import { onRequestGet as handleHealthGet } from '../functions/api/health.js';
import { onRequestGet as handleEventsGet } from '../functions/api/events.js';
import {
  onRequestGet as handleRegistrationsGet,
  onRequestPost as handleRegistrationsPost,
} from '../functions/api/registrations.js';
import { jsonResponse } from '../functions/_shared/db.js';

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);

    if (pathname === '/api/health') {
      if (request.method === 'GET') {
        return handleHealthGet({ request, env });
      }
      return jsonResponse({ error: 'Method not allowed' }, 405);
    }

    if (pathname === '/api/events') {
      if (request.method === 'GET') {
        return handleEventsGet({ request, env });
      }
      return jsonResponse({ error: 'Method not allowed' }, 405);
    }

    if (pathname === '/api/registrations') {
      if (request.method === 'GET') {
        return handleRegistrationsGet({ request, env });
      }
      if (request.method === 'POST') {
        return handleRegistrationsPost({ request, env });
      }
      return jsonResponse({ error: 'Method not allowed' }, 405);
    }

    return env.ASSETS.fetch(request);
  },
};
