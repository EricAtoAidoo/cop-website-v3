// src/components/admin/ContentSection.js
import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { content, menus as menuApi } from '../../api/client';
import FileUpload from '../ui/FileUpload';
import RichEditor from '../ui/RichEditor';

/* ── helpers ─────────────────────────────────────────── */
const API_MAP = {
  announcements: { getAll: content.getAllAnnouncements, create: content.createAnnouncement, update: content.updateAnnouncement, del: content.deleteAnnouncement },
  events:        { getAll: content.getAllEvents,        create: content.createEvent,        update: content.updateEvent,        del: content.deleteEvent },
  sermons:       { getAll: content.getAllSermons,       create: content.createSermon,       update: content.updateSermon,       del: content.deleteSermon },
  articles:      { getAll: content.getAllArticles,      create: content.createArticle,      update: content.updateArticle,      del: content.deleteArticle },
  documents:     { getAll: content.getAllDocuments,     create: content.createDocument,     update: null,                       del: content.deleteDocument },
  pages:         { getAll: content.getAllPages,         create: content.createPage,         update: content.updatePage,         del: content.deletePage },
};

const LABELS = {
  announcements: { singular: 'Announcement', icon: '📢' },
  events:        { singular: 'Event',         icon: '📅' },
  sermons:       { singular: 'Sermon',        icon: '🎙️' },
  articles:      { singular: 'Article',       icon: '✍️' },
  documents:     { singular: 'Document',      icon: '📁' },
  pages:         { singular: 'Page',          icon: '📄' },
};

function Badge({ yes, label }) {
  return <span className={`badge ${yes ? 'badge-green' : 'badge-gray'}`}>{yes ? '✓ Published' : '○ Draft'}</span>;
}

/* ── individual form components per type ────────────────── */
function AnnouncementForm({ form, set, menus }) {
  return <>
    <div className="form-row">
      <div className="form-group"><label className="form-label">Title *</label>
        <input className="form-input" value={form.title||''} onChange={e=>set('title',e.target.value)} placeholder="Announcement title" /></div>
      <div className="form-group"><label className="form-label">Category</label>
        <input className="form-input" value={form.category||''} onChange={e=>set('category',e.target.value)} placeholder="e.g. General, Youth, Women" /></div>
    </div>
    <div className="form-group"><label className="form-label">Linked Menu</label>
      <select className="form-select" value={form.menu_id||''} onChange={e=>set('menu_id',e.target.value)}>
        <option value="">— Not linked —</option>
        {menus.map(m=><option key={m.id} value={m.id}>{m.icon} {m.label}</option>)}
      </select></div>
    <div className="form-group"><label className="form-label">Content *</label>
      <RichEditor value={form.content} onChange={v=>set('content',v)} placeholder="Write announcement…" /></div>
    <div className="form-group" style={{display:'flex',alignItems:'center',gap:10}}>
      <input type="checkbox" id="pub" checked={!!form.is_published} onChange={e=>set('is_published',e.target.checked)} />
      <label htmlFor="pub" style={{fontSize:14,cursor:'pointer'}}>Publish immediately</label></div>
  </>;
}

function EventForm({ form, set, menus }) {
  return <>
    <div className="form-row">
      <div className="form-group"><label className="form-label">Title *</label>
        <input className="form-input" value={form.title||''} onChange={e=>set('title',e.target.value)} /></div>
      <div className="form-group"><label className="form-label">Linked Menu</label>
        <select className="form-select" value={form.menu_id||''} onChange={e=>set('menu_id',e.target.value)}>
          <option value="">— Not linked —</option>
          {menus.map(m=><option key={m.id} value={m.id}>{m.icon} {m.label}</option>)}
        </select></div>
    </div>
    <div className="form-row">
      <div className="form-group"><label className="form-label">Event Date</label>
        <input className="form-input" type="date" value={form.event_date||''} onChange={e=>set('event_date',e.target.value)} /></div>
      <div className="form-group"><label className="form-label">Time</label>
        <input className="form-input" value={form.event_time||''} onChange={e=>set('event_time',e.target.value)} placeholder="9:00 AM" /></div>
    </div>
    <div className="form-group"><label className="form-label">Venue</label>
      <input className="form-input" value={form.venue||''} onChange={e=>set('venue',e.target.value)} placeholder="Church main auditorium" /></div>
    <div className="form-group"><label className="form-label">Description</label>
      <RichEditor value={form.description} onChange={v=>set('description',v)} /></div>
    <div className="form-group"><label className="form-label">Event Flyer (image)</label>
      <FileUpload accept="image/*" onUploaded={urls=>set('flyer_url',urls[0])} label="Upload event flyer" hint="JPG, PNG" />
      {form.flyer_url&&<img src={`${import.meta.env.VITE_API_URL?.replace('/api','')||'http://localhost:5000'}${form.flyer_url}`} alt="" style={{height:80,marginTop:8,borderRadius:6}} />}</div>
    <div className="form-group" style={{display:'flex',alignItems:'center',gap:10}}>
      <input type="checkbox" id="pub" checked={!!form.is_published} onChange={e=>set('is_published',e.target.checked)} />
      <label htmlFor="pub" style={{fontSize:14,cursor:'pointer'}}>Publish</label></div>
  </>;
}

