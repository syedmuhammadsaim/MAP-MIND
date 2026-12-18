import { useId } from 'react';
import { Link } from 'react-router-dom';

export default function Brand({ to = '/', compact = false, className = '' }) {
  const gradientId = useId();
  const content = (
    <>
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" width="24" height="24" fill="none">
          <defs>
            <linearGradient id={gradientId} x1="9" y1="10" x2="23" y2="24" gradientUnits="userSpaceOnUse">
              <stop stopColor="#ffffff" />
              <stop offset="1" stopColor="#d1fae5" />
            </linearGradient>
          </defs>
          <path
            d="M9 23V12.2c0-1.8 2.1-2.7 3.4-1.4L16 14.4l3.6-3.6c1.3-1.3 3.4-.4 3.4 1.4V23"
            stroke={`url(#${gradientId})`}
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="9" cy="23" r="2.2" fill="#ffffff" />
          <circle cx="23" cy="23" r="2.2" fill="#ffffff" />
          <circle cx="25.6" cy="7.4" r="1.9" fill="#fde68a" />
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
