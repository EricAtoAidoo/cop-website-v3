import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { content as settingsApi } from '../../api/client';

const CARDS = [
  { key: 'vision',  icon: '🎯', label: 'Our Vision'  },
  { key: 'mission', icon: '📖', label: 'Our Mission' },
  { key: 'values',  icon: '💛', label: 'Our Values'  },
  { key: 'motto',   icon: '🔥', label: 'Our Motto'   },
];

const CORE_VALUES = [
  { key: 'cv_prayer',  icon: '🙏',  label: 'Prayer'     },
  { key: 'cv_word',    icon: '📖',  label: 'The Word'   },
  { key: 'cv_spirit',  icon: '🕊️', label: 'The Spirit' },
  { key: 'cv_love',    icon: '❤️',  label: 'Love'       },
  { key: 'cv_mission', icon: '🌍',  label: 'Mission'    },
];

export default function AboutEditor() {
  const [form, setForm] = useState({
    about_story_1:  'The Church of Pentecost is one of the largest and fastest-growing Pentecostal churches in Ghana and the world. Founded on the bedrock of Apostolic faith, we are committed to the Great Commission — preaching the Gospel, making disciples, and demonstrating the power of the Holy Spirit.',
    about_story_2:  'The Mankessim Area, Estate District is a vibrant local expression of this global movement, faithfully serving the people of the Estate community and beyond with the transforming message of Jesus Christ.',
    about_vision:   'To have a church in every community and Christ in every home.',
    about_mission:  'Making disciples of all nations through the power of the Holy Spirit.',
    about_values:   'Holiness, Prayer, Faith, Love, and Service.',
    about_motto:    'Transforming Lives Through the Power of the Holy Spirit.',
    cv_prayer:      'A house of prayer for all nations',
    cv_word:        'Scripture as our final authority',
    cv_spirit:      'Operating in the gifts and power of the Holy Spirit',
    cv_love:        'Loving God and our neighbours unconditionally',
    cv_mission:     'Reaching the unreached with the Gospel',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    settingsApi.getSettings().then(r => {
      const s = r.data;
      setForm(prev => ({
        ...prev,
        ...(s.about_story_1  && { about_story_1:  s.about_story_1  }),
        ...(s.about_story_2  && { about_story_2:  s.about_story_2  }),
        ...(s.about_vision   && { about_vision:   s.about_vision   }),
        ...(s.about_mission  && { about_mission:  s.about_mission  }),
        ...(s.about_values   && { about_values:   s.about_values   }),
        ...(s.about_motto    && { about_motto:     s.about_motto    }),
        ...(s.cv_prayer      && { cv_prayer:       s.cv_prayer      }),
        ...(s.cv_word        && { cv_word:         s.cv_word        }),
        ...(s.cv_spirit      && { cv_spirit:       s.cv_spirit      }),
        ...(s.cv_love        && { cv_love:         s.cv_love        }),
        ...(s.cv_mission     && { cv_mission:      s.cv_mission     }),
      }));
    }).catch(() => {});
  }, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const save = async () => {
    setSaving(true);
    try {
      await settingsApi.saveSettings(form);
      toast.success('About page saved!');
    } catch {
      toast.error('Save failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:28 }}>
        <div>
          <h2 style={{ fontFamily:'var(--font-head)', fontSize:26, color:'var(--blue)', marginBottom:4 }}>
            ℹ️ About Page
          </h2>
          <p style={{ color:'var(--gray-600)', fontSize:13 }}>
            Edit the content shown on the public About Us page.
          </p>
        </div>
        <button className="btn btn-primary" onClick={save} disabled={saving}>
          {saving ? 'Saving…' : '💾 Save Changes'}
        </button>
      </div>

      {/* Our Story */}
      <div className="card" style={{ padding:28, marginBottom:24 }}>
        <h3 style={{ fontFamily:'var(--font-head)', fontSize:17, color:'var(--blue)',
          marginBottom:18, borderBottom:'2px solid var(--gold)', paddingBottom:10 }}>
          📖 Our Story
        </h3>
        <div className="form-group">
          <label className="form-label">First paragraph</label>
          <textarea className="form-textarea" rows={4} value={form.about_story_1}
            onChange={e => set('about_story_1', e.target.value)} />
        </div>
        <div className="form-group" style={{ marginBottom:0 }}>
          <label className="form-label">Second paragraph</label>
          <textarea className="form-textarea" rows={4} value={form.about_story_2}
            onChange={e => set('about_story_2', e.target.value)} />
        </div>
      </div>

      {/* Vision / Mission / Values / Motto */}
      <div className="card" style={{ padding:28, marginBottom:24 }}>
        <h3 style={{ fontFamily:'var(--font-head)', fontSize:17, color:'var(--blue)',
          marginBottom:18, borderBottom:'2px solid var(--gold)', paddingBottom:10 }}>
          🎯 Vision, Mission, Values & Motto
        </h3>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
          {CARDS.map(({ key, icon, label }) => (
            <div className="form-group" key={key} style={{ marginBottom:0 }}>
              <label className="form-label">{icon} {label}</label>
              <textarea className="form-textarea" rows={3}
                value={form[`about_${key}`]}
                onChange={e => set(`about_${key}`, e.target.value)} />
            </div>
          ))}
        </div>
      </div>

      {/* Core Values */}
      <div className="card" style={{ padding:28 }}>
        <h3 style={{ fontFamily:'var(--font-head)', fontSize:17, color:'var(--blue)',
          marginBottom:6, borderBottom:'2px solid var(--gold)', paddingBottom:10 }}>
          🔥 Core Values Panel
        </h3>
        <p style={{ fontSize:13, color:'var(--gray-600)', marginBottom:18 }}>
          These appear in the blue panel on the right side of the About page.
        </p>
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          {CORE_VALUES.map(({ key, icon, label }) => (
            <div key={key} style={{ display:'grid', gridTemplateColumns:'140px 1fr', gap:12, alignItems:'center' }}>
              <label className="form-label" style={{ marginBottom:0 }}>{icon} {label}</label>
              <input className="form-input" value={form[key]}
                onChange={e => set(key, e.target.value)} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}