function SermonForm({ form, set, menus }) {
  return <>
    <div className="form-row">
      <div className="form-group"><label className="form-label">Title *</label>
        <input className="form-input" value={form.title||''} onChange={e=>set('title',e.target.value)} /></div>
      <div className="form-group"><label className="form-label">Speaker</label>
        <input className="form-input" value={form.speaker||''} onChange={e=>set('speaker',e.target.value)} /></div>
    </div>
    <div className="form-row">
      <div className="form-group"><label className="form-label">Series / Category</label>
        <input className="form-input" value={form.series||''} onChange={e=>set('series',e.target.value)} /></div>
      <div className="form-group"><label className="form-label">Date Preached</label>
        <input className="form-input" type="date" value={form.date_preached||''} onChange={e=>set('date_preached',e.target.value)} /></div>
    </div>
    <div className="form-group"><label className="form-label">Linked Menu</label>
      <select className="form-select" value={form.menu_id||''} onChange={e=>set('menu_id',e.target.value)}>
        <option value="">— Not linked —</option>
        {menus.map(m=><option key={m.id} value={m.id}>{m.icon} {m.label}</option>)}
      </select></div>
    <div className="form-group"><label className="form-label">Description</label>
      <textarea className="form-textarea" value={form.description||''} onChange={e=>set('description',e.target.value)} /></div>
    <div className="form-group"><label className="form-label">Video URL (YouTube / Vimeo / direct link)</label>
      <input className="form-input" value={form.video_url||''} onChange={e=>set('video_url',e.target.value)} placeholder="https://youtube.com/watch?v=…" /></div>
    <div className="form-group"><label className="form-label">Upload Video File</label>
      <FileUpload accept="video/*" onUploaded={urls=>set('video_url',urls[0])} label="Upload MP4 / video file" hint="MP4, MOV, WebM — max 500MB" />
      {form.video_url&&!form.video_url.startsWith('http')&&<p style={{fontSize:12,color:'green',marginTop:4}}>✓ Video: {form.video_url}</p>}</div>
    <div className="form-group"><label className="form-label">Upload Audio File</label>
      <FileUpload accept="audio/*" onUploaded={urls=>set('audio_url',urls[0])} label="Upload MP3 / audio" hint="MP3, WAV, OGG" />
      {form.audio_url&&<p style={{fontSize:12,color:'green',marginTop:4}}>✓ Audio: {form.audio_url}</p>}</div>
    <div className="form-group"><label className="form-label">Upload Sermon Notes (PDF/DOCX)</label>
      <FileUpload accept=".pdf,.doc,.docx" onUploaded={urls=>set('notes_url',urls[0])} label="Upload notes" hint="PDF, DOCX" />
      {form.notes_url&&<p style={{fontSize:12,color:'green',marginTop:4}}>✓ Notes: {form.notes_url}</p>}</div>
    <div className="form-group"><label className="form-label">Thumbnail Image</label>
      <FileUpload accept="image/*" onUploaded={urls=>set('thumbnail_url',urls[0])} label="Upload thumbnail" hint="JPG, PNG" />
      {form.thumbnail_url&&<img src={`${import.meta.env.VITE_API_URL?.replace('/api','')||'http://localhost:5000'}${form.thumbnail_url}`} alt="" style={{height:70,marginTop:6,borderRadius:6}} />}</div>
    <div className="form-group" style={{display:'flex',alignItems:'center',gap:10}}>
      <input type="checkbox" id="pub" checked={!!form.is_published} onChange={e=>set('is_published',e.target.checked)} />
      <label htmlFor="pub" style={{fontSize:14,cursor:'pointer'}}>Publish</label></div>
  </>;
}

