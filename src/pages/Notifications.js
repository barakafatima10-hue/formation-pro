import React, { useState, useEffect, useCallback } from 'react';
import { notificationsAPI } from '../services/api';
import Pagination from '../components/Pagination';

const TYPE_CFG = {
  module_fin:    { icon:'📅', color:'gold',  label:'Fin de module'  },
  notes_rappel:  { icon:'📝', color:'blue',  label:'Rappel notes'   },
  module_termine:{ icon:'✅', color:'green', label:'Module terminé' },
  inscription:   { icon:'🧑‍🎓', color:'green', label:'Inscription'  },
  absence:       { icon:'⚠️',  color:'red',   label:'Absence'        },
  seance:        { icon:'📚', color:'gold',  label:'Séance'         },
  info:          { icon:'ℹ️',  color:'blue',  label:'Information'    },
};

function NotifItem({ notif, onRead }) {
  const cfg = TYPE_CFG[notif.type] || TYPE_CFG.info;
  return (
    <div
      className="notif-item"
      style={{ cursor:'pointer', opacity: notif.lu ? 0.55 : 1 }}
      onClick={() => !notif.lu && onRead(notif.id)}
    >
      <div className={`notif-ico ${cfg.color}`}>{cfg.icon}</div>
      <div className="notif-text" style={{ flex:1 }}>
        <div className="title" dangerouslySetInnerHTML={{ __html: notif.message }} />
        <div className="time">{notif.created_at_human}</div>
        <span style={{
          fontSize:10, background:'var(--surface2)', border:'1px solid var(--border)',
          borderRadius:20, padding:'1px 7px', color:'var(--muted)', marginTop:4, display:'inline-block'
        }}>{cfg.label}</span>
      </div>
      {!notif.lu && <div className="notif-unread" />}
    </div>
  );
}

function SendModal({ onClose, onSent }) {
  const [form, setForm]     = useState({ destinataires:'tous', type:'info', message:'' });
  const [saving, setSaving] = useState(false);

  const handleSend = async () => {
    if (!form.message.trim()) return;
    setSaving(true);
    await notificationsAPI.send(form).catch(()=>{});
    setSaving(false); onSent();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">✉️ Envoyer une notification</div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="ofppt-stripe" style={{ marginBottom:20, borderRadius:4 }} />
        <div className="form-grid">
          <div className="form-group">
            <label>Destinataires</label>
            <select value={form.destinataires} onChange={e => setForm(f=>({...f,destinataires:e.target.value}))}>
              <option value="tous">Tous les utilisateurs</option>
              <option value="formateurs">Formateurs uniquement</option>
              <option value="stagiaires">Stagiaires uniquement</option>
              <option value="directeur">Directeur</option>
            </select>
          </div>
          <div className="form-group">
            <label>Type</label>
            <select value={form.type} onChange={e => setForm(f=>({...f,type:e.target.value}))}>
              <option value="info">ℹ️ Information</option>
              <option value="notes_rappel">📝 Rappel notes</option>
              <option value="seance">📚 Séance</option>
            </select>
          </div>
          <div className="form-group form-full">
            <label>Message</label>
            <textarea
              placeholder="Votre message ici…"
              value={form.message}
              onChange={e => setForm(f=>({...f,message:e.target.value}))}
              rows={3}
            />
          </div>
        </div>
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>Annuler</button>
          <button className="btn btn-primary" onClick={handleSend} disabled={saving}>
            {saving ? '⏳ Envoi…' : '📤 Envoyer'}
          </button>
        </div>
      </div>
    </div>
  );
}

const MOCK_NOTIFS = [
  { id:1, type:'inscription',    message:'Nouveau stagiaire — <strong>Youssef Maârouf</strong> a rejoint Laravel & API REST', lu:false, created_at_human:'Il y a 12 min' },
  { id:2, type:'seance',         message:'Formation <strong>React JS</strong> : séance confirmée demain à 09:00',             lu:false, created_at_human:'Il y a 1h' },
  { id:3, type:'absence',        message:'Sara Cherkaoui — 3 absences consécutives dans <strong>UI/UX Design</strong>',       lu:false, created_at_human:'Il y a 3h' },
  { id:4, type:'notes_rappel',   message:'Hassan Benali a soumis les notes du module <strong>Eloquent ORM</strong>',          lu:true,  created_at_human:'Hier, 16:45' },
  { id:5, type:'module_termine', message:'Formation <strong>Python</strong> clôturée — 20/20 certifiés',                      lu:true,  created_at_human:'Hier, 09:00' },
];
const MOCK_RAPPELS = [
  { id:1, type:'module_fin',   message:'📅 Module <strong>Eloquent ORM</strong> se termine le 28 Fév — Saisissez les notes avant la date limite', lu:false, created_at_human:'Rappel auto · dans 3 jours' },
  { id:2, type:'notes_rappel', message:'📝 Notes manquantes — module <strong>React Hooks</strong> · Groupe G1',                                    lu:false, created_at_human:'Rappel auto · il y a 2h' },
  { id:3, type:'module_fin',   message:'📅 Module <strong>API REST</strong> se termine le 31 Mar — À confirmer par le formateur',                  lu:false, created_at_human:'Rappel auto · dans 7 jours' },
];

