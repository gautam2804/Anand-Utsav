import { ArrowRight, CheckCircle2, Clock, Users, X } from 'lucide-react';
import { GENERAL_RULES, getBrochureDetails } from '../data/brochureDetails.js';

export default function RulesModal({ event, onClose, onProceedRegister }) {
  if (!event) return null;

  const details = getBrochureDetails(event.title);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rules-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card">
        <div className="modal-top-strip" />
        <div className="modal-header">
          <div>
            <div className="modal-kicker">
              Event #{String(event.eventNumber).padStart(2, '0')} • Official Brochure Rules
            </div>
            <h2 id="rules-modal-title" className="modal-title">
              {event.title}
            </h2>
            <div className="modal-coordinator-line">
              Coordinator: <strong>{event.coordinator}</strong>
            </div>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            aria-label="Close rules"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="rules-meta-pills">
            <span className="rules-meta-pill">
              <Clock size={14} />
              Duration: <strong>{details.duration}</strong>
            </span>
            <span className="rules-meta-pill">
              <Users size={14} />
              Format: <strong>{details.teamRule}</strong>
            </span>
          </div>

          <h3 className="rules-subheading">Competition Rules</h3>
          <ul className="rules-bullet-list">
            {details.rules.map((rule) => (
              <li key={rule}>
                <CheckCircle2 size={16} />
                <span>{rule}</span>
              </li>
            ))}
          </ul>

          <div className="rules-general-box">
            <h4>General Guidelines (Anandotsav 2026–27)</h4>
            <ul>
              {GENERAL_RULES.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Close
            </button>
            <button
              type="button"
              className="btn-primary-submit"
              onClick={() => {
                onClose();
                onProceedRegister(event);
              }}
            >
              Register for {event.title}
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
