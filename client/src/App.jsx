import { useCallback, useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { apiUrl } from './lib/api.js';
import Header from './components/Header.jsx';
import CulturalBackground from './components/CulturalBackground.jsx';
// import CurtainCeremony from './components/CurtainCeremony.jsx';
import HeroBanner from './components/HeroBanner.jsx';
import EventCard from './components/EventCard.jsx';
import GeneralRulesSection from './components/GeneralRulesSection.jsx';
import ScheduleSection from './components/ScheduleSection.jsx';
import RegistrationModal from './components/RegistrationModal.jsx';
import RulesModal from './components/RulesModal.jsx';
import AdminDashboard from './components/AdminDashboard.jsx';
import Footer from './components/Footer.jsx';

function isAdminPath() {
  return window.location.pathname.replace(/\/+$/, '') === '/admin';
}

export default function App() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeEvent, setActiveEvent] = useState(null);
  const [rulesEvent, setRulesEvent] = useState(null);
  const [isAdminView, setIsAdminView] = useState(() => isAdminPath());
  // Curtain opening ceremony completed; commented out now that registrations are live.
  // const [showCeremony, setShowCeremony] = useState(() => !isAdminPath());

  useEffect(() => {
    function handlePopState() {
      const adminActive = isAdminPath();
      setIsAdminView(adminActive);
      // if (adminActive) setShowCeremony(false);
    }
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  function openAdminView() {
    window.history.pushState({}, '', '/admin');
    setIsAdminView(true);
    // setShowCeremony(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function backToEventsView() {
    window.history.pushState({}, '', '/');
    setIsAdminView(false);
    fetchEvents();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const fetchEvents = useCallback(async () => {
    try {
      setLoadError('');
      const res = await fetch(apiUrl('/api/events'));
      if (!res.ok) {
        throw new Error('Unable to load events from the server.');
      }
      const data = await res.json();
      setEvents(data.events || []);
    } catch (err) {
      setLoadError(err.message || 'Unable to connect to the backend API.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return events;
    return events.filter(
      (ev) =>
        ev.title.toLowerCase().includes(q) ||
        ev.coordinator.toLowerCase().includes(q) ||
        ev.participationType.toLowerCase().includes(q),
    );
  }, [events, searchQuery]);

  const totalRegistrations = useMemo(
    () => events.reduce((sum, ev) => sum + Number(ev.registrationCount || 0), 0),
    [events],
  );

  return (
    <div className="site-shell">
      {/* {!isAdminView && (
        <CurtainCeremony
          isOpen={showCeremony}
          onComplete={() => setShowCeremony(false)}
        />
      )} */}
      <CulturalBackground />
      <div className="site-content">
        <Header />

        <main>
          {isAdminView ? (
            <AdminDashboard onBackToSite={backToEventsView} />
          ) : (
            <>
              <HeroBanner
                totalEvents={events.length || 16}
                totalRegistrations={totalRegistrations}
                // onReplayCeremony={() => setShowCeremony(true)}
              />

              <section id="events" className="events-section">
                <div className="container">
                  <div className="events-toolbar">
                    <div className="events-heading-group">
                      <h2>Anandotsav Competitions</h2>
                      <p>
                        Select any competition below to view its coordinator and register as a
                        student.
                      </p>
                    </div>

                    <div className="toolbar-controls">
                      <div className="search-box">
                        <input
                          type="search"
                          placeholder="Search event or coordinator..."
                          aria-label="Search event or coordinator"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        <button
                          type="button"
                          className="search-pill-btn"
                          aria-label="Search"
                        >
                          <Search size={16} />
                        </button>
                      </div>
                    </div>
                  </div>

                  {loading ? (
                    <div className="status-box">Loading Anandotsav events...</div>
                  ) : loadError ? (
                    <div className="status-box">
                      <p style={{ margin: '0 0 12px', fontWeight: 700, color: '#b4133c' }}>
                        {loadError}
                      </p>
                      <button type="button" className="register-btn" onClick={fetchEvents}>
                        Retry
                      </button>
                    </div>
                  ) : filteredEvents.length === 0 ? (
                    <div className="status-box">
                      No competitions matched &ldquo;{searchQuery}&rdquo;. Try clearing your search
                      filter.
                    </div>
                  ) : (
                    <div className="events-grid">
                      {filteredEvents.map((event, index) => (
                        <EventCard
                          key={event.id}
                          event={event}
                          index={index}
                          onRegister={(ev) => setActiveEvent(ev)}
                          onViewRules={(ev) => setRulesEvent(ev)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </section>

              <GeneralRulesSection />

              <ScheduleSection
                events={events}
                onRegister={(ev) => setActiveEvent(ev)}
                onViewRules={(ev) => setRulesEvent(ev)}
              />
            </>
          )}
        </main>

        <Footer onOpenAdmin={isAdminView ? null : openAdminView} />

        <RulesModal
          event={rulesEvent}
          onClose={() => setRulesEvent(null)}
          onProceedRegister={(ev) => setActiveEvent(ev)}
        />

        <RegistrationModal
          event={activeEvent}
          onClose={() => setActiveEvent(null)}
          onSuccess={fetchEvents}
        />
      </div>
    </div>
  );
}
