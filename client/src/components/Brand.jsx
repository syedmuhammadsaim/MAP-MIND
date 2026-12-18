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
            <linearGradient id={gradientId} x1="6" y1="5" x2="30" y2="31" gradientUnits="userSpaceOnUse">
              <stop stopColor="#d9f99d" />
              <stop offset="0.45" stopColor="#65a30d" />
              <stop offset="1" stopColor="#365314" />
            </linearGradient>
            <radialGradient id={glowId} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(18 18) scale(20)">
              <stop stopColor="#ec4899" stopOpacity="0.35" />
              <stop offset="1" stopColor="#ec4899" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect x="2" y="2" width="32" height="32" rx="9" fill="#0b0b0f" />
          <rect x="2" y="2" width="32" height="32" rx="9" fill={`url(#${glowId})`} />
          <rect x="2.6" y="2.6" width="30.8" height="30.8" rx="8.4" stroke={`url(#${gradientId})`} strokeOpacity="0.55" strokeWidth="1.2" />
          <circle cx="18" cy="18" r="10.5" stroke={`url(#${gradientId})`} strokeWidth="1.5" />
          <circle cx="18" cy="18" r="3.2" fill={`url(#${gradientId})`} />
          <circle cx="18" cy="7.5" r="2.6" fill={`url(#${gradientId})`} />
          <circle cx="27.1" cy="23.2" r="2.6" fill={`url(#${gradientId})`} />
          <circle cx="8.9" cy="23.2" r="2.6" fill={`url(#${gradientId})`} />
          <path d="M18 10.7 18 14.8M24.9 21.8 21.4 19.8M11.1 21.8 14.6 19.8" stroke={`url(#${gradientId})`} strokeWidth="1.5" strokeLinecap="round" />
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
