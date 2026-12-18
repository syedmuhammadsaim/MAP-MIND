import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import Brand from './Brand';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/workspace', label: 'Workspace' },
  { to: '/projects', label: 'My Projects' },
  { to: '/about', label: 'About' }
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.search]);

  return (
    <header className="site-nav">
      <div className="container nav-inner">
        <Brand />

        <nav className={`nav-links ${open ? 'is-open' : ''}`} aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
          <Link to="/workspace" className="btn btn-primary btn-sm nav-mobile-cta">
            Open workspace
            <ArrowUpRight size={15} />
          </Link>
        </nav>

        <div className="nav-actions">
          <Link to="/workspace" className="btn btn-primary btn-sm nav-desktop-cta">
            Open workspace
            <ArrowUpRight size={15} />
          </Link>
          <button
            type="button"
            className="nav-toggle"
            aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}