function ArticleForm({ form, set, menus }) {
  return <>
    <div className="form-row">
      <div className="form-group"><label className="form-label">Title *</label>
        <input className="form-input" value={form.title||''} onChange={e=>set('title',e.target.value)} /></div>
      <div className="form-group"><label className="form-label">Category</label>
        <select className="form-select" value={form.category||''} onChange={e=>set('category',e.target.value)}>
          <option value="">Select…</option>
          <option value="devotional">Devotional</option>
          <option value="pastor">Pastor's Message</option>
          <option value="article">Christian Article</option>
          <option value="testimony">Testimony</option>
        </select></div>
    </div>
    <div className="form-group"><label className="form-label">Linked Menu</label>
      <select className="form-select" value={form.menu_id||''} onChange={e=>set('menu_id',e.target.value)}>
        <option value="">— Not linked —</option>
        {menus.map(m=><option key={m.id} value={m.id}>{m.icon} {m.label}</option>)}
      </select></div>
    <div className="form-group"><label className="form-label">Excerpt / Summary</label>
      <textarea className="form-textarea" value={form.excerpt||''} onChange={e=>set('excerpt',e.target.value)} rows={2} /></div>
    <div className="form-group"><label className="form-label">Full Content</label>
      <RichEditor value={form.content} onChange={v=>set('content',v)} /></div>
    <div className="form-group"><label className="form-label">Cover Image</label>
      <FileUpload accept="image/*" onUploaded={urls=>set('cover_url',urls[0])} label="Upload cover image" hint="JPG, PNG" />
      {form.cover_url&&<img src={`${import.meta.env.VITE_API_URL?.replace('/api','')||'http://localhost:5000'}${form.cover_url}`} alt="" style={{height:70,marginTop:6,borderRadius:6}} />}</div>
    <div className="form-group" style={{display:'flex',alignItems:'center',gap:10}}>
      <input type="checkbox" id="pub" checked={!!form.is_published} onChange={e=>set('is_published',e.target.checked)} />
      <label htmlFor="pub" style={{fontSize:14,cursor:'pointer'}}>Publish</label></div>
  </>;
}

function DocumentForm({ form, set, menus }) {
  return <>
    <div className="form-row">
      <div className="form-group"><label className="form-label">Title *</label>
        <input className="form-input" value={form.title||''} onChange={e=>set('title',e.target.value)} /></div>
      <div className="form-group"><label className="form-label">Category</label>
        <input className="form-input" value={form.category||''} onChange={e=>set('category',e.target.value)} placeholder="e.g. Manual, Constitution, Report" /></div>
    </div>
    <div className="form-group"><label className="form-label">Linked Menu</label>
      <select className="form-select" value={form.menu_id||''} onChange={e=>set('menu_id',e.target.value)}>
        <option value="">— Not linked —</option>
        {menus.map(m=><option key={m.id} value={m.id}>{m.icon} {m.label}</option>)}
      </select></div>
    <div className="form-group"><label className="form-label">Description</label>
      <textarea className="form-textarea" value={form.description||''} onChange={e=>set('description',e.target.value)} rows={2} /></div>
    <div className="form-group"><label className="form-label">File *</label>
      <FileUpload accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx" onUploaded={urls=>set('file_url',urls[0])} label="Upload document" hint="PDF, DOCX, XLSX — max 200MB" />
      {form.file_url&&<p style={{fontSize:12,color:'green',marginTop:4}}>✓ {form.file_url}</p>}</div>
    <div className="form-group" style={{display:'flex',alignItems:'center',gap:10}}>
      <input type="checkbox" id="pub" checked={!!form.is_published} onChange={e=>set('is_published',e.target.checked)} />
      <label htmlFor="pub" style={{fontSize:14,cursor:'pointer'}}>Publish</label></div>
  </>;
}

