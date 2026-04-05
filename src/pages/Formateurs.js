import React, { useState, useEffect, useCallback } from 'react';
import { formateursAPI, branchesAPI } from '../services/api';
import Pagination from '../components/Pagination';

const AV_COLORS = [
  { bg:'#1e439428', txt:'var(--blue2)'  },
  { bg:'#2c854028', txt:'var(--green2)' },
  { bg:'#8b8d8e28', txt:'var(--gray2)'  },
];

function FormateurModal({ formateur, onClose }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    formateursAPI.getProfile(formateur.id)
      .then(r => setProfile(r.data))
      .catch(() => setProfile({
        groupes: [
          { id:1, nom:'G1-Laravel', stagiaires_count:14 },
          { id:2, nom:'G2-Laravel', stagiaires_count:12 },
        ],
        modules_assignes: [
          { id:1, nom:'Introduction Laravel', statut:'termine',  notes_saisies:true,  seances:8, presences_saisies:true },
          { id:2, nom:'Eloquent ORM',         statut:'en_cours', notes_saisies:false, seances:6, presences_saisies:true },
        ],
        stats: { total_stagiaires:26, taux_presence:88, modules_termines:1, notes_manquantes:1 }
      }))
      .finally(() => setLoading(false));
  }, [formateur.id]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ width:640 }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display:'flex', alignItems:'center', gap:12 }}>
            <div className="avatar" style={{ background:'#1e439428', color:'var(--blue2)', width:44, height:44, borderRadius:12, fontSize:16 }}>
              {(formateur.prenom[0]+formateur.nom[0]).toUpperCase()}
            </div>
            <div>
              <div className="modal-title">🧑‍🏫 {formateur.prenom} {formateur.nom}</div>
              <div style={{ fontSize:12, color:'var(--muted)' }}>{formateur.branche}</div>
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="ofppt-stripe" style={{ marginBottom:20, borderRadius:4 }} />

        {loading ? <div className="loading"><div className="spinner" /></div> : (
          <>
            {/* STATS */}
            <div className="info-grid" style={{ marginBottom:20 }}>
              {[
                { lbl:'Stagiaires total',   val:profile.stats.total_stagiaires, color:'var(--green2)' },
                { lbl:'Taux de présence',   val:`${profile.stats.taux_presence}%`, color:'var(--blue2)' },
                { lbl:'Modules terminés',   val:profile.stats.modules_termines, color:'var(--gold)' },
                { lbl:'Notes manquantes',   val:profile.stats.notes_manquantes,
                  color: profile.stats.notes_manquantes > 0 ? 'var(--red)' : 'var(--green)' },
              ].map(({ lbl, val, color }) => (
                <div key={lbl} className="info-item">
                  <div className="label">{lbl}</div>
                  <div className="value" style={{ fontSize:24, fontFamily:'Syne', fontWeight:800, color }}>{val}</div>
                </div>
              ))}
            </div>

            {/* GROUPES */}
            <div style={{ marginBottom:18 }}>
              <div style={{ fontSize:12, color:'var(--muted)', textTransform:'uppercase', letterSpacing:1, marginBottom:8 }}>
                👥 Groupes assignés
              </div>
              <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                {profile.groupes.map(g => (
                  <div key={g.id} style={{
                    background:'var(--surface2)', border:'1px solid var(--border)',
                    borderRadius:8, padding:'8px 14px', fontSize:13
                  }}>
                    <strong>{g.nom}</strong>
                    <span style={{ color:'var(--muted)', marginLeft:6 }}>{g.stagiaires_count} stg.</span>
                  </div>
                ))}
              </div>
            </div>

            {/* MODULES ACTIVITÉ */}
            <div style={{ fontSize:12, color:'var(--muted)', textTransform:'uppercase', letterSpacing:1, marginBottom:8 }}>
              📋 Activité par module
            </div>
            <table>
              <thead>
                <tr><th>Module</th><th>Statut</th><th>Séances</th><th>Présences</th><th>Notes</th></tr>
              </thead>
              <tbody>
                {profile.modules_assignes.map(m => (
                  <tr key={m.id}>
                    <td style={{ fontSize:13 }}>{m.nom}</td>
                    <td>
                      <span className={`status-badge ${m.statut==='termine'?'status-termine':'status-en-cours'}`}>
                        {m.statut==='termine'?'Terminé':'En cours'}
                      </span>
                    </td>
                    <td style={{ fontSize:12, color:'var(--muted)' }}>{m.seances} séances</td>
                    <td>{m.presences_saisies ? '✅' : <span style={{color:'var(--red)'}}>❌</span>}</td>
                    <td>{m.notes_saisies ? '✅' : <span style={{color:'var(--red)', fontSize:12}}>❌ Manquantes</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>
    </div>
  );
}

const MOCK_FORMATEURS = [
  { id:1, prenom:'Hassan',  nom:'Benali',   email:'h.benali@ofppt.ma',   branche:'Développement Web', groupes:['G1-Laravel','G2-Laravel'], stagiaires_count:26, statut:'actif' },
  { id:2, prenom:'Karim',   nom:'El Fassi', email:'k.elfassi@ofppt.ma',  branche:'Design & UX',       groupes:['G1-UX'],                   stagiaires_count:15, statut:'actif' },
  { id:3, prenom:'Fatima',  nom:'Zahraoui', email:'f.zahraoui@ofppt.ma', branche:'Réseaux',            groupes:['G1-Réseaux'],               stagiaires_count:20, statut:'actif' },
  { id:4, prenom:'Ahmed',   nom:'Idrissi',  email:'a.idrissi@ofppt.ma',  branche:'Développement Web', groupes:['G3-React'],                 stagiaires_count:18, statut:'actif' },
];

export default function Formateurs() {
  const [formateurs, setFormateurs] = useState([]);
  const [branches, setBranches]     = useState([]);
  const [meta, setMeta]             = useState({ current_page:1, last_page:1, total:0 });
  const [page, setPage]             = useState(1);
  const [search, setSearch]         = useState('');
  const [branchId, setBranchId]     = useState('');
  const [loading, setLoading]       = useState(true);
  const [selected, setSelected]     = useState(null);

  useEffect(() => {
    branchesAPI.getAll()
      .then(r => setBranches(r.data))
      .catch(() => setBranches([
        { id:1, nom:'Développement Web' },{ id:2, nom:'Design & UX' },{ id:3, nom:'Réseaux' },
      ]));
  }, []);

  const load = useCallback(() => {
    setLoading(true);
    formateursAPI.getAll({ page, search, branch_id:branchId })
      .then(r => {
        setFormateurs(r.data.data || r.data);
        if (r.data.meta) setMeta(r.data.meta);
      })
      .catch(() => { setFormateurs(MOCK_FORMATEURS); setMeta({ current_page:1, last_page:1, total:MOCK_FORMATEURS.length }); })
      .finally(() => setLoading(false));
  }, [page, search, branchId]);

  useEffect(() => { load(); }, [load]);

  return (
    <div>
      <div className="ofppt-stripe" style={{ marginBottom:20, borderRadius:4 }} />

      <div className="filter-bar">
        <input
          placeholder="🔍 Rechercher un formateur…"
          value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
          style={{ flex:1 }}
        />
        <select value={branchId} onChange={e => { setBranchId(e.target.value); setPage(1); }}>
          <option value="">Toutes les branches</option>
          {branches.map(b => <option key={b.id} value={b.id}>{b.nom}</option>)}
        </select>
      </div>

      <div className="card" style={{ padding:0, overflow:'hidden' }}>
        {loading ? <div className="loading"><div className="spinner" /></div> : (
          <table>
            <thead>
              <tr><th>Formateur</th><th>Branche</th><th>Groupes</th><th>Stagiaires</th><th>Statut</th><th>Action</th></tr>
            </thead>
            <tbody>
              {formateurs.map((f, i) => {
                const av = AV_COLORS[i % AV_COLORS.length];
                return (
                  <tr key={f.id}>
                    <td>
                      <div className="user-cell">
                        <div className="avatar" style={{ background:av.bg, color:av.txt }}>
                          {(f.prenom[0]+f.nom[0]).toUpperCase()}
                        </div>
                        <div className="user-info">
                          <div className="name">{f.prenom} {f.nom}</div>
                          <div className="email">{f.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span style={{
                        fontSize:11, background:'#1e439418', color:'var(--blue2)',
                        border:'1px solid #1e439330', borderRadius:20, padding:'2px 9px'
                      }}>
                        🏷️ {f.branche}
                      </span>
                    </td>
                    <td>
                      <div style={{ display:'flex', gap:4, flexWrap:'wrap' }}>
                        {(f.groupes||[]).map(g => (
                          <span key={g} style={{
                            background:'var(--surface2)', border:'1px solid var(--border)',
                            borderRadius:6, padding:'2px 8px', fontSize:11, color:'var(--text)'
                          }}>{g}</span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <span style={{ fontWeight:700, color:'var(--blue2)' }}>👥 {f.stagiaires_count}</span>
                    </td>
                    <td>
                      <span className={`status-dot ${f.statut==='actif'?'status-active':'status-inactive'}`} />
                      {f.statut==='actif'?'Actif':'Inactif'}
                    </td>
                    <td>
                      <button className="btn btn-primary btn-sm" onClick={() => setSelected(f)}>
                        👁️ Voir profil
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <Pagination currentPage={meta.current_page} totalPages={meta.last_page} onPageChange={setPage} />
      {selected && <FormateurModal formateur={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}