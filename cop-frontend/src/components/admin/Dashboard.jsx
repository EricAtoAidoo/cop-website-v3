// src/components/admin/Dashboard.js
import React, { useState, useEffect } from 'react';
import { content } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';

export default function Dashboard({ setActive }) {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const initials = user?.full_name
    ? user.full_name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : 'AD';

  useEffect(() => {
    content.getStats().then(r => setStats(r.data)).catch(() => {});
  }, []);

  const STAT_CARDS = [
    { key: 'members',       icon: '👥', label: 'Members',       color: '#3B82F6' },
    { key: 'menus',         icon: '📋', label: 'Menus',         color: '#8B5CF6' },
    { key: 'announcements', icon: '📢', label: 'Announcements', color: 'var(--red)' },
    { key: 'events',        icon: '📅', label: 'Events',        color: 'var(--gold)' },
    { key: 'sermons',       icon: '🎙️', label: 'Sermons',       color: '#059669' },
    { key: 'gallery',       icon: '🖼️', label: 'Gallery',       color: '#EC4899' },
    { key: 'documents',     icon: '📁', label: 'Documents',     color: '#F59E0B' },
    { key: 'articles',      icon: '✍️', label: 'Articles',      color: '#6366F1' },
  ];

  const QUICK = [
    { key: 'menus',         icon: '📋', label: 'Add Menu'          },
    { key: 'announcements', icon: '📢', label: 'New Announcement'  },
    { key: 'sermons',       icon: '🎙️', label: 'Upload Sermon'     },
    { key: 'events',        icon: '📅', label: 'Add Event'         },
    { key: 'gallery',       icon: '🖼️', label: 'Upload Gallery'    },
    { key: 'documents',     icon: '📁', label: 'Upload Document'   },
    { key: 'articles',      icon: '✍️', label: 'Write Article'     },
    { key: 'settings',      icon: '⚙️', label: 'Site Settings'     },
  ];

  return (
    <div>
      {/* Topbar */}
      <div className="admin-topbar">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back — here's your site at a glance.</p>
        </div>
        <div className="admin-avatar-chip">
          <div className="admin-avatar">{initials}</div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 600 }}>{user?.full_name}</div>
            <div style={{ fontSize: 12, color: 'var(--gray-600)', textTransform: 'capitalize' }}>{user?.role}</div>
          </div>
        </div>
      </div>

      {/* Unread messages banner */}
      {stats?.unread_messages > 0 && (
        <div onClick={() => setActive('messages')}
          style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 10,
            padding: '14px 20px', marginBottom: 24, cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 20 }}>✉️</span>
          <span style={{ fontWeight: 600, color: 'var(--red)' }}>
            {stats.unread_messages} unread message{stats.unread_messages > 1 ? 's' : ''} — click to view
          </span>
        </div>
      )}

      {/* Stats grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 28 }}>
        {STAT_CARDS.map(s => (
          <div key={s.key} className="stat-card" style={{ cursor: 'pointer', borderTop: `3px solid ${s.color}` }}
            onClick={() => setActive(s.key)}>
            <div className="s-icon">{s.icon}</div>
            <div className="s-num">{stats ? stats[s.key] ?? 0 : '…'}</div>
            <div className="s-lbl">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div style={{ background: '#fff', borderRadius: 10, border: '1px solid #E5E7EB', padding: 28 }}>
        <h3 style={{ fontSize: 16, marginBottom: 20 }}>⚡ Quick Actions</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12 }}>
          {QUICK.map(q => (
            <button key={q.key} className="btn btn-ghost"
              style={{ justifyContent: 'flex-start', padding: '12px 16px', fontSize: 13 }}
              onClick={() => setActive(q.key)}>
              <span style={{ fontSize: 18 }}>{q.icon}</span> {q.label}
            </button>
          ))}
        </div>
      </div>

      {/* Info */}
      <div style={{ marginTop: 24, background: 'var(--gold-pale)', borderRadius: 10,
        padding: 20, border: '1px solid #F0C060' }}>
        <h4 style={{ color: 'var(--gold)', marginBottom: 8 }}>✝ The Church of Pentecost — Mankessim Area, Estate District</h4>
        <p style={{ fontSize: 13, color: 'var(--gray-600)', lineHeight: 1.8 }}>
          Use the <strong>Menu Builder</strong> to create navigation sections for your website.
          Then add content (pages, announcements, sermons, gallery, documents, articles) and link them to a menu.
          Members will see the menus in the navigation bar and can browse all published content.
        </p>
      </div>
    </div>
  );
}
