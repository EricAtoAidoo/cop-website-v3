import React from 'react';
import { useSettings } from '../../contexts/SettingsContext';

// ── ABOUT PAGE ───────────────────────────────────────────────
export function AboutPage() {
  const { settings } = useSettings();
  return (
    <>
      <div className="page-hero">
        <div className="section-label">Who We Are</div>
        <h1>About Us</h1>
        <p>{settings.church_name} – {settings.church_sub}</p>
      </div>

      <div style={{ padding:'72px 0', background:'var(--off-white)' }}>
        <div className="container" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:56, alignItems:'start' }}>

          {/* Left — text */}
          <div>
            <div className="section-label">Our Story</div>
            <h2 style={{ fontFamily:'var(--font-head)', fontSize:32, color:'var(--blue)', margin:'14px 0 20px' }}>
              The Church of Pentecost
            </h2>
            <p style={{ color:'var(--gray-600)', lineHeight:1.85, marginBottom:16 }}>
              {settings.about_story_1 || 'The Church of Pentecost is one of the largest and fastest-growing Pentecostal churches in Ghana and the world. Founded on the bedrock of Apostolic faith, we are committed to the Great Commission — preaching the Gospel, making disciples, and demonstrating the power of the Holy Spirit.'}
            </p>
            <p style={{ color:'var(--gray-600)', lineHeight:1.85, marginBottom:36 }}>
              {settings.about_story_2 || 'The Mankessim Area, Estate District is a vibrant local expression of this global movement, faithfully serving the people of the Estate community and beyond with the transforming message of Jesus Christ.'}
            </p>

            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
              {[
                ['🎯','Our Vision',  settings.about_vision  || 'To have a church in every community and Christ in every home.'],
                ['📖','Our Mission', settings.about_mission || 'Making disciples of all nations through the power of the Holy Spirit.'],
                ['💛','Our Values',  settings.about_values  || 'Holiness, Prayer, Faith, Love, and Service.'],
                ['🔥','Our Motto',   settings.about_motto   || 'Transforming Lives Through the Power of the Holy Spirit.'],
              ].map(([icon,title,desc]) => (
                <div key={title} style={{
                  background:'#fff', borderRadius:12, padding:20,
                  border:'1px solid var(--gray-200)',
                  borderTop:'3px solid var(--gold)',
                }}>
                  <div style={{ fontSize:22, marginBottom:8 }}>{icon}</div>
                  <h4 style={{ fontSize:13, fontWeight:700, color:'var(--blue)', marginBottom:6 }}>{title}</h4>
                  <p style={{ fontSize:13, color:'var(--gray-600)', lineHeight:1.65 }}>{desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right — values card */}
          <div style={{
            background:'linear-gradient(160deg, var(--blue-dark), var(--blue))',
            borderRadius:24, padding:'44px 36px',
            border:'3px solid rgba(201,146,42,0.3)',
            boxShadow:'0 20px 60px rgba(10,36,99,0.25)',
          }}>
            <div style={{ textAlign:'center', marginBottom:32 }}>
              <div style={{ fontSize:48, marginBottom:12 }}>🔥</div>
              <h3 style={{ fontFamily:'var(--font-head)', fontSize:24, color:'#fff', marginBottom:6 }}>
                Core Values
              </h3>
              <div style={{ width:40, height:3, background:'var(--gold)', borderRadius:2, margin:'0 auto' }} />
            </div>
            {[
                           ['🙏','Prayer',    settings.cv_prayer  || 'A house of prayer for all nations'],
              ['📖','The Word',  settings.cv_word    || 'Scripture as our final authority'],
              ['🕊️','The Spirit',settings.cv_spirit  || 'Operating in the gifts and power of the Holy Spirit'],
              ['❤️','Love',      settings.cv_love    || 'Loving God and our neighbours unconditionally'],
              ['🌍','Mission',   settings.cv_mission || 'Reaching the unreached with the Gospel'],
            ].map(([icon,title,desc]) => (
              <div key={title} style={{
                background:'rgba(255,255,255,0.08)',
                border:'1px solid rgba(255,255,255,0.1)',
                borderRadius:12, padding:'14px 18px', marginBottom:12,
                display:'flex', gap:14, alignItems:'flex-start',
                transition:'all .2s',
              }}>
                <span style={{ fontSize:22, flexShrink:0 }}>{icon}</span>
                <div>
                  <h4 style={{ fontFamily:'var(--font-head)', fontSize:15, color:'#fff', marginBottom:3 }}>{title}</h4>
                  <p style={{ fontSize:12, color:'rgba(255,255,255,0.65)', lineHeight:1.55 }}>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

// ── CONTACT PAGE ─────────────────────────────────────────────
export function ContactPage() {
  const { settings } = useSettings();
  const [form, setForm] = React.useState({ full_name:'',email:'',phone:'',subject:'',message:'' });
  const [sent, setSent] = React.useState(false);
  const [err,  setErr]  = React.useState('');
  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const submit = async e => {
    e.preventDefault(); setErr('');
    try {
      const { content } = await import('../../api/client');
      await content.sendContact(form);
      setSent(true);
    } catch(ex) { setErr(ex.response?.data?.error||'Send failed. Please try again.'); }
  };

  return (
    <>
      <div className="page-hero">
        <div className="section-label">Get In Touch</div>
        <h1>Contact Us</h1>
        <p>We'd love to hear from you</p>
      </div>

      <div style={{ padding:'72px 0', background:'var(--off-white)' }}>
        <div className="container" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:56 }}>

          {/* Info */}
          <div>
            <h2 style={{ fontFamily:'var(--font-head)', fontSize:28, color:'var(--blue)', marginBottom:8 }}>
              We're Here For You
            </h2>
            <p style={{ color:'var(--gray-600)', lineHeight:1.8, marginBottom:36 }}>
              Whether you have a question, need prayer, or want to learn more about
              joining our community — our doors are always open.
            </p>

            {[
              ['📍','Our Address',  settings.church_address||'Estate District, Mankessim, Central Region, Ghana'],
              ['📞','Phone',        settings.church_phone||'—'],
              ['✉️','Email',        settings.church_email||'—'],
            ].map(([icon,label,val]) => (
              <div key={label} style={{ display:'flex', gap:16, marginBottom:24, alignItems:'flex-start' }}>
                <div style={{
                  width:46, height:46,
                  background:'var(--blue-pale)',
                  border:'1px solid var(--gray-200)',
                  borderRadius:12,
                  display:'flex', alignItems:'center', justifyContent:'center',
                  fontSize:20, flexShrink:0,
                }}>
                  {icon}
                </div>
                <div>
                  <h4 style={{ fontSize:13, fontWeight:700, color:'var(--blue)', marginBottom:3 }}>{label}</h4>
                  <p style={{ fontSize:14, color:'var(--gray-600)' }}>{val}</p>
                </div>
              </div>
            ))}

            {settings.service_sunday && (
              <div style={{
                background:'#fff', borderRadius:14, padding:24,
                border:'1px solid var(--gray-200)',
                borderLeft:'4px solid var(--gold)',
                marginTop:8,
              }}>
                <h4 style={{ fontWeight:700, color:'var(--blue)', marginBottom:14, fontSize:14 }}>
                  🕐 Service Times
                </h4>
                {settings.service_sunday    && <p style={{ fontSize:13, color:'var(--gray-600)', marginBottom:7 }}>☀️ {settings.service_sunday}</p>}
                {settings.service_wednesday && <p style={{ fontSize:13, color:'var(--gray-600)', marginBottom:7 }}>📖 {settings.service_wednesday}</p>}
                {settings.service_friday    && <p style={{ fontSize:13, color:'var(--gray-600)' }}>🙏 {settings.service_friday}</p>}
              </div>
            )}
          </div>

          {/* Form */}
          <div style={{
            background:'#fff', borderRadius:20, padding:40,
            border:'1px solid var(--gray-200)',
            boxShadow:'var(--shadow-md)',
            borderTop:'4px solid var(--blue-mid)',
          }}>
            {sent ? (
              <div style={{ textAlign:'center', padding:'48px 0' }}>
                <div style={{
                  width:80, height:80, borderRadius:'50%',
                  background:'var(--blue-pale)',
                  display:'flex', alignItems:'center', justifyContent:'center',
                  fontSize:36, margin:'0 auto 20px',
                }}>✅</div>
                <h3 style={{ fontFamily:'var(--font-head)', fontSize:24, color:'var(--blue)', marginBottom:10 }}>
                  Message Sent!
                </h3>
                <p style={{ color:'var(--gray-600)', marginBottom:24 }}>
                  Thank you. We'll get back to you soon. God bless you!
                </p>
                <button className="btn btn-primary" onClick={()=>setSent(false)}>
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={submit}>
                <h3 style={{ fontFamily:'var(--font-head)', fontSize:20, color:'var(--blue)', marginBottom:24 }}>
                  Send a Message
                </h3>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Full Name *</label>
                    <input className="form-input" value={form.full_name} onChange={e=>set('full_name',e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email *</label>
                    <input className="form-input" type="email" value={form.email} onChange={e=>set('email',e.target.value)} required />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Phone</label>
                    <input className="form-input" value={form.phone} onChange={e=>set('phone',e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Subject</label>
                    <select className="form-select" value={form.subject} onChange={e=>set('subject',e.target.value)}>
                      <option value="">Select…</option>
                      <option>General Enquiry</option>
                      <option>Prayer Request</option>
                      <option>Membership</option>
                      <option>Pastoral Counselling</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Message *</label>
                  <textarea className="form-textarea" rows={5} value={form.message} onChange={e=>set('message',e.target.value)} required />
                </div>
                {err && <p className="form-error" style={{ marginBottom:14 }}>{err}</p>}
                <button type="submit" className="btn btn-primary" style={{ width:'100%', justifyContent:'center', padding:13 }}>
                  Send Message ✉️
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
