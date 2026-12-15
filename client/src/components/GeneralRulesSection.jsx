import { ShieldAlert, Sparkles } from 'lucide-react';
import { ABOUT_ANANDOTSAV, FEST_THEME, GENERAL_RULES } from '../data/brochureDetails.js';

export default function GeneralRulesSection() {
  return (
    <section id="guidelines" className="guidelines-section">
      <div className="container">
        <div className="guidelines-grid">
          <article className="guideline-card">
            <div className="guideline-kicker">
              <Sparkles size={14} />
              Theme: {FEST_THEME}
            </div>
            <h2>About Anandotsav</h2>
            <div className="guideline-prose">
              {ABOUT_ANANDOTSAV.map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>
          </article>

          <article className="guideline-card guideline-rules-card">
            <div className="guideline-kicker">
              <ShieldAlert size={14} />
              Official Brochure Guidelines
            </div>
            <h2>General Rules &amp; Guidelines</h2>
            <ol className="general-rules-list">
              {GENERAL_RULES.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ol>
          </article>
        </div>
      </div>
    </section>
  );
}
