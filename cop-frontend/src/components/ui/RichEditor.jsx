import { useRef, useState } from 'react';

const EMOJIS = [
  // ── Faces & Gestures ──
  '😀','😁','😂','🤣','😊','😍','🥰','😇','🙂','😎',
  '🥳','😢','😭','😤','😮','🤔','🤗','😴','🫶','🤩',
  // ── Hand & Body ──
  '🙏','👏','💪','🤝','👍','👎','✌️','🤞','🫂','👐',
  '🙌','🤲','👋','🫵','☝️','✋','🤚','🖐️','🖖','💅',
  // ── Hearts & Symbols ──
  '❤️','🧡','💛','💚','💙','💜','🖤','🤍','🤎','💔',
  '❤️‍🔥','💕','💞','💓','💗','💖','💝','💟','☮️','✝️',
  '✡️','☪️','🕉️','☯️','🛐','⚛️','🕎','🔯','♾️','⚜️',
  // ── Nature & Weather ──
  '🌍','🌎','🌏','🌿','🌱','🌲','🌳','🌸','🌺','🌻',
  '🌹','🍀','🌾','🌊','🌙','⭐','🌟','💫','✨','☀️',
  '🌈','🌤️','⛅','🌧️','⛈️','❄️','🔥','💧','🌬️','🌀',
  // ── Food & Drink ──
  '🍞','🍖','🍗','🥗','🍲','🍛','🍜','☕','🍵','🧃',
  '🥤','🍷','🥂','🍾','🎂','🍰','🧁','🍫','🍎','🍇',
  // ── Church & Faith ──
  '📖','✝️','🕊️','🏛️','💒','🙏','📿','⛪','🫙','🕯️',
  '📜','🔔','🎺','🎵','🎶','🎼','🪗','🎹','🥁','🎷',
  // ── People & Community ──
  '👨‍👩‍👧‍👦','👪','🧑‍🤝‍🧑','👫','👬','👭','🧑‍🦽','🧑‍🦯','🧑‍🍼','🫅',
  '🧑‍🏫','🧑‍⚕️','🧑‍🌾','🧑‍🎤','🧑‍🎨','🧑‍💼','🧑‍🔧','🧑‍🚒','💂','🧕',
  // ── Activities & Events ──
  '🎉','🎊','🎈','🎁','🏆','🥇','🎗️','🎭','🎬','🎤',
  '📅','📢','📣','📡','🗓️','⏰','🕐','🚀','✈️','🛳️',
  // ── Objects & Tools ──
  '📍','📞','✉️','📧','💌','📬','📝','📋','📌','🔑',
  '🔒','🔓','💡','🔦','🕯️','🧰','⚙️','🔧','🛡️','⚔️',
  // ── Misc & Fun ──
  '🌐','💻','📱','🖥️','⌨️','🖨️','📷','🎥','📺','📻',
  '🧩','🎮','🃏','🎲','♟️','🪆','🪅','🎨','🖌️','🗿',
];

const TOOLS = [
  { cmd: 'bold',          icon: 'B',  title: 'Bold',          style: { fontWeight:'bold' } },
  { cmd: 'italic',        icon: 'I',  title: 'Italic',        style: { fontStyle:'italic' } },
  { cmd: 'underline',     icon: 'U',  title: 'Underline',     style: { textDecoration:'underline' } },
  { cmd: 'strikeThrough', icon: 'S̶', title: 'Strikethrough' },
  { type: 'sep' },
  { cmd: 'insertUnorderedList', icon: '•—',  title: 'Bullet list' },
  { cmd: 'insertOrderedList',   icon: '1.',  title: 'Numbered list' },
  { cmd: 'indent',              icon: '→|',  title: 'Indent (nested bullet)' },
  { cmd: 'outdent',             icon: '|←',  title: 'Outdent' },
  { type: 'sep' },
  { cmd: 'justifyLeft',   icon: '⬛▭▭', title: 'Align left' },
  { cmd: 'justifyCenter', icon: '▭⬛▭', title: 'Centre' },
  { cmd: 'justifyRight',  icon: '▭▭⬛', title: 'Align right' },
  { type: 'sep' },
  { cmd: 'removeFormat',  icon: '✕', title: 'Clear formatting' },
];

