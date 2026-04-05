import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { rapportsAPI } from '../services/api';
import Pagination from '../components/Pagination';

// OFPPT chart colors
const OFPPT_COLORS = ['#1e4394','#2c8540','#8b8d8e','#f59e0b','#ef4444','#60a5fa'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background:'var(--surface2)', border:'1px solid var(--border2)',
      borderRadius:10, padding:'10px 14px', fontSize:13
    }}>
      {label && <div style={{ color:'var(--muted)', marginBottom:4 }}>{label}</div>}
      {payload.map((p,i) => (
        <div key={i} style={{ color:p.color }}>
          {p.name}: <strong>{p.value}</strong>
        </div>
      ))}
    </div>
  );
};

function Section({ title, icon, children, onExportPDF, onExportXLS }) {
  return (
    <div className="card" style={{ marginBottom:20 }}>
      <div className="card-header">
        <span className="card-title">{icon} {title}</span>
        {(onExportPDF || onExportXLS) && (
          <div style={{ display:'flex', gap:6 }}>
            {onExportPDF && <button className="btn btn-ghost btn-sm" onClick={onExportPDF}>📥 PDF</button>}
            {onExportXLS && <button className="btn btn-ghost btn-sm" onClick={onExportXLS}>📥 Excel</button>}
          </div>
        )}
      </div>
      {children}
    </div>
  );
}

const ANNEES = [2026,2025,2024,2023,2022];

const MOCK = {
  generales: { stagiaires:124, formateurs:12, formations:34, groupes:8, taux_presence:87, taux_completion:73, taux_satisfaction:91, notes_saisies:94 },
  resultats: [
    { label:'Admis',    value:78 },
    { label:'En cours', value:32 },
    { label:'Échoué',   value:14 },
  ],
  presences_mois: [
    {mois:'Jan',presents:88,absents:12},{mois:'Fév',presents:85,absents:15},
    {mois:'Mar',presents:90,absents:10},{mois:'Avr',presents:87,absents:13},
    {mois:'Mai',presents:83,absents:17},{mois:'Jun',presents:91,absents:9},
    {mois:'Jul',presents:78,absents:22},{mois:'Aoû',presents:82,absents:18},
    {mois:'Sep',presents:89,absents:11},{mois:'Oct',presents:86,absents:14},
    {mois:'Nov',presents:88,absents:12},{mois:'Déc',presents:84,absents:16},
  ],
  formateurs_perf: [
    { nom:'H. Benali',    notes:95, presence:92 },
    { nom:'K. El Fassi',  notes:88, presence:87 },
    { nom:'F. Zahraoui',  notes:100, presence:96 },
    { nom:'A. Idrissi',   notes:82, presence:79 },
  ],
  modules_statut: [
    { name:'Terminés', value:23 },
    { name:'En cours', value:8  },
    { name:'Planifiés',value:3  },
  ],
  rapport_annee: {
    page:1, last_page:1,
    data:[
      { id:1, annee:2026, stagiaires:124, formations:8,  taux_reussite:82, taux_presence:87 },
      { id:2, annee:2025, stagiaires:108, formations:7,  taux_reussite:79, taux_presence:84 },
      { id:3, annee:2024, stagiaires:95,  formations:6,  taux_reussite:76, taux_presence:81 },
      { id:4, annee:2023, stagiaires:82,  formations:5,  taux_reussite:73, taux_presence:80 },
      { id:5, annee:2022, stagiaires:68,  formations:4,  taux_reussite:70, taux_presence:78 },
    ]
  }
};

