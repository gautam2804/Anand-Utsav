import { ArrowDown, Calendar, CheckCircle2, Clock, Sparkles } from 'lucide-react';

export default function HeroBanner({ totalEvents, totalRegistrations, onReplayCeremony }) {
  return (
    <section className="hero-section">
      <div className="container">
        <div className="hero-card animate-fade-up">
          <div className="hero-grid-chitrapataka">
            {/* Left Side: Welcome + Official Notice + Key Dates + Actions */}
            <div className="hero-left-col">
              <div className="hero-pill">
                <Sparkles size={15} />
                Annual Cultural Meet • Kala Carnival 2026–27
              </div>

              <h1 className="hero-title">
                Welcome to <span className="hero-title-accent">Anandotsav</span>
              </h1>
              <p className="hero-college-line">
                Anand Vishwa Gurukul Senior Night College (Commerce &amp; Science) • Theme: Kala
                Carnival
              </p>

              <p className="hero-subtitle">
                Celebrate talent, culture, and creativity at our annual cultural meet. Explore all{' '}
                {totalEvents} competitions below, connect with event coordinators, and register
                online.
              </p>

              <aside className="hero-notice-box" aria-label="Official Notice Summary">
                <div className="hero-notice-header">
                  <span className="notice-badge">Official Notice</span>
                  <span className="notice-ref">Ref: AVG/SR/316/2026-27</span>
                </div>
                <ul className="notice-list">
                  <li>
                    <span>•</span>
                    <span>
                      <strong>Fest Schedule:</strong> Cultural performances, dances, skits,
                      singing, and prize distribution in the{' '}
                      <strong>last week of January 2027</strong>.
                    </span>
                  </li>
                  <li>
                    <span>•</span>
                    <span>
                      <strong>Registration Deadline:</strong> Submit entries to the Cultural Team
                      on or before <strong>17th December 2026</strong>.
                    </span>
                  </li>
                  <li>
                    <span>•</span>
                    <span>
                      <strong>Coordinator Guidance:</strong> Reach out to the assigned event
                      coordinator listed on each competition card for event details.
                    </span>
                  </li>
                </ul>
              </aside>

              <div className="hero-facts">
                <div className="hero-fact-chip">
                  <Calendar size={16} />
                  Last Week of Jan 2027
                </div>
                <div className="hero-fact-chip">
                  <Clock size={16} />
                  Deadline: 17th Dec 2026
                </div>
                <div className="hero-fact-chip">
                  <CheckCircle2 size={16} />
                  {totalRegistrations} Registrations
                </div>
              </div>

              <div className="hero-cta-row">
                <a href="#events" className="hero-cta-primary">
                  Explore Competitions
                  <ArrowDown size={16} />
                </a>
                <a href="#schedule" className="hero-cta-secondary">
                  View 4-Day Schedule
                </a>
                {/* {onReplayCeremony && (
                  <button
                    type="button"
                    className="hero-cta-ceremony"
                    onClick={onReplayCeremony}
                  >
                    <Sparkles size={15} />
                    Opening Ceremony
                  </button>
                )} */}
              </div>
            </div>

            {/* Right Side: Floating Anandotsav Showcase Logo (inspired by Chitrapataka) */}
            <div className="hero-right-col">
              <div className="hero-logo-aura" aria-hidden="true" />
              <div className="hero-logo-showcase">
                <img
                  src="/anandotsav-logo.png"
                  alt="Anandotsav 2026-27 Official Logo"
                  className="hero-logo-showcase-img"
                />
                <div className="hero-logo-caption">
                  <span>Anandotsav 2026–27</span>
                  <small>Sharda Education Society&apos;s Annual Cultural Meet</small>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="updates-bar animate-fade-up" style={{ animationDelay: '120ms' }} role="region" aria-label="Updates">
          <div className="updates-label">
            <span className="live-pulse-dot" />
            Updates
          </div>
          <div className="updates-text">
            Registrations are now open for all {totalEvents} competitions of Anandotsav 2026–27 •
            Last date to submit names: 17th December 2026 • Convener: Dr. Rupesh Dhruvanshi
          </div>
        </div>
      </div>
    </section>
  );
}
