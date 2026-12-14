import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Download,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogOut,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import { apiUrl } from '../lib/api.js';

const STREAMS = ['All', 'BAF', 'BBI', 'BMS', 'B.COM', 'BSCIT'];
const CLASSES = ['All', 'FY', 'SY', 'TY'];

function formatDateTime(value) {
  if (!value) return '—';
  const normalized = typeof value === 'string' && !value.includes('T')
    ? `${value.replace(' ', 'T')}Z`
    : value;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function escapeCsvCell(value) {
  const str = value == null ? '' : String(value);
  return `"${str.replace(/"/g, '""')}"`;
}

export default function AdminDashboard({ onBackToSite }) {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [adminUser, setAdminUser] = useState(null);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [dashboard, setDashboard] = useState(null);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');

  const [eventFilter, setEventFilter] = useState('All');
  const [streamFilter, setStreamFilter] = useState('All');
  const [classFilter, setClassFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const loadDashboard = useCallback(async () => {
    setLoadingData(true);
    setDataError('');
    try {
      const res = await fetch(apiUrl('/api/admin/dashboard'), {
        credentials: 'include',
      });
      if (res.status === 401) {
        setAdminUser(null);
        setDashboard(null);
        return false;
      }
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load dashboard.');
      }
      setAdminUser(data.admin);
      setDashboard(data);
      return true;
    } catch (err) {
      setDataError(err.message || 'Unable to connect to the server.');
      return false;
    } finally {
      setCheckingAuth(false);
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  async function handleLogin(e) {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await fetch(apiUrl('/api/admin/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          username: loginForm.username,
          password: loginForm.password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Invalid credentials.');
      }
      setLoginForm({ username: '', password: '' });
      await loadDashboard();
    } catch (err) {
      setLoginError(err.message || 'Login failed.');
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch(apiUrl('/api/admin/logout'), {
      method: 'POST',
      credentials: 'include',
    }).catch(() => {});
    setAdminUser(null);
    setDashboard(null);
  }

  async function handleDelete(reg) {
    const confirmed = window.confirm(
      `Remove registration ${reg.registrationCode} for ${reg.studentName} (${reg.eventTitle})?`,
    );
    if (!confirmed) return;

    setDeletingId(reg.id);
    try {
      const res = await fetch(apiUrl(`/api/admin/registrations?id=${reg.id}`), {
        method: 'DELETE',
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to delete entry.');
      }
      await loadDashboard();
    } catch (err) {
      alert(err.message || 'Could not remove registration.');
    } finally {
      setDeletingId(null);
    }
  }

  const filteredRegistrations = useMemo(() => {
    const list = dashboard?.registrations || [];
    const q = searchQuery.trim().toLowerCase();

    return list.filter((reg) => {
      if (eventFilter !== 'All' && Number(reg.eventId) !== Number(eventFilter)) {
        return false;
      }
      if (streamFilter !== 'All' && reg.stream !== streamFilter) {
        return false;
      }
      if (classFilter !== 'All' && reg.classYear !== classFilter) {
        return false;
      }
      if (q) {
        const haystack = [
          reg.studentName,
          reg.registrationCode,
          reg.eventTitle,
          reg.coordinator,
          reg.phone,
          reg.email,
          reg.classStream,
          reg.teamMembers,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [dashboard, eventFilter, streamFilter, classFilter, searchQuery]);

  function handleExportCsv() {
    const headers = [
      'Registration Code',
      'Event #',
      'Event Name',
      'Coordinator',
      'Student Full Name',
      'Class',
      'Stream',
      'Mobile / WhatsApp',
      'Email',
      'Partner / Team Members',
      'Notes',
      'Registered At',
    ];
    const rows = filteredRegistrations.map((r) => [
      r.registrationCode,
      r.eventNumber,
      r.eventTitle,
      r.coordinator,
      r.studentName,
      r.classYear,
      r.stream,
      r.phone,
      r.email || '',
      r.teamMembers || '',
      r.notes || '',
      formatDateTime(r.createdAt),
    ]);
    const csvContent = [headers, ...rows]
      .map((row) => row.map(escapeCsvCell).join(','))
      .join('\r\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const selectedEvent = dashboard?.events?.find((ev) => Number(ev.id) === Number(eventFilter));
    const slug = selectedEvent
      ? selectedEvent.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')
      : 'all-events';
    link.download = `anandotsav-registrations-${slug}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  if (checkingAuth) {
    return (
      <section className="admin-section">
        <div className="container">
          <div className="status-box">Checking teacher session...</div>
        </div>
      </section>
    );
  }

  if (!adminUser) {
    return (
      <section className="admin-section">
        <div className="container">
          <div className="admin-login-card animate-fade-up">
            <div className="modal-top-strip" />
            <div className="admin-login-body">
              <div className="admin-login-icon">
                <Lock size={24} />
              </div>
              <div className="admin-kicker">Anandotsav 2026–27</div>
              <h2>Teachers &amp; Super Admin Login</h2>
              <p className="admin-login-sub">
                Sign in with the Super Admin credentials to view student registrations across all
                16 competitions.
              </p>

              <form onSubmit={handleLogin} className="admin-login-form">
                <div className="form-field">
                  <label htmlFor="admin-username">Username</label>
                  <input
                    id="admin-username"
                    type="text"
                    autoComplete="username"
                    placeholder="Enter username"
                    value={loginForm.username}
                    onChange={(e) =>
                      setLoginForm((prev) => ({ ...prev, username: e.target.value }))
                    }
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="admin-password">Password</label>
                  <div className="password-input-wrap">
                    <input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      placeholder="Enter password"
                      value={loginForm.password}
                      onChange={(e) =>
                        setLoginForm((prev) => ({ ...prev, password: e.target.value }))
                      }
                      required
                    />
                    <button
                      type="button"
                      className="password-toggle-btn"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((prev) => !prev)}
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                {loginError && <div className="form-error">{loginError}</div>}

                <button
                  type="submit"
                  className="btn-primary-submit admin-login-submit"
                  disabled={loggingIn}
                >
                  {loggingIn ? (
                    <>
                      <Loader2 size={16} />
                      Signing in...
                    </>
                  ) : (
                    'Sign In to Teacher Dashboard'
                  )}
                </button>
              </form>

              <button type="button" className="admin-back-link" onClick={onBackToSite}>
                <ArrowLeft size={15} />
                Back to Anandotsav Events
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const summary = dashboard?.summary || {
    totalRegistrations: 0,
    totalEvents: 16,
    eventsWithEntries: 0,
    streamCounts: {},
    classCounts: {},
  };
  const events = dashboard?.events || [];

  return (
    <section className="admin-section">
      <div className="container">
        {/* Top Bar */}
        <div className="admin-topbar">
          <div>
            <div className="admin-role-pill">
              <ShieldCheck size={15} />
              Super Admin: {adminUser.username}
            </div>
            <h1>Teachers Registration Dashboard</h1>
            <p className="admin-topbar-sub">
              Live student participation overview across all {summary.totalEvents} Anandotsav
              2026–27 competitions.
            </p>
          </div>

          <div className="admin-actions-row">
            <button type="button" className="admin-btn-outline" onClick={onBackToSite}>
              <ArrowLeft size={15} />
              Public Events
            </button>
            <button
              type="button"
              className="admin-btn-outline"
              onClick={loadDashboard}
              disabled={loadingData}
            >
              <RefreshCw size={15} />
              Refresh
            </button>
            <button
              type="button"
              className="admin-btn-primary"
              onClick={handleExportCsv}
              disabled={filteredRegistrations.length === 0}
            >
              <Download size={15} />
              Export CSV ({filteredRegistrations.length})
            </button>
            <button type="button" className="admin-btn-danger" onClick={handleLogout}>
              <LogOut size={15} />
              Logout
            </button>
          </div>
        </div>

        {dataError && <div className="form-error" style={{ marginBottom: '18px' }}>{dataError}</div>}

        {/* Summary KPI Cards */}
        <div className="admin-kpi-grid">
          <div className="admin-kpi-card">
            <span className="admin-kpi-label">Total Students Registered</span>
            <strong className="admin-kpi-value">{summary.totalRegistrations}</strong>
            <span className="admin-kpi-meta">Across all competitions</span>
          </div>

          <div className="admin-kpi-card">
            <span className="admin-kpi-label">Active Events With Entries</span>
            <strong className="admin-kpi-value">
              {summary.eventsWithEntries} / {summary.totalEvents}
            </strong>
            <span className="admin-kpi-meta">Competitions receiving entries</span>
          </div>

          <div className="admin-kpi-card">
            <span className="admin-kpi-label">Stream Breakdown</span>
            <div className="admin-mini-pills">
              {Object.entries(summary.streamCounts).map(([stream, count]) => (
                <span key={stream} className="admin-mini-pill">
                  {stream}: <strong>{count}</strong>
                </span>
              ))}
            </div>
          </div>

          <div className="admin-kpi-card">
            <span className="admin-kpi-label">Class Breakdown</span>
            <div className="admin-mini-pills">
              {Object.entries(summary.classCounts).map(([cls, count]) => (
                <span key={cls} className="admin-mini-pill">
                  {cls}: <strong>{count}</strong>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Event-Wise Count Cards (Click to Filter) */}
        <div className="admin-panel">
          <div className="admin-panel-head">
            <div>
              <h2>Event-Wise Registration Count</h2>
              <p>Click any competition card below to filter the student table.</p>
            </div>
            {eventFilter !== 'All' && (
              <button
                type="button"
                className="admin-clear-btn"
                onClick={() => setEventFilter('All')}
              >
                Show All Events
              </button>
            )}
          </div>

          <div className="admin-event-count-grid">
            {events.map((ev) => {
              const isSelected = Number(eventFilter) === Number(ev.id);
              return (
                <button
                  key={ev.id}
                  type="button"
                  className={`admin-event-chip ${isSelected ? 'selected' : ''}`}
                  onClick={() => setEventFilter(isSelected ? 'All' : String(ev.id))}
                >
                  <div className="admin-event-chip-top">
                    <span className="schedule-num">
                      #{String(ev.eventNumber).padStart(2, '0')}
                    </span>
                    <span className="admin-event-badge">
                      <Users size={13} />
                      {ev.registrationCount}
                    </span>
                  </div>
                  <strong className="admin-event-chip-title">{ev.title}</strong>
                  <span className="admin-event-chip-coord">{ev.coordinator}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Registrations Table + Filters */}
        <div className="admin-panel">
          <div className="admin-filters-bar">
            <div>
              <h2>Registered Students ({filteredRegistrations.length})</h2>
              <p>Complete participant list with stream, class, event, coordinator, and contact info.</p>
            </div>

            <div className="admin-filter-controls">
              <div className="search-box admin-search">
                <input
                  type="search"
                  placeholder="Search student, code, phone..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <span className="search-pill-btn" aria-hidden="true">
                  <Search size={15} />
                </span>
              </div>

              <select
                className="admin-select"
                aria-label="Filter by event"
                value={eventFilter}
                onChange={(e) => setEventFilter(e.target.value)}
              >
                <option value="All">All Events ({events.length})</option>
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    #{String(ev.eventNumber).padStart(2, '0')} {ev.title} ({ev.registrationCount})
                  </option>
                ))}
              </select>

              <select
                className="admin-select"
                aria-label="Filter by stream"
                value={streamFilter}
                onChange={(e) => setStreamFilter(e.target.value)}
              >
                {STREAMS.map((st) => (
                  <option key={st} value={st}>
                    {st === 'All' ? 'All Streams' : st}
                  </option>
                ))}
              </select>

              <select
                className="admin-select"
                aria-label="Filter by class"
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
              >
                {CLASSES.map((cl) => (
                  <option key={cl} value={cl}>
                    {cl === 'All' ? 'All Classes' : cl}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredRegistrations.length === 0 ? (
            <div className="status-box" style={{ marginTop: '14px' }}>
              No student registrations match the current filters.
            </div>
          ) : (
            <div className="schedule-table-wrap admin-table-wrap">
              <table className="schedule-table admin-table">
                <thead>
                  <tr>
                    <th>Reg. Code</th>
                    <th>Student Full Name</th>
                    <th>Class &amp; Stream</th>
                    <th>Event &amp; Coordinator</th>
                    <th>Contact</th>
                    <th>Team / Notes</th>
                    <th>Registered</th>
                    <th className="align-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRegistrations.map((reg) => (
                    <tr key={reg.id}>
                      <td>
                        <span className="schedule-num">{reg.registrationCode}</span>
                      </td>
                      <td>
                        <strong style={{ color: 'var(--text-primary)' }}>{reg.studentName}</strong>
                      </td>
                      <td>
                        <span className="admin-class-badge">{reg.classStream}</span>
                      </td>
                      <td>
                        <strong style={{ display: 'block', color: 'var(--text-primary)' }}>
                          {reg.eventTitle}
                        </strong>
                        <span className="schedule-type-sub">{reg.coordinator}</span>
                      </td>
                      <td>
                        <span style={{ display: 'block', fontWeight: 700, color: 'var(--text-primary)' }}>
                          {reg.phone}
                        </span>
                        {reg.email && <span className="schedule-type-sub">{reg.email}</span>}
                      </td>
                      <td>
                        {reg.teamMembers ? (
                          <span style={{ display: 'block', fontSize: '13px', color: 'var(--text-primary)' }}>
                            Team: {reg.teamMembers}
                          </span>
                        ) : null}
                        {reg.notes ? (
                          <span className="schedule-type-sub">Note: {reg.notes}</span>
                        ) : null}
                        {!reg.teamMembers && !reg.notes && <span className="schedule-type-sub">—</span>}
                      </td>
                      <td>
                        <span style={{ fontSize: '12.5px', whiteSpace: 'nowrap' }}>
                          {formatDateTime(reg.createdAt)}
                        </span>
                      </td>
                      <td className="align-right">
                        <button
                          type="button"
                          className="admin-delete-btn"
                          title="Remove registration"
                          disabled={deletingId === reg.id}
                          onClick={() => handleDelete(reg)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