export default function Rapports() {
  const [annee, setAnnee]     = useState(2026);
  const [page, setPage]       = useState(1);
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      rapportsAPI.getGenerales(annee),
      rapportsAPI.getResultats({ year:annee }),
      rapportsAPI.getPresences({ year:annee }),
      rapportsAPI.getFormateurs({ year:annee }),
      rapportsAPI.getModules({ year:annee }),
    ])
      .then(([gR,rR,pR,fR,mR]) => setData({
        generales: gR.data, resultats: rR.data,
        presences_mois: pR.data, formateurs_perf: fR.data,
        modules_statut: mR.data, rapport_annee: MOCK.rapport_annee
      }))
      .catch(() => setData(MOCK))
      .finally(() => setLoading(false));
  }, [annee]);

  const handleExport = async (type, fmt) => {
    try {
      const res = fmt==='pdf'
        ? await rapportsAPI.exportPDF(type, {year:annee})
        : await rapportsAPI.exportExcel(type, {year:annee});
      const url = URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href=url; a.download=`ofppt_rapport_${type}_${annee}.${fmt==='pdf'?'pdf':'xlsx'}`;
      a.click(); URL.revokeObjectURL(url);
    } catch { alert('Export non disponible en mode développement.'); }
  };

  if (loading) return <div className="loading"><div className="spinner" /><span>Chargement des rapports…</span></div>;

  const d = data;

  return (
    <div>
      <div className="ofppt-stripe" style={{ marginBottom:24, borderRadius:4 }} />

      {/* YEAR SELECTOR */}
      <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:24 }}>
        <span style={{ fontSize:13, color:'var(--muted)' }}>Année :</span>
        {ANNEES.map(y => (
          <button
            key={y}
            className={`btn btn-sm ${annee===y ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setAnnee(y)}
          >{y}</button>
        ))}
      </div>

      {/* ① STATISTIQUES GÉNÉRALES */}
      <Section title="Statistiques générales" icon="📊"
        onExportPDF={() => handleExport('generales','pdf')}
        onExportXLS={() => handleExport('generales','excel')}
      >
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:20 }}>
          {[
            { label:'Stagiaires',  val:d.generales.stagiaires,  color:'var(--green2)', icon:'🧑‍🎓' },
            { label:'Formateurs',  val:d.generales.formateurs,  color:'var(--blue2)',  icon:'🧑‍🏫' },
            { label:'Formations',  val:d.generales.formations,  color:'var(--gold)',   icon:'📚'   },
            { label:'Groupes',     val:d.generales.groupes,     color:'var(--gray2)',  icon:'👥'   },
          ].map(({ label, val, color, icon }) => (
            <div key={label} style={{
              background:'var(--surface2)', border:'1px solid var(--border)',
              borderRadius:12, padding:'16px 18px', textAlign:'center'
            }}>
              <div style={{ fontSize:20, marginBottom:6 }}>{icon}</div>
              <div style={{ fontFamily:'Syne', fontSize:28, fontWeight:800, color }}>{val}</div>
              <div style={{ fontSize:11, color:'var(--muted)', marginTop:2 }}>{label}</div>
            </div>
          ))}
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
          {[
            { label:'Présence globale',    val:d.generales.taux_presence,    color:'var(--green)' },
            { label:'Complétion formations',val:d.generales.taux_completion,  color:'var(--blue)'  },
            { label:'Satisfaction',        val:d.generales.taux_satisfaction, color:'var(--gold)'  },
            { label:'Notes saisies',       val:d.generales.notes_saisies,    color:'#2c8540'      },
          ].map(({ label, val, color }) => (
            <div key={label}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:5, fontSize:13 }}>
                <span>{label}</span>
                <span style={{ color, fontWeight:600 }}>{val}%</span>
              </div>
              <div className="progress-bar" style={{ height:7 }}>
                <div className="progress-fill" style={{ width:`${val}%`, background:color }} />
              </div>
            </div>
          ))}
        </div>
      </Section>

      <div className="two-col">
        {/* ② RÉSULTATS */}
        <Section title="Résultats (Réussite / Échec)" icon="🎓"
          onExportPDF={() => handleExport('resultats','pdf')}
        >
          <div style={{ height:220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={d.resultats} dataKey="value" nameKey="label" cx="50%" cy="50%" outerRadius={80}
                  label={({ label, value }) => `${label}: ${value}`}
                  labelLine={{ stroke:'var(--muted)' }}
                >
                  {d.resultats.map((e,i) => <Cell key={i} fill={OFPPT_COLORS[i]} />)}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div style={{ display:'flex', gap:12, flexWrap:'wrap', marginTop:8 }}>
            {d.resultats.map((r,i) => (
              <div key={r.label} style={{ display:'flex', alignItems:'center', gap:6, fontSize:12 }}>
                <div style={{ width:10, height:10, borderRadius:'50%', background:OFPPT_COLORS[i] }} />
                {r.label}: <strong>{r.value}</strong>
              </div>
            ))}
          </div>
        </Section>

        {/* ③ PRÉSENCE / ABSENCE */}
        <Section title="Présence / Absence par mois" icon="📅"
          onExportPDF={() => handleExport('presences','pdf')}
          onExportXLS={() => handleExport('presences','excel')}
        >
          <div style={{ height:220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={d.presences_mois} margin={{ left:-20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="mois" tick={{ fill:'var(--muted)', fontSize:10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill:'var(--muted)', fontSize:10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize:12 }} />
                <Bar dataKey="presents" name="Présents" fill="#2c8540" radius={[4,4,0,0]} />
                <Bar dataKey="absents"  name="Absents"  fill="#ef4444" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Section>
      </div>

      <div className="two-col">
        {/* ④ PERFORMANCE FORMATEURS */}
        <Section title="Performance des formateurs" icon="🧑‍🏫"
          onExportPDF={() => handleExport('formateurs','pdf')}
        >
          <div style={{ height:220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={d.formateurs_perf} layout="vertical" margin={{ left:10, right:20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis type="number" domain={[0,100]} tick={{ fill:'var(--muted)', fontSize:10 }} axisLine={false} tickLine={false} />
                <YAxis dataKey="nom" type="category" tick={{ fill:'var(--text)', fontSize:11 }} axisLine={false} tickLine={false} width={90} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize:12 }} />
                <Bar dataKey="notes"    name="Notes %"    fill="#1e4394" radius={[0,4,4,0]} />
                <Bar dataKey="presence" name="Présence %"  fill="#2c8540" radius={[0,4,4,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Section>

        {/* ⑤ STATUT MODULES */}
        <Section title="Statut des modules" icon="🗂️">
          <div style={{ height:220, display:'flex', alignItems:'center' }}>
            <ResponsiveContainer width="55%" height="100%">
              <PieChart>
                <Pie data={d.modules_statut} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80}>
                  {d.modules_statut.map((e,i) => <Cell key={i} fill={OFPPT_COLORS[i]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ flex:1, display:'flex', flexDirection:'column', gap:12 }}>
              {d.modules_statut.map((m,i) => (
                <div key={m.name} style={{ display:'flex', alignItems:'center', gap:10, fontSize:13 }}>
                  <div style={{ width:12, height:12, borderRadius:3, background:OFPPT_COLORS[i] }} />
                  <span style={{ color:'var(--muted)', flex:1 }}>{m.name}</span>
                  <strong style={{ fontFamily:'Syne' }}>{m.value}</strong>
                </div>
              ))}
            </div>
          </div>
        </Section>
      </div>

      {/* ⑥ RAPPORT PAR ANNÉE */}
      <Section title="Rapport par année (2022 → 2026)" icon="📆">
        <div style={{ overflowX:'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Année</th><th>Stagiaires</th><th>Formations</th>
                <th>Taux réussite</th><th>Taux présence</th><th>Export</th>
              </tr>
            </thead>
            <tbody>
              {d.rapport_annee.data.map(r => (
                <tr key={r.id}>
                  <td>
                    <span style={{ fontFamily:'Syne', fontWeight:700, fontSize:16, color:'var(--blue2)' }}>
                      {r.annee}
                    </span>
                  </td>
                  <td><strong>{r.stagiaires}</strong></td>
                  <td>{r.formations}</td>
                  <td>
                    <span style={{ fontWeight:600, color:r.taux_reussite>=75?'var(--green)':'var(--gold)' }}>
                      {r.taux_reussite}%
                    </span>
                  </td>
                  <td>
                    <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                      <span style={{ color:'var(--blue2)', fontWeight:600 }}>{r.taux_presence}%</span>
                      <div className="progress-bar" style={{ height:4, width:60 }}>
                        <div className="progress-fill" style={{ width:`${r.taux_presence}%`, background:'var(--blue)' }} />
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ display:'flex', gap:6 }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => handleExport(`annee_${r.annee}`,'pdf')}>📥 PDF</button>
                      <button className="btn btn-ghost btn-sm" onClick={() => handleExport(`annee_${r.annee}`,'excel')}>📥 Excel</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination currentPage={d.rapport_annee.page} totalPages={d.rapport_annee.last_page} onPageChange={setPage} />
      </Section>
    </div>
  );
}