CREATE DATABASE IF NOT EXISTS anand_utsav
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE anand_utsav;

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
