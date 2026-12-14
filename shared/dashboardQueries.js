export const DASHBOARD_EVENTS_SQL = `
  SELECT
    e.id,
    e.event_number AS eventNumber,
    e.title,
    e.coordinator,
    e.participation_type AS participationType,
    e.fest_day AS festDay,
    e.fest_days AS festDays,
    e.event_date AS eventDate,
    e.day_name AS dayName,
    e.event_time AS eventTime,
    COUNT(r.id) AS registrationCount
  FROM events e
  LEFT JOIN registrations r ON r.event_id = e.id
  WHERE e.is_active = 1
  GROUP BY e.id
  ORDER BY e.event_number ASC
`;

export const DASHBOARD_REGISTRATIONS_SQL = `
  SELECT
    r.id,
    r.registration_code AS registrationCode,
    r.event_id AS eventId,
    e.event_number AS eventNumber,
    e.title AS eventTitle,
    e.coordinator,
    e.participation_type AS participationType,
    r.student_name AS studentName,
    r.stream,
    r.class_year AS classYear,
    r.class_stream AS classStream,
    r.phone,
    r.email,
    r.team_members AS teamMembers,
    r.notes,
    r.created_at AS createdAt
  FROM registrations r
  INNER JOIN events e ON e.id = r.event_id
  ORDER BY r.created_at DESC, r.id DESC
`;

export function buildDashboardSummary(events, registrations) {
  const streamCounts = { BAF: 0, BBI: 0, BMS: 0, 'B.COM': 0, BSCIT: 0 };
  const classCounts = { FY: 0, SY: 0, TY: 0 };

  for (const reg of registrations) {
    if (reg.stream in streamCounts) {
      streamCounts[reg.stream] += 1;
    }
    if (reg.classYear in classCounts) {
      classCounts[reg.classYear] += 1;
    }
  }

  const eventsWithEntries = events.filter((ev) => Number(ev.registrationCount) > 0).length;

  return {
    totalRegistrations: registrations.length,
    totalEvents: events.length,
    eventsWithEntries,
    streamCounts,
    classCounts,
    latestRegistrationAt: registrations[0]?.createdAt || null,
  };
}
