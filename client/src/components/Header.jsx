export default function Header() {
  return (
    <header className="site-header-wrap">
      <div className="site-header">
        <div className="header-accent-strip" />
        <div className="header-inner">
          <a href="#events" className="brand-lockup">
            <img
              src="/anandotsav-logo.png"
              alt="Anandotsav Cultural Fest Logo"
              className="brand-crest"
            />
            <div className="brand-text-group">
              <span className="brand-society">Sharda Education Society&apos;s</span>
              <span className="brand-college">Anand Vishwa Gurukul Senior Night College</span>
              <span className="brand-meta">Anandotsav 2026–27 • College Code: 11</span>
            </div>
          </a>

          <nav className="single-nav" aria-label="Primary">
            <a href="#events" className="single-nav-tab" aria-current="page">
              <span className="single-nav-tab-dot" />
              Events
            </a>
          </nav>
        </div>
      </div>
    </header>
  );
}
