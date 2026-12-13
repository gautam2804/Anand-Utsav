import { useMemo, useState } from 'react';
import { CalendarDays, Clock, UserCheck } from 'lucide-react';

const DAY_META = [
  { day: 1, label: 'Day 1', date: '25 Jan 2027', dayName: 'Monday', theme: 'Face Painting, T-Shirt Painting & Mehendi' },
  { day: 2, label: 'Day 2', date: '27 Jan 2027', dayName: 'Wednesday', theme: 'Rangoli, Nail Art, Styling & Culinary' },
  { day: 3, label: 'Day 3', date: '28 Jan 2027', dayName: 'Thursday', theme: 'Singing & Solo Dance' },
  { day: 4, label: 'Day 4', date: '29 Jan 2027', dayName: 'Friday', theme: 'Treasure Hunt, Duet/Group Dance & Fashion Show' },
];

export default function ScheduleSection({ events, onRegister }) {
  const [selectedDay, setSelectedDay] = useState('All');

  const groupedDays = useMemo(() => {
    return DAY_META.filter((d) => selectedDay === 'All' || selectedDay === d.day).map((meta) => ({
      ...meta,
      items: events.filter((ev) => {
        const days = ev.festDays ? String(ev.festDays).split(',') : [String(ev.festDay)];
        return days.includes(String(meta.day));
      }),
    }));
  }, [events, selectedDay]);

  if (!events.length) return null;

  return (
    <section id="schedule" className="schedule-section">
      <div className="container">
        <div className="schedule-header-row">
          <div>
            <div className="schedule-kicker">4-Day Cultural Fest Calendar</div>
            <h2>Anandotsav Event Schedule</h2>
            <p className="schedule-sub">
              Tentative 4-day schedule (25, 27, 28 &amp; 29 January 2027) — exact event slots and
              timings will be updated once finalized by the Cultural Team.
            </p>
          </div>

          <div className="day-filter-pills" role="tablist" aria-label="Filter schedule by day">
            <button
              type="button"
              role="tab"
              aria-selected={selectedDay === 'All'}
              className={`category-pill ${selectedDay === 'All' ? 'active' : ''}`}
              onClick={() => setSelectedDay('All')}
            >
              All 4 Days
            </button>
            {DAY_META.map((d) => (
              <button
                key={d.day}
                type="button"
                role="tab"
                aria-selected={selectedDay === d.day}
                className={`category-pill ${selectedDay === d.day ? 'active' : ''}`}
                onClick={() => setSelectedDay(d.day)}
              >
                {d.label} • {d.date.replace(' 2027', '')}
              </button>
            ))}
          </div>
        </div>

        <div className="schedule-days-stack">
          {groupedDays.map((group) => (
            <div key={group.day} className="schedule-day-card">
              <div className="schedule-day-banner">
                <div className="schedule-day-title-group">
                  <span className="schedule-day-pill">{group.label}</span>
                  <div>
                    <h3>
                      {group.dayName}, {group.date}
                    </h3>
                    <span className="schedule-day-theme">{group.theme}</span>
                  </div>
                </div>
                <span className="schedule-count-badge">
                  {group.items.length} {group.items.length === 1 ? 'Event' : 'Events'}
                </span>
              </div>

              <div className="schedule-table-wrap">
                <table className="schedule-table">
                  <thead>
                    <tr>
                      <th>Event</th>
                      <th>Date &amp; Day</th>
                      <th>Time</th>
                      <th>Coordinator</th>
                      <th className="align-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {group.items.map((ev) => {
                      const isAllDays = String(ev.festDays || '').includes(',');
                      return (
                        <tr key={`${group.day}-${ev.id}`}>
                          <td>
                            <div className="schedule-event-name">
                              <span className="schedule-num">
                                #{String(ev.eventNumber).padStart(2, '0')}
                              </span>
                              <div>
                                <strong>{ev.title}</strong>
                                <span className="schedule-type-sub">{ev.participationType}</span>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="schedule-cell-inline">
                              <CalendarDays size={15} />
                              <span>
                                {group.dayName}, {group.date}
                              </span>
                              {isAllDays && (
                                <span className="schedule-all-days-badge">All 4 Days</span>
                              )}
                            </div>
                          </td>
                          <td>
                            <div className="schedule-cell-inline">
                              <Clock size={15} />
                              <span>{ev.eventTime}</span>
                            </div>
                          </td>
                          <td>
                            <div className="schedule-cell-inline">
                              <UserCheck size={15} />
                              <span>{ev.coordinator}</span>
                            </div>
                          </td>
                          <td className="align-right">
                            <button
                              type="button"
                              className="schedule-reg-btn"
                              onClick={() => onRegister(ev)}
                            >
                              Register
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
