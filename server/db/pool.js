import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { FEST_EVENTS } from './seedEvents.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const dbConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD ?? '',
  database: process.env.DB_NAME || 'anand_utsav',
  ...(process.env.DB_SSL === 'true' ? { ssl: { rejectUnauthorized: false } } : {}),
  waitForConnections: true,
  connectionLimit: 10,
};

let pool;

/**
 * Return the shared MySQL connection pool, initializing it if needed.
 */
export function getPool() {
  if (!pool) {
    pool = mysql.createPool(dbConfig);
  }
  return pool;
}

async function columnExists(activePool, tableName, columnName) {
  const [rows] = await activePool.execute(
    `SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [dbConfig.database, tableName, columnName],
  );
  return rows.length > 0;
}

async function indexExists(activePool, tableName, indexName) {
  const [rows] = await activePool.execute(
    `SELECT 1 FROM INFORMATION_SCHEMA.STATISTICS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND INDEX_NAME = ?`,
    [dbConfig.database, tableName, indexName],
  );
  return rows.length > 0;
}

/**
 * Apply idempotent schema migrations when upgrading from an earlier local schema.
 */
async function migrateSchema(activePool) {
  if (!(await columnExists(activePool, 'events', 'fest_day'))) {
    await activePool.query(`
      ALTER TABLE events
        ADD COLUMN fest_day TINYINT UNSIGNED NOT NULL DEFAULT 1 AFTER description,
        ADD COLUMN event_date VARCHAR(30) NOT NULL DEFAULT '' AFTER fest_day,
        ADD COLUMN day_name VARCHAR(20) NOT NULL DEFAULT '' AFTER event_date,
        ADD COLUMN event_time VARCHAR(40) NOT NULL DEFAULT '' AFTER day_name
    `);
  }

  if (!(await columnExists(activePool, 'events', 'fest_days'))) {
    await activePool.query(`
      ALTER TABLE events
        ADD COLUMN fest_days VARCHAR(20) NOT NULL DEFAULT '1' AFTER fest_day
    `);
  }

  if (!(await columnExists(activePool, 'registrations', 'stream'))) {
    await activePool.query(`
      ALTER TABLE registrations
        ADD COLUMN stream ENUM('BAF', 'BBI', 'BMS', 'B.COM', 'BSCIT') NOT NULL DEFAULT 'B.COM' AFTER student_name,
        ADD COLUMN class_year ENUM('FY', 'SY', 'TY') NOT NULL DEFAULT 'FY' AFTER stream
    `);
  }

  if (await indexExists(activePool, 'registrations', 'uq_event_roll')) {
    await activePool.query('ALTER TABLE registrations DROP INDEX uq_event_roll');
  }

  if (await columnExists(activePool, 'registrations', 'roll_number')) {
    await activePool.query('ALTER TABLE registrations DROP COLUMN roll_number');
  }

  if (!(await indexExists(activePool, 'registrations', 'uq_event_student_phone'))) {
    await activePool.query(
      'ALTER TABLE registrations ADD UNIQUE KEY uq_event_student_phone (event_id, phone, student_name)',
    );
  }
}

/**
 * Ensure database, tables, migrations, and the 15 official Anandotsav events exist.
 */
export async function initDatabase() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const schemaSql = await fs.readFile(schemaPath, 'utf8');

  const bootstrapConn = await mysql.createConnection({
    host: dbConfig.host,
    port: dbConfig.port,
    user: dbConfig.user,
    password: dbConfig.password,
    multipleStatements: true,
  });

  try {
    await bootstrapConn.query(schemaSql);
  } finally {
    await bootstrapConn.end();
  }

  const activePool = getPool();
  await migrateSchema(activePool);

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
    await activePool.execute(upsertSql, [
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