function PageForm({ form, set, menus }) {
  return <>
    <div className="form-row">
      <div className="form-group"><label className="form-label">Page Title *</label>
        <input className="form-input" value={form.title||''} onChange={e=>set('title',e.target.value)} /></div>
      <div className="form-group"><label className="form-label">Linked Menu *</label>
        <select className="form-select" value={form.menu_id||''} onChange={e=>set('menu_id',e.target.value)}>
          <option value="">— Select menu —</option>
          {menus.map(m=><option key={m.id} value={m.id}>{m.icon} {m.label}</option>)}
        </select></div>
    </div>
    <div className="form-group"><label className="form-label">Page Content</label>
      <RichEditor value={form.content} onChange={v=>set('content',v)} /></div>
    <div className="form-group"><label className="form-label">Cover / Banner Image</label>
      <FileUpload accept="image/*" onUploaded={urls=>set('cover_url',urls[0])} label="Upload cover image" hint="JPG, PNG" />
      {form.cover_url&&<img src={`${import.meta.env.VITE_API_URL?.replace('/api','')||'http://localhost:5000'}${form.cover_url}`} alt="" style={{height:70,marginTop:6,borderRadius:6}} />}</div>
    <div className="form-group"><label className="form-label">SEO Description</label>
      <input className="form-input" value={form.meta_desc||''} onChange={e=>set('meta_desc',e.target.value)} placeholder="Brief page description for search engines" /></div>
    <div className="form-group" style={{display:'flex',alignItems:'center',gap:10}}>
      <input type="checkbox" id="pub" checked={!!form.is_published} onChange={e=>set('is_published',e.target.checked)} />
      <label htmlFor="pub" style={{fontSize:14,cursor:'pointer'}}>Publish</label></div>
  </>;
}

const FORM_MAP = { announcements: AnnouncementForm, events: EventForm, sermons: SermonForm, articles: ArticleForm, documents: DocumentForm, pages: PageForm };

/* ADD this entire component before the MenuPage function: */

function GallerySection({ gallery, BASE, tab }) {
  const [lightbox, setLightbox] = React.useState(null); // { url, type, title }

  return (
    <>
      <div style={{ marginBottom: 56 }}>
        {tab==='all' && <h2 style={{ fontFamily:'var(--font-head)',fontSize:24,marginBottom:24 }}>🖼️ Gallery</h2>}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:16 }}>
          {gallery.map(g => (
            <div key={g.id}
              onClick={() => setLightbox({ url:`${BASE}${g.file_url}`, type:g.file_type, title:g.title })}
              style={{ borderRadius:10, overflow:'hidden', background:'#000',
                cursor:'pointer', position:'relative',
                boxShadow:'0 2px 12px rgba(0,0,0,0.12)',
                transition:'transform .2s, box-shadow .2s',
              }}
              onMouseEnter={e=>{ e.currentTarget.style.transform='scale(1.02)'; e.currentTarget.style.boxShadow='0 8px 28px rgba(0,0,0,0.22)'; }}
              onMouseLeave={e=>{ e.currentTarget.style.transform='scale(1)'; e.currentTarget.style.boxShadow='0 2px 12px rgba(0,0,0,0.12)'; }}
            >
              {g.file_type==='video'
                ? <video src={`${BASE}${g.file_url}`}
                    style={{ width:'100%', display:'block', maxHeight:260, objectFit:'contain', background:'#000' }} />
                : <img src={`${BASE}${g.file_url}`} alt={g.title||''}
                    style={{ width:'100%', display:'block', maxHeight:260, objectFit:'contain', background:'#000' }}
                    onError={e=>{ e.target.style.display='none'; }} />
              }
              {g.file_type==='video' && (
                <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center',
                  background:'rgba(0,0,0,0.25)', pointerEvents:'none' }}>
                  <div style={{ width:52, height:52, borderRadius:'50%', background:'rgba(255,255,255,0.85)',
                    display:'flex', alignItems:'center', justifyContent:'center', fontSize:22 }}>▶</div>
                </div>
              )}
              {g.title && (
                <div style={{ position:'absolute', bottom:0, left:0, right:0,
                  background:'linear-gradient(transparent,rgba(0,0,0,0.65))',
                  padding:'24px 12px 10px', color:'#fff', fontSize:13, fontWeight:600 }}>
                  {g.title}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          style={{ position:'fixed', inset:0, zIndex:2000,
            background:'rgba(0,0,0,0.92)', display:'flex',
            alignItems:'center', justifyContent:'center',
            flexDirection:'column', padding:20,
          }}
        >
          <button
            onClick={() => setLightbox(null)}
            style={{ position:'fixed', top:20, right:24,
              background:'rgba(255,255,255,0.15)', border:'none', color:'#fff',
              fontSize:22, width:44, height:44, borderRadius:'50%', cursor:'pointer',
              display:'flex', alignItems:'center', justifyContent:'center',
            }}>✕</button>

          {lightbox.type==='video'
            ? <video src={lightbox.url} controls autoPlay
                onClick={e=>e.stopPropagation()}
                style={{ maxWidth:'92vw', maxHeight:'82vh', borderRadius:10, outline:'none' }} />
            : <img src={lightbox.url} alt={lightbox.title||''}
                onClick={e=>e.stopPropagation()}
                style={{ maxWidth:'92vw', maxHeight:'82vh', objectFit:'contain', borderRadius:10, display:'block' }} />
          }

          {lightbox.title && (
            <p style={{ color:'rgba(255,255,255,0.8)', marginTop:14, fontSize:14, fontWeight:600 }}>
              {lightbox.title}
            </p>
          )}
        </div>
      )}
    </>
  );
}

