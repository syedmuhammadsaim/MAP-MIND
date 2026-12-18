import { useId } from 'react';
import { Link } from 'react-router-dom';

export default function Brand({ to = '/', compact = false, className = '' }) {
  const gradientId = useId();
  const content = (
    <>
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 36 36" width="32" height="32" fill="none">
          <defs>
            <linearGradient id={gradientId} x1="7" y1="4" x2="29" y2="33" gradientUnits="userSpaceOnUse">
              <stop stopColor="#34d399" />
              <stop offset="0.55" stopColor="#10b981" />
              <stop offset="1" stopColor="#047857" />
            </linearGradient>
          </defs>
          <path
            d="M18 33.5c.8 0 1.5-.3 2-.8 2.6-2.7 9-9.6 9-18.2C29 7.9 24.1 3 18 3S7 7.9 7 14.5c0 8.6 6.4 15.5 9 18.2.5.5 1.2.8 2 .8Z"
            fill={`url(#${gradientId})`}
          />
          <path
            d="M18 12.6 13.1 20M18 12.6 22.9 20"
            stroke="#ffffff"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <circle cx="18" cy="12.4" r="2.7" fill="#fde68a" />
          <circle cx="12.8" cy="20.4" r="2.4" fill="#ffffff" />
          <circle cx="23.2" cy="20.4" r="2.4" fill="#ffffff" />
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
