// src/pages/admin/AdminPage.js
import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { content } from '../../api/client';
import { useSettings } from '../../contexts/SettingsContext';
import AdminSidebar from '../../components/admin/AdminSidebar';
import Dashboard    from '../../components/admin/Dashboard';
import MenuBuilder  from '../../components/admin/MenuBuilder';
import ContentSection from '../../components/admin/ContentSection';
import GalleryAdmin from '../../components/admin/GalleryAdmin';
import { MediaLibrary, UsersAdmin, MessagesAdmin, SiteSettings } from '../../components/admin/AdminExtras';
import AboutEditor from '../../components/admin/AboutEditor';
export default function AdminPage() {
  const { user, isAdmin, loading } = useAuth();
  const { refresh: refreshSettings } = useSettings();
  const [active,  setActive]  = useState('dashboard');
  const [unread,  setUnread]  = useState(0);

  useEffect(() => {
    if (isAdmin) {
      content.getStats().then(r => setUnread(r.data.unread_messages || 0)).catch(()=>{});
    }
  }, [isAdmin]);

  if (loading) return <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:'100vh',fontSize:18}}>Loading…</div>;
  if (!user)   return <Navigate to="/login" replace />;
  if (!isAdmin)return <Navigate to="/" replace />;

  const renderSection = () => {
    switch (active) {
      case 'dashboard':      return <Dashboard setActive={setActive} />;
      case 'menus':          return <MenuBuilder />;
      case 'announcements':  return <ContentSection type="announcements" />;
      case 'events':         return <ContentSection type="events" />;
      case 'sermons':        return <ContentSection type="sermons" />;
      case 'gallery':        return <GalleryAdmin />;
      case 'documents':      return <ContentSection type="documents" />;
      case 'articles':       return <ContentSection type="articles" />;
     case 'about':          return <AboutEditor />;
      case 'pages':          return <ContentSection type="pages" />;
      case 'media':          return <MediaLibrary />;
      case 'users':          return <UsersAdmin />;
      case 'messages':       return <MessagesAdmin />;
      case 'settings':       return <SiteSettings refreshSettings={refreshSettings} />;
      default:               return <Dashboard setActive={setActive} />;
    }
  };

  return (
    <div className="admin-layout">
      <AdminSidebar active={active} setActive={setActive} unread={unread} />
      <main className="admin-main">
        {renderSection()}
      </main>
    </div>
  );
}
