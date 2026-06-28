// AdminExtras.jsx — Media Library, Users, Messages, Site Settings
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { content, media as mediaApi, auth as authApi } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import FileUpload from '../ui/FileUpload';
import ConfirmDialog from '../ui/ConfirmDialog';

const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace('/api','');

// ══════════════════════════════════════════════════════════════
//  MEDIA LIBRARY
// ══════════════════════════════════════════════════════════════
const TYPE_ICON = { image:'🖼️', video:'🎬', audio:'🎵', document:'📄' };

export function MediaLibrary() {
  const [items,   setItems]   = useState([]);
  const [filter,  setFilter]  = useState('');
  const [loading, setLoading] = useState(true);
  const [confirm, setConfirm] = useState(null); // { id, name }

  const load = () => {
    setLoading(true);
    mediaApi.getAll(filter ? { file_type: filter } : {})
      .then(r => setItems(r.data))
      .catch(() => toast.error('Failed to load media'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filter]); // eslint-disable-line

  const del = async () => {
    try { await mediaApi.delete(confirm.id); toast.success('Deleted'); load(); }
    catch { toast.error('Delete failed'); }
    finally { setConfirm(null); }
  };

  return (
    <div>
      <div className="admin-topbar">
        <div><h1>☁️ Media Library</h1><p>All uploaded files — images, videos, audio, documents.</p></div>
      </div>

      <div style={{ marginBottom: 20 }}>
        <FileUpload multiple label="Upload files to library"
          hint="Images, videos, audio, PDFs — max 200MB each"
          onUploaded={() => load()} />
      </div>

      <div style={{ display:'flex', gap:8, marginBottom:20, flexWrap:'wrap' }}>
        {[['','All','📂'],['image','Images','🖼️'],['video','Videos','🎬'],
          ['audio','Audio','🎵'],['document','Documents','📄']].map(([val,label,icon]) => (
          <button key={val}
            className={`btn btn-sm ${filter===val ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setFilter(val)}>
            {icon} {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{textAlign:'center',padding:40,color:'var(--gray-400)'}}>Loading…</div>
      ) : items.length === 0 ? (
        <div style={{textAlign:'center',padding:60,color:'var(--gray-400)'}}>
          <div style={{fontSize:48,marginBottom:12}}>📭</div>
          <p>No media files yet. Upload files above.</p>
        </div>
      ) : (
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(160px,1fr))',gap:12}}>
          {items.map(it => (
            <div key={it.id} style={{background:'#fff',borderRadius:10,
              border:'1px solid var(--gray-200)',overflow:'hidden'}}>
              {it.file_type === 'image'
                ? <img src={`${BASE}${it.file_url}`} alt={it.title}
                    style={{width:'100%',height:110,objectFit:'cover'}}
                    onError={e=>e.target.style.display='none'} />
                : <div style={{height:110,display:'flex',alignItems:'center',
                    justifyContent:'center',background:'var(--gray-100)',fontSize:40}}>
                    {TYPE_ICON[it.file_type]||'📄'}
                  </div>
              }
              <div style={{padding:'8px 10px'}}>
                <p style={{fontSize:11,overflow:'hidden',whiteSpace:'nowrap',
                  textOverflow:'ellipsis',marginBottom:6,color:'var(--gray-800)'}}>
                  {it.title||it.file_name}
                </p>
                <div style={{display:'flex',gap:4}}>
                  <a href={`${BASE}${it.file_url}`} target="_blank" rel="noreferrer"
                    className="btn btn-ghost btn-xs">👁</a>
                   <button className="btn btn-danger btn-xs" onClick={()=>setConfirm({ id:it.id, name:it.title||it.file_name })}>🗑</button>                </div>
              </div>
            </div>
          ))}
        </div>
     )}

      <ConfirmDialog
        open={!!confirm}
        title="Delete File"
        message={`Permanently delete "${confirm?.name}"? This cannot be undone.`}
        confirmLabel="Yes, Delete"
        onConfirm={del}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  USERS / ADMIN ACCOUNTS
// ══════════════════════════════════════════════════════════════
export function UsersAdmin() {
  const [users,    setUsers]    = useState([]);
  const [search,   setSearch]   = useState('');
  const [loading,  setLoading]  = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving,   setSaving]   = useState(false);
  const [form,     setFormData] = useState({
    full_name:'', email:'', password:'', role:'admin', department:''
  });
  const [confirmDel, setConfirmDel] = useState(null); // { id, name }
  const set = (k,v) => setFormData(f => ({...f,[k]:v}));
  const { user: currentUser } = useAuth();
  const isSuperAdmin = currentUser?.role === 'superadmin';

  const load = () => {
    setLoading(true);
    content.getUsers()
      .then(r => setUsers(r.data))
      .catch(() => toast.error('Failed to load users'))
      .finally(() => setLoading(false));
  };
  useEffect(() => {
    load(); // eslint-disable-line react-hooks/set-state-in-effect
  }, []);

  const createAdmin = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      await authApi.createAdmin(form);
      toast.success('Admin account created!');
      setShowForm(false);
      setFormData({ full_name:'', email:'', password:'', role:'admin', department:'' });
      load();
    } catch(err) {
      toast.error(err.response?.data?.error || 'Failed to create admin');
    } finally { setSaving(false); }
  };

  const setRole = async (id, role) => {
    try {
      await content.setRole(id, role);
      toast.success('Role updated');
      load();
    } catch { toast.error('Failed to update role'); }
  };

  const toggleStatus = async (id, current) => {
    try {
      await content.setStatus(id, !current);
      load();
    } catch { toast.error('Failed to update status'); }
  };

  const deleteUser = async () => {
    try {
      await content.deleteUser(confirmDel.id);
      toast.success('User deleted');
      load();
    } catch { toast.error('Failed to delete user'); }
    finally { setConfirmDel(null); }
  };

  const filtered = users.filter(u =>
    !search ||
    u.full_name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="admin-topbar">
        <div>
          <h1>👥 Admin Users</h1>
          <p>Manage administrator accounts. The public site needs no login.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          ➕ Add Admin Account
        </button>
      </div>

      <div style={{background:'var(--blue-pale)',border:'1px solid var(--gray-200)',
        borderRadius:10,padding:'14px 20px',marginBottom:24,
        fontSize:13,color:'var(--blue)',lineHeight:1.7}}>
        <strong>ℹ️ How access works:</strong> The website is fully public — anyone can read
        content without logging in. Only admin accounts created here can log in to manage the site.
        Admins access the login page via the hidden link at the bottom of the website footer.
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&setShowForm(false)}>
          <div className="modal-box" style={{maxWidth:520}}>
            <button className="modal-close" onClick={()=>setShowForm(false)}>✕</button>
            <h2 style={{fontSize:20,marginBottom:24,color:'var(--blue)'}}>
              ➕ Create Admin Account
            </h2>
            <form onSubmit={createAdmin}>
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input className="form-input" value={form.full_name}
                  onChange={e=>set('full_name',e.target.value)} required />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input className="form-input" type="email" value={form.email}
                    onChange={e=>set('email',e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Role</label>
                  <select className="form-select" value={form.role}
                    onChange={e=>set('role',e.target.value)}>
                    <option value="admin">admin</option>
                    <option value="superadmin">superadmin</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Department / Title</label>
                <input className="form-input" value={form.department}
                  onChange={e=>set('department',e.target.value)}
                  placeholder="e.g. District Pastor, Secretary" />
              </div>
              <div className="form-group">
                <label className="form-label">Password *</label>
                <input className="form-input" type="password" value={form.password}
                  onChange={e=>set('password',e.target.value)}
                  required minLength={8} placeholder="Minimum 8 characters" />
              </div>
              <div style={{display:'flex',gap:10}}>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Creating…' : '✅ Create Admin'}
                </button>
                <button type="button" className="btn btn-ghost"
                  onClick={()=>setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div style={{background:'#fff',borderRadius:10,border:'1px solid var(--gray-200)',overflow:'hidden'}}>
        <div style={{padding:'14px 20px',borderBottom:'1px solid var(--gray-200)'}}>
          <input className="form-input" style={{maxWidth:300,marginBottom:0}}
            placeholder="Search by name or email…"
            value={search} onChange={e=>setSearch(e.target.value)} />
        </div>
        {loading ? (
          <div style={{padding:40,textAlign:'center',color:'var(--gray-400)'}}>Loading…</div>
        ) : (
          <div style={{overflowX:'auto'}}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th><th>Email</th><th>Department</th>
                  <th>Role</th><th>Status</th><th>Created</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={7} style={{textAlign:'center',padding:32,color:'var(--gray-400)'}}>
                    No users found.
                  </td></tr>
                ) : filtered.map(u => (
                  <tr key={u.id}>
                    <td><strong>{u.full_name}</strong></td>
                    <td style={{fontSize:13,color:'var(--gray-600)'}}>{u.email}</td>
                    <td>{u.department||'—'}</td>
                    <td>
                      <select value={u.role} onChange={e=>setRole(u.id,e.target.value)}
                        disabled={!isSuperAdmin}
                        style={{border:'1px solid var(--gray-200)',borderRadius:6,
                          padding:'4px 8px',fontSize:12,cursor:'pointer',
                          background: u.role==='superadmin'?'#FEF3C7':
                                      u.role==='admin'?'var(--blue-pale)':'#F9FAFB'}}>
                        <option value="admin">admin</option>
                        <option value="superadmin">superadmin</option>
                      </select>
                    </td>
                    <td>
                      <span className={`badge ${u.is_active?'badge-green':'badge-red'}`}>
                        {u.is_active ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td style={{fontSize:13}}>{new Date(u.created_at).toLocaleDateString()}</td>
                     <td>
                      <div style={{ display:'flex', gap:6 }}>
                        {isSuperAdmin ? (
                          <>
                            <button className="btn btn-ghost btn-xs"
                              disabled={u.role === 'superadmin'}
                              onClick={()=>toggleStatus(u.id, u.is_active)}>
                              {u.is_active ? 'Disable' : 'Enable'}
                            </button>
                            <button className="btn btn-danger btn-xs"
                              disabled={u.role === 'superadmin'}
                              onClick={()=>setConfirmDel({ id:u.id, name:u.full_name })}>
                              🗑 Delete
                            </button>
                          </>
                        ) : (
                          <span style={{ fontSize:12, color:'var(--gray-400)' }}>
                            Superadmin only
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={!!confirmDel}
        title="Delete Admin User"
        message={`Permanently delete "${confirmDel?.name}"? This cannot be undone.`}
        confirmLabel="Yes, Delete"
        onConfirm={deleteUser}
        onCancel={() => setConfirmDel(null)}
      />
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  MESSAGES
// ══════════════════════════════════════════════════════════════
export function MessagesAdmin() {
  const [messages, setMessages] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading,  setLoading]  = useState(true);

  const load = () => {
    setLoading(true);
    content.getMessages()
      .then(r => setMessages(r.data))
      .catch(() => toast.error('Failed to load messages'))
      .finally(() => setLoading(false));
  };
  useEffect(() => {
    load(); // eslint-disable-line react-hooks/set-state-in-effect
   }, []);

  const markRead = async id => {
    try { await content.markRead(id); load(); }
     catch { /* silent — marking read is non-critical */ }
  };
  const open = msg => {
    setSelected(msg);
    if (!msg.is_read) markRead(msg.id);
  };

  return (
    <div>
      <div className="admin-topbar">
        <div>
          <h1>✉️ Contact Messages</h1>
          <p>{messages.filter(m=>!m.is_read).length} unread message(s)</p>
        </div>
      </div>

      <div style={{display:'grid',gridTemplateColumns:selected?'1fr 1fr':'1fr',gap:20}}>

        <div style={{background:'#fff',borderRadius:10,
          border:'1px solid var(--gray-200)',overflow:'hidden'}}>
          {loading ? (
            <div style={{padding:40,textAlign:'center',color:'var(--gray-400)'}}>Loading…</div>
          ) : messages.length === 0 ? (
            <div style={{padding:60,textAlign:'center'}}>
              <div style={{fontSize:48,marginBottom:12}}>📭</div>
              <p style={{color:'var(--gray-400)'}}>No messages yet.</p>
            </div>
          ) : messages.map(m => (
            <div key={m.id} onClick={() => open(m)}
              style={{
                padding:'14px 20px',
                borderBottom:'1px solid var(--gray-100)',
                cursor:'pointer',
                background: selected?.id===m.id ? 'var(--blue-pale)'
                          : m.is_read ? '#fff' : '#FFFBEB',
                display:'flex', gap:12, alignItems:'flex-start',
                transition:'background .15s',
              }}>
              <div style={{
                width:8, height:8, borderRadius:'50%', marginTop:5, flexShrink:0,
                background: m.is_read ? 'transparent' : 'var(--gold)',
              }} />
              <div style={{flex:1,minWidth:0}}>
                <p style={{fontWeight:600,fontSize:14,overflow:'hidden',
                  whiteSpace:'nowrap',textOverflow:'ellipsis'}}>{m.full_name}</p>
                <p style={{fontSize:12,color:'var(--gray-600)',overflow:'hidden',
                  whiteSpace:'nowrap',textOverflow:'ellipsis'}}>
                  {m.subject || m.message}
                </p>
                <p style={{fontSize:11,color:'var(--gray-400)',marginTop:2}}>
                  {new Date(m.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>
          ))}
        </div>

        {selected && (
          <div style={{background:'#fff',borderRadius:10,
            border:'1px solid var(--gray-200)',padding:28}}>
            <button className="btn btn-ghost btn-sm" style={{marginBottom:20}}
              onClick={()=>setSelected(null)}>← Back</button>
            <h3 style={{fontSize:18,color:'var(--blue)',marginBottom:6}}>
              {selected.subject || '(No subject)'}
            </h3>
            <div style={{display:'flex',gap:16,marginBottom:20,flexWrap:'wrap'}}>
              <span style={{fontSize:13,color:'var(--gray-600)'}}>
                👤 <strong>{selected.full_name}</strong>
              </span>
              <span style={{fontSize:13,color:'var(--gray-600)'}}>
                ✉️ {selected.email}
              </span>
              {selected.phone && (
                <span style={{fontSize:13,color:'var(--gray-600)'}}>
                  📞 {selected.phone}
                </span>
              )}
            </div>
            <div style={{
              background:'var(--gray-50)',borderRadius:10,
              padding:'18px 20px',fontSize:14,lineHeight:1.8,
              whiteSpace:'pre-wrap',color:'var(--gray-800)',
              border:'1px solid var(--gray-200)',
            }}>
              {selected.message}
            </div>
            <p style={{fontSize:12,color:'var(--gray-400)',marginTop:14}}>
              Received: {new Date(selected.created_at).toLocaleString()}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  SITE SETTINGS  —  Field component moved OUTSIDE (fixes focus bug)
// ══════════════════════════════════════════════════════════════

// IMPORTANT: This must be defined OUTSIDE SiteSettings.
// If defined inside, React recreates it on every keystroke,
// causing the input to lose focus after every character typed.
function SettingsField({ label, value, onChange, type = 'text', placeholder = '' }) {
  return (
    <div className="form-group">
      <label className="form-label">{label}</label>
      <input
        className="form-input"
        type={type}
        value={value || ''}
        placeholder={placeholder}
        onChange={onChange}
        autoComplete="off"
      />
    </div>
  );
}

export function SiteSettings({ refreshSettings }) {
  const [form,   setFormData] = useState({});
  const [saving, setSaving]   = useState(false);
  const [loaded, setLoaded]   = useState(false);

  useEffect(() => {
    content.getSettings()
      .then(r => { setFormData(r.data); setLoaded(true); })
      .catch(() => toast.error('Failed to load settings'));
  }, []);

  // Stable updater — does not recreate Field, just updates state
  const set = (k, v) => setFormData(prev => ({ ...prev, [k]: v }));

  const save = async () => {
    setSaving(true);
    try {
      await content.saveSettings(form);
      toast.success('Settings saved!');
      if (refreshSettings) refreshSettings();
    } catch { toast.error('Save failed'); }
    finally { setSaving(false); }
  };

  const uploadLogo = async e => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('files', file);
    try {
      const { data } = await mediaApi.upload(fd);
      set('logo_url', data[0].file_url);
      toast.success('Logo uploaded — click Save Settings to apply');
    } catch { toast.error('Logo upload failed'); }
  };

  if (!loaded) return (
    <div style={{padding:40,textAlign:'center',color:'var(--gray-400)'}}>
      Loading settings…
    </div>
  );

  return (
    <div>
      <div className="admin-topbar">
        <div><h1>⚙️ Site Settings</h1><p>Configure your church website.</p></div>
        <button className="btn btn-primary" onClick={save} disabled={saving}>
          {saving ? 'Saving…' : '💾 Save All Settings'}
        </button>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:20,marginBottom:20}}>

        <div style={{background:'#fff',borderRadius:12,
          border:'1px solid var(--gray-200)',padding:28}}>
          <h3 style={{fontSize:15,fontWeight:700,color:'var(--blue)',
            marginBottom:20,paddingBottom:12,
            borderBottom:'1px solid var(--gray-100)'}}>
            ⛪ Church Information
          </h3>
          <SettingsField label="Church Name" value={form.church_name}
            onChange={e=>set('church_name', e.target.value)}
            placeholder="The Church of Pentecost" />
          <SettingsField label="Area / District (use plain dash -)"
            value={form.church_sub}
            onChange={e=>set('church_sub', e.target.value)}
            placeholder="Mankessim Area - Estate District" />
          <SettingsField label="Address" value={form.church_address}
            onChange={e=>set('church_address', e.target.value)}
            placeholder="Estate District, Mankessim, Central Region" />
          <SettingsField label="Phone" value={form.church_phone}
            onChange={e=>set('church_phone', e.target.value)}
            placeholder="+233 XX XXX XXXX" />
          <SettingsField label="Email" value={form.church_email}
            onChange={e=>set('church_email', e.target.value)}
            placeholder="info@copestategh.org" />
          <SettingsField label="Hero Tagline" value={form.hero_tagline}
            onChange={e=>set('hero_tagline', e.target.value)}
            placeholder="Transforming Lives Through the Power of the Holy Spirit" />
        </div>

        <div style={{background:'#fff',borderRadius:12,
          border:'1px solid var(--gray-200)',padding:28}}>
          <h3 style={{fontSize:15,fontWeight:700,color:'var(--blue)',
            marginBottom:20,paddingBottom:12,
            borderBottom:'1px solid var(--gray-100)'}}>
            🔗 Social Media
          </h3>
          <SettingsField label="Facebook URL" value={form.church_facebook}
            onChange={e=>set('church_facebook', e.target.value)}
            placeholder="https://facebook.com/yourpage" />
          <SettingsField label="YouTube URL" value={form.church_youtube}
            onChange={e=>set('church_youtube', e.target.value)}
            placeholder="https://youtube.com/yourchannel" />
          <SettingsField label="WhatsApp Number" value={form.church_whatsapp}
            onChange={e=>set('church_whatsapp', e.target.value)}
            placeholder="233200000000 (no + sign)" />

          <h3 style={{fontSize:15,fontWeight:700,color:'var(--blue)',
            margin:'24px 0 20px',paddingBottom:12,
            borderBottom:'1px solid var(--gray-100)'}}>
            🕐 Service Times
          </h3>
          <SettingsField label="Sunday Service" value={form.service_sunday}
            onChange={e=>set('service_sunday', e.target.value)}
            placeholder="Sunday - 9:00 AM and 11:00 AM" />
          <SettingsField label="Wednesday Service" value={form.service_wednesday}
            onChange={e=>set('service_wednesday', e.target.value)}
            placeholder="Wednesday - 6:30 PM (Bible Study)" />
          <SettingsField label="Friday Service" value={form.service_friday}
            onChange={e=>set('service_friday', e.target.value)}
            placeholder="Friday - 7:00 PM (Prayer)" />
        </div>
      </div>

      <div style={{background:'#fff',borderRadius:12,
        border:'1px solid var(--gray-200)',padding:28}}>
        <h3 style={{fontSize:15,fontWeight:700,color:'var(--blue)',marginBottom:20}}>
          🖼️ Church Logo
        </h3>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:24,alignItems:'start'}}>
          <div>
            <p style={{fontSize:13,color:'var(--gray-600)',marginBottom:14,lineHeight:1.6}}>
              Upload your church logo. It will appear in the navigation bar and footer.
              PNG or SVG format recommended.
            </p>
            <div className="upload-zone" onClick={()=>document.getElementById('logo-input').click()}>
              <div className="uz-icon">🖼️</div>
              <p>Click to upload logo</p>
              <small>PNG, SVG, JPG recommended</small>
            </div>
            <input id="logo-input" type="file" accept="image/*"
              style={{display:'none'}} onChange={uploadLogo} />
          </div>
          {form.logo_url ? (
            <div style={{display:'flex',alignItems:'center',gap:16}}>
              <img src={`${BASE}${form.logo_url}`} alt="logo"
                style={{height:90,objectFit:'contain',borderRadius:10,
                  border:'1px solid var(--gray-200)',padding:10,background:'var(--gray-50)'}} />
              <div>
                <p style={{fontSize:13,fontWeight:600,color:'var(--blue)',marginBottom:8}}>
                  Current Logo
                </p>
                <button className="btn btn-danger btn-xs" onClick={()=>set('logo_url','')}>
                  Remove
                </button>
              </div>
            </div>
          ) : (
            <div style={{display:'flex',alignItems:'center',justifyContent:'center',
              height:90,background:'var(--gray-50)',borderRadius:10,
              border:'1px dashed var(--gray-200)',color:'var(--gray-400)',fontSize:13}}>
              No logo uploaded yet
            </div>
          )}
        </div>
      </div>

      <button className="btn btn-primary" onClick={save} disabled={saving}>
        {saving ? 'Saving…' : '💾 Save Settings'}
      </button>

      <ChangePassword />
    </div>
  );
}

function ChangePassword() {
  const [pw, setPw] = useState({ current:'', next:'', confirm:'' });
  const [busy, setBusy] = useState(false);
  const s = (k,v) => setPw(p=>({...p,[k]:v}));

  const submit = async e => {
    e.preventDefault();
    if (pw.next !== pw.confirm) return toast.error('New passwords do not match');
    if (pw.next.length < 8)    return toast.error('Password must be at least 8 characters');
    setBusy(true);
    try {
      await authApi.password({ current_password: pw.current, new_password: pw.next });
      toast.success('Password changed successfully!');
      setPw({ current:'', next:'', confirm:'' });
    } catch(err) {
      toast.error(err.response?.data?.error || 'Failed to change password');
    } finally { setBusy(false); }
  };

  return (
    <div className="card" style={{ padding:28, marginTop:28 }}>
      <h3 style={{ fontFamily:'var(--font-head)', fontSize:17, color:'var(--blue)',
        marginBottom:18, borderBottom:'2px solid var(--gold)', paddingBottom:10 }}>
        🔑 Change My Password
      </h3>
      <form onSubmit={submit} style={{ maxWidth:420 }}>
        <div className="form-group">
          <label className="form-label">Current Password</label>
          <input className="form-input" type="password" value={pw.current}
            onChange={e=>s('current',e.target.value)} required placeholder="••••••••" />
        </div>
        <div className="form-group">
          <label className="form-label">New Password</label>
          <input className="form-input" type="password" value={pw.next}
            onChange={e=>s('next',e.target.value)} required minLength={8} placeholder="Min 8 characters" />
        </div>
        <div className="form-group">
          <label className="form-label">Confirm New Password</label>
          <input className="form-input" type="password" value={pw.confirm}
            onChange={e=>s('confirm',e.target.value)} required placeholder="Repeat new password" />
        </div>
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? 'Updating…' : '🔑 Update Password'}
        </button>
      </form>
    </div>
  );
}