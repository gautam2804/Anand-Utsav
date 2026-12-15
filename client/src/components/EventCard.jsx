import { ArrowRight, BookOpen, Clock, UserCheck, Users } from 'lucide-react';
import { getBrochureDetails } from '../data/brochureDetails.js';

const EVENT_EMOJI_MAP = {
  Rangoli: { emoji: '🌺', bg: 'rgba(253, 52, 110, 0.1)', border: 'rgba(253, 52, 110, 0.24)' },
  'Face Painting': { emoji: '🎭', bg: 'rgba(96, 91, 229, 0.1)', border: 'rgba(96, 91, 229, 0.24)' },
  'T-Shirt Painting': { emoji: '👕', bg: 'rgba(143, 74, 213, 0.1)', border: 'rgba(143, 74, 213, 0.24)' },
  'Hair-Style & Make Up': { emoji: '💄', bg: 'rgba(240, 10, 115, 0.1)', border: 'rgba(240, 10, 115, 0.24)' },
  Mehendi: { emoji: '🌿', bg: 'rgba(22, 163, 74, 0.1)', border: 'rgba(22, 163, 74, 0.24)' },
  'Nail Art': { emoji: '💅', bg: 'rgba(210, 32, 118, 0.1)', border: 'rgba(210, 32, 118, 0.24)' },
  'Cooking without Fire': { emoji: '🥗', bg: 'rgba(34, 197, 94, 0.1)', border: 'rgba(34, 197, 94, 0.24)' },
  Photography: { emoji: '📸', bg: 'rgba(59, 130, 246, 0.1)', border: 'rgba(59, 130, 246, 0.24)' },
  'Treasure Hunt': { emoji: '🧭', bg: 'rgba(245, 158, 11, 0.12)', border: 'rgba(245, 158, 11, 0.28)' },
  'Reel Making': { emoji: '🎬', bg: 'rgba(77, 10, 164, 0.1)', border: 'rgba(77, 10, 164, 0.24)' },
  'Singing (Solo)': { emoji: '🎤', bg: 'rgba(96, 91, 229, 0.1)', border: 'rgba(96, 91, 229, 0.24)' },
  'Singing (Duet & Group)': { emoji: '🎶', bg: 'rgba(143, 74, 213, 0.1)', border: 'rgba(143, 74, 213, 0.24)' },
  'Dance (Solo)': { emoji: '💃', bg: 'rgba(253, 52, 110, 0.1)', border: 'rgba(253, 52, 110, 0.24)' },
  'Dance (Duet)': { emoji: '🕺', bg: 'rgba(96, 91, 229, 0.1)', border: 'rgba(96, 91, 229, 0.24)' },
  'Dance (Group)': { emoji: '🪩', bg: 'rgba(173, 119, 255, 0.14)', border: 'rgba(143, 74, 213, 0.28)' },
  'Fashion Show': { emoji: '👗', bg: 'rgba(240, 10, 115, 0.1)', border: 'rgba(240, 10, 115, 0.24)' },
};

const DEFAULT_EMOJI = {
  emoji: '✨',
  bg: 'rgba(96, 91, 229, 0.1)',
  border: 'rgba(96, 91, 229, 0.24)',
};

export default function EventCard({ event, index = 0, onRegister, onViewRules }) {
  const paddedNumber = String(event.eventNumber).padStart(2, '0');
  const visual = EVENT_EMOJI_MAP[event.title] || DEFAULT_EMOJI;
  const details = getBrochureDetails(event.title);

  return (
    <article
      className="event-card animate-fade-up"
      style={{ animationDelay: `${Math.min(index * 45, 450)}ms` }}
    >
      <div>
        <div className="event-card-top">
          <span className="event-number-badge">Event #{paddedNumber}</span>
          <span
            className="event-emoji-badge"
            aria-hidden="true"
            style={{ backgroundColor: visual.bg, borderColor: visual.border }}
          >
            {visual.emoji}
          </span>
        </div>

        <h3 className="event-title">{event.title}</h3>

        <div className="event-brochure-meta">
          <span className="event-meta-chip">
            <Clock size={12} />
            {details.duration}
          </span>
          <span className="event-meta-chip">
            <Users size={12} />
            {details.teamRule}
          </span>
        </div>

        <p className="event-desc">{details.summary || event.description}</p>
      </div>

      <div style={{ display: 'grid', gap: '12px' }}>
        <div className="coordinator-box">
          <div className="coordinator-icon">
            <UserCheck size={18} />
          </div>
          <div>
            <span className="coordinator-label">Event Coordinator</span>
            <span className="coordinator-name">{event.coordinator}</span>
          </div>
        </div>

        <div className="event-card-footer">
          <span className="reg-count-pill">
            {event.registrationCount} {event.registrationCount === 1 ? 'entry' : 'entries'}
          </span>
          <div className="event-card-actions">
            {onViewRules && (
              <button
                type="button"
                className="event-rules-btn"
                onClick={() => onViewRules(event)}
              >
                <BookOpen size={13} />
                Rules
              </button>
            )}
            <button
              type="button"
              className="register-btn"
              onClick={() => onRegister(event)}
            >
              Register
              <ArrowRight size={15} className="register-btn-arrow" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
