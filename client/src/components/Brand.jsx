import { Link } from 'react-router-dom';

export default function Brand({ to = '/', compact = false, className = '' }) {
  const content = (
    <>
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" width="24" height="24" fill="none">
          <path
            d="M9.5 22.5V11.9c0-1.4 1.7-2.1 2.7-1.1L16 14.6l3.8-3.8c1-1 2.7-.3 2.7 1.1v10.6"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="9.5" cy="22.5" r="2" fill="currentColor" />
          <circle cx="22.5" cy="22.5" r="2" fill="currentColor" />
          <circle cx="25.3" cy="8.6" r="1.9" fill="#fde68a" />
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