const HEADINGS = ['Paragraph','Heading 1','Heading 2','Heading 3'];

/* ── Card block inserted as HTML ─────────────────────────── */
const CARD_LAYOUTS = [
  { key: '1col',   label: '1 Column',   icon: '▮',      cols: 1 },
  { key: '2col',   label: '2 Columns',  icon: '▮▮',     cols: 2 },
  { key: '3col',   label: '3 Columns',  icon: '▮▮▮',    cols: 3 },
  { key: '2col-l', label: 'Wide Left',  icon: '▬▮',     cols: '2fr 1fr' },
  { key: '2col-r', label: 'Wide Right', icon: '▮▬',     cols: '1fr 2fr' },
];

function makeCard(placeholder = 'Type your content here…') {
  // Card is ~1/3 width of a full-width block; uses data-placeholder so typing
  // replaces the grey hint text without the user having to manually delete it.
  return (
    `<div data-card="1" style="border:3px solid #1B4FBF;border-radius:10px;padding:12px 14px;margin:8px 4px;background:#ffffff;display:inline-block;width:32%;min-width:160px;box-sizing:border-box;position:relative;min-height:52px;height:auto;overflow:visible;word-break:break-word;vertical-align:top;">` +
      // ── Delete button: visible in editor, hidden on public site via .rich-content CSS ──
      `<span data-del-card="1" title="Delete card" contenteditable="false" style="position:absolute;top:5px;right:6px;background:#fee2e2;border:1px solid #fca5a5;color:#dc2626;border-radius:4px;padding:1px 7px;font-size:10px;cursor:pointer;font-weight:700;line-height:1.4;user-select:none;z-index:10;">✕ delete</span>` +
      `<strong style="color:#0A2463;font-size:13px;display:block;margin-bottom:4px;padding-right:56px;">Card Title</strong>` +
      // ── Editable paragraph with placeholder approach ──
      // We use a contenteditable inner <p> with data-placeholder so users just
      // start typing — no need to delete the hint text first.
      `<p data-card-body="1" contenteditable="true" data-placeholder="${placeholder}" style="margin:0;color:#374151;font-size:13px;line-height:1.7;white-space:pre-wrap;word-break:break-word;overflow-wrap:anywhere;outline:none;min-height:20px;"></p>` +
    `</div>`
  );
}
function insertLayout(editorRef, handleChange, layout) {
  const colStyle = typeof layout.cols === 'string' ? layout.cols : `repeat(${layout.cols},1fr)`;
  const cards = Array.from({ length: typeof layout.cols === 'number' ? layout.cols : 2 }, () => makeCard()).join('');
  const html = layout.cols === 1
    ? `<div data-layout="1col" style="margin:12px 0;">${makeCard()}</div><p><br></p>`
    : `<div data-layout="${layout.key}" style="display:grid;grid-template-columns:${colStyle};gap:12px;margin:12px 0;">${cards}</div><p><br></p>`;
  editorRef.current?.focus();
  document.execCommand('insertHTML', false, html);
  handleChange();
}

