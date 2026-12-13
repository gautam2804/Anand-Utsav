import { useEffect, useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';

const CONFETTI_COLORS = ['#FD346E', '#605BE5', '#FACC15', '#4D0AA4', '#22C55E', '#F00A73', '#AD77FF'];

function buildConfettiPieces(count = 54) {
  return Array.from({ length: count }, (_, idx) => {
    const angle = (idx / count) * 360;
    const distance = 160 + ((idx * 37) % 280);
    const rad = (angle * Math.PI) / 180;
    const tx = Math.round(Math.cos(rad) * distance);
    const ty = Math.round(Math.sin(rad) * distance + 110);
    const rot = ((idx * 73) % 540) - 270;
    const size = 7 + (idx % 6);
    const delay = (idx % 9) * 30;
    const color = CONFETTI_COLORS[idx % CONFETTI_COLORS.length];
    const isCircle = idx % 3 === 0;
    return { id: idx, tx, ty, rot, size, delay, color, isCircle };
  });
}

export default function CurtainCeremony({ isOpen, onComplete }) {
  const [phase, setPhase] = useState('idle'); // 'idle' | 'opening' | 'done'
  const confetti = useMemo(() => buildConfettiPieces(56), []);

  useEffect(() => {
    if (isOpen) {
      setPhase('idle');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || phase !== 'idle') return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, phase]);

  useEffect(() => {
    if (phase !== 'opening') return undefined;
    const timer = window.setTimeout(() => {
      setPhase('done');
      onComplete();
    }, 2900);
    return () => window.clearTimeout(timer);
  }, [phase, onComplete]);

  if (!isOpen || phase === 'done') return null;

  function triggerOpen() {
    if (phase !== 'idle') return;
    setPhase('opening');
  }

  return (
    <div
      className={`ceremony-overlay ${phase === 'opening' ? 'is-opening' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Official Registration Opening Ceremony of Anandotsav"
    >
      {/* Top Royal Stage Valance / Pelmet */}
      <div className="curtain-valance" aria-hidden="true">
        <div className="curtain-valance-trim" />
      </div>

      {/* Left & Right Pleated Velvet Curtains */}
      <div className="curtain-panel curtain-left" aria-hidden="true">
        <div className="curtain-gold-edge" />
      </div>
      <div className="curtain-panel curtain-right" aria-hidden="true">
        <div className="curtain-gold-edge" />
      </div>

      {/* Festive Confetti Burst on Open */}
      {phase === 'opening' && (
        <>
          <div className="ceremony-confetti-burst" aria-hidden="true">
            {confetti.map((piece) => (
              <span
                key={piece.id}
                className="confetti-piece"
                style={{
                  '--tx': `${piece.tx}px`,
                  '--ty': `${piece.ty}px`,
                  '--rot': `${piece.rot}deg`,
                  width: `${piece.size}px`,
                  height: piece.isCircle ? `${piece.size}px` : `${piece.size * 1.5}px`,
                  borderRadius: piece.isCircle ? '999px' : '2px',
                  backgroundColor: piece.color,
                  animationDelay: `${piece.delay}ms`,
                }}
              />
            ))}
          </div>

          <div className="ceremony-reveal-banner" aria-live="polite">
            <Sparkles size={20} />
            <span>Official Registrations Are Now Open — Anandotsav 2026–27!</span>
            <Sparkles size={20} />
          </div>
        </>
      )}

      {/* Center Inaugural Plaque (Click to Open Curtains) */}
      {phase === 'idle' && (
        <div className="ceremony-stage-card">
          <div className="ceremony-top-ribbon" />
          <div className="ceremony-card-body">
            <div className="ceremony-kicker-head">
              Sharda Education Society&apos;s
              <div className="ceremony-kicker">
                Anand Vishwa Gurukul Senior Night College
              </div>
            </div>

            <div className="ceremony-logo-wrap">
              <img
                src="/anandotsav-logo.png"
                alt="Anandotsav 2026-27 Logo"
                className="ceremony-logo"
              />
            </div>

            <h1 className="ceremony-title">
              Registration{' '}
              <span className="ceremony-title-accent">Opening Ceremony</span>
            </h1>
            {/* <p className="ceremony-subtitle">
              Annual Cultural Meet <strong>Anandotsav 2026–27</strong> • 25, 27, 28 &amp; 29 January
              2027
            </p> */}
            <br />

            {/* <div className="ceremony-dignitaries">
              <span>Prof. Harshala Likhite (I/C Principal)</span>
              <span>•</span>
              <span>Prof. Sachin Ambegaonkar (Non-Academic Co-ordinator)</span>
              <span>•</span>
              <span>Dr. Rupesh Dhruvanshi (Conv. Cultural Dept.)</span>
            </div> */}

            <button
              type="button"
              className="ceremony-launch-btn"
              onClick={triggerOpen}
              autoFocus
            >
              <Sparkles size={18} />
              <span>Click to Open Curtains &amp; Launch Registrations</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
