import React, { useState, useEffect } from 'react';
import { formationsAPI } from '../services/api';

const STATUS_CFG = {
  en_cours: { label:'En cours',  cls:'status-en-cours' },
  termine:  { label:'Terminé',   cls:'status-termine'  },
  planifie: { label:'Planifié',  cls:'status-inactif'  },
};

function ModuleRow({ module }) {
  const st = STATUS_CFG[module.statut] || STATUS_CFG.planifie;
  const overdue = module.date_fin && new Date(module.date_fin) < new Date() && module.statut !== 'termine';
  return (
    <tr>
      <td style={{ paddingLeft:32, color:'var(--muted)', fontSize:12 }}>
        📄 {module.nom}
      </td>
      <td><span className={`status-badge ${st.cls}`}>{st.label}</span></td>
      <td style={{ fontSize:12, color:'var(--muted)' }}>
        {module.formateur
          ? <span style={{ color:'var(--blue2)' }}>🧑‍🏫 {module.formateur.prenom} {module.formateur.nom}</span>
          : <span style={{ color:'var(--red)', fontSize:11 }}>⚠️ Non assigné</span>}
      </td>
      <td style={{ fontSize:11, color:'var(--muted)' }}>
        {module.date_debut?.slice(0,10)} → {module.date_fin?.slice(0,10)}
      </td>
      <td>
        {overdue && <span style={{ fontSize:11, color:'var(--red)', fontWeight:600 }}>🔴 Dépassé</span>}
      </td>
    </tr>
  );
}

