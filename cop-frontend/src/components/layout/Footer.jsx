import React from 'react';
import { Link } from 'react-router-dom';
import { useSettings } from '../../contexts/SettingsContext';

export default function Footer() {
  const { settings } = useSettings();
  const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace('/api','');
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="footer-grid">

        {/* Brand */}
        <div className="footer-brand">
          {settings.logo_url && (
            <img src={`${BASE}${settings.logo_url}`} alt="logo"
              style={{ height:56, marginBottom:16, objectFit:'contain' }} />
          )}
          <h3>{settings.church_name || 'The Church of Pentecost'}</h3>
          <p className="sub-name">{settings.church_sub || 'Mankessim Area – Estate District'}</p>
          <p>{settings.hero_tagline || 'Transforming Lives Through the Power of the Holy Spirit'}</p>
          <div className="social-row">
            {settings.church_facebook && (
              <a href={settings.church_facebook} target="_blank" rel="noreferrer" className="social-btn">f</a>
            )}
            {settings.church_youtube && (
              <a href={settings.church_youtube} target="_blank" rel="noreferrer" className="social-btn">▶</a>
            )}
            {settings.church_whatsapp && (
              <a href={`https://wa.me/${settings.church_whatsapp}`} target="_blank" rel="noreferrer" className="social-btn">💬</a>
            )}
          </div>
        </div>

        {/* Quick links */}
        <div className="footer-col">
          <h4>Quick Links</h4>
          <Link to="/">Home</Link>
          <Link to="/about">About Us</Link>
          <Link to="/contact">Contact</Link>
        </div>

        {/* Contact */}
        <div className="footer-col">
          <h4>Contact</h4>
          {settings.church_address && <p>📍 {settings.church_address}</p>}
          {settings.church_phone   && <p>📞 {settings.church_phone}</p>}
          {settings.church_email   && <p>✉️ {settings.church_email}</p>}
        </div>

        {/* Service times */}
        <div className="footer-col">
          <h4>Service Times</h4>
          {settings.service_sunday    && <p>☀️ {settings.service_sunday}</p>}
          {settings.service_wednesday && <p>📖 {settings.service_wednesday}</p>}
          {settings.service_friday    && <p>🙏 {settings.service_friday}</p>}
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {year} {settings.church_name || 'The Church of Pentecost'}. All rights reserved.</p>
        {/* Hidden admin link */}
        <Link to="/admin-login" style={{
          fontSize:11, color:'rgba(255,255,255,0.15)',
          transition:'color .2s',
        }}
        onMouseEnter={e=>e.target.style.color='rgba(255,255,255,0.6)'}
        onMouseLeave={e=>e.target.style.color='rgba(255,255,255,0.15)'}>
          Admin
        </Link>
      </div>
    </footer>
  );
}
