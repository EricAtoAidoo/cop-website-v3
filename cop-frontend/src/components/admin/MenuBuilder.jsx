// src/components/admin/MenuBuilder.js
import React, { useState, useEffect } from 'react';
import { menus as menuApi } from '../../api/client';
import ConfirmDialog from '../ui/ConfirmDialog';
import toast from 'react-hot-toast';

const ICONS = ['📢','📅','🎙️','🖼️','📁','✍️','🙏','📖','🎵','🏠','⛪','👥','🌍','❤️','🎓','💒'];

function MenuForm({ initial, onSave, onCancel, parentOptions }) {
  const [form, setForm] = useState({ label: '', icon: '', position: 0, is_visible: true, parent_id: '', ...initial });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = e => {
    e.preventDefault();
    if (!form.label.trim()) return toast.error('Label required');
    onSave({ ...form, parent_id: form.parent_id || null });
  };

  return (
    <form onSubmit={submit}>
      <div className="form-row" style={{ marginBottom: 16 }}>
        <div className="form-group">
          <label className="form-label">Menu Label *</label>
          <input className="form-input" value={form.label} onChange={e => set('label', e.target.value)} placeholder="e.g. Sermons" />
        </div>
        <div className="form-group">
          <label className="form-label">Icon (emoji)</label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
            {ICONS.map(ic => (
              <button key={ic} type="button"
                onClick={() => set('icon', ic)}
                style={{ fontSize: 20, background: form.icon === ic ? '#FEE2E2' : '#fff',
                  border: `2px solid ${form.icon === ic ? 'var(--red)' : '#E5E7EB'}`,
                  borderRadius: 6, padding: '4px 8px', cursor: 'pointer' }}>
                {ic}
              </button>
            ))}
          </div>
          <input className="form-input" value={form.icon} onChange={e => set('icon', e.target.value)}
            placeholder="Or type any emoji" style={{ marginTop: 4 }} />
        </div>
      </div>
      <div className="form-row" style={{ marginBottom: 16 }}>
        <div className="form-group">
          <label className="form-label">Position (order)</label>
          <input className="form-input" type="number" value={form.position}
            onChange={e => set('position', parseInt(e.target.value))} />
        </div>
        <div className="form-group">
          <label className="form-label">Parent Menu (optional)</label>
          <select className="form-select" value={form.parent_id || ''} onChange={e => set('parent_id', e.target.value)}>
            <option value="">— Top level —</option>
            {parentOptions.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
          </select>
        </div>
      </div>
      <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <input type="checkbox" id="vis" checked={form.is_visible} onChange={e => set('is_visible', e.target.checked)} />
        <label htmlFor="vis" style={{ fontSize: 14, cursor: 'pointer' }}>Show in navigation</label>
      </div>
      <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
        <button type="submit" className="btn btn-primary">
          {initial?.id ? '💾 Save Changes' : '➕ Add Menu'}
        </button>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

export default function MenuBuilder() {
  const [menuList, setMenuList]   = useState([]);
  const [showForm, setShowForm]   = useState(false);
  const [editing, setEditing]     = useState(null);
  const [loading,    setLoading]    = useState(true);
  const [confirmDel, setConfirmDel] = useState(null);

  const load = () => {
    menuApi.getAll()
      .then(r => setMenuList(r.data))
      .catch(() => toast.error('Failed to load menus'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (data) => {
    try {
      if (editing?.id) {
        await menuApi.update(editing.id, data);
        toast.success('Menu updated!');
      } else {
        await menuApi.create(data);
        toast.success('Menu created!');
      }
      setShowForm(false); setEditing(null); load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save');
    }
  };

  const handleDelete = async () => {
    try {
      await menuApi.delete(confirmDel.id);
      toast.success('Menu deleted');
      load();
    } catch { toast.error('Delete failed'); }
    finally { setConfirmDel(null); }
  };

  const toggleVisible = async (menu) => {
    try {
      await menuApi.update(menu.id, { is_visible: !menu.is_visible });
      load();
    } catch { toast.error('Update failed'); }
  };

  const topLevel = menuList.filter(m => !m.parent_id);

  return (
    <div>
      <div className="admin-topbar">
        <div>
          <h1>Menu Builder</h1>
          <p>Create and manage navigation menus. Each menu can hold pages, announcements, sermons, galleries, and more.</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setShowForm(true); }}>
          ➕ Add Menu
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div style={{ background: '#fff', borderRadius: 10, border: '1px solid #E5E7EB', padding: 28, marginBottom: 28 }}>
          <h3 style={{ marginBottom: 20, fontSize: 17 }}>{editing ? `✏️ Edit: ${editing.label}` : '➕ New Menu'}</h3>
          <MenuForm
            initial={editing}
            parentOptions={topLevel.filter(m => m.id !== editing?.id)}
            onSave={handleSave}
            onCancel={() => { setShowForm(false); setEditing(null); }}
          />
        </div>
      )}

      {/* Menu list */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 40, color: 'var(--gray-400)' }}>Loading…</div>
      ) : menuList.length === 0 ? (
        <div style={{ background: '#fff', borderRadius: 10, border: '2px dashed #E5E7EB', padding: 60, textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>📋</div>
          <h3 style={{ color: 'var(--gray-600)', marginBottom: 8 }}>No menus yet</h3>
          <p style={{ color: 'var(--gray-400)', marginBottom: 24 }}>Create your first menu to start building your church website navigation.</p>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>➕ Create First Menu</button>
        </div>
      ) : (
        <div style={{ background: '#fff', borderRadius: 10, border: '1px solid #E5E7EB', overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #E5E7EB', background: '#F9FAFB',
            display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--gray-600)', letterSpacing: '.5px' }}>
              {menuList.length} MENU{menuList.length !== 1 ? 'S' : ''}
            </span>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Icon</th>
                <th>Label</th>
                <th>Slug / URL</th>
                <th>Position</th>
                <th>Parent</th>
                <th>Visible</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {menuList.map(m => {
                const parent = menuList.find(p => p.id === m.parent_id);
                return (
                  <tr key={m.id}>
                    <td style={{ fontSize: 22 }}>{m.icon || '📋'}</td>
                    <td><strong>{m.label}</strong></td>
                    <td>
                      <code style={{ background: '#F3F4F6', padding: '2px 8px', borderRadius: 4, fontSize: 12 }}>
                        /menu/{m.slug}
                      </code>
                    </td>
                    <td>{m.position}</td>
                    <td>{parent ? <span className="badge badge-gray">{parent.label}</span> : '—'}</td>
                    <td>
                      <button
                        onClick={() => toggleVisible(m)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 18 }}>
                        {m.is_visible ? '👁️' : '🙈'}
                      </button>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-ghost btn-xs"
                          onClick={() => { setEditing(m); setShowForm(true); }}>✏️ Edit</button>
                        <button className="btn btn-danger btn-xs"
                          onClick={() => setConfirmDel({ id:m.id, label:m.label })}>🗑</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Info box */}
     <ConfirmDialog
        open={!!confirmDel}
        title="Delete Menu"
        message={`Delete "${confirmDel?.label}"? This will remove all linked content and cannot be undone.`}
        confirmLabel="Yes, Delete"
        onConfirm={handleDelete}
        onCancel={() => setConfirmDel(null)}
      />

      <div style={{ marginTop: 24, background: '#EFF6FF', borderRadius: 10, padding: 20, border: '1px solid #BFDBFE' }}>
        <h4 style={{ color: '#1E40AF', marginBottom: 8, fontSize: 14 }}>💡 How Menu Builder works</h4>
        <ul style={{ fontSize: 13, color: '#3B82F6', lineHeight: 2, paddingLeft: 20 }}>
          <li>Each menu creates a page at <code>/menu/your-slug</code> visible in the navigation bar.</li>
          <li>After creating a menu, use the content sections (Announcements, Sermons, Gallery, etc.) to add content to it.</li>
          <li>You can also add rich text Pages, upload images/videos, and attach documents to any menu.</li>
          <li>Use the Position field to control the order in the nav.</li>
        </ul>
      </div>
    </div>
  );
}
