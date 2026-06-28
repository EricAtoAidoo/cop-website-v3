import { useEffect } from 'react';

export default function ConfirmDialog({ open, title, message, confirmLabel = 'Delete', danger = true, onConfirm, onCancel }) {
  // Close on Escape key
  useEffect(() => {
    if (!open) return;
    const handler = e => { if (e.key === 'Escape') onCancel(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      onClick={onCancel}
      style={{
        position:'fixed', inset:0, zIndex:9999,
        background:'rgba(6,21,57,0.55)',
        backdropFilter:'blur(3px)',
        display:'flex', alignItems:'center', justifyContent:'center',
        padding:20,
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background:'#fff', borderRadius:18, padding:'36px 36px 28px',
          width:'100%', maxWidth:420,
          boxShadow:'0 24px 80px rgba(6,21,57,0.3)',
          borderTop: danger ? '5px solid var(--red)' : '5px solid var(--gold)',
          animation:'fadeInScale .18s ease',
        }}
      >
        {/* Icon */}
        <div style={{
          width:60, height:60, borderRadius:'50%',
          background: danger ? '#FEE2E2' : '#FEF3C7',
          display:'flex', alignItems:'center', justifyContent:'center',
          fontSize:28, margin:'0 auto 20px',
        }}>
          {danger ? '🗑️' : '⚠️'}
        </div>

        {/* Title */}
        <h3 style={{
          fontFamily:'var(--font-head)', fontSize:20,
          color:'var(--blue)', textAlign:'center', marginBottom:10,
        }}>
          {title || 'Are you sure?'}
        </h3>

        {/* Message */}
        <p style={{
          fontSize:14, color:'var(--gray-600)', textAlign:'center',
          lineHeight:1.7, marginBottom:28,
        }}>
          {message}
        </p>

        {/* Buttons */}
        <div style={{ display:'flex', gap:10, justifyContent:'center' }}>
          <button
            onClick={onCancel}
            className="btn btn-ghost"
            style={{ minWidth:110, padding:'11px 20px' }}
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="btn"
            style={{
              minWidth:110, padding:'11px 20px',
              background: danger ? 'var(--red)' : 'var(--gold)',
              color:'#fff', fontWeight:700,
              border:'none', borderRadius:9,
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}