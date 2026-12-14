import { Router } from 'express';
import { getPool } from '../db/pool.js';
import {
  buildClearSessionCookie,
  buildSessionCookie,
  createAdminToken,
  extractTokenFromHeaders,
  verifyAdminCredentials,
  verifyAdminToken,
} from '../../shared/adminAuth.js';
import {
  buildDashboardSummary,
  DASHBOARD_EVENTS_SQL,
  DASHBOARD_REGISTRATIONS_SQL,
} from '../../shared/dashboardQueries.js';

const router = Router();

export async function requireExpressAdmin(req, res, next) {
  const token = extractTokenFromHeaders(
    req.headers.cookie,
    req.headers.authorization,
  );
  const payload = await verifyAdminToken(token, process.env);
  if (!payload) {
    return res.status(401).json({ error: 'Unauthorized. Please log in as Super Admin.' });
  }
  req.admin = payload;
  next();
}

router.post('/login', async (req, res) => {
  const { username, password } = req.body || {};
  if (!verifyAdminCredentials(username, password, process.env)) {
    return res.status(401).json({ error: 'Invalid username or password.' });
  }

  const cleanUser = String(username).trim();
  const token = await createAdminToken(cleanUser, process.env);
  const isSecure = req.protocol === 'https';

  res.setHeader('Set-Cookie', buildSessionCookie(token, isSecure));
  return res.json({
    ok: true,
    admin: { username: cleanUser, role: 'super_admin' },
  });
});

router.post('/logout', (req, res) => {
  const isSecure = req.protocol === 'https';
  res.setHeader('Set-Cookie', buildClearSessionCookie(isSecure));
  return res.json({ ok: true });
});

router.get('/dashboard', requireExpressAdmin, async (req, res, next) => {
  try {
    const pool = getPool();
    const [events] = await pool.query(DASHBOARD_EVENTS_SQL);
    const [registrations] = await pool.query(DASHBOARD_REGISTRATIONS_SQL);
    const summary = buildDashboardSummary(events, registrations);

    return res.json({
      admin: { username: req.admin.sub, role: req.admin.role },
      summary,
      events,
      registrations,
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/registrations', requireExpressAdmin, async (req, res, next) => {
  try {
    const id = Number(req.query.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Valid registration id is required.' });
    }

    const pool = getPool();
    const [result] = await pool.execute('DELETE FROM registrations WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Registration record not found.' });
    }

    return res.json({ ok: true, deletedId: id });
  } catch (err) {
    next(err);
  }
});

export default router;
