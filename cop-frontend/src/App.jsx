import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider }     from './contexts/AuthContext';
import { SettingsProvider } from './contexts/SettingsContext';
import PublicNav  from './components/layout/PublicNav';
import Footer     from './components/layout/Footer';
import HomePage   from './pages/public/HomePage';
import MenuPage   from './pages/public/MenuPage';
import LoginPage  from './pages/public/LoginPage';
import { AboutPage, ContactPage } from './pages/public/OtherPages';
import AdminPage  from './pages/admin/AdminPage';

function PublicLayout({ children }) {
  return (
    <>
      <PublicNav />
      <main>{children}</main>
      <Footer />
    </>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/admin/*"     element={<AdminPage />} />
      <Route path="/admin-login" element={<LoginPage />} />
      <Route path="/login"       element={<LoginPage />} />
      <Route path="/"            element={<PublicLayout><HomePage /></PublicLayout>} />
      <Route path="/about"       element={<PublicLayout><AboutPage /></PublicLayout>} />
      <Route path="/contact"     element={<PublicLayout><ContactPage /></PublicLayout>} />
      <Route path="/menu/:slug"  element={<PublicLayout><MenuPage /></PublicLayout>} />
      <Route path="*" element={
        <PublicLayout>
          <div style={{textAlign:'center',padding:'100px 24px'}}>
            <div style={{fontSize:60,marginBottom:16}}>🔍</div>
            <h2 style={{fontFamily:'var(--font-head)',fontSize:32,color:'var(--blue)',marginBottom:12}}>
              Page Not Found
            </h2>
            <a href="/" className="btn btn-primary">Go Home</a>
          </div>
        </PublicLayout>
      } />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SettingsProvider>
          <AppRoutes />
          <Toaster position="bottom-right"
            toastOptions={{
              style:{ fontFamily:'Inter,sans-serif', fontSize:14 },
              success:{ iconTheme:{ primary:'var(--blue-mid)', secondary:'#fff' }},
            }} />
        </SettingsProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
