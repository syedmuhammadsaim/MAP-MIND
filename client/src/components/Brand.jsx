import { useId } from 'react';
import { Link } from 'react-router-dom';

export default function Brand({ to = '/', compact = false, className = '' }) {
  const gradientId = useId();
  const content = (
    <>
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 36 36" width="32" height="32" fill="none">
          <defs>
            <linearGradient id={gradientId} x1="6" y1="28" x2="30" y2="8" gradientUnits="userSpaceOnUse">
              <stop stopColor="#047857" />
              <stop offset="0.5" stopColor="#10b981" />
              <stop offset="1" stopColor="#34d399" />
            </linearGradient>
          </defs>
          <path
            d="M7.5 27.5V14.8c0-2.9 3.5-4.3 5.5-2.3L18 17.5l5-5c2-2 5.5-.6 5.5 2.3v12.7"
            stroke={`url(#${gradientId})`}
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="7.5" cy="27.5" r="3.4" fill="#047857" />
          <circle cx="7.5" cy="27.5" r="1.3" fill="#ffffff" />
          <circle cx="28.5" cy="27.5" r="3.4" fill="#10b981" />
          <circle cx="28.5" cy="27.5" r="1.3" fill="#ffffff" />
          <circle cx="18" cy="17.5" r="2.4" fill="#34d399" />
          <circle cx="29.5" cy="8.5" r="2.8" fill="#f59e0b" />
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
