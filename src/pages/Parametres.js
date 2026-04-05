import React, { useState, useEffect } from 'react';
import { parametresAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

function Toggle({ on, onToggle }) {
  return (
    <div
      className={`toggle${on ? ' on' : ''}`}
      onClick={onToggle}
      role="switch"
      aria-checked={on}
    />
  );
}

const SETTINGS_LIST = [
  { key:'notifs_email',      label:'Notifications email',        desc:'Recevoir les alertes par email' },
  { key:'rappels_auto',      label:'Rappels automatiques',       desc:'Rappels 3j avant fin module' },
  { key:'inscription_libre', label:'Inscription libre',          desc:'Permettre l\'auto-inscription' },
  { key:'maintenance',       label:'Mode maintenance',           desc:'Désactiver l\'accès public' },
  { key:'journalisation',    label:'Journalisation des actions', desc:'Historique de toutes les actions admin' },
  { key:'super_admin',       label:'Super Admin activé',         desc:'Accès aux paramètres avancés' },
];

const DEFAULT_SETTINGS = {
  notifs_email:true, rappels_auto:true, inscription_libre:true,
  maintenance:false, journalisation:true, super_admin:true,
};

export default function Parametres() {
  const { user, login, token } = useAuth();

  // PROFILE
  const [profile, setProfile] = useState({ nom:'', prenom:'', email:'', password:'', confirm:'' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg]       = useState(null);

  // SETTINGS
  const [settings, setSettings]     = useState(DEFAULT_SETTINGS);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsMsg, setSettingsMsg]       = useState(null);

  useEffect(() => {
    parametresAPI.getProfile()
      .then(r => setProfile(p => ({ ...p, ...r.data, password:'', confirm:'' })))
      .catch(() => {
        if (user) setProfile(p => ({ ...p, nom:user.nom||'Admin', prenom:user.prenom||'Super', email:user.email||'admin@ofppt.ma' }));
      });

    parametresAPI.getSettings()
      .then(r => setSettings(r.data))
      .catch(() => setSettings(DEFAULT_SETTINGS));
  }, []);

  const handleProfileSave = async () => {
    if (profile.password && profile.password !== profile.confirm) {
      setProfileMsg({ type:'error', text:'Les mots de passe ne correspondent pas.' }); return;
    }
    setSavingProfile(true); setProfileMsg(null);
    try {
      const payload = { nom:profile.nom, prenom:profile.prenom, email:profile.email };
      if (profile.password) payload.password = profile.password;
      const res = await parametresAPI.updateProfile(payload);
      login(res.data.user || { ...user, ...payload }, token);
      setProfileMsg({ type:'success', text:'Profil mis à jour avec succès.' });
      setProfile(p => ({ ...p, password:'', confirm:'' }));
    } catch (e) {
      setProfileMsg({ type:'error', text: e.response?.data?.message || 'Erreur lors de la sauvegarde.' });
    } finally { setSavingProfile(false); }
  };

  const handleSettingsToggle = (key) => {
    setSettings(s => ({ ...s, [key]: !s[key] }));
  };

  const handleSettingsSave = async () => {
    setSavingSettings(true); setSettingsMsg(null);
    try {
      await parametresAPI.updateSettings(settings);
      setSettingsMsg({ type:'success', text:'Paramètres système sauvegardés.' });
    } catch {
      setSettingsMsg({ type:'error', text:'Erreur lors de la sauvegarde.' });
    } finally { setSavingSettings(false); }
  };

  const MessageBox = ({ msg }) => msg ? (
    <div style={{
      padding:'10px 14px', borderRadius:10, fontSize:13, marginBottom:16,
      background: msg.type==='success' ? '#2c854018' : '#ef444418',
      border: `1px solid ${msg.type==='success' ? '#2c854035' : '#ef444435'}`,
      color: msg.type==='success' ? 'var(--green2)' : 'var(--red)',
    }}>
      {msg.type==='success' ? '✅' : '⚠️'} {msg.text}
    </div>
  ) : null;

  return (
    <div>
      <div className="ofppt-stripe" style={{ marginBottom:24, borderRadius:4 }} />

      <div className="two-col">

        {/* ─── PROFIL ─────────────────────────────────────────────── */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">👤 Mon profil</span>
            <span className="role-badge role-admin">
              {user?.role === 'admin' ? '👑 Admin' : user?.role || 'Utilisateur'}
            </span>
          </div>

          {/* AVATAR BLOCK */}
          <div style={{
            display:'flex', alignItems:'center', gap:16, marginBottom:24,
            padding:'16px', background:'var(--surface2)', borderRadius:12,
            border:'1px solid var(--border)'
          }}>
            <div style={{
              width:56, height:56, borderRadius:14,
              background:'linear-gradient(135deg, #1e4394, #2c8540)',
              display:'flex', alignItems:'center', justifyContent:'center',
              fontSize:20, fontWeight:700, color:'#fff', fontFamily:'Syne',
            }}>
              {((profile.prenom?.[0]||'')+(profile.nom?.[0]||'')).toUpperCase()}
            </div>
            <div>
              <div style={{ fontFamily:'Syne', fontWeight:700, fontSize:15 }}>
                {profile.prenom} {profile.nom}
              </div>
              <div style={{ fontSize:12, color:'var(--muted)', marginTop:2 }}>{profile.email}</div>
            </div>
          </div>

          <MessageBox msg={profileMsg} />

          <div className="form-grid">
            {[['nom','Nom'],['prenom','Prénom']].map(([key, lbl]) => (
              <div key={key} className="form-group">
                <label>{lbl}</label>
                <input
                  type="text" value={profile[key]}
                  onChange={e => setProfile(p => ({ ...p, [key]:e.target.value }))}
                  placeholder={lbl}
                />
              </div>
            ))}

            <div className="form-group form-full">
              <label>Email</label>
              <input
                type="email" value={profile.email}
                onChange={e => setProfile(p => ({ ...p, email:e.target.value }))}
                placeholder="email@ofppt.ma"
              />
            </div>

            <div className="form-group">
              <label>Nouveau mot de passe</label>
              <input
                type="password" value={profile.password}
                onChange={e => setProfile(p => ({ ...p, password:e.target.value }))}
                placeholder="Laisser vide = inchangé"
              />
            </div>
            <div className="form-group">
              <label>Confirmer le mot de passe</label>
              <input
                type="password" value={profile.confirm}
                onChange={e => setProfile(p => ({ ...p, confirm:e.target.value }))}
                placeholder="Confirmer…"
              />
            </div>
          </div>

          <div style={{ marginTop:20 }}>
            <button
              className="btn btn-primary"
              onClick={handleProfileSave}
              disabled={savingProfile}
            >
              {savingProfile ? '⏳ Sauvegarde…' : '💾 Sauvegarder le profil'}
            </button>
          </div>
        </div>

        {/* ─── PARAMÈTRES SYSTÈME ─────────────────────────────────── */}
        <div>
          <div className="card">
            <div className="card-header">
              <span className="card-title">⚙️ Paramètres système</span>
            </div>

            <MessageBox msg={settingsMsg} />

            {SETTINGS_LIST.map(({ key, label, desc }) => (
              <div key={key} className="param-row">
                <div className="param-info">
                  <div className="param-name">{label}</div>
                  <div className="param-desc">{desc}</div>
                </div>
                <Toggle on={settings[key]} onToggle={() => handleSettingsToggle(key)} />
              </div>
            ))}

            <div style={{ marginTop:20 }}>
              <button
                className="btn btn-primary"
                onClick={handleSettingsSave}
                disabled={savingSettings}
              >
                {savingSettings ? '⏳ Sauvegarde…' : '💾 Sauvegarder les paramètres'}
              </button>
            </div>
          </div>

          {/* INFOS SYSTÈME */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">ℹ️ Informations système</span>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              {[
                { lbl:'Application',    val:'OFPPT Formation Pro' },
                { lbl:'Version',        val:'1.0.0' },
                { lbl:'Backend',        val:'Laravel 11' },
                { lbl:'Frontend',       val:'React 18 + Recharts' },
                { lbl:'Environnement',  val: process.env.NODE_ENV === 'production' ? '🟢 Production' : '🟡 Développement' },
                { lbl:'API URL',        val: process.env.REACT_APP_API_URL || 'http://localhost:8000/api' },
              ].map(({ lbl, val }) => (
                <div key={lbl} style={{
                  display:'flex', justifyContent:'space-between', alignItems:'center',
                  padding:'8px 0', borderBottom:'1px solid var(--border)', fontSize:13
                }}>
                  <span style={{ color:'var(--muted)' }}>{lbl}</span>
                  <span style={{ color:'var(--text)', fontFamily: lbl==='API URL'?'monospace':'inherit', fontSize: lbl==='API URL'?11:13 }}>
                    {val}
                  </span>
                </div>
              ))}
            </div>

            {/* OFPPT STRIPE */}
            <div className="ofppt-stripe" style={{ marginTop:20, borderRadius:4 }} />
            <div style={{ textAlign:'center', marginTop:12, fontSize:11, color:'var(--muted)', lineHeight:1.7 }}>
              Office de la Formation Professionnelle<br />et de la Promotion du Travail
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}