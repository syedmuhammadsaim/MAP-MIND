import { useId } from 'react';
import { Link } from 'react-router-dom';

export default function Brand({ to = '/', compact = false, className = '' }) {
  const gradientId = useId();
  const glowId = useId();
  const content = (
    <>
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 36 36" width="34" height="34" fill="none">
          <defs>
            <linearGradient id={gradientId} x1="3" y1="2" x2="33" y2="34" gradientUnits="userSpaceOnUse">
              <stop stopColor="#bef264" />
              <stop offset="0.45" stopColor="#22c55e" />
              <stop offset="1" stopColor="#15803d" />
            </linearGradient>
            <radialGradient id={glowId} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(11 8) rotate(45) scale(28)">
              <stop stopColor="#ffffff" stopOpacity="0.45" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect x="2" y="2" width="32" height="32" rx="9" fill={`url(#${gradientId})`} />
          <rect x="2" y="2" width="32" height="32" rx="9" fill={`url(#${glowId})`} />
          <rect x="2.6" y="2.6" width="30.8" height="30.8" rx="8.4" stroke="#ffffff" strokeOpacity="0.25" strokeWidth="1.2" />
          <path
            d="M18 14.2v3.3M12 22.6v-1.8c0-1.8 1.4-3.2 3.2-3.2h5.6c1.8 0 3.2 1.4 3.2 3.2v1.8"
            stroke="#ffffff"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="12.4" y="8" width="11.2" height="6.2" rx="2.4" fill="#ffffff" />
          <rect x="8" y="22.4" width="8.2" height="6" rx="2.4" fill="#ffffff" />
          <rect x="19.8" y="22.4" width="8.2" height="6" rx="2.4" fill="#ffffff" />
        </svg>
      </span>
      {!compact && (
        <span className="brand-word">
          MAP<span className="brand-dash">-</span>MIND
        </span>
      )}
    </>
  );

  if (!to) {
    return <div className={`brand ${className}`}>{content}</div>;
  }

  return (
    <Link to={to} className={`brand ${className}`} aria-label="MAP-MIND home">
      {content}
    </Link>
  );
}
