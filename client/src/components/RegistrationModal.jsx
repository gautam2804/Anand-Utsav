import { useEffect, useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp, Loader2, X } from 'lucide-react';
import { apiUrl } from '../lib/api.js';
import { getBrochureDetails } from '../data/brochureDetails.js';

const STREAM_OPTIONS = ['BAF', 'BBI', 'BMS', 'B.COM', 'BSCIT'];
const CLASS_OPTIONS = ['FY', 'SY', 'TY'];

const INITIAL_FORM = {
  studentName: '',
  stream: '',
  classYear: '',
  phone: '',
  email: '',
  teamMembers: '',
  notes: '',
  termsAccepted: false,
};

export default function RegistrationModal({ event, onClose, onSuccess }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [showRules, setShowRules] = useState(true);

  useEffect(() => {
    setForm(INITIAL_FORM);
    setError('');
    setReceipt(null);
    setShowRules(true);
  }, [event]);

  if (!event) return null;

  const details = getBrochureDetails(event.title);
  const isTeamEligible =
    event.participationType !== 'Solo' ||
    details.teamRule.toLowerCase().includes('model');

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleStreamSelect(streamValue) {
    setForm((prev) => ({
      ...prev,
      stream: streamValue,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!form.stream) {
      setError('Please select your Stream (BAF, BBI, BMS, B.COM, or BSCIT).');
      return;
    }
    if (!form.classYear) {
      setError('Please select your Class (FY, SY, or TY).');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(apiUrl('/api/registrations'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: event.id,
          studentName: form.studentName,
          stream: form.stream,
          classYear: form.classYear,
          phone: form.phone,
          email: form.email,
          teamMembers: isTeamEligible ? form.teamMembers : '',
          notes: form.notes,
          termsAccepted: form.termsAccepted,
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || 'Could not complete registration.');
      }

      setReceipt(payload.registration);
      onSuccess();
    } catch (err) {
      setError(err.message || 'Failed to submit registration.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="registration-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card">
        <div className="modal-top-strip" />
        <div className="modal-header">
          <div>
            <div className="modal-kicker">
              Event #{String(event.eventNumber).padStart(2, '0')} • {details.duration} •{' '}
              {details.teamRule}
            </div>
            <h2 id="registration-modal-title" className="modal-title">
              {event.title}
            </h2>
            <div className="modal-coordinator-line">
              Coordinator: <strong>{event.coordinator}</strong>
            </div>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            aria-label="Close registration form"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {receipt ? (
            <div className="success-panel">
              <div className="success-icon-circle">
                <CheckCircle2 size={32} />
              </div>
              <h3>Registration Confirmed!</h3>
              <p style={{ color: 'var(--text-secondary)', margin: '6px 0 0' }}>
                Your entry for <strong>{receipt.eventTitle}</strong> has been saved. Please note
                your registration code for verification with the Cultural Team.
              </p>

              <div className="receipt-card">
                <div className="receipt-row">
                  <span>Registration Code</span>
                  <strong>{receipt.registrationCode}</strong>
                </div>
                <div className="receipt-row">
                  <span>Student Name</span>
                  <strong>{receipt.studentName}</strong>
                </div>
                <div className="receipt-row">
                  <span>Class &amp; Stream</span>
                  <strong>{receipt.classStream}</strong>
                </div>
                <div className="receipt-row">
                  <span>Coordinator</span>
                  <strong>{receipt.coordinator}</strong>
                </div>
              </div>

              <button type="button" className="btn-primary-submit" onClick={onClose}>
                Back to Events
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              {details.rules.length > 0 && (
                <div className="modal-rules-box">
                  <button
                    type="button"
                    className="modal-rules-toggle"
                    onClick={() => setShowRules((prev) => !prev)}
                  >
                    <span>Official Brochure Rules ({details.rules.length})</span>
                    {showRules ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                  {showRules && (
                    <ul className="modal-rules-list">
                      {details.rules.map((rule) => (
                        <li key={rule}>{rule}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              <div className="form-grid">
                <div className="form-field full">
                  <label htmlFor="studentName">
                    Student Full Name <span>*</span>
                  </label>
                  <input
                    id="studentName"
                    type="text"
                    placeholder="Enter full name as per college ID"
                    value={form.studentName}
                    onChange={(e) => updateField('studentName', e.target.value)}
                    required
                  />
                </div>

                <div className="form-field full">
                  <span className="radio-group-label">
                    1. Select Stream <span>*</span>
                  </span>
                  <div className="radio-pill-group" role="radiogroup" aria-label="Stream">
                    {STREAM_OPTIONS.map((streamOption) => (
                      <label
                        key={streamOption}
                        className={`radio-pill ${form.stream === streamOption ? 'selected' : ''}`}
                      >
                        <input
                          type="radio"
                          name="stream"
                          value={streamOption}
                          checked={form.stream === streamOption}
                          onChange={() => handleStreamSelect(streamOption)}
                        />
                        <span>{streamOption}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="form-field full">
                  <div className="radio-group-head">
                    <span className="radio-group-label">
                      2. Select Class <span>*</span>
                    </span>
                    {!form.stream ? (
                      <span className="radio-helper-text">Select your stream above first</span>
                    ) : (
                      <span className="radio-selected-badge">
                        Stream: {form.stream}
                        {form.classYear ? ` • ${form.classYear} ${form.stream}` : ''}
                      </span>
                    )}
                  </div>
                  <div
                    className={`radio-pill-group ${!form.stream ? 'disabled' : ''}`}
                    role="radiogroup"
                    aria-label="Class"
                  >
                    {CLASS_OPTIONS.map((classOption) => (
                      <label
                        key={classOption}
                        className={`radio-pill ${form.classYear === classOption ? 'selected' : ''}`}
                      >
                        <input
                          type="radio"
                          name="classYear"
                          value={classOption}
                          disabled={!form.stream}
                          checked={form.classYear === classOption}
                          onChange={() => updateField('classYear', classOption)}
                        />
                        <span>{classOption}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor="phone">
                    Mobile / WhatsApp No. <span>*</span>
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    placeholder="10-digit mobile number"
                    value={form.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="email">Email Address (Optional)</label>
                  <input
                    id="email"
                    type="email"
                    placeholder="student@example.com"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                  />
                </div>

                {isTeamEligible && (
                  <div className="form-field full">
                    <label htmlFor="teamMembers">
                      Model / Partner / Team Members ({details.teamRule})
                    </label>
                    <input
                      id="teamMembers"
                      type="text"
                      placeholder="List model, partner, or team member names & classes"
                      value={form.teamMembers}
                      onChange={(e) => updateField('teamMembers', e.target.value)}
                    />
                  </div>
                )}

                <div className="form-field full">
                  <label htmlFor="notes">Additional Note for Coordinator (Optional)</label>
                  <textarea
                    id="notes"
                    rows={2}
                    placeholder="e.g. Song name / karaoke / prop requirement"
                    value={form.notes}
                    onChange={(e) => updateField('notes', e.target.value)}
                  />
                </div>
              </div>

              <label className="terms-box">
                <input
                  type="checkbox"
                  checked={form.termsAccepted}
                  onChange={(e) => updateField('termsAccepted', e.target.checked)}
                />
                <span>
                  I confirm that the details provided are accurate, I will wear my valid College ID
                  card, and I agree to follow the <strong>Kala Carnival</strong> theme, event rules,
                  and Judges’ final decision as per the Anandotsav brochure.
                </span>
              </label>

              {error && <div className="form-error">{error}</div>}

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={onClose}>
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary-submit"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Loader2 size={16} />
                      Submitting...
                    </>
                  ) : (
                    'Confirm Registration'
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
