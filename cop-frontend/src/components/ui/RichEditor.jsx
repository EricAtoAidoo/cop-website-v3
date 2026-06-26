// RichEditor.jsx — Simple rich text editor, no external library
import React, { useRef } from 'react';

const TOOLS = [
  { cmd: 'bold',          icon: 'B',  title: 'Bold',          style: { fontWeight: 'bold' } },
  { cmd: 'italic',        icon: 'I',  title: 'Italic',        style: { fontStyle: 'italic' } },
  { cmd: 'underline',     icon: 'U',  title: 'Underline',     style: { textDecoration: 'underline' } },
  { cmd: 'strikeThrough', icon: 'S',  title: 'Strikethrough', style: { textDecoration: 'line-through' } },
  { type: 'sep' },
  { cmd: 'insertOrderedList',   icon: '1.', title: 'Numbered list' },
  { cmd: 'insertUnorderedList', icon: '•',  title: 'Bullet list' },
  { type: 'sep' },
  { cmd: 'justifyLeft',   icon: '⬅', title: 'Align left' },
  { cmd: 'justifyCenter', icon: '≡', title: 'Align centre' },
  { cmd: 'justifyRight',  icon: '➡', title: 'Align right' },
  { type: 'sep' },
  { cmd: 'removeFormat',  icon: '✕', title: 'Clear formatting' },
];

const HEADINGS = ['Paragraph', 'Heading 1', 'Heading 2', 'Heading 3'];

export default function RichEditor({ value, onChange, placeholder }) {
  const editorRef = useRef(null);
  const initialized = useRef(false);

  const exec = (cmd, val = null) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, val);
    handleChange();
  };

  const handleChange = () => {
    if (onChange && editorRef.current) onChange(editorRef.current.innerHTML);
  };

  const handleHeading = e => {
    const v = e.target.value;
    if (v === 'Paragraph') exec('formatBlock', 'p');
    else if (v === 'Heading 1') exec('formatBlock', 'h1');
    else if (v === 'Heading 2') exec('formatBlock', 'h2');
    else if (v === 'Heading 3') exec('formatBlock', 'h3');
  };

  const insertLink = () => {
    const url = prompt('Enter URL:', 'https://');
    if (url) exec('createLink', url);
  };

  const setRef = el => {
    editorRef.current = el;
    if (el && !initialized.current && value) {
      el.innerHTML = value;
      initialized.current = true;
    }
  };

  return (
    <div style={{ border:'1.5px solid var(--gray-200)', borderRadius:9, overflow:'hidden', background:'#fff' }}>
      <div style={{ display:'flex', alignItems:'center', flexWrap:'wrap', gap:2,
        padding:'8px 10px', background:'var(--gray-50)', borderBottom:'1px solid var(--gray-200)' }}>
        <select onChange={handleHeading} defaultValue="Paragraph"
          style={{ border:'1px solid var(--gray-200)', borderRadius:6, padding:'4px 8px',
            fontSize:12, background:'#fff', color:'var(--gray-800)', cursor:'pointer', marginRight:4 }}>
          {HEADINGS.map(h => <option key={h}>{h}</option>)}
        </select>

        {TOOLS.map((t,i) => t.type==='sep'
          ? <div key={i} style={{ width:1, height:20, background:'var(--gray-200)', margin:'0 4px' }} />
          : (
            <button key={t.cmd} title={t.title}
              onMouseDown={e => { e.preventDefault(); exec(t.cmd); }}
              style={{ ...t.style, width:30, height:28, border:'1px solid transparent',
                borderRadius:5, background:'none', fontSize:12, cursor:'pointer',
                color:'var(--gray-800)', display:'flex', alignItems:'center',
                justifyContent:'center', transition:'all .15s' }}
              onMouseEnter={e=>{ e.currentTarget.style.background='var(--blue-pale)'; e.currentTarget.style.borderColor='var(--gray-200)'; }}
              onMouseLeave={e=>{ e.currentTarget.style.background='none'; e.currentTarget.style.borderColor='transparent'; }}>
              {t.icon}
            </button>
          )
        )}

        <button title="Insert link" onMouseDown={e => { e.preventDefault(); insertLink(); }}
          style={{ padding:'4px 8px', border:'1px solid transparent', borderRadius:5,
            background:'none', fontSize:12, cursor:'pointer', color:'var(--gray-800)' }}>
          🔗
        </button>
      </div>

      <div
        ref={setRef}
        contentEditable
        suppressContentEditableWarning
        onInput={handleChange}
        onBlur={handleChange}
        data-placeholder={placeholder || 'Write your content here…'}
        style={{ minHeight:200, padding:'14px 16px', outline:'none',
          fontSize:14, lineHeight:1.75, color:'var(--black)' }}
      />

      <style>{`
        [contenteditable]:empty:before { content: attr(data-placeholder); color: #9CA3AF; pointer-events: none; }
        [contenteditable] h1 { font-size: 24px; font-weight: 700; margin: 12px 0 8px; }
        [contenteditable] h2 { font-size: 20px; font-weight: 700; margin: 10px 0 6px; }
        [contenteditable] h3 { font-size: 16px; font-weight: 700; margin: 8px 0 4px; }
        [contenteditable] ul { padding-left: 24px; margin: 8px 0; }
        [contenteditable] ol { padding-left: 24px; margin: 8px 0; }
        [contenteditable] a  { color: var(--blue-mid); text-decoration: underline; }
        [contenteditable] p  { margin: 4px 0; }
      `}</style>
    </div>
  );
}