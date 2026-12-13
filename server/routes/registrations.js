import crypto from 'node:crypto';
import { Router } from 'express';
import { getPool } from '../db/pool.js';

const router = Router();

const ALLOWED_STREAMS = new Set(['BAF', 'BBI', 'BMS', 'B.COM', 'BSCIT']);
const ALLOWED_CLASSES = new Set(['FY', 'SY', 'TY']);

function cleanText(value, maxLength = 200) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function generateRegistrationCode(eventNumber) {
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  const ev = String(eventNumber).padStart(2, '0');
  return `AN27-E${ev}-${rand}`;
}

/**
 * Validates incoming registration payload and returns normalized fields or an error message.
 */
function validateRegistrationPayload(body) {
  const eventId = Number(body?.eventId);
  const studentName = cleanText(body?.studentName, 150);
  const stream = cleanText(body?.stream, 20).toUpperCase();
  const classYear = cleanText(body?.classYear, 10).toUpperCase();
  const phone = cleanText(body?.phone, 20).replace(/\s+/g, '');
  const email = cleanText(body?.email, 150);
  const teamMembers = cleanText(body?.teamMembers, 500);
  const notes = cleanText(body?.notes, 500);
  const termsAccepted = Boolean(body?.termsAccepted);

  if (!Number.isInteger(eventId) || eventId <= 0) {
    return { error: 'Please select a valid competition.' };
  }
  if (studentName.length < 2) {
    return { error: 'Please enter the student full name.' };
  }
  if (!ALLOWED_STREAMS.has(stream)) {
    return { error: 'Please select your stream (BAF, BBI, BMS, B.COM, or BSCIT).' };
  }
  if (!ALLOWED_CLASSES.has(classYear)) {
    return { error: 'Please select your class (FY, SY, or TY).' };
  }
  if (!/^[+\d][\d-]{8,14}$/.test(phone)) {
    return { error: 'Please enter a valid 10-digit mobile / WhatsApp number.' };
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: 'Please enter a valid email address.' };
  }
  if (!termsAccepted) {
    return { error: 'Please accept the registration declaration to proceed.' };
  }

  return {
    data: {
      eventId,
      studentName,
      stream,
      classYear,
      classStream: `${classYear} ${stream}`,
      phone,
      email: email || null,
      teamMembers: teamMembers || null,
      notes: notes || null,
      termsAccepted: 1,
    },
  };
}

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
router.get('/', async (req, res, next) => {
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
