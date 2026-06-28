// src/pages/public/MenuPage.js  – renders any dynamic menu
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { menus as menuApi } from '../../api/client';

const BASE = import.meta.env.VITE_API_URL?.replace('/api','') || 'http://localhost:5000';

/* ── GallerySection — defined here so MenuPage can use it ── */
function GallerySection({ gallery, BASE, tab }) {
  const [lightbox, setLightbox] = React.useState(null);

  return (
    <>
      <div style={{ marginBottom: 56 }}>
        {tab==='all' && <h2 style={{ fontFamily:'var(--font-head)',fontSize:24,marginBottom:24 }}>🖼️ Gallery</h2>}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:16 }}>
          {gallery.map(g => (
            <div key={g.id}
              onClick={() => setLightbox({ url:`${BASE}${g.file_url}`, type:g.file_type, title:g.title })}
              style={{ borderRadius:10, overflow:'hidden', background:'#000', cursor:'pointer',
                position:'relative', boxShadow:'0 2px 12px rgba(0,0,0,0.12)', transition:'transform .2s, box-shadow .2s' }}
              onMouseEnter={e=>{ e.currentTarget.style.transform='scale(1.02)'; e.currentTarget.style.boxShadow='0 8px 28px rgba(0,0,0,0.22)'; }}
              onMouseLeave={e=>{ e.currentTarget.style.transform='scale(1)'; e.currentTarget.style.boxShadow='0 2px 12px rgba(0,0,0,0.12)'; }}
            >
              {g.file_type==='video'
                ? <video src={`${BASE}${g.file_url}`} style={{ width:'100%', display:'block', maxHeight:260, objectFit:'contain', background:'#000' }} />
                : <img src={`${BASE}${g.file_url}`} alt={g.title||''} style={{ width:'100%', display:'block', maxHeight:260, objectFit:'contain', background:'#000' }} onError={e=>{ e.target.style.display='none'; }} />
              }
              {g.file_type==='video' && (
                <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center', background:'rgba(0,0,0,0.25)', pointerEvents:'none' }}>
                  <div style={{ width:52, height:52, borderRadius:'50%', background:'rgba(255,255,255,0.85)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:22 }}>▶</div>
                </div>
              )}
              {g.title && (
                <div style={{ position:'absolute', bottom:0, left:0, right:0, background:'linear-gradient(transparent,rgba(0,0,0,0.65))', padding:'24px 12px 10px', color:'#fff', fontSize:13, fontWeight:600 }}>
                  {g.title}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {lightbox && (
        <div onClick={() => setLightbox(null)}
          style={{ position:'fixed', inset:0, zIndex:2000, background:'rgba(0,0,0,0.92)', display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', padding:20 }}>
          <button onClick={() => setLightbox(null)}
            style={{ position:'fixed', top:20, right:24, background:'rgba(255,255,255,0.15)', border:'none', color:'#fff', fontSize:22, width:44, height:44, borderRadius:'50%', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>✕</button>
          {lightbox.type==='video'
            ? <video src={lightbox.url} controls autoPlay onClick={e=>e.stopPropagation()} style={{ maxWidth:'92vw', maxHeight:'82vh', borderRadius:10, outline:'none' }} />
            : <img src={lightbox.url} alt={lightbox.title||''} onClick={e=>e.stopPropagation()} style={{ maxWidth:'92vw', maxHeight:'82vh', objectFit:'contain', borderRadius:10, display:'block' }} />
          }
          {lightbox.title && <p style={{ color:'rgba(255,255,255,0.8)', marginTop:14, fontSize:14, fontWeight:600 }}>{lightbox.title}</p>}
        </div>
      )}
    </>
  );
}

/* ── Public-site global styles: hide editor-only UI ── */
const PUBLIC_STYLE = `
  [data-del-card]          { display:none !important; }
  [data-card]              { pointer-events:none; }
  [data-card] a,
  [data-card] button       { pointer-events:auto; }
  [data-card-body]:empty:before { content:none !important; }
`;

function PagesTabView({ pages, BASE, isOverview }) {
  const [activePage, setActivePage] = React.useState(0);

  if (isOverview) {
    // In overview (all tab) — show all pages stacked as before
    return (
      <div style={{ marginBottom:56 }}>
        <h2 style={{ fontFamily:'var(--font-head)', fontSize:24, marginBottom:24, color:'var(--black)' }}>📄 Pages</h2>
        {pages.map(p => (
          <div key={p.id} className="card" style={{ padding:32, marginBottom:20 }}>
            {p.cover_url && <img src={`${BASE}${p.cover_url}`} alt={p.title} style={{ width:'100%',maxHeight:300,objectFit:'cover',borderRadius:8,marginBottom:20 }} />}
            <h2 style={{ fontFamily:'var(--font-head)', fontSize:24, marginBottom:16 }}>{p.title}</h2>
            {p.content && <div className="rich-content" dangerouslySetInnerHTML={{ __html:p.content }} style={{ lineHeight:1.8, color:'var(--gray-800)', fontSize: p.font_size || 15 }} />}
          </div>
        ))}
      </div>
    );
  }

  // In Pages tab — show individual page tabs
  const page = pages[activePage];
  return (
    <div style={{ marginBottom:56 }}>
      {/* Page tabs */}
      {pages.length > 1 && (
        <div style={{ display:'flex', gap:4, flexWrap:'wrap', marginBottom:24,
          borderBottom:'2px solid var(--gray-200)', paddingBottom:0 }}>
          {pages.map((p, i) => (
            <button key={p.id} onClick={() => setActivePage(i)}
              style={{
                padding:'10px 20px', border:'none', cursor:'pointer',
                background:'none', fontSize:14, fontWeight: i===activePage ? 700 : 400,
                color: i===activePage ? 'var(--blue)' : 'var(--gray-600)',
                borderBottom: i===activePage ? '3px solid var(--blue)' : '3px solid transparent',
                marginBottom:-2, borderRadius:0, transition:'all .2s',
              }}>
              {p.title}
            </button>
          ))}
        </div>
      )}

      {/* Active page content */}
      {page && (
        <div className="card" style={{ padding:32 }}>
          {page.cover_url && (
            <img src={`${BASE}${page.cover_url}`} alt={page.title}
              style={{ width:'100%', maxHeight:300, objectFit:'cover', borderRadius:8, marginBottom:20 }} />
          )}
          <h2 style={{ fontFamily:'var(--font-head)', fontSize:26, marginBottom:20, color:'var(--blue)' }}>
            {page.title}
          </h2>
          {page.content && (
            <div className="rich-content" dangerouslySetInnerHTML={{ __html:page.content }}
              style={{ lineHeight:1.8, color:'var(--gray-800)', fontSize: page.font_size || 15 }} />
          )}
        </div>
      )}
    </div>
  );
}

export default function MenuPage() {
  const { slug } = useParams();
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  // ── Persist active tab in URL hash so refresh restores it ──
  const getHashTab = () => window.location.hash.replace('#', '') || 'all';
  const [tab, setTab] = useState(getHashTab);

  const changeTab = key => {
    setTab(key);
    // Replace so back-button doesn't cycle through every tab click
    window.history.replaceState(null, '', `${window.location.pathname}#${key}`);
  };

  // Sync tab on browser back/forward navigation
  useEffect(() => {
    const onPop = () => setTab(getHashTab());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const r = await menuApi.getSlug(slug);
        if (!cancelled) { setData(r.data); setTab(getHashTab()); setLoading(false); }
      } catch {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [slug]);

  if (loading) return (
    <div style={{ display:'flex',alignItems:'center',justifyContent:'center',minHeight:'60vh',fontSize:18,color:'var(--gray-400)' }}>
      Loading…
    </div>
  );

  if (!data) return (
    <div style={{ textAlign:'center',padding:'80px 24px' }}>
      <div style={{ fontSize:48,marginBottom:16 }}>🔍</div>
      <h2 style={{ fontFamily:'var(--font-head)',fontSize:26,marginBottom:8 }}>Page Not Found</h2>
      <p style={{ color:'var(--gray-600)' }}>This menu section doesn't exist.</p>
    </div>
  );

  const { menu, announcements, events, sermons, gallery, documents, articles } = data;
  const pages = [...(data.pages||[])].sort((a,b) => (a.sort_order||99) - (b.sort_order||99));

  // Determine which tabs to show
  const tabs = [
    { key:'all',           label:'Overview',   show: true },
    { key:'pages',         label:'Pages',      show: pages?.length > 0 },
    { key:'announcements', label:'News',        show: announcements?.length > 0 },
    { key:'events',        label:'Events',      show: events?.length > 0 },
    { key:'sermons',       label:'Sermons',     show: sermons?.length > 0 },
    { key:'gallery',       label:'Gallery',     show: gallery?.length > 0 },
    { key:'documents',     label:'Documents',   show: documents?.length > 0 },
    { key:'articles',      label:'Articles',    show: articles?.length > 0 },
  ].filter(t => t.show);

  return (
    <>
      {/* Hide editor-only UI (delete buttons etc.) on public site */}
      <style>{PUBLIC_STYLE}</style>

      {/* Page hero */}
      <div className="page-hero">
        <div className="section-label">{menu.icon && `${menu.icon} `}MENU SECTION</div>
        <h1>{menu.icon && `${menu.icon} `}{menu.label}</h1>
      </div>

      {/* Tabs */}
      {tabs.length > 1 && (
        <div style={{ background:'#fff',borderBottom:'1px solid #E5E7EB',overflowX:'auto' }}>
          <div className="container" style={{ display:'flex',gap:0 }}>
            {tabs.map(t => (
              <button key={t.key} onClick={() => changeTab(t.key)}
                style={{ padding:'14px 20px',border:'none',background:'none',fontSize:14,fontWeight:600,
                  cursor:'pointer',borderBottom:`2px solid ${tab===t.key?'var(--red)':'transparent'}`,
                  color: tab===t.key?'var(--red)':'var(--gray-600)',whiteSpace:'nowrap',transition:'all .2s' }}>
                {t.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div style={{ padding:'48px 0' }}>
        <div className="container">

          {/* PAGES */}
          {(tab==='all'||tab==='pages') && pages?.length > 0 && (
            <PagesTabView pages={pages} BASE={BASE} isOverview={tab==='all'} />
          )}

          {/* ANNOUNCEMENTS */}
          {(tab==='all'||tab==='announcements') && announcements?.length > 0 && (
            <div style={{ marginBottom: 56 }}>
              {tab==='all' && <h2 style={{ fontFamily:'var(--font-head)',fontSize:24,marginBottom:24 }}>📢 Announcements</h2>}
              <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(300px,1fr))',gap:20 }}>
                {announcements.map(a => (
                  <div key={a.id} className="card" style={{ padding:24,borderLeft:'4px solid var(--red)' }}>
                    {a.category && <span className="badge badge-red" style={{ marginBottom:8,display:'inline-block' }}>{a.category}</span>}
                    <h3 style={{ fontFamily:'var(--font-head)',fontSize:16,marginBottom:8 }}>{a.title}</h3>
                    <div style={{ fontSize:13,color:'var(--gray-600)',lineHeight:1.6 }}
                      dangerouslySetInnerHTML={{ __html: a.content }} />
                    <p style={{ fontSize:11,color:'var(--gray-400)',marginTop:12 }}>{new Date(a.created_at).toLocaleDateString()}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* EVENTS */}
          {(tab==='all'||tab==='events') && events?.length > 0 && (
            <div style={{ marginBottom: 56 }}>
              {tab==='all' && <h2 style={{ fontFamily:'var(--font-head)',fontSize:24,marginBottom:24 }}>📅 Events</h2>}
              <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))',gap:20 }}>
                {events.map(e => {
                  const d = e.event_date ? new Date(e.event_date+'T00:00') : null;
                  return (
                    <div key={e.id} className="card" style={{ overflow:'hidden' }}>
                      {e.flyer_url
                        ? <img src={`${BASE}${e.flyer_url}`} alt={e.title} style={{ width:'100%',height:160,objectFit:'cover' }} />
                        : <div style={{ height:90,background:'linear-gradient(135deg,#7B0818,var(--red))',display:'flex',alignItems:'center',justifyContent:'center' }}>
                            {d && <div style={{ textAlign:'center',color:'#fff' }}>
                              <div style={{ fontFamily:'var(--font-head)',fontSize:36,fontWeight:700,lineHeight:1 }}>{d.getDate()}</div>
                              <div style={{ fontSize:13,fontWeight:600 }}>{d.toLocaleString('default',{month:'short'}).toUpperCase()}</div>
                            </div>}
                          </div>
                      }
                      <div style={{ padding:'16px 20px' }}>
                        <h3 style={{ fontFamily:'var(--font-head)',fontSize:16,marginBottom:6 }}>{e.title}</h3>
                        {e.description && <div style={{ fontSize:13,color:'var(--gray-600)',marginBottom:8 }} dangerouslySetInnerHTML={{ __html: e.description?.substring(0,150) }} />}
                        {e.venue     && <p style={{ fontSize:12,color:'var(--gray-600)' }}>📍 {e.venue}</p>}
                        {e.event_time && <p style={{ fontSize:12,color:'var(--gray-600)' }}>⏰ {e.event_time}</p>}
                        {e.flyer_url && <a href={`${BASE}${e.flyer_url}`} download className="btn btn-ghost btn-xs" style={{ marginTop:10 }}>⬇ Flyer</a>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SERMONS */}
          {(tab==='all'||tab==='sermons') && sermons?.length > 0 && (
            <div style={{ marginBottom: 56 }}>
              {tab==='all' && <h2 style={{ fontFamily:'var(--font-head)',fontSize:24,marginBottom:24 }}>🎙️ Sermons</h2>}
              <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))',gap:20 }}>
                {sermons.map(s => (
                  <div key={s.id} className="card" style={{ overflow:'hidden' }}>
                    <div style={{ height:130,background:'linear-gradient(135deg,#111827,#1F2937)',display:'flex',alignItems:'center',justifyContent:'center',position:'relative' }}>
                      {s.thumbnail_url && <img src={`${BASE}${s.thumbnail_url}`} alt="" style={{ position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'cover',opacity:.4 }} />}
                      <div style={{ width:48,height:48,background:'var(--red)',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:18,position:'relative',zIndex:1,color:'#fff' }}>▶</div>
                    </div>
                    <div style={{ padding:'16px 20px' }}>
                      <h3 style={{ fontFamily:'var(--font-head)',fontSize:15,marginBottom:4 }}>{s.title}</h3>
                      {s.speaker && <p style={{ fontSize:12,color:'var(--gold)',fontWeight:600,marginBottom:6 }}>✦ {s.speaker}</p>}
                      {s.description && <p style={{ fontSize:12,color:'var(--gray-600)',marginBottom:10,lineHeight:1.5 }}>{s.description?.substring(0,100)}…</p>}
                      <div style={{ display:'flex',gap:6,flexWrap:'wrap' }}>
                        {s.video_url && <a href={s.video_url} target="_blank" rel="noreferrer" className="btn btn-primary btn-xs">🎬 Watch</a>}
                        {s.audio_url && <a href={`${BASE}${s.audio_url}`} target="_blank" rel="noreferrer" className="btn btn-gold btn-xs">🎵 Listen</a>}
                        {s.notes_url && <a href={`${BASE}${s.notes_url}`} download className="btn btn-ghost btn-xs">📄 Notes</a>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* GALLERY */}
           {(tab==='all'||tab==='gallery') && gallery?.length > 0 && (
            <GallerySection gallery={gallery} BASE={BASE} tab={tab} />
          )}

          {/* DOCUMENTS */}
          {(tab==='all'||tab==='documents') && documents?.length > 0 && (
            <div style={{ marginBottom: 56 }}>
              {tab==='all' && <h2 style={{ fontFamily:'var(--font-head)',fontSize:24,marginBottom:24 }}>📁 Documents</h2>}
              <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))',gap:16 }}>
                {documents.map(d => (
                  <div key={d.id} className="card" style={{ padding:20,display:'flex',gap:14,alignItems:'flex-start' }}>
                    <div style={{ width:44,height:52,background:'#FEE2E2',borderRadius:6,display:'flex',alignItems:'center',justifyContent:'center',fontSize:22,flexShrink:0 }}>📄</div>
                    <div style={{ flex:1,minWidth:0 }}>
                      <h4 style={{ fontSize:14,fontWeight:600,marginBottom:4,overflow:'hidden',whiteSpace:'nowrap',textOverflow:'ellipsis' }}>{d.title}</h4>
                      {d.category && <span className="badge badge-gold" style={{ fontSize:10,marginBottom:8,display:'inline-block' }}>{d.category}</span>}
                      {d.description && <p style={{ fontSize:12,color:'var(--gray-600)',marginBottom:10 }}>{d.description}</p>}
                      <div style={{ display:'flex',gap:6 }}>
                        <a href={`${BASE}${d.file_url}`} target="_blank" rel="noreferrer" className="btn btn-ghost btn-xs">👁 View</a>
                        <a href={`${BASE}${d.file_url}`} download={d.file_name} className="btn btn-primary btn-xs">⬇ Download</a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ARTICLES */}
          {(tab==='all'||tab==='articles') && articles?.length > 0 && (
            <div style={{ marginBottom: 56 }}>
              {tab==='all' && <h2 style={{ fontFamily:'var(--font-head)',fontSize:24,marginBottom:24 }}>✍️ Articles</h2>}
              <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(300px,1fr))',gap:20 }}>
                {articles.map(a => (
                  <div key={a.id} className="card" style={{ overflow:'hidden' }}>
                    {a.cover_url && <img src={`${BASE}${a.cover_url}`} alt={a.title} style={{ width:'100%',height:160,objectFit:'cover' }} />}
                    <div style={{ padding:20 }}>
                      {a.category && <span className="badge badge-gold" style={{ marginBottom:8,display:'inline-block' }}>{a.category}</span>}
                      <h3 style={{ fontFamily:'var(--font-head)',fontSize:17,marginBottom:8 }}>{a.title}</h3>
                      {a.excerpt && <p style={{ fontSize:13,color:'var(--gray-600)',lineHeight:1.6,marginBottom:10 }}>{a.excerpt}</p>}
                      <p style={{ fontSize:11,color:'var(--gray-400)' }}>✍ {a.author_name} · {new Date(a.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Empty state */}
          {pages?.length===0 && announcements?.length===0 && events?.length===0 &&
           sermons?.length===0 && gallery?.length===0 && documents?.length===0 && articles?.length===0 && (
            <div style={{ textAlign:'center',padding:'60px 0' }}>
              <div style={{ fontSize:48,marginBottom:16 }}>📭</div>
              <h3 style={{ color:'var(--gray-600)',marginBottom:8 }}>No content yet</h3>
              <p style={{ color:'var(--gray-400)' }}>Admins can add content to this menu section from the dashboard.</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}