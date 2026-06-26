import { useState, useEffect } from 'react';
import { content } from '../../api/client';
import { useSettings } from '../../contexts/SettingsContext';

const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace('/api','');

function AnnouncementCard({ item }) {
  return (
    <div className="card" style={{ padding: 28, borderTop: '3px solid var(--gold)' }}>
      {item.category && (
        <span className="badge badge-blue" style={{ marginBottom: 12, display:'inline-block' }}>
          {item.category}
        </span>
      )}
      <h3 style={{ fontFamily:'var(--font-head)', fontSize:18, color:'var(--blue)', marginBottom:10 }}>
        {item.title}
      </h3>
      <div style={{ fontSize:13, color:'var(--gray-600)', lineHeight:1.7, marginBottom:14 }}
        dangerouslySetInnerHTML={{ __html: item.content?.substring(0,200)+'…' }} />
      <p style={{ fontSize:11, color:'var(--gray-400)' }}>
        {item.author_name && `✍ ${item.author_name}  ·  `}
        {new Date(item.created_at).toLocaleDateString()}
      </p>
    </div>
  );
}

function EventCard({ item }) {
  const d = item.event_date ? new Date(item.event_date+'T00:00') : null;
  return (
    <div className="card" style={{ overflow:'hidden' }}>
      {item.flyer_url
        ? <img src={`${BASE}${item.flyer_url}`} alt={item.title}
            style={{ width:'100%', height:160, objectFit:'cover' }} />
        : <div style={{
            height: 100, display:'flex', alignItems:'center', justifyContent:'center',
            background: 'linear-gradient(135deg, var(--blue-dark), var(--blue))',
          }}>
            {d && <div style={{ textAlign:'center', color:'#fff' }}>
              <div style={{ fontFamily:'var(--font-head)', fontSize:40, fontWeight:700, lineHeight:1 }}>
                {d.getDate()}
              </div>
              <div style={{ fontSize:13, fontWeight:700, letterSpacing:2, color:'var(--gold-light)' }}>
                {d.toLocaleString('default',{month:'short'}).toUpperCase()}
              </div>
            </div>}
          </div>
      }
      <div style={{ padding:'18px 20px' }}>
        <h3 style={{ fontFamily:'var(--font-head)', fontSize:16, color:'var(--blue)', marginBottom:8 }}>
          {item.title}
        </h3>
        {item.venue     && <p style={{ fontSize:12, color:'var(--gray-600)', marginBottom:4 }}>📍 {item.venue}</p>}
        {item.event_time && <p style={{ fontSize:12, color:'var(--gray-600)', marginBottom:14 }}>⏰ {item.event_time}</p>}
        {item.flyer_url && (
          <a href={`${BASE}${item.flyer_url}`} download className="btn btn-gold btn-xs">
            ⬇ Download Flyer
          </a>
        )}
      </div>
    </div>
  );
}

