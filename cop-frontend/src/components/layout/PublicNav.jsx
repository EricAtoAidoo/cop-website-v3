// REPLACE ENTIRE FILE CONTENT:

import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useSettings } from '../../contexts/SettingsContext';
import { menus as menuApi } from '../../api/client';

export default function PublicNav() {
  const { user, logout, isAdmin } = useAuth();
  const { settings } = useSettings();
  const location = useLocation();
  const [navMenus, setNavMenus] = useState([]);
  const [open, setOpen] = useState(false);
  const [expandedMenus, setExpandedMenus] = useState({});

  useEffect(() => {
    menuApi.getPublic().then(r => setNavMenus(r.data)).catch(() => {});
  }, []);

  // Close sidebar on route change
  useEffect(() => { setOpen(false); }, [location.pathname]);

  const isActive = path => location.pathname === path;

  const toggleSubmenu = id => {
    setExpandedMenus(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Separate top-level menus from submenus
  const topMenus    = navMenus.filter(m => !m.parent_id);
  const subMenusOf  = parentId => navMenus.filter(m => m.parent_id === parentId);

  const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace('/api', '');

  return (
    <>
      {/* ── Sticky top bar: logo + hamburger only ───────── */}
      <nav className="pub-nav">
        <div className="pub-nav-inner">
          <Link to="/" className="pub-nav-logo">
            {settings.logo_url
              ? <img src={`${BASE}${settings.logo_url}`} alt="logo" />
              : <span style={{ fontSize: 36, color: '#fff' }}>🔥</span>
            }
            <div className="logo-text">
              <div className="name">{settings.church_name || 'The Church of Pentecost'}</div>
              <div className="sub">{settings.church_sub || 'Mankessim Area – Estate District'}</div>
            </div>
          </Link>

          {/* Hamburger — always visible */}
          <button
            className="nav-hamburger"
            onClick={() => setOpen(o => !o)}
            aria-label="Toggle menu"
            style={{ display: 'flex' }}
          >
            <span style={{ transform: open ? 'rotate(45deg) translate(5px,5px)' : 'none', transition: '.2s' }} />
            <span style={{ opacity: open ? 0 : 1, transition: '.2s' }} />
            <span style={{ transform: open ? 'rotate(-45deg) translate(5px,-5px)' : 'none', transition: '.2s' }} />
          </button>
        </div>
      </nav>

      {/* ── Sidebar overlay backdrop ─────────────────────── */}
      {open && (
        <div
          className="sidebar-backdrop"
          onClick={() => setOpen(false)}
        />
      )}

      {/* ── Collapsible Sidebar ──────────────────────────── */}
      <aside className={`pub-sidebar${open ? ' open' : ''}`}>
        {/* Sidebar header */}
        <div className="sidebar-header">
          <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--gold-light)', letterSpacing: 1.5, textTransform: 'uppercase' }}>
            Navigation
          </span>
          <button className="sidebar-close" onClick={() => setOpen(false)}>✕</button>
        </div>

        {/* Nav links */}
        <div className="sidebar-links">
          <Link to="/" className={`sidebar-link${isActive('/') ? ' active' : ''}`}>
            🏠 Home
          </Link>
          <Link to="/about" className={`sidebar-link${isActive('/about') ? ' active' : ''}`}>
            ℹ️ About
          </Link>

          {/* Dynamic menus — top level only; submenus expand on click */}
          {topMenus.map(m => {
            const children = subMenusOf(m.id);
            const isExpanded = expandedMenus[m.id];
            return (
              <div key={m.id}>
                <div className="sidebar-menu-row">
                  <Link
                    to={`/menu/${m.slug}`}
                    className={`sidebar-link${location.pathname === `/menu/${m.slug}` ? ' active' : ''}`}
                    style={{ flex: 1 }}
                  >
                    {m.icon && <span style={{ marginRight: 6 }}>{m.icon}</span>}
                    {m.label}
                  </Link>
                  {children.length > 0 && (
                    <button
                      className="sidebar-chevron"
                      onClick={() => toggleSubmenu(m.id)}
                      aria-label="Expand submenu"
                    >
                      {isExpanded ? '▲' : '▼'}
                    </button>
                  )}
                </div>

                {/* Submenus — hidden until parent is clicked */}
                {children.length > 0 && isExpanded && (
                  <div className="sidebar-submenu">
                    {children.map(child => (
                      <Link
                        key={child.id}
                        to={`/menu/${child.slug}`}
                        className={`sidebar-link sidebar-sublink${location.pathname === `/menu/${child.slug}` ? ' active' : ''}`}
                      >
                        {child.icon && <span style={{ marginRight: 6 }}>{child.icon}</span>}
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          <Link to="/contact" className={`sidebar-link${isActive('/contact') ? ' active' : ''}`}>
            ✉️ Contact
          </Link>
        </div>

        {/* Divider */}
        <div className="sidebar-divider" />

        {/* Sign In / Admin section */}
        <div className="sidebar-auth">
          {isAdmin ? (
            <>
              <Link to="/admin" className="sidebar-link sidebar-admin-btn">
                ⚙️ Dashboard
              </Link>
              <button onClick={logout} className="sidebar-link sidebar-logout-btn">
                🚪 Logout
              </button>
            </>
          ) : (
            <Link to="/admin-login" className="sidebar-link sidebar-signin-btn">
              🔐 Admin Sign In
            </Link>
          )}
        </div>
      </aside>
    </>
  );
}