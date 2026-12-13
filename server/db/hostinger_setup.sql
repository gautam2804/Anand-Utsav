-- Hostinger MySQL Setup Script for Anandotsav 2026-27
-- Import this file directly into your Hostinger database via phpMyAdmin.
-- Note: Create the database in Hostinger hPanel first, select it in phpMyAdmin, then run/import this file.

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

INSERT INTO events
  (event_number, title, category, participation_type, coordinator, description, fest_day, fest_days, event_date, day_name, event_time)
VALUES
  (1, 'Rangoli', 'Art & Craft', 'Individual / Team', 'Sanjana Bhabal Madam', 'Traditional and creative floor art competition celebrating colours, symmetry, and cultural motifs.', 2, '2', '27 Jan 2027', 'Wednesday', '3:30 PM – 5:00 PM'),
  (2, 'Face Painting', 'Art & Craft', 'Duet', 'Poonam Uzgare Madam', 'Expressive thematic face painting showcasing brushwork, colour blending, and originality.', 1, '1', '25 Jan 2027', 'Monday', '3:30 PM – 5:00 PM'),
  (3, 'T-Shirt Painting', 'Art & Craft', 'Solo', 'Vaneeta Bosani Madam', 'Hand-painted wearable art competition bringing bold ideas and vibrant fabric designs to life.', 1, '1', '25 Jan 2027', 'Monday', '4:45 PM – 6:15 PM'),
  (4, 'Hair-Style & Make Up', 'Lifestyle & Styling', 'Duet', 'Shweta Kadam Madam', 'Creative styling, bridal/festive hair artistry, and makeup presentation.', 2, '2', '27 Jan 2027', 'Wednesday', '5:00 PM – 6:30 PM'),
  (5, 'Mehendi', 'Art & Craft', 'Solo', 'Kavita Dhadve Madam', 'Intricate henna patterns judged on neatness, detail, creativity, and traditional appeal.', 1, '1', '25 Jan 2027', 'Monday', '5:45 PM – 7:15 PM'),
  (6, 'Nail Art', 'Lifestyle & Styling', 'Solo', 'Vaidehi Chavan Madam', 'Miniature canvas design competition highlighting precision, theme alignment, and finishing.', 2, '2', '27 Jan 2027', 'Wednesday', '4:15 PM – 5:45 PM'),
  (7, 'Cooking without Fire', 'Culinary & Fun', 'Individual / Team', 'Shweta Kadam Madam', 'Prepare innovative, hygienic, and appetizing dishes with zero flame or electric heating.', 2, '2', '27 Jan 2027', 'Wednesday', '6:00 PM – 7:30 PM'),
  (8, 'Photography', 'Media & Digital', 'Solo', 'Gautam Thorve Sir', 'Capture compelling moments and campus stories through framing, lighting, and perspective.', 1, '1,2,3,4', '25, 27, 28 & 29 Jan', 'All 4 Days', 'During Fest Hours'),
  (9, 'Treasure Hunt', 'Culinary & Fun', 'Group', 'Lionel Dcunha Sir', 'Fast-paced campus clue-solving adventure testing teamwork, wit, and speed.', 4, '4', '29 Jan 2027', 'Friday', '3:30 PM – 5:00 PM'),
  (10, 'Reel Making', 'Media & Digital', 'Individual / Team', 'Mahesh Manilal Sir', 'Short-form creative video storytelling capturing the energy and spirit of Anandotsav.', 1, '1,2,3,4', '25, 27, 28 & 29 Jan', 'All 4 Days', 'During Fest Hours'),
  (11, 'Singing (Solo)', 'Performing Arts', 'Solo', 'Raju Ullangi Sir & Ashish Mulay Sir', 'Solo vocal showcase across classical, semi-classical, folk, or contemporary melodies.', 3, '3', '28 Jan 2027', 'Thursday', '4:00 PM – 5:15 PM'),
  (12, 'Singing (Duet & Group)', 'Performing Arts', 'Duet / Group', 'Raju Ullangi Sir & Ashish Mulay Sir', 'Harmonious vocal collaborations for duets and group singing ensembles.', 3, '3', '28 Jan 2027', 'Thursday', '5:15 PM – 6:30 PM'),
  (13, 'Dance (Solo)', 'Performing Arts', 'Solo', 'Shekhar Landage Sir', 'Individual stage performance celebrating rhythm, choreography, and stage presence.', 3, '3', '28 Jan 2027', 'Thursday', '6:30 PM – 7:45 PM'),
  (14, 'Dance (Duet)', 'Performing Arts', 'Duet', 'Shekhar Landage Sir', 'Synchronized partner choreography combining coordination, expression, and energy.', 4, '4', '29 Jan 2027', 'Friday', '5:15 PM – 6:15 PM'),
  (15, 'Dance (Group)', 'Performing Arts', 'Group', 'Shekhar Landage Sir', 'High-energy team choreography showcasing formations, theme, and collective synchronization.', 4, '4', '29 Jan 2027', 'Friday', '6:15 PM – 7:30 PM'),
  (16, 'Fashion Show', 'Performing Arts', 'Individual / Team', 'Dr. Rupesh Dhruvanshi', 'Theme-based ramp walk and styling showcase celebrating confidence, creativity, and stage presence.', 4, '4', '29 Jan 2027', 'Friday', '7:30 PM – 9:00 PM')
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
  event_time = VALUES(event_time);
