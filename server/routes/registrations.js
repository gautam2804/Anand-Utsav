import { Router } from 'express';
import { getPool } from '../db/pool.js';
import { requireExpressAdmin } from './admin.js';
import {
  generateRegistrationCode,
  validateRegistrationPayload,
} from '../../shared/registrationUtils.js';

const router = Router();

/**
 * POST /api/registrations
 * Registers a student (or team lead) for a specific Anandotsav event.
 */
router.post('/', async (req, res, next) => {
  try {
    const parsed = validateRegistrationPayload(req.body);
    if (parsed.error) {
      return res.status(400).json({ error: parsed.error });
    }

    const { data } = parsed;
    const pool = getPool();

    const [events] = await pool.execute(
      'SELECT id, event_number AS eventNumber, title, coordinator, participation_type AS participationType FROM events WHERE id = ? AND is_active = 1',
      [data.eventId],
    );

    if (events.length === 0) {
      return res.status(404).json({ error: 'Selected event was not found.' });
    }

    const event = events[0];
    const registrationCode = generateRegistrationCode(event.eventNumber);

    const [result] = await pool.execute(
      `INSERT INTO registrations
        (registration_code, event_id, student_name, stream, class_year, class_stream, phone, email, team_members, notes, terms_accepted)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        registrationCode,
        data.eventId,
        data.studentName,
        data.stream,
        data.classYear,
        data.classStream,
        data.phone,
        data.email,
        data.teamMembers,
        data.notes,
        data.termsAccepted,
      ],
    );

    return res.status(201).json({
      message: `Successfully registered for ${event.title}.`,
      registration: {
        id: result.insertId,
        registrationCode,
        eventId: event.id,
        eventTitle: event.title,
        coordinator: event.coordinator,
        participationType: event.participationType,
        studentName: data.studentName,
        stream: data.stream,
        classYear: data.classYear,
        classStream: data.classStream,
      },
    });
  } catch (err) {
    if (err?.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        error: 'You have already registered for this event with the same name and mobile number.',
      });
    }
    next(err);
  }
});

/**
 * GET /api/registrations?eventId=...&stream=...
 * Optional lookup endpoint for coordinator/student verification.
 */
router.get('/', requireExpressAdmin, async (req, res, next) => {
  try {
    const pool = getPool();
    const filters = [];
    const params = [];

    if (req.query.eventId) {
      filters.push('r.event_id = ?');
      params.push(Number(req.query.eventId));
    }
    if (req.query.stream) {
      filters.push('r.stream = ?');
      params.push(String(req.query.stream).trim().toUpperCase());
    }

    const whereClause = filters.length ? `WHERE ${filters.join(' AND ')}` : '';

    const [rows] = await pool.query(
      `SELECT
        r.id,
        r.registration_code AS registrationCode,
        r.event_id AS eventId,
        e.title AS eventTitle,
        e.coordinator,
        r.student_name AS studentName,
        r.stream,
        r.class_year AS classYear,
        r.class_stream AS classStream,
        r.phone,
        r.email,
        r.team_members AS teamMembers,
        r.created_at AS createdAt
      FROM registrations r
      INNER JOIN events e ON e.id = r.event_id
      ${whereClause}
      ORDER BY r.created_at DESC
      LIMIT 200`,
      params,
    );

    res.json({ registrations: rows });
  } catch (err) {
    next(err);
  }
});

export default router;
