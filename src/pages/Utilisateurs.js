import React, { useState, useEffect, useCallback } from 'react';
import { utilisateursAPI } from '../services/api';
import Pagination from '../components/Pagination';

const AVATAR_COLORS = [
  { bg:'#1e439420', txt:'var(--blue2)'  },
  { bg:'#2c854020', txt:'var(--green2)' },
  { bg:'#8b8d8e20', txt:'var(--gray2)'  },
  { bg:'#f59e0b20', txt:'var(--gold)'   },
];

const ROLE_META = {
  admin:     { label:'👑 Admin',        cls:'role-admin'     },
  directeur: { label:'🎖️ Directeur',   cls:'role-directeur' },
  formateur: { label:'🧑‍🏫 Formateur',  cls:'role-formateur' },
  stagiaire: { label:'🧑‍🎓 Stagiaire',  cls:'role-stagiaire' },
};

function AddUserModal({ onClose, onCreated }) {
  const [form, setForm]     = useState({ nom:'', prenom:'', email:'', role:'', password:'' });
  const [saving, setSaving] = useState(false);
  const [err, setErr]       = useState('');

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async () => {
    if (!form.nom || !form.prenom || !form.email || !form.role || !form.password) {
      setErr('Tous les champs sont obligatoires.'); return;
    }
    setSaving(true); setErr('');
    try { await utilisateursAPI.create(form); onCreated(); }
    catch (e) { setErr(e.response?.data?.message || 'Erreur de création.'); }
    finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">➕ Ajouter un utilisateur</div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="ofppt-stripe" style={{ marginBottom:20, borderRadius:4 }} />
        {err && <div className="login-error" style={{marginBottom:16}}>⚠️ {err}</div>}
        <div className="form-grid">
          {[['nom','Nom','text'],['prenom','Prénom','text']].map(([name,lbl,type]) => (
            <div key={name} className="form-group">
              <label>{lbl}</label>
              <input type={type} name={name} value={form[name]} onChange={handleChange} placeholder={lbl} />
            </div>
          ))}
          <div className="form-group form-full">
            <label>Email</label>
            <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="utilisateur@ofppt.ma" />
          </div>
          <div className="form-group">
            <label>Rôle</label>
            <select name="role" value={form.role} onChange={handleChange}>
              <option value="">— Choisir —</option>
              {Object.entries(ROLE_META).map(([k,v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Mot de passe</label>
            <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="••••••••" />
          </div>
        </div>
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>Annuler</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
            {saving ? '⏳ Création…' : '✅ Créer le compte'}
          </button>
        </div>
      </div>
    </div>
  );
}

const MOCK = [
  { id:1, nom:'Benali',    prenom:'Hassan',  email:'h.benali@ofppt.ma',    role:'formateur', statut:'actif' },
  { id:2, nom:'Cherkaoui', prenom:'Sara',    email:'s.cherkaoui@ofppt.ma', role:'stagiaire', statut:'actif' },
  { id:3, nom:'El Fassi',  prenom:'Karim',   email:'k.elfassi@ofppt.ma',   role:'formateur', statut:'actif' },
  { id:4, nom:'Maârouf',   prenom:'Youssef', email:'y.maarouf@ofppt.ma',   role:'stagiaire', statut:'inactif' },
  { id:5, nom:'Admin',     prenom:'Super',   email:'admin@ofppt.ma',        role:'admin',     statut:'actif' },
];

export default function Utilisateurs() {
  const [users, setUsers]     = useState([]);
  const [meta, setMeta]       = useState({ current_page:1, last_page:1, total:0 });
  const [page, setPage]       = useState(1);
  const [search, setSearch]   = useState('');
  const [roleFilter, setRole] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setModal] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    utilisateursAPI.getAll({ page, search, role: roleFilter })
      .then(r => {
        setUsers(r.data.data || r.data);
        if (r.data.meta) setMeta(r.data.meta);
      })
      .catch(() => { setUsers(MOCK); setMeta({ current_page:1, last_page:1, total:MOCK.length }); })
      .finally(() => setLoading(false));
  }, [page, search, roleFilter]);

  useEffect(() => { load(); }, [load]);

  const handleToggle = async id => { await utilisateursAPI.toggle(id).catch(()=>{}); load(); };
  const handleDelete = async id => {
    if (!window.confirm('Supprimer cet utilisateur ?')) return;
    await utilisateursAPI.delete(id).catch(()=>{});
    load();
  };

  return (
    <div>
      {/* HEADER */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 }}>
        <div style={{ fontSize:13, color:'var(--muted)' }}>
          Total : <strong style={{ color:'var(--text)' }}>{meta.total}</strong> utilisateurs
        </div>
        <button className="btn btn-primary" onClick={() => setModal(true)}>➕ Ajouter</button>
      </div>

      {/* FILTERS */}
      <div className="filter-bar">
        <input
          placeholder="🔍 Rechercher un utilisateur…"
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1); }}
          style={{ flex:1 }}
        />
        <select value={roleFilter} onChange={e => { setRole(e.target.value); setPage(1); }}>
          <option value="">Tous les rôles</option>
          {Object.entries(ROLE_META).map(([k,v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>

      {/* TABLE */}
      <div className="card" style={{ padding:0, overflow:'hidden' }}>
        {loading ? (
          <div className="loading"><div className="spinner" /></div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Utilisateur</th><th>Rôle</th><th>Statut</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u, i) => {
                const av = AVATAR_COLORS[i % AVATAR_COLORS.length];
                const rm = ROLE_META[u.role];
                return (
                  <tr key={u.id}>
                    <td>
                      <div className="user-cell">
                        <div className="avatar" style={{ background:av.bg, color:av.txt }}>
                          {((u.prenom[0]||'')+(u.nom[0]||'')).toUpperCase()}
                        </div>
                        <div className="user-info">
                          <div className="name">{u.prenom} {u.nom}</div>
                          <div className="email">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`role-badge ${rm?.cls||'role-stagiaire'}`}>{rm?.label||u.role}</span>
                    </td>
                    <td>
                      <span className={`status-dot ${u.statut==='actif'?'status-active':'status-inactive'}`} />
                      {u.statut==='actif'?'Actif':'Inactif'}
                    </td>
                    <td>
                      <div style={{ display:'flex', gap:6 }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => handleToggle(u.id)} title="Toggle statut">
                          {u.statut==='actif' ? '🔒' : '🔓'}
                        </button>
                        <button className="btn btn-ghost btn-sm">✏️</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(u.id)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <Pagination currentPage={meta.current_page} totalPages={meta.last_page} onPageChange={setPage} />

      {showModal && (
        <AddUserModal onClose={() => setModal(false)} onCreated={() => { setModal(false); load(); }} />
      )}
    </div>
  );
}