function insertCard(editorRef, handleChange) {
  const html = makeCard() + '<p><br></p>';
  editorRef.current?.focus();
  document.execCommand('insertHTML', false, html);
  handleChange();
}
function LayoutPicker({ editorRef, handleChange }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ position:'relative' }}>
      <button
        type="button"
        title="Insert card layout"
        onMouseDown={e => { e.preventDefault(); setOpen(o => !o); }}
        style={{
          height:28, border:'1px solid var(--gray-200)', borderRadius:6,
          background:'var(--blue-pale)', fontSize:11, cursor:'pointer',
          color:'var(--blue)', fontWeight:600, padding:'0 8px',
          display:'flex', alignItems:'center', gap:4,
        }}
        onMouseEnter={e => { e.currentTarget.style.background='var(--blue)'; e.currentTarget.style.color='#fff'; }}
        onMouseLeave={e => { e.currentTarget.style.background='var(--blue-pale)'; e.currentTarget.style.color='var(--blue)'; }}>
        ⊞ Layout
      </button>
      {open && (
        <div style={{
          position:'absolute', top:34, left:0, zIndex:9999,
          background:'#fff', border:'1px solid var(--gray-200)',
          borderRadius:10, padding:12, boxShadow:'0 8px 32px rgba(0,0,0,0.15)',
          width:200,
        }}>
          <p style={{ fontSize:11, color:'var(--gray-400)', marginBottom:8, fontWeight:700, letterSpacing:1, textTransform:'uppercase' }}>
            Choose Layout
          </p>
          {CARD_LAYOUTS.map(layout => (
            <button
              key={layout.key}
              type="button"
              onMouseDown={e => { e.preventDefault(); insertLayout(editorRef, handleChange, layout); setOpen(false); }}
              style={{
                width:'100%', display:'flex', alignItems:'center', gap:10,
                padding:'9px 12px', border:'none', borderRadius:7,
                background:'none', cursor:'pointer', fontSize:13,
                color:'var(--gray-800)', transition:'background .15s',
                marginBottom:2,
              }}
              onMouseEnter={e => e.currentTarget.style.background='var(--blue-pale)'}
              onMouseLeave={e => e.currentTarget.style.background='none'}>
              <span style={{ fontSize:16, letterSpacing:2, color:'var(--blue)', minWidth:40 }}>{layout.icon}</span>
              <span>{layout.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function RichEditor({ value, onChange, placeholder }) {
  const editorRef     = useRef(null);
  const initialized   = useRef(false);
  const [showEmoji, setShowEmoji] = useState(false);

  const exec = (cmd, val = null) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, val);
    handleChange();
  };

  const handleChange = () => {
    if (onChange && editorRef.current) onChange(editorRef.current.innerHTML);
  };

  const handleHeading = e => {
    const map = { 'Paragraph':'p', 'Heading 1':'h1', 'Heading 2':'h2', 'Heading 3':'h3' };
    exec('formatBlock', map[e.target.value] || 'p');
  };

  const insertLink = () => {
    const url = prompt('Enter URL:', 'https://');
    if (url) exec('createLink', url);
  };

  const insertEmoji = emoji => {
    editorRef.current?.focus();
    document.execCommand('insertText', false, emoji);
    handleChange();
    setShowEmoji(false);
  };

  const setRef = el => {
    editorRef.current = el;
    if (el && !initialized.current && value) {
      el.innerHTML = value;
      initialized.current = true;
    }
  };

  const btnStyle = {
    height:28, border:'1px solid transparent', borderRadius:5,
    background:'none', fontSize:11, cursor:'pointer',
    color:'var(--gray-800)', display:'flex', alignItems:'center',
    justifyContent:'center', transition:'all .15s', padding:'0 6px',
    whiteSpace:'nowrap',
  };

  return (
    <div style={{ border:'1.5px solid var(--gray-200)', borderRadius:9, overflow:'visible', background:'#fff', position:'relative' }}>

      {/* ── Toolbar ── */}
      <div
        onMouseDown={e => e.preventDefault()} /* KEY FIX — prevents blur on toolbar click */
        style={{ display:'flex', alignItems:'center', flexWrap:'wrap', gap:2,
          padding:'8px 10px', background:'var(--gray-50)',
          borderBottom:'1px solid var(--gray-200)', borderRadius:'9px 9px 0 0' }}
      >
        {/* Heading select */}
       <select onChange={handleHeading} defaultValue="Paragraph"
          onMouseDown={e => { e.preventDefault(); e.stopPropagation(); }}
          style={{ border:'1px solid var(--gray-200)', borderRadius:6, padding:'4px 8px',
            fontSize:12, background:'#fff', color:'var(--gray-800)', cursor:'pointer', marginRight:4 }}>
          {HEADINGS.map(h => <option key={h}>{h}</option>)}
        </select>

        {/* Format + list buttons */}
        {TOOLS.map((t, i) => t.type === 'sep'
          ? <div key={i} style={{ width:1, height:20, background:'var(--gray-200)', margin:'0 4px' }} />
          : (
            <button type="button" key={t.cmd} title={t.title}
              onMouseDown={e => { e.preventDefault(); exec(t.cmd); }}
              style={{ ...btnStyle, ...t.style, minWidth:30 }}
              onMouseEnter={e => { e.currentTarget.style.background='var(--blue-pale)'; e.currentTarget.style.borderColor='var(--gray-200)'; }}
              onMouseLeave={e => { e.currentTarget.style.background='none'; e.currentTarget.style.borderColor='transparent'; }}>
              {t.icon}
            </button>
          )
        )}

        {/* Separator */}
        <div style={{ width:1, height:20, background:'var(--gray-200)', margin:'0 4px' }} />

        {/* Link */}
       <button type="button" title="Insert link" onMouseDown={e => { e.preventDefault(); insertLink(); }}
          style={btnStyle}
          onMouseEnter={e => { e.currentTarget.style.background='var(--blue-pale)'; e.currentTarget.style.borderColor='var(--gray-200)'; }}
          onMouseLeave={e => { e.currentTarget.style.background='none'; e.currentTarget.style.borderColor='transparent'; }}>
          🔗
        </button>

         {/* Card */}
        <button type="button" title="Insert single card" onMouseDown={e => { e.preventDefault(); insertCard(editorRef, handleChange); }}
          style={{ ...btnStyle, background:'var(--blue-pale)', border:'1px solid var(--gray-200)', borderRadius:6, padding:'0 8px', fontSize:11, fontWeight:600, color:'var(--blue)' }}
          onMouseEnter={e => { e.currentTarget.style.background='var(--blue)'; e.currentTarget.style.color='#fff'; }}
          onMouseLeave={e => { e.currentTarget.style.background='var(--blue-pale)'; e.currentTarget.style.color='var(--blue)'; }}>
          ▣ Card
        </button>

        {/* Layout picker */}
        <LayoutPicker editorRef={editorRef} handleChange={handleChange} />

        {/* Emoji picker */}        <div style={{ position:'relative' }}>
         <button
            type="button"
            title="Insert emoji"
            onMouseDown={e => { e.preventDefault(); setShowEmoji(s => !s); }}
            style={{ ...btnStyle, fontSize:14 }}
            onMouseEnter={e => { e.currentTarget.style.background='var(--blue-pale)'; e.currentTarget.style.borderColor='var(--gray-200)'; }}
            onMouseLeave={e => { e.currentTarget.style.background='none'; e.currentTarget.style.borderColor='transparent'; }}>
            😊
          </button>
          {showEmoji && (
            <div style={{
              position:'absolute', top:34, left:0, zIndex:9999,
              background:'#fff', border:'1px solid var(--gray-200)',
              borderRadius:10, padding:10, boxShadow:'0 8px 32px rgba(0,0,0,0.15)',
              display:'grid', gridTemplateColumns:'repeat(10,1fr)', gap:4, width:260,
            }}>
              {EMOJIS.map(em => (
                <button type="button" key={em} onMouseDown={e => { e.preventDefault(); insertEmoji(em); }}
                  style={{ background:'none', border:'none', fontSize:18, cursor:'pointer',
                    borderRadius:4, padding:3, transition:'background .15s' }}
                  onMouseEnter={e => e.currentTarget.style.background='var(--blue-pale)'}
                  onMouseLeave={e => e.currentTarget.style.background='none'}>
                  {em}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Editable area ── */}
      <div
        ref={setRef}
        contentEditable
        suppressContentEditableWarning
        onInput={handleChange}
        onBlur={handleChange}
        onClick={e => {
          // ── New cards: clicked the delete button directly ──
          const delBtn = e.target.closest('[data-del-card]');
          if (delBtn) {
            delBtn.closest('[data-card]')?.remove();
            handleChange();
            return;
          }

          // ── Legacy cards: walk up DOM, find a card-like div ──
          // Must have border + borderRadius + NOT be a layout grid wrapper
          const legacyCard = (() => {
            let el = e.target;
            while (el && el !== editorRef.current) {
              if (
                el.tagName === 'DIV' &&
                el.style?.border &&
                el.style?.borderRadius &&
                !el.dataset.layout &&   // skip layout grid wrappers
                !el.dataset.card        // skip already-migrated new cards
              ) return el;
              el = el.parentElement;
            }
            return null;
          })();

          if (legacyCard && !legacyCard.querySelector('[data-del-card]')) {
            legacyCard.style.position = 'relative';
            legacyCard.style.height = 'auto';
            legacyCard.style.overflow = 'visible';
            const btn = document.createElement('span');
            btn.dataset.delCard = '1';
            btn.contentEditable = 'false';
            btn.title = 'Delete card';
            btn.textContent = '✕ delete';
            btn.style.cssText = 'position:absolute;top:6px;right:8px;background:#fee2e2;border:1px solid #fca5a5;color:#dc2626;border-radius:4px;padding:2px 8px;font-size:11px;cursor:pointer;font-weight:700;line-height:1.4;user-select:none;z-index:10;display:block;';
            btn.addEventListener('click', () => {
              legacyCard.remove();
              handleChange();
            });
            legacyCard.appendChild(btn);
          }
        }}
        data-placeholder={placeholder || 'Write your content here…'}
        style={{ minHeight:200, padding:'14px 16px', outline:'none',
          fontSize:14, lineHeight:1.75, color:'var(--black)' }}
      />

      <style>{`
        /* ── Editor area placeholder ── */
        [contenteditable]:empty:before { content:attr(data-placeholder); color:#9CA3AF; pointer-events:none; }

        /* ── Headings ── */
        [contenteditable] h1 { font-size:24px; font-weight:700; margin:12px 0 8px; }
        [contenteditable] h2 { font-size:20px; font-weight:700; margin:10px 0 6px; }
        [contenteditable] h3 { font-size:16px; font-weight:700; margin:8px 0 4px; }

        /* ── Lists ── */
        [contenteditable] ul { padding-left:24px; margin:8px 0; list-style:disc; }
        [contenteditable] ul ul { list-style:circle; padding-left:24px; margin:4px 0; }
        [contenteditable] ul ul ul { list-style:square; }
        [contenteditable] ol { padding-left:24px; margin:8px 0; list-style:decimal; }
        [contenteditable] ol ol { list-style:lower-alpha; padding-left:24px; margin:4px 0; }
        [contenteditable] ol ol ol { list-style:lower-roman; }

        /* ── Inline elements ── */
        [contenteditable] a  { color:var(--blue-mid); text-decoration:underline; }
        [contenteditable] p  { margin:4px 0; }
        [contenteditable] li { margin:2px 0; }

        /* ── Card shell ── */
        [data-card] { position:relative; height:auto !important; overflow:visible !important; }

        /* ── Card body placeholder: grey hint, disappears on focus/input ── */
        [data-card-body]:empty:before {
          content: attr(data-placeholder);
          color: #9CA3AF;
          pointer-events: none;
          display: block;
        }
        /* ── Card body grows with content ── */
        [data-card-body] { height:auto !important; overflow:visible !important; }

        /* ── Delete button: ALWAYS visible inside the editor ── */
        [data-del-card] { display:block !important; }
        [contenteditable] [data-del-card] { display:block !important; }

        /* ── Delete button: HIDDEN on the public website (any .rich-content wrapper) ── */
        .rich-content [data-del-card] { display:none !important; }

        /* ── Cards on public site: also hide card border in read-only view if desired ── */
        .rich-content [data-card] { pointer-events:none; }
        .rich-content [data-card-body] { pointer-events:auto; }

        /* ── Legacy cards (no data-card attr) height fix ── */
        [contenteditable] div[style*="border-radius"] { height:auto !important; overflow:visible !important; }
      `}</style>    </div>
  );
}