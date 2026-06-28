import { useState } from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useSettings } from '../../contexts/SettingsContext';
import { auth as authApi } from '../../api/client';

/* ── Shared card wrapper — MUST be outside LoginPage ────────
   If defined inside, React recreates it on every keystroke,
   causing inputs to lose focus after each character typed.   */
function AuthCard({ title, onSubmit, info, err, children }) {
  const { settings } = useSettings();
  return (
    <div style={{
      minHeight:'100vh',
      background:'linear-gradient(160deg, var(--blue-dark) 0%, var(--blue) 50%, #0D3080 100%)',
      display:'flex', alignItems:'center', justifyContent:'center',
      padding:20, position:'relative', overflow:'hidden',
    }}>
      <div style={{ position:'absolute', top:-120, right:-120, width:400, height:400,
        borderRadius:'50%', border:'60px solid rgba(201,146,42,0.07)', pointerEvents:'none' }} />
      <div style={{ position:'absolute', bottom:-80, left:-80, width:300, height:300,
        borderRadius:'50%', border:'40px solid rgba(255,255,255,0.04)', pointerEvents:'none' }} />

      <div style={{
        background:'#fff', borderRadius:24, padding:'48px 44px',
        width:'100%', maxWidth:440,
        boxShadow:'0 24px 80px rgba(6,21,57,0.35)',
        position:'relative', zIndex:1,
        borderTop:'5px solid var(--gold)',
      }}>
        <div style={{ textAlign:'center', marginBottom:32 }}>
          <div style={{
            width:72, height:72, borderRadius:'50%',
            background:'linear-gradient(135deg, var(--blue-mid), var(--blue))',
            display:'flex', alignItems:'center', justifyContent:'center',
            fontSize:32, margin:'0 auto 16px',
            boxShadow:'0 8px 24px rgba(27,79,191,0.35)',
          }}>🔥</div>
          <h2 style={{ fontFamily:'var(--font-head)', fontSize:22, color:'var(--blue)', marginBottom:4 }}>
            {settings.church_name || 'The Church of Pentecost'}
          </h2>
          <p style={{ fontSize:11, color:'var(--gray-400)', letterSpacing:1.5, textTransform:'uppercase' }}>
            {settings.church_sub || 'Mankessim Area – Estate District'}
          </p>
          <div style={{
            marginTop:14, padding:'6px 16px',
            background:'var(--blue-pale)', borderRadius:8,
            fontSize:12, color:'var(--blue-mid)', fontWeight:700,
            display:'inline-block', border:'1px solid var(--gray-200)',
          }}>
            🔐 {title}
          </div>
        </div>

        {info && (
          <div style={{ background:'#DCFCE7', border:'1px solid #86EFAC', borderRadius:9,
            padding:'10px 14px', fontSize:13, color:'#166534', marginBottom:16 }}>
            {info}
          </div>
        )}
        {err && (
          <div style={{ background:'var(--red-pale)', border:'1px solid #FECACA', borderRadius:9,
            padding:'10px 14px', fontSize:13, color:'var(--red)', marginBottom:16 }}>
            {err}
          </div>
        )}

        <form onSubmit={onSubmit}>{children}</form>

        <div style={{ marginTop:20, textAlign:'center' }}>
          <Link to="/" style={{ fontSize:13, color:'var(--gray-400)' }}>← Back to website</Link>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  const { user, login }     = useAuth();
  const navigate            = useNavigate();

  const [view, setView]     = useState('login'); // 'login' | 'forgot' | 'reset'
  const [email, setEmail]   = useState('');
  const [password, setPassword] = useState('');
  const [forgot, setForgot] = useState({ email:'', token:'', password:'', confirm:'' });
  const [err,  setErr]      = useState('');
  const [info, setInfo]     = useState('');
  const [busy, setBusy]     = useState(false);
  const [showPw, setShowPw] = useState(false);

  const setF = (k,v) => setForgot(f=>({...f,[k]:v}));

  if (user?.role === 'admin' || user?.role === 'superadmin')
    return <Navigate to="/admin" replace />;

  /* ── Login ── */
  const submitLogin = async e => {
    e.preventDefault(); setErr(''); setBusy(true);
    try {
      const d = await login(email, password);
      if (d.user.role === 'admin' || d.user.role === 'superadmin') {
        navigate('/admin');
      } else {
        setErr('This login is for administrators only.');
      }
    } catch(ex) {
      setErr(ex.response?.data?.error || 'Invalid email or password');
    } finally { setBusy(false); }
  };

  /* ── Forgot ── */
  const submitForgot = async e => {
    e.preventDefault(); setErr(''); setInfo(''); setBusy(true);
    try {
      await authApi.forgotPassword({ email: forgot.email });
      setInfo('If that email exists, a reset token has been sent. Check your inbox.');
      setView('reset');
    } catch(ex) {
      setErr(ex.response?.data?.error || 'Request failed. Try again.');
    } finally { setBusy(false); }
  };

  /* ── Reset ── */
  const submitReset = async e => {
    e.preventDefault(); setErr(''); setBusy(true);
    if (forgot.password !== forgot.confirm) {
      setErr('Passwords do not match'); setBusy(false); return;
    }
    if (forgot.password.length < 8) {
      setErr('Password must be at least 8 characters'); setBusy(false); return;
    }
    try {
      await authApi.resetPassword({ email: forgot.email, token: forgot.token, new_password: forgot.password });
      setInfo('Password reset! You can now sign in.');
      setView('login');
      setForgot({ email:'', token:'', password:'', confirm:'' });
    } catch(ex) {
      setErr(ex.response?.data?.error || 'Reset failed. Token may be invalid or expired.');
    } finally { setBusy(false); }
  };

  const switchView = (v) => { setErr(''); setInfo(''); setView(v); };

  /* ── LOGIN VIEW ── */
  if (view === 'login') return (
    <AuthCard title="Administrator Access" onSubmit={submitLogin} err={err} info={info}>
      <div className="form-group">
        <label className="form-label">Email Address</label>
        <input className="form-input" type="email" value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="admin@example.com" autoComplete="email" required />
      </div>
      <div className="form-group">
        <label className="form-label">Password</label>
        <div style={{ position:'relative' }}>
          <input className="form-input" type={showPw ? 'text' : 'password'} value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="••••••••" autoComplete="current-password" required
            style={{ paddingRight:44, marginBottom:0 }} />
          <button type="button" onClick={() => setShowPw(s => !s)}
            style={{
              position:'absolute', right:12, top:'50%', transform:'translateY(-50%)',
              background:'none', border:'none', cursor:'pointer',
              color:'var(--gray-400)', fontSize:18, lineHeight:1,
              display:'flex', alignItems:'center', justifyContent:'center',
            }}>
            {showPw ? '🙈' : '👁️'}
          </button>
        </div>
      </div>
      <button type="submit" className="btn btn-primary"
        style={{ width:'100%', justifyContent:'center', padding:14, fontSize:15 }}
        disabled={busy}>
        {busy ? 'Signing in…' : 'Sign In →'}
      </button>
      <div style={{ textAlign:'center', marginTop:16 }}>
        <button type="button" onClick={() => switchView('forgot')}
          style={{ background:'none', border:'none', color:'var(--blue-mid)',
            fontSize:13, cursor:'pointer', textDecoration:'underline' }}>
          Forgot password?
        </button>
      </div>
    </AuthCard>
  );

  /* ── FORGOT VIEW ── */
  if (view === 'forgot') return (
    <AuthCard title="Reset Password" onSubmit={submitForgot} err={err} info={info}>
      <p style={{ fontSize:13, color:'var(--gray-600)', marginBottom:20, lineHeight:1.7 }}>
        Enter your admin email. A reset token will be sent to your inbox.
      </p>
      <div className="form-group">
        <label className="form-label">Email Address</label>
        <input className="form-input" type="email" value={forgot.email}
          onChange={e => setF('email', e.target.value)}
          placeholder="admin@example.com" required />
      </div>
      <button type="submit" className="btn btn-primary"
        style={{ width:'100%', justifyContent:'center', padding:14 }} disabled={busy}>
        {busy ? 'Sending…' : '📧 Send Reset Token'}
      </button>
      <div style={{ textAlign:'center', marginTop:16 }}>
        <button type="button" onClick={() => switchView('login')}
          style={{ background:'none', border:'none', color:'var(--gray-400)',
            fontSize:13, cursor:'pointer', textDecoration:'underline' }}>
          ← Back to sign in
        </button>
      </div>
    </AuthCard>
  );

  /* ── RESET VIEW ── */
  return (
    <AuthCard title="Set New Password" onSubmit={submitReset} err={err} info={info}>
      <p style={{ fontSize:13, color:'var(--gray-600)', marginBottom:20, lineHeight:1.7 }}>
        Enter the token from your email, then choose a new password.
      </p>
      <div className="form-group">
        <label className="form-label">Reset Token</label>
        <input className="form-input" value={forgot.token}
          onChange={e => setF('token', e.target.value)}
          placeholder="Paste token from email" required />
      </div>
      <div className="form-group">
        <label className="form-label">New Password</label>
        <input className="form-input" type="password" value={forgot.password}
          onChange={e => setF('password', e.target.value)}
          placeholder="Min 8 characters" required minLength={8} />
      </div>
      <div className="form-group">
        <label className="form-label">Confirm New Password</label>
        <input className="form-input" type="password" value={forgot.confirm}
          onChange={e => setF('confirm', e.target.value)}
          placeholder="Repeat new password" required />
      </div>
      <button type="submit" className="btn btn-primary"
        style={{ width:'100%', justifyContent:'center', padding:14 }} disabled={busy}>
        {busy ? 'Resetting…' : '🔑 Reset Password'}
      </button>
      <div style={{ textAlign:'center', marginTop:16 }}>
        <button type="button" onClick={() => switchView('forgot')}
          style={{ background:'none', border:'none', color:'var(--gray-400)',
            fontSize:13, cursor:'pointer', textDecoration:'underline' }}>
          ← Re-send token
        </button>
      </div>
    </AuthCard>
  );
}