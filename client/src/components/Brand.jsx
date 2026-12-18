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
            <linearGradient id={gradientId} x1="5" y1="3" x2="31" y2="33" gradientUnits="userSpaceOnUse">
              <stop stopColor="#5eead4" />
              <stop offset="0.45" stopColor="#10b981" />
              <stop offset="1" stopColor="#065f46" />
            </linearGradient>
            <radialGradient id={glowId} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(12 9) rotate(45) scale(26)">
              <stop stopColor="#ffffff" stopOpacity="0.38" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="18" cy="18" r="16" fill={`url(#${gradientId})`} />
          <circle cx="18" cy="18" r="16" fill={`url(#${glowId})`} />
          <circle cx="18" cy="18" r="15.2" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="1.2" />
          <path
            d="M18 18 18 9.5M18 18 10 24.5M18 18 26 24.5"
            stroke="#ffffff"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <circle cx="18" cy="9" r="2.7" fill="#ffffff" />
          <circle cx="9.6" cy="25" r="2.7" fill="#ffffff" />
          <circle cx="26.4" cy="25" r="2.7" fill="#ffffff" />
          <circle cx="18" cy="18" r="3.2" fill="#fbbf24" />
          <circle cx="17.2" cy="17.2" r="1" fill="#fef3c7" />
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