/* ── Main component ──────────────────────────────────────── */
export default function ContentSection({ type }) {
  const { singular, icon } = LABELS[type];
  const api = API_MAP[type];

  const [items,   setItems]   = useState([]);
  const [menus,   setMenus]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm,setShowForm]= useState(false);
  const [editing, setEditing] = useState(null);
  const [form,    setFormData]= useState({});
  const [search,  setSearch]  = useState('');
  const [saving,  setSaving]  = useState(false);

  const set = (k, v) => setFormData(f => ({ ...f, [k]: v }));

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([
      api.getAll(),
      menuApi.getAll(),
    ]).then(([r, mr]) => {
      setItems(r.data);
      setMenus(mr.data);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [api]);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => { setEditing(null); setFormData({}); setShowForm(true); };
  const openEdit   = item => { setEditing(item); setFormData({ ...item }); setShowForm(true); };
  const closeForm  = () => { setShowForm(false); setEditing(null); setFormData({}); };

  const handleSubmit = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      // Build FormData for file-bearing requests
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (v !== null && v !== undefined) fd.append(k, v);
      });
      if (editing?.id && api.update) {
        await api.update(editing.id, fd);
        toast.success(`${singular} updated!`);
      } else {
        await api.create(fd);
        toast.success(`${singular} saved!`);
      }
      closeForm(); load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Save failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"?`)) return;
    try {
      await api.del(id);
      toast.success('Deleted');
      load();
    } catch { toast.error('Delete failed'); }
  };

  const FormComponent = FORM_MAP[type];
  const BASE = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

  const filtered = items.filter(it =>
    !search || (it.title || '').toLowerCase().includes(search.toLowerCase())
  );

  /* column definitions per type */
  const COLS = {
    announcements: ['Title', 'Category', 'Menu', 'Status', 'Date', 'Actions'],
    events:        ['Title', 'Date', 'Venue', 'Menu', 'Status', 'Actions'],
    sermons:       ['Title', 'Speaker', 'Series', 'Menu', 'Status', 'Actions'],
    articles:      ['Title', 'Category', 'Author', 'Menu', 'Status', 'Actions'],
    documents:     ['Title', 'Category', 'Menu', 'Status', 'Actions'],
    pages:         ['Title', 'Menu', 'Status', 'Date', 'Actions'],
  };

  const renderRow = it => {
    const d = it.created_at ? new Date(it.created_at).toLocaleDateString() : '—';
    const actBtns = (
      <div style={{ display: 'flex', gap: 6 }}>
        {api.update && <button className="btn btn-ghost btn-xs" onClick={() => openEdit(it)}>✏️</button>}
        <button className="btn btn-danger btn-xs" onClick={() => handleDelete(it.id, it.title)}>🗑</button>
      </div>
    );
    switch (type) {
      case 'announcements': return <tr key={it.id}>
        <td><strong>{it.title}</strong></td>
        <td>{it.category ? <span className="badge badge-gold">{it.category}</span> : '—'}</td>
        <td>{it.menu_label || '—'}</td>
        <td><Badge yes={it.is_published} /></td>
        <td>{d}</td><td>{actBtns}</td></tr>;
      case 'events': return <tr key={it.id}>
        <td><strong>{it.title}</strong></td>
        <td>{it.event_date ? new Date(it.event_date+'T00:00').toLocaleDateString() : '—'}</td>
        <td>{it.venue || '—'}</td>
        <td>{it.menu_label || '—'}</td>
        <td><Badge yes={it.is_published} /></td><td>{actBtns}</td></tr>;
      case 'sermons': return <tr key={it.id}>
        <td><strong>{it.title}</strong></td>
        <td>{it.speaker || '—'}</td>
        <td>{it.series ? <span className="badge badge-gray">{it.series}</span> : '—'}</td>
        <td>{it.menu_label || '—'}</td>
        <td><Badge yes={it.is_published} /></td><td>{actBtns}</td></tr>;
      case 'articles': return <tr key={it.id}>
        <td><strong>{it.title}</strong></td>
        <td>{it.category ? <span className="badge badge-gold">{it.category}</span> : '—'}</td>
        <td>{it.author_name || '—'}</td>
        <td>{it.menu_label || '—'}</td>
        <td><Badge yes={it.is_published} /></td><td>{actBtns}</td></tr>;
      case 'documents': return <tr key={it.id}>
        <td><strong>{it.title}</strong></td>
        <td>{it.category || '—'}</td>
        <td>{it.menu_label || '—'}</td>
        <td><Badge yes={it.is_published} /></td><td>{actBtns}</td></tr>;
      case 'pages': return <tr key={it.id}>
        <td><strong>{it.title}</strong></td>
        <td>{it.menu_label || '—'}</td>
        <td><Badge yes={it.is_published} /></td>
        <td>{d}</td><td>{actBtns}</td></tr>;
      default: return null;
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="admin-topbar">
        <div>
          <h1>{icon} {singular}s</h1>
          <p>Manage all {singular.toLowerCase()} content for the website.</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>➕ Add {singular}</button>
      </div>

      {/* Form modal */}
      {showForm && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget && closeForm()}>
          <div className="modal-box" style={{ maxWidth: 760 }}>
            <button className="modal-close" onClick={closeForm}>✕</button>
            <h2 style={{ fontSize: 20, marginBottom: 24, color: 'var(--black)' }}>
              {editing ? `✏️ Edit ${singular}` : `➕ New ${singular}`}
            </h2>
            <form onSubmit={handleSubmit}>
              <FormComponent form={form} set={set} menus={menus} />
              <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving…' : editing ? '💾 Update' : '✅ Save'}
                </button>
                <button type="button" className="btn btn-ghost" onClick={closeForm}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Search + table */}
      <div style={{ background: '#fff', borderRadius: 10, border: '1px solid #E5E7EB', overflow: 'hidden' }}>
        <div style={{ padding: '14px 20px', borderBottom: '1px solid #E5E7EB',
          display: 'flex', gap: 12, alignItems: 'center' }}>
          <input className="form-input" style={{ maxWidth: 300, marginBottom: 0 }}
            placeholder={`Search ${singular.toLowerCase()}s…`}
            value={search} onChange={e => setSearch(e.target.value)} />
          <span style={{ fontSize: 13, color: 'var(--gray-400)', marginLeft: 'auto' }}>
            {filtered.length} record{filtered.length !== 1 ? 's' : ''}
          </span>
        </div>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--gray-400)' }}>Loading…</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 60, textAlign: 'center' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>{icon}</div>
            <p style={{ color: 'var(--gray-400)' }}>No {singular.toLowerCase()}s yet. Add one above.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead><tr>{COLS[type].map(c=><th key={c}>{c}</th>)}</tr></thead>
              <tbody>{filtered.map(renderRow)}</tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
