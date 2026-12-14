import { ArrowUp, Lock } from 'lucide-react';

export default function Footer({ onOpenAdmin }) {
  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h3 className="footer-heading">Anand Vishwa Gurukul Senior Night College</h3>
            <p className="footer-text">
              Sharda Education Society&apos;s Commerce &amp; Science College (College Code: 11),
              Accredited by NAAC, ISO 9001:2008 Certified, Affiliated to University of Mumbai.
            </p>
          </div>

          <div>
            <h3 className="footer-heading">Campus Address</h3>
            <p className="footer-text">
              Raghunath Nagar, Next to Mittal Park,
              <br />
              Wagle Estate, Thane (West) – 400604
              <br />
              www.anandvishwagurukul.com
            </p>
          </div>

          <div>
            <h3 className="footer-heading">Fest Leadership</h3>
            <p className="footer-text">
              Dr. Rupesh Dhruvanshi (Conv. Cultural Dept.)
              <br />
              Prof. Sachin Ambegaonkar (Non-Academic Co-ordinator)
              <br />
              Prof. Harshala Likhite (I/C Principal)
            </p>
          </div>
        </div>

        <div className="footer-bottom">
          <span>Anandotsav 2026–27 • Student Event Registration Portal</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {onOpenAdmin && (
              <button
                type="button"
                className="footer-admin-btn"
                onClick={onOpenAdmin}
              >
                <Lock size={13} />
                Teacher Login
              </button>
            )}
            <button
              type="button"
              className="scroll-top-btn"
              aria-label="Scroll to top"
              onClick={scrollToTop}
            >
              <ArrowUp size={18} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
