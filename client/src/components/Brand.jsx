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
              <stop stopColor="#fdba74" />
              <stop offset="0.45" stopColor="#f97316" />
              <stop offset="1" stopColor="#c2410c" />
            </linearGradient>
            <radialGradient id={glowId} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(11 8) rotate(45) scale(28)">
              <stop stopColor="#ffffff" stopOpacity="0.4" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect x="2" y="2" width="32" height="32" rx="9" fill={`url(#${gradientId})`} />
          <rect x="2" y="2" width="32" height="32" rx="9" fill={`url(#${glowId})`} />
          <rect x="2.6" y="2.6" width="30.8" height="30.8" rx="8.4" stroke="#ffffff" strokeOpacity="0.28" strokeWidth="1.2" />
          <path
            d="M15.5 6.5c.8 5 3 7.2 8 8-5 .8-7.2 3-8 8-.8-5-3-7.2-8-8 5-.8 7.2-3 8-8Z"
            fill="#ffffff"
          />
          <path
            d="M26.2 19.5c.35 2.2 1.3 3.15 3.5 3.5-2.2.35-3.15 1.3-3.5 3.5-.35-2.2-1.3-3.15-3.5-3.5 2.2-.35 3.15-1.3 3.5-3.5Z"
            fill="#ffffff"
            fillOpacity="0.92"
          />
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