function BranchAccordion({ branch }) {
  const [open, setOpen] = useState(true);
  const total  = branch.formations?.length || 0;
  const done   = branch.formations?.filter(f => f.statut === 'termine').length || 0;

  return (
    <div className="branch-section">
      {/* BRANCH HEADER */}
      <div className="branch-header" onClick={() => setOpen(o => !o)}>
        <div className="branch-title">
          <span style={{
            background:'linear-gradient(135deg, #1e439420, #2c854018)',
            border:'1px solid #1e439430',
            borderRadius:8, padding:'4px 10px', fontSize:12, color:'var(--blue2)'
          }}>
            🏷️ {branch.nom}
          </span>
          <span style={{ fontSize:12, color:'var(--muted)', fontWeight:400 }}>
            {total} formation{total>1?'s':''}
          </span>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:14 }}>
          <div style={{ fontSize:12 }}>
            <span style={{ color:'var(--green)' }}>{done}</span>
            <span style={{ color:'var(--muted)' }}>/{total} terminées</span>
          </div>
          <span style={{ color:'var(--muted)', fontSize:12 }}>{open?'▲':'▼'}</span>
        </div>
      </div>

      {open && (
        <div className="branch-body">
          {total === 0 ? (
            <div style={{ padding:'16px 18px', color:'var(--muted)', fontSize:13 }}>Aucune formation.</div>
          ) : (
            branch.formations.map(f => (
              <div key={f.id} className="card" style={{ marginBottom:12, marginTop:8 }}>
                {/* Formation header */}
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14 }}>
                  <div>
                    <div style={{ fontFamily:'Syne', fontWeight:700, fontSize:15, marginBottom:4 }}>
                      📚 {f.nom}
                    </div>
                    <div style={{ fontSize:12, color:'var(--muted)', display:'flex', gap:14 }}>
                      <span>👥 {f.groupes_count||0} groupe(s)</span>
                      <span>🧑‍🎓 {f.stagiaires_count||0} stagiaire(s)</span>
                      <span>📅 {f.annee||'—'}</span>
                    </div>
                  </div>
                  <span className={`status-badge ${STATUS_CFG[f.statut]?.cls||'status-inactif'}`}>
                    {STATUS_CFG[f.statut]?.label||f.statut}
                  </span>
                </div>

                {/* Modules */}
                {f.modules?.length > 0 && (
                  <table>
                    <thead>
                      <tr>
                        <th>Module</th><th>Statut</th><th>Formateur</th><th>Période</th><th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {f.modules.map(m => <ModuleRow key={m.id} module={m} />)}
                    </tbody>
                  </table>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

const MOCK_BRANCHES = [
  {
    id:1, nom:'Développement Web & Mobile',
    formations:[
      {
        id:1, nom:'Laravel & API REST', statut:'en_cours', annee:2026,
        groupes_count:2, stagiaires_count:28,
        modules:[
          { id:1, nom:'Introduction Laravel',  statut:'termine',  date_debut:'2026-01-10', date_fin:'2026-01-31', formateur:{prenom:'Hassan', nom:'Benali'} },
          { id:2, nom:'Eloquent ORM',          statut:'en_cours', date_debut:'2026-02-01', date_fin:'2026-02-28', formateur:{prenom:'Hassan', nom:'Benali'} },
          { id:3, nom:'API REST & Sanctum',    statut:'planifie', date_debut:'2026-03-01', date_fin:'2026-03-31', formateur:null },
        ]
      },
      {
        id:2, nom:'React JS Avancé', statut:'en_cours', annee:2026,
        groupes_count:1, stagiaires_count:18,
        modules:[
          { id:4, nom:'Hooks & Context API',  statut:'en_cours', date_debut:'2026-01-15', date_fin:'2026-02-15', formateur:{prenom:'Karim', nom:'El Fassi'} },
          { id:5, nom:'Redux Toolkit',        statut:'planifie', date_debut:'2026-02-16', date_fin:'2026-03-15', formateur:{prenom:'Karim', nom:'El Fassi'} },
        ]
      }
    ]
  },
  {
    id:2, nom:'Design & UX',
    formations:[
      {
        id:3, nom:'UI/UX Design Figma', statut:'termine', annee:2025,
        groupes_count:1, stagiaires_count:15,
        modules:[
          { id:6, nom:'Figma Fondamentaux', statut:'termine', date_debut:'2025-09-01', date_fin:'2025-10-01', formateur:{prenom:'Karim', nom:'El Fassi'} },
          { id:7, nom:'Prototypage & Tests', statut:'termine', date_debut:'2025-10-02', date_fin:'2025-11-01', formateur:{prenom:'Karim', nom:'El Fassi'} },
        ]
      }
    ]
  },
  {
    id:3, nom:'Réseaux & Cybersécurité',
    formations:[
      {
        id:4, nom:'Cisco CCNA', statut:'planifie', annee:2026,
        groupes_count:1, stagiaires_count:0,
        modules:[]
      }
    ]
  }
];

export default function Formations() {
  const [branches, setBranches] = useState([]);
  const [search, setSearch]     = useState('');
  const [statut, setStatut]     = useState('');
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    setLoading(true);
    formationsAPI.getGroupedByBranch({ search, statut })
      .then(r => setBranches(r.data))
      .catch(() => setBranches(MOCK_BRANCHES))
      .finally(() => setLoading(false));
  }, [search, statut]);

  const filtered = search || statut
    ? branches.map(b => ({
        ...b,
        formations: b.formations.filter(f =>
          (!search || f.nom.toLowerCase().includes(search.toLowerCase())) &&
          (!statut || f.statut === statut)
        )
      })).filter(b => b.formations.length > 0)
    : branches;

  return (
    <div>
      <div className="ofppt-stripe" style={{ marginBottom:20, borderRadius:4 }} />

      <div className="filter-bar">
        <input
          placeholder="🔍 Rechercher une formation…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ flex:1 }}
        />
        <select value={statut} onChange={e => setStatut(e.target.value)}>
          <option value="">Tous les statuts</option>
          <option value="en_cours">En cours</option>
          <option value="termine">Terminé</option>
          <option value="planifie">Planifié</option>
        </select>
        <button className="btn btn-primary">➕ Nouvelle formation</button>
      </div>

      {loading ? (
        <div className="loading"><div className="spinner" /><span>Chargement…</span></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state"><div className="icon">📚</div><div className="msg">Aucune formation trouvée</div></div>
      ) : (
        filtered.map(b => <BranchAccordion key={b.id} branch={b} />)
      )}
    </div>
  );
}