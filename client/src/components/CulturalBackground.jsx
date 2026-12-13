import {
  Brush,
  Camera,
  Drama,
  Film,
  Mic,
  Music,
  Music2,
  Palette,
  Sparkles,
} from 'lucide-react';

function DancerSvg({ size = 44 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="33" cy="12" r="4.5" />
      <path d="M32 17 L29 31 L20 44 L15 54" />
      <path d="M29 31 L39 42 L45 53" />
      <path d="M31 21 C25 22, 18 19, 13 13" />
      <path d="M32 21 C38 19, 45 22, 51 16" />
    </svg>
  );
}

function RangoliSvg({ size = 42 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="32" cy="32" r="6" />
      <path d="M32 8 C36 16, 36 22, 32 26 C28 22, 28 16, 32 8 Z" />
      <path d="M32 56 C36 48, 36 42, 32 38 C28 42, 28 48, 32 56 Z" />
      <path d="M8 32 C16 28, 22 28, 26 32 C22 36, 16 36, 8 32 Z" />
      <path d="M56 32 C48 28, 42 28, 38 32 C42 36, 48 36, 56 32 Z" />
      <path d="M15 15 C22 18, 25 21, 27 27 C21 25, 18 22, 15 15 Z" />
      <path d="M49 49 C42 46, 39 43, 37 37 C43 39, 46 42, 49 49 Z" />
      <path d="M49 15 C46 22, 43 25, 37 27 C39 21, 42 18, 49 15 Z" />
      <path d="M15 49 C18 42, 21 39, 27 37 C25 43, 22 46, 15 49 Z" />
    </svg>
  );
}

const MOTIFS = [
  { id: 'm1', kind: 'music', top: '8%', left: '4%', size: 38, color: '#605BE5', anim: 'driftA', dur: '11s', delay: '0s' },
  { id: 'm2', kind: 'palette', top: '14%', left: '91%', size: 42, color: '#FD346E', anim: 'driftB', dur: '13s', delay: '1.2s' },
  { id: 'm3', kind: 'dancer', top: '23%', left: '12%', size: 48, color: '#8F4AD5', anim: 'driftC', dur: '14s', delay: '0.5s' },
  { id: 'm4', kind: 'mic', top: '28%', left: '84%', size: 36, color: '#4D0AA4', anim: 'driftA', dur: '12s', delay: '2.1s' },
  { id: 'm5', kind: 'rangoli', top: '38%', left: '3%', size: 46, color: '#F00A73', anim: 'driftB', dur: '16s', delay: '0.8s' },
  { id: 'm6', kind: 'camera', top: '44%', left: '93%', size: 36, color: '#605BE5', anim: 'driftC', dur: '12.5s', delay: '1.7s' },
  { id: 'm7', kind: 'music2', top: '52%', left: '7%', size: 34, color: '#FD346E', anim: 'driftA', dur: '10.5s', delay: '0.3s' },
  { id: 'm8', kind: 'drama', top: '57%', left: '89%', size: 40, color: '#8F4AD5', anim: 'driftB', dur: '14.5s', delay: '2.5s' },
  { id: 'm9', kind: 'brush', top: '65%', left: '14%', size: 36, color: '#4D0AA4', anim: 'driftC', dur: '13s', delay: '1.1s' },
  { id: 'm10', kind: 'film', top: '71%', left: '83%', size: 36, color: '#F00A73', anim: 'driftA', dur: '11.5s', delay: '0.6s' },
  { id: 'm11', kind: 'dancer', top: '78%', left: '5%', size: 48, color: '#605BE5', anim: 'driftB', dur: '15s', delay: '1.9s' },
  { id: 'm12', kind: 'mic', top: '83%', left: '92%', size: 38, color: '#FD346E', anim: 'driftC', dur: '12.5s', delay: '0.4s' },
  { id: 'm13', kind: 'palette', top: '90%', left: '11%', size: 40, color: '#8F4AD5', anim: 'driftA', dur: '13.5s', delay: '2.2s' },
  { id: 'm14', kind: 'rangoli', top: '92%', left: '86%', size: 44, color: '#4D0AA4', anim: 'driftB', dur: '15.5s', delay: '1.4s' },
  { id: 'm15', kind: 'sparkles', top: '18%', left: '48%', size: 30, color: '#FD346E', anim: 'driftC', dur: '11s', delay: '0.9s' },
  { id: 'm16', kind: 'music', top: '48%', left: '52%', size: 32, color: '#605BE5', anim: 'driftA', dur: '13s', delay: '1.6s' },
  { id: 'm17', kind: 'brush', top: '74%', left: '49%', size: 32, color: '#8F4AD5', anim: 'driftB', dur: '14s', delay: '0.7s' },
];

function renderIcon(kind, size) {
  switch (kind) {
    case 'music':
      return <Music size={size} strokeWidth={1.8} />;
    case 'music2':
      return <Music2 size={size} strokeWidth={1.8} />;
    case 'palette':
      return <Palette size={size} strokeWidth={1.8} />;
    case 'brush':
      return <Brush size={size} strokeWidth={1.8} />;
    case 'mic':
      return <Mic size={size} strokeWidth={1.8} />;
    case 'camera':
      return <Camera size={size} strokeWidth={1.8} />;
    case 'film':
      return <Film size={size} strokeWidth={1.8} />;
    case 'drama':
      return <Drama size={size} strokeWidth={1.8} />;
    case 'sparkles':
      return <Sparkles size={size} strokeWidth={1.8} />;
    case 'dancer':
      return <DancerSvg size={size} />;
    case 'rangoli':
      return <RangoliSvg size={size} />;
    default:
      return null;
  }
}

export default function CulturalBackground() {
  return (
    <div className="cultural-bg-layer" aria-hidden="true">
      {MOTIFS.map((item) => (
        <span
          key={item.id}
          className={`cultural-bg-motif motif-${item.anim}`}
          style={{
            top: item.top,
            left: item.left,
            color: item.color,
            animationDuration: item.dur,
            animationDelay: item.delay,
          }}
        >
          {renderIcon(item.kind, item.size)}
        </span>
      ))}
    </div>
  );
}