function SermonCard({ item }) {
  return (
    <div className="card" style={{ overflow:'hidden' }}>
      <div style={{
        height: 150,
        background: 'linear-gradient(135deg, var(--blue-dark), var(--blue))',
        display:'flex', alignItems:'center', justifyContent:'center', position:'relative',
      }}>
        {item.thumbnail_url && (
          <img src={`${BASE}${item.thumbnail_url}`} alt=""
            style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover', opacity:.35 }} />
        )}
        <div style={{
          width:54, height:54,
          background: 'linear-gradient(135deg, var(--gold-light), var(--gold))',
          borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center',
          fontSize:20, position:'relative', zIndex:1, color:'#fff',
          boxShadow: '0 4px 16px rgba(201,146,42,0.5)',
        }}>▶</div>
      </div>
      <div style={{ padding:'18px 20px' }}>
        <h3 style={{ fontFamily:'var(--font-head)', fontSize:15, color:'var(--blue)', marginBottom:5 }}>
          {item.title}
        </h3>
        {item.speaker && (
          <p style={{ fontSize:12, color:'var(--gold-dark)', fontWeight:700, marginBottom:10 }}>
            ✦ {item.speaker}
          </p>
        )}
        <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
          {item.video_url && (
            <a href={item.video_url} target="_blank" rel="noreferrer" className="btn btn-primary btn-xs">
              🎬 Watch
            </a>
          )}
          {item.audio_url && (
            <a href={`${BASE}${item.audio_url}`} target="_blank" rel="noreferrer" className="btn btn-gold btn-xs">
              🎵 Listen
            </a>
          )}
          {item.notes_url && (
            <a href={`${BASE}${item.notes_url}`} download className="btn btn-ghost btn-xs">
              📄 Notes
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

function SectionDivider({ bg = 'var(--off-white)' }) {
  return <div style={{ height: 4, background: `linear-gradient(90deg, ${bg}, var(--gold), ${bg})`, opacity:.4 }} />;
}

export default function HomePage() {
  const { settings }   = useSettings();
  const [ann,    setAnn]    = useState([]);
  const [events, setEvents] = useState([]);
  const [sermons,setSermons]= useState([]);

  useEffect(() => {
    content.getAnnouncements().then(r => setAnn(r.data.slice(0,3))).catch(()=>{});
    content.getEvents().then(r => setEvents(r.data.slice(0,3))).catch(()=>{});
    content.getSermons().then(r => setSermons(r.data.slice(0,3))).catch(()=>{});
  }, []);

  const tickerBase = [
    settings.service_sunday    && `🕐 ${settings.service_sunday}`,
    settings.service_wednesday && `📖 ${settings.service_wednesday}`,
    settings.service_friday    && `🙏 ${settings.service_friday}`,
    `✦ ${settings.church_name || 'The Church of Pentecost'} — ${settings.church_sub || 'Mankessim Area, Estate District'}`,
  ].filter(Boolean);
  const ticker = tickerBase.length
    ? [...tickerBase, ...tickerBase]
    : ['✦ The Church of Pentecost – Mankessim Area, Estate District ✦',
       '✦ Welcome to our church website ✦',
       '✦ The Church of Pentecost – Mankessim Area, Estate District ✦',
       '✦ Welcome to our church website ✦'];

  
  return (
    <>
     
      {/* ── TICKER ───────────────────────────────────── */}
      <div className="ticker">
        <div className="ticker-track">
          {ticker.map((t,i) => <span key={i} className="ticker-item">{t}</span>)}
        </div>
      </div>

     
      {/* ── ANNOUNCEMENTS ────────────────────────────── */}
      {ann.length > 0 && (
        <section style={{ padding:'80px 0', background:'var(--off-white)' }}>
          <div className="container">
            <div className="section-head">
              <div className="section-label">Latest News</div>
              <h2>Announcements</h2>
              <p>Stay up to date with the latest from our church community</p>
              <div className="section-divider" />
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(300px,1fr))', gap:24 }}>
              {ann.map(a => <AnnouncementCard key={a.id} item={a} />)}
            </div>
          </div>
        </section>
      )}

      {/* ── EVENTS ───────────────────────────────────── */}
      {events.length > 0 && (
        <>
          <SectionDivider bg="#fff" />
          <section style={{ padding:'80px 0', background:'#fff' }}>
            <div className="container">
              <div className="section-head">
                <div className="section-label">Coming Up</div>
                <h2>Upcoming Programs</h2>
                <p>Mark your calendar for these upcoming events</p>
                <div className="section-divider" />
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))', gap:24 }}>
                {events.map(e => <EventCard key={e.id} item={e} />)}
              </div>
            </div>
          </section>
        </>
      )}

      {/* ── SERMONS ──────────────────────────────────── */}
      {sermons.length > 0 && (
        <>
          <SectionDivider />
          <section style={{ padding:'80px 0', background:'var(--off-white)' }}>
            <div className="container">
              <div className="section-head">
                <div className="section-label">The Word</div>
                <h2>Recent Sermons</h2>
                <p>Be edified and transformed by the Word of God</p>
                <div className="section-divider" />
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))', gap:24 }}>
                {sermons.map(s => <SermonCard key={s.id} item={s} />)}
              </div>
            </div>
          </section>
        </>
      )}

      {/* ── SCRIPTURE BANNER ─────────────────────────── */}
      <section style={{
        background: 'linear-gradient(135deg, var(--blue-dark), var(--blue))',
        padding:'80px 24px', textAlign:'center',
        borderTop:'3px solid var(--gold)',
        borderBottom:'3px solid var(--gold)',
      }}>
        <div style={{ maxWidth:700, margin:'0 auto' }}>
          <div style={{
            width:60, height:60, borderRadius:'50%',
            background:'rgba(201,146,42,0.15)',
            border:'2px solid rgba(201,146,42,0.4)',
            display:'flex', alignItems:'center', justifyContent:'center',
            fontSize:28, margin:'0 auto 28px',
          }}>🔥</div>
          <blockquote style={{
            fontFamily:'var(--font-head)',
            fontSize:'clamp(18px,3vw,28px)',
            color:'#fff', lineHeight:1.55,
            fontStyle:'italic', marginBottom:20,
          }}>
            "And afterward, I will pour out my Spirit on all people.
            Your sons and daughters will prophesy, your old men will dream dreams,
            your young men will see visions."
          </blockquote>
          <p style={{ color:'var(--gold-light)', fontWeight:700, fontSize:15, letterSpacing:1 }}>
            Joel 2:28
          </p>
        </div>
      </section>

      {/* ── EMPTY STATE (new site) ───────────────────── */}
      {ann.length===0 && events.length===0 && sermons.length===0 && (
        <section style={{ padding:'100px 24px', textAlign:'center' }}>
          <div className="container">
            <div style={{
              width:100, height:100, borderRadius:'50%',
              background:'var(--blue-pale)',
              display:'flex', alignItems:'center', justifyContent:'center',
              fontSize:48, margin:'0 auto 24px',
            }}>🔥</div>
            <h2 style={{ fontFamily:'var(--font-head)', fontSize:30, color:'var(--blue)', marginBottom:14 }}>
              Welcome to the New Website!
            </h2>
            <p style={{ color:'var(--gray-600)', fontSize:16, maxWidth:540, margin:'0 auto 36px', lineHeight:1.8 }}>
              This site is freshly set up. Log in as admin to start adding menus,
              uploading sermons, posting announcements and building your church's online presence.
            </p>
          </div>
        </section>
      )}
    </>
  );
}