export default function Notifications() {
  const [notifs, setNotifs]     = useState([]);
  const [rappels, setRappels]   = useState([]);
  const [filter, setFilter]     = useState('tous');
  const [meta, setMeta]         = useState({ current_page:1, last_page:1 });
  const [page, setPage]         = useState(1);
  const [loading, setLoading]   = useState(true);
  const [showSend, setShowSend] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([
      notificationsAPI.getAll({ page, destinataire: filter === 'tous' ? '' : filter }),
      notificationsAPI.getRappels(),
    ])
      .then(([nRes, rRes]) => {
        setNotifs(nRes.data.data || nRes.data);
        setRappels(rRes.data);
        if (nRes.data.meta) setMeta(nRes.data.meta);
      })
      .catch(() => { setNotifs(MOCK_NOTIFS); setRappels(MOCK_RAPPELS); })
      .finally(() => setLoading(false));
  }, [page, filter]);

  useEffect(() => { load(); }, [load]);

  const handleRead    = async id => { await notificationsAPI.markRead(id).catch(()=>{}); setNotifs(p => p.map(n => n.id===id ? {...n,lu:true} : n)); };
  const handleReadAll = async () => { await notificationsAPI.markAllRead().catch(()=>{}); setNotifs(p => p.map(n => ({...n,lu:true}))); };

  return (
    <div>
      <div className="ofppt-stripe" style={{ marginBottom:20, borderRadius:4 }} />

      <div className="two-col">
        {/* RAPPELS */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">⏰ Rappels automatiques</span>
            <span style={{ fontSize:11, color:'var(--muted)' }}>Système auto</span>
          </div>
          <div style={{
            background:'#1e439410', border:'1px solid #1e439330',
            borderRadius:10, padding:'10px 14px', marginBottom:16,
            fontSize:12, color:'var(--blue2)', lineHeight:1.6
          }}>
            ℹ️ Rappels envoyés automatiquement aux formateurs <strong>3 jours</strong> avant la fin de chaque module et en cas de notes manquantes.
          </div>
          {rappels.length === 0 ? (
            <div className="empty-state" style={{padding:30}}>
              <div className="icon">✅</div>
              <div className="msg">Aucun rappel en attente</div>
            </div>
          ) : rappels.map(r => <NotifItem key={r.id} notif={r} onRead={handleRead} />)}
        </div>

        {/* CENTRE NOTIFS */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">🔔 Centre de notifications</span>
            <div style={{ display:'flex', gap:8 }}>
              <button className="btn btn-ghost btn-sm" onClick={handleReadAll}>✓ Tout lire</button>
              <button className="btn btn-primary btn-sm" onClick={() => setShowSend(true)}>+ Envoyer</button>
            </div>
          </div>

          {/* TABS */}
          <div style={{ display:'flex', gap:8, marginBottom:16 }}>
            {['tous','formateurs','stagiaires'].map(f => (
              <button
                key={f}
                className="btn btn-ghost btn-sm"
                style={filter===f ? { color:'var(--blue2)', borderColor:'var(--blue)', background:'#2563eb12' } : {}}
                onClick={() => { setFilter(f); setPage(1); }}
              >
                {f==='tous'?'Tous':f==='formateurs'?'Formateurs':'Stagiaires'}
              </button>
            ))}
          </div>

          {loading
            ? <div className="loading" style={{height:120}}><div className="spinner" /></div>
            : notifs.map(n => <NotifItem key={n.id} notif={n} onRead={handleRead} />)
          }

          <Pagination currentPage={meta.current_page} totalPages={meta.last_page} onPageChange={setPage} />
        </div>
      </div>

      {showSend && <SendModal onClose={() => setShowSend(false)} onSent={() => { setShowSend(false); load(); }} />}
    </div>
  );
}