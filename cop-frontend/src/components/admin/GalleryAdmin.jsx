// src/components/admin/GalleryAdmin.js
import React, { useState, useEffect, useCallback } from 'react';
import { content, menus as menuApi } from '../../api/client';
import toast from 'react-hot-toast';
import ConfirmDialog from '../ui/ConfirmDialog';

const BASE = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

export default function GalleryAdmin() {
   const [items,      setItems]      = useState([]);
  const [menus,      setMenus]      = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [confirmDel, setConfirmDel] = useState(null);
  const [showForm,setShowForm]= useState(false);
  const [uploading,setUploading]=useState(false);
  const [form, setForm]       = useState({ menu_id: '', title: '', category: '' });
  const [files, setFiles]     = useState([]);
  const [previews,setPreviews]= useState([]);

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([content.getGallery(), menuApi.getAll()])
      .then(([r, mr]) => { setItems(r.data); setMenus(mr.data); })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const pickFiles = e => {
    const fs = Array.from(e.target.files);
    setFiles(fs);
    setPreviews(fs.map(f => ({ url: URL.createObjectURL(f), type: f.type })));
  };

  const handleUpload = async e => {
    e.preventDefault();
    if (!files.length) return toast.error('Select at least one file');
    setUploading(true);
    try {
      const fd = new FormData();
      files.forEach(f => fd.append('files', f));
      if (form.menu_id)  fd.append('menu_id', form.menu_id);
      if (form.title)    fd.append('title', form.title);
      if (form.category) fd.append('category', form.category);
      await content.createGallery(fd);
      toast.success('Uploaded to gallery!');
      setShowForm(false); setFiles([]); setPreviews([]);
      setForm({ menu_id: '', title: '', category: '' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Upload failed');
    } finally { setUploading(false); }
  };

 const handleDelete = async () => {
    try { await content.deleteGallery(confirmDel.id); toast.success('Deleted'); load(); }
    catch { toast.error('Delete failed'); }
    finally { setConfirmDel(null); }
  };

  return (
    <div>
      <div className="admin-topbar">
        <div><h1>🖼️ Gallery</h1><p>Upload photos and videos to the church gallery.</p></div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>➕ Upload Media</button>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget && setShowForm(false)}>
          <div className="modal-box" style={{ maxWidth: 640 }}>
            <button className="modal-close" onClick={() => setShowForm(false)}>✕</button>
            <h2 style={{ fontSize: 20, marginBottom: 24 }}>📸 Upload Gallery Media</h2>
            <form onSubmit={handleUpload}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Caption / Title</label>
                  <input className="form-input" value={form.title}
                    onChange={e => setForm(f=>({...f,title:e.target.value}))} placeholder="e.g. Sunday Service Oct 2025" />
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <input className="form-input" value={form.category}
                    onChange={e => setForm(f=>({...f,category:e.target.value}))} placeholder="e.g. Services, Conventions" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Linked Menu</label>
                <select className="form-select" value={form.menu_id}
                  onChange={e => setForm(f=>({...f,menu_id:e.target.value}))}>
                  <option value="">— Not linked —</option>
                  {menus.map(m=><option key={m.id} value={m.id}>{m.icon} {m.label}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Files * (images or videos)</label>
                <div className="upload-zone" onClick={() => document.getElementById('gal-input').click()}>
                  <div className="uz-icon">📸</div>
                  <p>{files.length ? `${files.length} file(s) selected` : 'Click or drag images/videos here'}</p>
                  <small>JPG, PNG, GIF, WebP, MP4 — multiple allowed</small>
                </div>
                <input id="gal-input" type="file" multiple accept="image/*,video/*"
                  style={{ display: 'none' }} onChange={pickFiles} />
              </div>
              {previews.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 8, marginBottom: 16 }}>
                  {previews.map((p, i) => p.type.startsWith('video/')
                    ? <video key={i} src={p.url} style={{ width:'100%',height:70,objectFit:'cover',borderRadius:6 }} />
                    : <img key={i} src={p.url} alt="" style={{ width:'100%',height:70,objectFit:'cover',borderRadius:6 }} />
                  )}
                </div>
              )}
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="submit" className="btn btn-primary" disabled={uploading}>
                  {uploading ? 'Uploading…' : '📤 Upload'}
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: 40, color: 'var(--gray-400)' }}>Loading…</div>
      ) : items.length === 0 ? (
        <div style={{ background:'#fff',borderRadius:10,border:'2px dashed #E5E7EB',padding:60,textAlign:'center' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🖼️</div>
          <p style={{ color: 'var(--gray-400)' }}>Gallery is empty. Upload your first photos!</p>
        </div>
      ) : (
        <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(160px,1fr))',gap:12 }}>
          {items.map(item => (
            <div key={item.id} style={{ position:'relative',borderRadius:10,overflow:'hidden',
              background:'#fff',border:'1px solid #E5E7EB' }}>
              {item.file_type==='video'
                ? <video src={`${BASE}${item.file_url}`} style={{ width:'100%',height:140,objectFit:'contain',background:'#000' }} />
                : <img src={`${BASE}${item.file_url}`} alt={item.title}
                    style={{ width:'100%',height:140,objectFit:'contain',background:'#f7f9fc' }}
                    onError={e=>e.target.style.display='none'} />
              }
              <div style={{ padding:'8px 10px' }}>
                <p style={{ fontSize:12,fontWeight:600,overflow:'hidden',whiteSpace:'nowrap',textOverflow:'ellipsis' }}>{item.title}</p>
                {item.category && <span className="badge badge-gray" style={{ fontSize:10,marginTop:3 }}>{item.category}</span>}
              </div>
              <button onClick={() => setConfirmDel({ id:item.id, title:item.title||'this item' })}
                style={{ position:'absolute',top:6,right:6,background:'rgba(0,0,0,.6)',color:'#fff',
                  border:'none',borderRadius:6,padding:'3px 7px',cursor:'pointer',fontSize:12 }}>🗑</button>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!confirmDel}
        title="Delete Gallery Item"
        message={`Permanently delete "${confirmDel?.title}"? This cannot be undone.`}
        confirmLabel="Yes, Delete"
        onConfirm={handleDelete}
        onCancel={() => setConfirmDel(null)}
      />
    </div>
  );
}
