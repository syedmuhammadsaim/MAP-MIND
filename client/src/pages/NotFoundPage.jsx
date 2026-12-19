import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { useSeo } from '../hooks/useSeo';

export default function NotFoundPage() {
  useSeo({
    title: 'Page not found — MAP-MIND',
    description: 'The page you asked for could not be found. Return to MAP-MIND to turn an idea into an editable visual diagram.',
    path: window.location.pathname,
    robots: 'noindex, follow'
  });

  return (
    <div className="notfound-page">
      <div className="container notfound-inner">
        <div className="notfound-art" aria-hidden="true">
          <svg viewBox="0 0 360 240" className="notfound-svg">
            <defs>
              <marker id="nf-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#a1a1aa" />
              </marker>
            </defs>
            <path d="M100 72 C 140 72, 128 150, 178 154" fill="none" stroke="#a1a1aa" strokeWidth="1.8" strokeDasharray="5 5" markerEnd="url(#nf-arrow)" />
            <path d="M262 76 C 292 86, 270 142, 232 160" fill="none" stroke="#d4d4d8" strokeWidth="1.8" strokeDasharray="5 5" markerEnd="url(#nf-arrow)" />
            <rect x="34" y="36" width="132" height="72" rx="20" fill="#ffffff" stroke="#d4d4d8" strokeWidth="1.6" />
            <rect x="38" y="52" width="4" height="40" rx="2" fill="#a1a1aa" />
            <text x="102" y="78" textAnchor="middle" fontFamily="Manrope, sans-serif" fontSize="28" fontWeight="800" fill="#18181b">404</text>
            <rect x="176" y="126" width="118" height="58" rx="16" fill="#fffbeb" stroke="#fde68a" strokeWidth="1.6" />
            <rect x="180" y="140" width="4" height="30" rx="2" fill="#f59e0b" />
            <text x="237" y="160" textAnchor="middle" fontFamily="Manrope, sans-serif" fontSize="12" fontWeight="700" fill="#78350f">Page not found</text>
            <circle cx="288" cy="72" r="13" fill="#ecfdf5" stroke="#a7f3d0" strokeWidth="1.5" />
            <circle cx="288" cy="72" r="4.5" fill="#10b981" />
          </svg>
        </div>

        <span className="eyebrow">Error 404</span>
        <h1>This page is off the map.</h1>
        <p>
          The address may be misspelled, or the page may have moved. Your diagrams are safe in
          your guest workspace.
        </p>
        <div className="notfound-actions">
          <Link to="/" className="btn btn-primary">
            <ArrowLeft size={16} />
            Back to home
          </Link>
          <Link to="/workspace" className="btn btn-secondary">
            Open workspace
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}
