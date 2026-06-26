// src/components/admin/AdminSidebar.js
import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const SECTIONS = [
  { label: 'Overview',   links: [
    { key: 'dashboard', icon: '📊', text: 'Dashboard' },
  ]},
  { label: 'Navigation', links: [
    { key: 'menus', icon: '📋', text: 'Menu Builder' },
  ]},
  { label: 'Content',    links: [
    { key: 'about',         icon: 'ℹ️',  text: 'About Page' },
    { key: 'pages',         icon: '📄', text: 'Pages' },    { key: 'announcements', icon: '📢', text: 'Announcements' },
    { key: 'events',        icon: '📅', text: 'Events & Programs' },
    { key: 'sermons',       icon: '🎙️', text: 'Sermons' },
    { key: 'gallery',       icon: '🖼️', text: 'Gallery' },
    { key: 'documents',     icon: '📁', text: 'Documents' },
    { key: 'articles',      icon: '✍️', text: 'Blog & Articles' },
    { key: 'media',         icon: '☁️', text: 'Media Library' },
  ]},
  { label: 'Management', links: [
    { key: 'users',    icon: '👥', text: 'Admin Users' },
    { key: 'messages', icon: '✉️', text: 'Messages', badge: true },
    { key: 'settings', icon: '⚙️', text: 'Site Settings' },
  ]},
];

export default function AdminSidebar({ active, setActive, unread }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const initials = user?.full_name
    ? user.full_name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0,2)
    : 'AD';

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-header">
        <div className="logo-mark">🔥</div>
        <h3>The Church of Pentecost</h3>
        <p>Mankessim Area – Estate District</p>
      </div>

      <nav>
        {SECTIONS.map(sec => (
          <div key={sec.label}>
            <div className="sidebar-section-label">{sec.label}</div>
            {sec.links.map(link => (
              <div
                key={link.key}
                className={`sidebar-link${active === link.key ? ' active' : ''}`}
                onClick={() => setActive(link.key)}
              >
                <span className="sl-icon">{link.icon}</span>
                {link.text}
                {link.badge && unread > 0 && (
                  <span className="sl-badge">{unread}</span>
                )}
              </div>
            ))}
          </div>
        ))}

        <div className="sidebar-section-label">Account</div>
        <div className="sidebar-link" onClick={() => navigate('/')}>
          <span className="sl-icon">🌐</span> View Website
        </div>
        <div className="sidebar-link" onClick={logout} style={{ marginBottom: 24 }}>
          <span className="sl-icon">🚪</span> Log Out
        </div>
      </nav>
    </aside>
  );
}
