import { requireCloudflareAdmin } from '../_shared/auth.js';
import {
  ensureTablesAndSeed,
  jsonResponse,
  openDatabaseConnection,
} from '../_shared/db.js';
import {
  generateRegistrationCode,
  validateRegistrationPayload,
} from '../../shared/registrationUtils.js';

export async function onRequestPost({ request, env }) {
  let conn;
  try {
    const body = await request.json().catch(() => null);
    const parsed = validateRegistrationPayload(body);
    if (parsed.error) {
      return jsonResponse({ error: parsed.error }, 400);
    }

    const { data } = parsed;
    conn = await openDatabaseConnection(env);

    let events;
    try {
      [events] = await conn.execute(
        'SELECT id, event_number AS eventNumber, title, coordinator, participation_type AS participationType FROM events WHERE id = ? AND is_active = 1',
        [data.eventId],
      );
    } catch (err) {
      if (err?.code === 'ER_NO_SUCH_TABLE') {
        await ensureTablesAndSeed(conn);
        [events] = await conn.execute(
          'SELECT id, event_number AS eventNumber, title, coordinator, participation_type AS participationType FROM events WHERE id = ? AND is_active = 1',
          [data.eventId],
        );
      } else {
        throw err;
      }
    }

    if (events.length === 0) {
      return jsonResponse({ error: 'Selected event was not found.' }, 404);
    }

    const event = events[0];
    const registrationCode = generateRegistrationCode(event.eventNumber);

    const [result] = await conn.execute(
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

    return jsonResponse(
      {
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
      },
      201,
    );
  } catch (err) {
    if (err?.code === 'ER_DUP_ENTRY') {
      return jsonResponse(
        {
          error: 'You have already registered for this event with the same name and mobile number.',
        },
        409,
      );
    }
    console.error('Registrations POST Error:', err);
    return jsonResponse({ error: 'An unexpected server error occurred.' }, 500);
  } finally {
    if (conn) await conn.end().catch(() => {});
  }
}

export async function onRequestGet({ request, env }) {
  const auth = await requireCloudflareAdmin(request, env);
  if (!auth.ok) return auth.response;

  let conn;
  try {
    const url = new URL(request.url);
    const filters = [];
    const params = [];

    const eventIdParam = url.searchParams.get('eventId');
    const streamParam = url.searchParams.get('stream');

    if (eventIdParam) {
      filters.push('r.event_id = ?');
      params.push(Number(eventIdParam));
    }
    if (streamParam) {
      filters.push('r.stream = ?');
      params.push(String(streamParam).trim().toUpperCase());
    }

    const whereClause = filters.length ? `WHERE ${filters.join(' AND ')}` : '';
    conn = await openDatabaseConnection(env);

    const [rows] = await conn.query(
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

    return jsonResponse({ registrations: rows });
  } catch (err) {
    console.error('Registrations GET Error:', err);
    return jsonResponse({ error: 'Unable to fetch registrations.' }, 500);
  } finally {
    if (conn) await conn.end().catch(() => {});
  }
}
