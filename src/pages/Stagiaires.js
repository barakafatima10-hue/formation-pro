import React, { useState, useEffect, useCallback } from 'react';
import { stagiairesAPI, branchesAPI, groupesAPI } from '../services/api';
import Pagination from '../components/Pagination';

function NotesModal({ stagiaire, onClose }) {
  const [notes, setNotes]  = useState([]);
  const [loading, setLoad] = useState(true);

  useEffect(() => {
    stagiairesAPI.getNotes(stagiaire.id)
      .then(r => setNotes(r.data))
      .catch(() => setNotes([
        { id:1, module:'Introduction Laravel', note:16.5, max:20, date:'2026-01-31', formateur:'Hassan Benali' },
        { id:2, module:'Eloquent ORM',         note:14,   max:20, date:'2026-02-28', formateur:'Hassan Benali' },
        { id:3, module:'Figma Fondamentaux',   note:17,   max:20, date:'2026-01-15', formateur:'Karim El Fassi' },
      ]))
      .finally(() => setLoad(false));
  }, [stagiaire.id]);

  const moyenne = notes.length
    ? (notes.reduce((s,n) => s + n.note, 0) / notes.length).toFixed(2) : '—';
  const mColor  = Number(moyenne) >= 12 ? 'var(--green)' : 'var(--red)';

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ width:560 }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <div className="modal-title">📊 Notes — {stagiaire.prenom} {stagiaire.nom}</div>
            <div style={{ fontSize:12, color:'var(--muted)' }}>
              {stagiaire.branche} · {stagiaire.groupe}
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="ofppt-stripe" style={{ marginBottom:20, borderRadius:4 }} />

        {loading ? <div className="loading"><div className="spinner" /></div> : (
          <>
            {/* MOYENNE */}
            <div style={{
              background:'linear-gradient(135deg, #1e439418, #2c854012)',
              border:'1px solid #1e439330',
              borderRadius:12, padding:'16px 20px', marginBottom:20,
              display:'flex', alignItems:'center', justifyContent:'space-between'
            }}>
              <div>
                <div style={{ fontSize:12, color:'var(--muted)', marginBottom:2 }}>Moyenne générale</div>
                <div style={{ fontSize:11, color:'var(--muted)' }}>{notes.length} module(s) évalué(s)</div>
              </div>
              <div style={{ fontFamily:'Syne', fontSize:32, fontWeight:800, color:mColor }}>
                {moyenne}/20
              </div>
            </div>

            {notes.length === 0 ? (
              <div className="empty-state" style={{padding:30}}>
                <div className="icon">📝</div>
                <div className="msg">Aucune note disponible.</div>
              </div>
            ) : (
              <table>
                <thead>
                  <tr><th>Module</th><th>Note</th><th>Formateur</th><th>Date</th></tr>
                </thead>
                <tbody>
                  {notes.map(n => (
                    <tr key={n.id}>
                      <td style={{ fontSize:13 }}>{n.module}</td>
                      <td>
                        <span style={{
                          fontWeight:700, fontFamily:'Syne',
                          color: n.note >= 10 ? 'var(--green2)' : 'var(--red)'
                        }}>
                          {n.note}/{n.max}
                        </span>
                      </td>
                      <td style={{ fontSize:12, color:'var(--muted)' }}>{n.formateur}</td>
                      <td style={{ fontSize:12, color:'var(--muted)' }}>{n.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        )}
      </div>
    </div>
  );
}

const MOCK_STAGIAIRES = [
  { id:1, prenom:'Youssef', nom:'Maârouf',  email:'y.maarouf@ofppt.ma',  branche:'Dev Web', groupe:'G1-Laravel', presence:92, moyenne:16.5, statut:'actif' },
  { id:2, prenom:'Sara',    nom:'Cherkaoui', email:'s.cherkaoui@ofppt.ma', branche:'Design', groupe:'G1-UX',      presence:75, moyenne:14,   statut:'actif' },
  { id:3, prenom:'Amine',   nom:'Kabbaj',    email:'a.kabbaj@ofppt.ma',   branche:'Dev Web', groupe:'G2-Laravel', presence:88, moyenne:17,   statut:'actif' },
  { id:4, prenom:'Nadia',   nom:'Tazi',      email:'n.tazi@ofppt.ma',     branche:'Design',  groupe:'G1-UX',      presence:60, moyenne:9.5,  statut:'inactif' },
  { id:5, prenom:'Omar',    nom:'Benkirane', email:'o.benkirane@ofppt.ma', branche:'Réseaux', groupe:'G1-Réseaux', presence:95, moyenne:18,   statut:'actif' },
];

const presenceColor = p => p >= 80 ? 'var(--green)' : p >= 60 ? 'var(--gold)' : 'var(--red)';
const noteColor     = n => n >= 12 ? 'var(--green2)' : n >= 10 ? 'var(--gold)' : 'var(--red)';

export default function Stagiaires() {
  const [stagiaires, setStagiaires] = useState([]);
  const [branches, setBranches]     = useState([]);
  const [groupes, setGroupes]       = useState([]);
  const [meta, setMeta]             = useState({ current_page:1, last_page:1, total:0 });
  const [page, setPage]             = useState(1);
  const [search, setSearch]         = useState('');
  const [branchId, setBranchId]     = useState('');
  const [groupeId, setGroupeId]     = useState('');
  const [loading, setLoading]       = useState(true);
  const [selected, setSelected]     = useState(null);

  useEffect(() => {
    branchesAPI.getAll()
      .then(r => setBranches(r.data))
      .catch(() => setBranches([{id:1,nom:'Dev Web'},{id:2,nom:'Design'},{id:3,nom:'Réseaux'}]));
  }, []);

  useEffect(() => {
    if (!branchId) { setGroupes([]); setGroupeId(''); return; }
    groupesAPI.getAll({ branch_id:branchId })
      .then(r => setGroupes(r.data))
      .catch(() => setGroupes([{id:1,nom:'G1'},{id:2,nom:'G2'}]));
  }, [branchId]);

  const load = useCallback(() => {
    setLoading(true);
    stagiairesAPI.getAll({ page, search, branch_id:branchId, groupe_id:groupeId })
      .then(r => {
        setStagiaires(r.data.data || r.data);
        if (r.data.meta) setMeta(r.data.meta);
      })
      .catch(() => { setStagiaires(MOCK_STAGIAIRES); setMeta({ current_page:1, last_page:1, total:MOCK_STAGIAIRES.length }); })
      .finally(() => setLoading(false));
  }, [page, search, branchId, groupeId]);

  useEffect(() => { load(); }, [load]);

  const AV = [
    {bg:'#2c854028',txt:'var(--green2)'}, {bg:'#1e439428',txt:'var(--blue2)'},
    {bg:'#f59e0b28',txt:'var(--gold)'},   {bg:'#8b8d8e28',txt:'var(--gray2)'},
  ];

  return (
    <div>
      <div className="ofppt-stripe" style={{ marginBottom:20, borderRadius:4 }} />

      <div className="filter-bar">
        <input
          placeholder="🔍 Rechercher un stagiaire…"
          value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
          style={{ flex:1 }}
        />
        <select value={branchId} onChange={e => { setBranchId(e.target.value); setPage(1); }}>
          <option value="">Toutes les branches</option>
          {branches.map(b => <option key={b.id} value={b.id}>{b.nom}</option>)}
        </select>
        {groupes.length > 0 && (
          <select value={groupeId} onChange={e => { setGroupeId(e.target.value); setPage(1); }}>
            <option value="">Tous les groupes</option>
            {groupes.map(g => <option key={g.id} value={g.id}>{g.nom}</option>)}
          </select>
        )}
      </div>

      <div className="card" style={{ padding:0, overflow:'hidden' }}>
        {loading ? <div className="loading"><div className="spinner" /></div> : (
          <table>
            <thead>
              <tr>
                <th>Stagiaire</th><th>Branche / Groupe</th>
                <th>Présence</th><th>Moyenne</th><th>Statut</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              {stagiaires.map((s, i) => {
                const av = AV[i % AV.length];
                return (
                  <tr key={s.id}>
                    <td>
                      <div className="user-cell">
                        <div className="avatar" style={{ background:av.bg, color:av.txt }}>
                          {(s.prenom[0]+s.nom[0]).toUpperCase()}
                        </div>
                        <div className="user-info">
                          <div className="name">{s.prenom} {s.nom}</div>
                          <div className="email">{s.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ fontSize:12 }}>
                        <div style={{ color:'var(--blue2)' }}>🏷️ {s.branche}</div>
                        <div style={{ color:'var(--green2)', marginTop:2 }}>👥 {s.groupe}</div>
                      </div>
                    </td>
                    <td style={{ minWidth:120 }}>
                      <div style={{ color:presenceColor(s.presence), fontWeight:600, fontSize:13 }}>
                        {s.presence}%
                      </div>
                      <div className="progress-bar" style={{ height:4, marginTop:4 }}>
                        <div className="progress-fill" style={{ width:`${s.presence}%`, background:presenceColor(s.presence) }} />
                      </div>
                    </td>
                    <td>
                      <span style={{ fontWeight:700, fontFamily:'Syne', fontSize:14, color:noteColor(s.moyenne) }}>
                        {s.moyenne}/20
                      </span>
                    </td>
                    <td>
                      <span className={`status-dot ${s.statut==='actif'?'status-active':'status-inactive'}`} />
                      {s.statut==='actif'?'Actif':'Inactif'}
                    </td>
                    <td>
                      <button className="btn btn-primary btn-sm" onClick={() => setSelected(s)}>
                        📊 Notes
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
      {selected && <NotesModal stagiaire={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}