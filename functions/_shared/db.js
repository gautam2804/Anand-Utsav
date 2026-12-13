import { createConnection } from 'mysql2/promise';
import { FEST_EVENTS } from '../../server/db/seedEvents.js';

/**
 * Opens a per-request MySQL connection for Cloudflare Pages Functions.
 * Supports Cloudflare Hyperdrive (env.HYPERDRIVE) or direct Hostinger Remote MySQL env vars.
 */
export async function openDatabaseConnection(env) {
  if (env.HYPERDRIVE) {
    return createConnection({
      host: env.HYPERDRIVE.host,
      port: env.HYPERDRIVE.port,
      user: env.HYPERDRIVE.user,
      password: env.HYPERDRIVE.password,
      database: env.HYPERDRIVE.database,
      disableEval: true,
    });
  }

  if (!env.DB_HOST || !env.DB_USER || !env.DB_NAME) {
    throw new Error(
      'Missing MySQL configuration. Set DB_HOST, DB_USER, DB_PASSWORD, and DB_NAME (or bind HYPERDRIVE) in Cloudflare Pages environment variables.',
    );
  }

  const sslEnabled = String(env.DB_SSL || '').toLowerCase() === 'true';

  return createConnection({
    host: env.DB_HOST,
    port: Number(env.DB_PORT || 3306),
    user: env.DB_USER,
    password: env.DB_PASSWORD ?? '',
    database: env.DB_NAME,
    disableEval: true,
    ...(sslEnabled ? { ssl: { rejectUnauthorized: false } } : {}),
  });
}

/**
 * Ensures tables exist and seeds the 16 Anandotsav events if the database is empty.
 * Avoids CREATE DATABASE / USE so it works under Hostinger shared MySQL permissions.
 */
export async function ensureTablesAndSeed(conn) {
  await conn.query(`
    CREATE TABLE IF NOT EXISTS events (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      event_number INT UNSIGNED NOT NULL,
      title VARCHAR(150) NOT NULL,
      category VARCHAR(80) NOT NULL,
      participation_type ENUM('Solo', 'Duet', 'Group', 'Duet / Group', 'Individual / Team') NOT NULL DEFAULT 'Solo',
      coordinator VARCHAR(200) NOT NULL,
      description VARCHAR(400) NULL,
      fest_day TINYINT UNSIGNED NOT NULL DEFAULT 1,
      fest_days VARCHAR(20) NOT NULL DEFAULT '1',
      event_date VARCHAR(30) NOT NULL DEFAULT '',
      day_name VARCHAR(20) NOT NULL DEFAULT '',
      event_time VARCHAR(40) NOT NULL DEFAULT '',
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY uq_events_number (event_number),
      UNIQUE KEY uq_events_title (title)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS registrations (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      registration_code VARCHAR(32) NOT NULL,
      event_id INT UNSIGNED NOT NULL,
      student_name VARCHAR(150) NOT NULL,
      stream ENUM('BAF', 'BBI', 'BMS', 'B.COM', 'BSCIT') NOT NULL,
      class_year ENUM('FY', 'SY', 'TY') NOT NULL,
      class_stream VARCHAR(100) NOT NULL,
      phone VARCHAR(20) NOT NULL,
      email VARCHAR(150) NULL,
      team_members TEXT NULL,
      notes VARCHAR(500) NULL,
      terms_accepted TINYINT(1) NOT NULL DEFAULT 1,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY uq_registration_code (registration_code),
      UNIQUE KEY uq_event_student_phone (event_id, phone, student_name),
      KEY idx_registrations_event (event_id),
      CONSTRAINT fk_registrations_event
        FOREIGN KEY (event_id) REFERENCES events(id)
        ON DELETE RESTRICT ON UPDATE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  const [countRows] = await conn.query('SELECT COUNT(*) AS total FROM events');
  if (Number(countRows[0]?.total || 0) === 0) {
    const upsertSql = `
      INSERT INTO events
        (event_number, title, category, participation_type, coordinator, description, fest_day, fest_days, event_date, day_name, event_time)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        title = VALUES(title),
        category = VALUES(category),
        participation_type = VALUES(participation_type),
        coordinator = VALUES(coordinator),
        description = VALUES(description),
        fest_day = VALUES(fest_day),
        fest_days = VALUES(fest_days),
        event_date = VALUES(event_date),
        day_name = VALUES(day_name),
        event_time = VALUES(event_time)
    `;

    for (const ev of FEST_EVENTS) {
      await conn.execute(upsertSql, [
        ev.eventNumber,
        ev.title,
        ev.category,
        ev.participationType,
        ev.coordinator,
        ev.description,
        ev.festDay,
        ev.festDays,
        ev.eventDate,
        ev.dayName,
        ev.eventTime,
      ]);
    }
  }
}

export function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  });
}
